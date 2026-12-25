import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  KRANKENKASSEN_2026,
  DURCHSCHNITT_ZUSATZBEITRAG_2026,
  ZUSATZBEITRAG_DURCHSCHNITT_2027,
  ALLGEMEINER_BEITRAGSSATZ,
  ZUSATZBEITRAG_2027_FESTLEGUNG,
  kurzName,
} from "@/data/krankenkassen";
import {
  KASSENLISTE,
  KASSENLISTE_STAND,
  LAENDER,
  aenderung2027,
  findKasse,
  guenstigsteKasse,
  istWaehlbar,
  satzImJahr,
  type KassenSatz,
} from "@/data/kassenliste";
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF, formatEUR } from "@/lib/taxCalculator";
import ZusatzbeitragVergleich from "./ZusatzbeitragVergleich";
import AffiliateBox from "@/components/AffiliateBox";
import AccordionFaq from "@/components/AccordionFaq";
import ReviewerByline from "@/components/ReviewerByline";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { ORG_ID } from "@/lib/seo";
import { pageStand } from "@/lib/pageDates";
import { BBG_2027_STATUS } from "@/lib/config2027";

/*
 * /zusatzbeitrag-2027 — Listen-Intention ("alle Kassen im Vergleich").
 * Abgrenzung (SEO-Roadmap 2027, §14): Der Hub /brutto-netto-rechner-krankenkasse
 * bedient die Rechner-Intention, die /krankenkasse/<slug>-Seiten die Suche nach
 * einer einzelnen Kasse. Diese Seite besitzt "zusatzbeitrag 2027"; den Hub-Titel
 * NICHT darauf umstellen, sonst konkurrieren zwei eigene URLs.
 *
 * GSC 25.11.–22.12.2026: 102.000 Impressionen, 339 Klicks, Position 9,3. Davor
 * stehen Portale mit vollständiger, sortierbarer Kassenliste, wir zeigten 25
 * Kassen. Seit 25.12.2026 stehen hier alle, dazu die Antworten auf die beiden
 * häufigsten Fragen: Wer erhöht? Was ist in meinem Bundesland am günstigsten?
 *
 * Alle Sätze kommen aus data/kassenliste.ts, die Belege aus data/krankenkassen.ts.
 */

const CANONICAL = "https://bruttonettocalculator.com/zusatzbeitrag-2027";
const ANZAHL = KASSENLISTE.length;
const HOEHER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) > 0);
const NIEDRIGER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) < 0);
const GLEICH = KASSENLISTE.filter((k) => aenderung2027(k) === 0);
const OFFEN = KASSENLISTE.filter((k) => k.z27 === null);

const TITLE = `Krankenkassen-Zusatzbeitrag 2027: Übersicht aller ${ANZAHL} Kassen`;
const DESCRIPTION = `Zusatzbeitrag 2027 für alle ${ANZAHL} Krankenkassen: ${HOEHER.length} erhöhen, ${NIEDRIGER.length} senken, ${GLEICH.length} bleiben gleich. Mit Ihrem Anteil in Euro und der günstigsten Kasse je Bundesland.`;

/** Stand der Seite; der Datenstand der Sätze ist KASSENLISTE_STAND. */
const SEITE = pageStand("/zusatzbeitrag-2027");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "krankenkassen zusatzbeitrag 2027",
    "zusatzbeitrag 2027",
    "zusatzbeitrag krankenkasse 2027 übersicht",
    "welche krankenkassen erhöhen 2027",
    "günstigste krankenkasse 2027",
    "durchschnittlicher zusatzbeitrag 2027",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    images: [pageImageUrl("/zusatzbeitrag-2027")],
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
  },
};

const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
const pct1 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " %";
const bbgMonat2026 = BBG_2026.kvPvJahr / 12;
const bbgMonat2027 = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgMonat;
const DURCHSCHNITT = ZUSATZBEITRAG_DURCHSCHNITT_2027 ?? DURCHSCHNITT_ZUSATZBEITRAG_2026;

/** Beispielgehalt für alle Euro-Angaben im Text; Arbeitnehmeranteil = Brutto × Satz ÷ 2. */
const BEISPIEL = 4000;
const anteil = (satz: number) => (BEISPIEL * satz) / 200;
const frei = KASSENLISTE.filter((k) => k.offen !== "betrieb" && k.z27 !== null);
const TEUERSTE = frei.reduce((a, b) => (b.z27! > a.z27! ? b : a));
const BUND = guenstigsteKasse(2027);
const FIRMUS = findKasse("bkk-firmus")!;
const FIRMUS_LAENDER = FIRMUS.offen.split(" ").length;
const nachAenderung = (ks: KassenSatz[]) => [...ks].sort((a, b) => Math.abs(aenderung2027(b)!) - Math.abs(aenderung2027(a)!) || a.name.localeCompare(b.name, "de"));
const liste = (ks: KassenSatz[]) => nachAenderung(ks).map((k) => `${k.name} (${pct(k.z26)} auf ${pct(k.z27!)})`).join(", ");
const zahlwort = (n: number) => ["null", "einem", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"][n] ?? String(n);

const JE_LAND = LAENDER.map((l) => {
  const wahl = KASSENLISTE.filter((k) => k.z27 !== null && istWaehlbar(k, l.kz)).sort((a, b) => a.z27! - b.z27!);
  return { land: l.name, erste: wahl[0], zweite: wahl[1], aok: KASSENLISTE.filter((k) => k.art === "AOK" && istWaehlbar(k, l.kz)) };
});

const FUSIONEN = [
  { wann: "1. Oktober 2026", was: "IKK Brandenburg und Berlin ist in der IKK gesund plus aufgegangen", folge: "Satz 3,39 %" },
  { wann: "1. Januar 2027", was: "BKK Pfalz wird Teil der mkk", folge: "Satz sinkt von 3,90 auf 3,50 %" },
  { wann: "1. Januar 2027", was: "BKK Rieker.RICOSTA.Weisser wird Teil der BKK firmus", folge: "Satz der BKK firmus: 2,48 %" },
  { wann: "1. Juli 2027 (geplant)", was: "HEK soll in der TK aufgehen", folge: "nach Angaben der TK dann 2,69 %" },
  { wann: "1. Juli 2027 (geplant)", was: "Heimat Krankenkasse soll in der BKK firmus aufgehen", folge: "Satz noch offen" },
  { wann: "1. Januar 2028 (geplant)", was: "Bosch BKK und SBK wollen fusionieren", folge: "Satz noch offen" },
];

const faqs = [
  {
    q: "Welche Krankenkassen erhöhen 2027 den Zusatzbeitrag?",
    a: `Nach dem Stand vom ${KASSENLISTE_STAND.display} erhöhen ${HOEHER.length} von ${ANZAHL} Kassen zum 1. Januar 2027: ${liste(HOEHER)}. Bei ${OFFEN.length} Kassen ist der neue Satz noch offen: ${OFFEN.map((k) => k.name).join(", ")}.`,
  },
  {
    q: "Welche Krankenkassen senken 2027 den Zusatzbeitrag?",
    a: `${NIEDRIGER.length} Kassen werden zum 1. Januar 2027 günstiger. Am stärksten sinkt der Satz bei ${nachAenderung(NIEDRIGER).slice(0, 5).map((k) => `${k.name} (${pct(k.z26)} auf ${pct(k.z27!)})`).join(", ")}. Alle weiteren stehen in der Tabelle oben.`,
  },
  {
    q: "Welche Krankenkasse ist 2027 am günstigsten?",
    a: `Bundesweit geöffnet und am günstigsten ist die ${BUND.name} mit ${pct(BUND.z27!)}. In ${zahlwort(FIRMUS_LAENDER)} Bundesländern ist die BKK firmus mit ${pct(FIRMUS.z27!)} noch günstiger. Einige Betriebskrankenkassen liegen darunter, nehmen aber nur Beschäftigte der eigenen Unternehmen auf.`,
  },
  {
    q: "Wie hoch ist der durchschnittliche Zusatzbeitrag 2027?",
    a: `${pct1(DURCHSCHNITT)}, genauso viel wie 2026. Das Bundesgesundheitsministerium hat den Wert am ${ZUSATZBEITRAG_2027_FESTLEGUNG.datum} festgelegt. Er gilt nur in Sonderfällen, etwa für Auszubildende mit bis zu 325 € Vergütung oder Bezieher von Grundsicherungsgeld. Auf Ihrer Gehaltsabrechnung steht der Satz Ihrer Kasse.`,
  },
  {
    q: "Was kostet mich der Zusatzbeitrag?",
    a: `Sie zahlen die Hälfte, die andere Hälfte trägt der Arbeitgeber. Bei ${BEISPIEL.toLocaleString("de-DE")} € brutto und ${pct1(DURCHSCHNITT)} sind das ${formatEUR(anteil(DURCHSCHNITT))} im Monat. Zwischen der ${BUND.name} und der ${TEUERSTE.name} (${pct(TEUERSTE.z27!)}) liegen bei diesem Gehalt ${formatEUR(anteil(TEUERSTE.z27! - BUND.z27!))} im Monat. Beiträge fallen 2027 bis ${bbgMonat2027.toLocaleString("de-DE")} € brutto an.`,
  },
  {
    q: "Kann ich kündigen, wenn meine Kasse den Zusatzbeitrag erhöht?",
    a: "Ja. Bei einer Erhöhung zum 1. Januar 2027 haben Sie bis zum 31. Januar 2027 ein Sonderkündigungsrecht, auch wenn Sie noch keine zwölf Monate Mitglied sind (§ 175 Abs. 4 SGB V). Es genügt, die neue Kasse zu wählen, sie meldet den Wechsel. Er gilt ab dem 1. April 2027, wenn Sie im Januar wechseln. Bis dahin zahlen Sie den höheren Satz.",
  },
  {
    q: "Muss die Kasse mich über die Erhöhung informieren?",
    a: "Ja, spätestens bis zum Ende des Monats vor der Erhöhung, für den 1. Januar 2027 also bis zum 31. Dezember 2026. Die Mitteilung kommt per Brief oder als elektronisches Dokument und muss das Kündigungsrecht, den Durchschnittssatz und die Kassenübersicht des GKV-Spitzenverbands nennen. Kommt sie zu spät, gilt eine spätere Kündigung so, als hätten Sie sie im ersten Monat der Erhöhung erklärt.",
  },
  {
    q: "Bis wann muss ich die Krankenkasse wechseln?",
    a: "Einen festen Stichtag gibt es nicht. Nach zwölf Monaten Mitgliedschaft können Sie jederzeit wechseln, wirksam wird das nach zwei vollen Monaten: Antrag im Dezember 2026, neue Kasse ab 1. März 2027. Antrag im Januar 2027, neue Kasse ab 1. April 2027.",
  },
  {
    q: "Ab wann gilt der neue Zusatzbeitrag für Rentner?",
    a: "Bei der gesetzlichen Rente zwei Monate später: Ändert sich der Satz zum 1. Januar 2027, wirkt er bei Pflichtversicherten erst ab der Rente für März 2027 (§ 247 SGB V). Die Hälfte des Zusatzbeitrags zahlt die Rentenversicherung. Wechseln dürfen Rentner unter denselben Bedingungen wie Beschäftigte, eine Altersgrenze oder Gesundheitsfragen gibt es nicht.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${CANONICAL}#webpage`,
      url: CANONICAL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "de-DE",
      dateModified: SEITE.iso,
      isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
    },
    {
      "@type": "Dataset",
      "@id": `${CANONICAL}#dataset`,
      name: "Zusatzbeiträge der gesetzlichen Krankenkassen 2026 und 2027",
      description: `Zusatzbeitragssätze aller ${ANZAHL} gesetzlichen Krankenkassen in Deutschland für 2026 und 2027 mit Änderung und Wahlgebiet.`,
      temporalCoverage: "2026/2027",
      dateModified: KASSENLISTE_STAND.iso,
      isAccessibleForFree: true,
      creator: { "@id": ORG_ID },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
        { "@type": "ListItem", position: 2, name: "Zusatzbeitrag 2027", item: CANONICAL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

const QUELLEN = [
  { label: ZUSATZBEITRAG_2027_FESTLEGUNG.quelleName, url: ZUSATZBEITRAG_2027_FESTLEGUNG.quelle },
  { label: BBG_2027_STATUS.quelleName, url: BBG_2027_STATUS.quelle },
  { label: "§ 175 SGB V: Kassenwahl und Sonderkündigungsrecht", url: "https://www.gesetze-im-internet.de/sgb_5/__175.html" },
  { label: "§ 242 SGB V: Kassenindividueller Zusatzbeitrag", url: "https://www.gesetze-im-internet.de/sgb_5/__242.html" },
  { label: "§ 247 SGB V: Beitragssatz aus der Rente", url: "https://www.gesetze-im-internet.de/sgb_5/__247.html" },
  { label: "GKV-Spitzenverband: Krankenkassenliste", url: "https://www.gkv-spitzenverband.de/service/krankenkassenliste/krankenkassen.jsp" },
  { label: "gesetzlichekrankenkassen.de: Zusatzbeiträge ab 2027 (Stand 25.12.2026)", url: "https://www.gesetzlichekrankenkassen.de/zusatzbeitrag/zusatzbeitrag2027.html" },
  { label: "krankenkasseninfo.de: Krankenkassenfusionen", url: "https://www.krankenkasseninfo.de/krankenkassen/fusionen/" },
];

const linkCls = "text-[#E60A1C] font-semibold hover:underline";
const thCls = "py-3 px-1.5 first:pl-3 last:pr-3 sm:px-5 sm:first:pl-5 sm:last:pr-5 font-bold text-[#16181D]";
const tdCls = "py-3 px-1.5 last:pr-3 sm:px-5 sm:last:pr-5 text-right font-mono whitespace-nowrap";

function KassenLink({ k }: { k: KassenSatz }) {
  return KRANKENKASSEN_2026.some((d) => d.slug === k.slug) ? (
    <Link href={`/krankenkasse/${k.slug}`} className="font-semibold underline decoration-black/20 underline-offset-2 hover:text-[#E60A1C]">{k.name}</Link>
  ) : (
    <span className="font-semibold">{k.name}</span>
  );
}

function AenderungsTabelle({ kassen, caption }: { kassen: KassenSatz[]; caption: string }) {
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse text-[13px] sm:text-base">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
            <th scope="col" className={thCls}>Krankenkasse</th>
            <th scope="col" className={`${thCls} text-right hidden sm:table-cell`}>2026</th>
            <th scope="col" className={`${thCls} text-right`}>2027</th>
            <th scope="col" className={`${thCls} text-right`}>Im Monat</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/[0.07]">
          {nachAenderung(kassen).map((k) => {
            const d = aenderung2027(k)!;
            return (
              <tr key={k.slug}>
                <th scope="row" className="py-3 pl-3 pr-1.5 sm:px-5 font-normal hyphens-auto">
                  <KassenLink k={k} />
                  {k.offen === "betrieb" && <span className="block text-xs text-black/55">nur Betriebsangehörige</span>}
                </th>
                <td className={`${tdCls} text-black/70 hidden sm:table-cell`}>{pct(k.z26)}</td>
                <td className={`${tdCls} font-bold`}>
                  {pct(k.z27!)}
                  <span className="block sm:hidden text-xs font-normal text-black/55">bisher {pct(k.z26)}</span>
                </td>
                <td className={`${tdCls} ${d > 0 ? "text-rose-700" : "text-emerald-700"}`}>
                  {d > 0 ? "+" : "−"}{formatEUR(Math.abs(anteil(d)))}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Zusatzbeitrag2027Page() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <nav className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium" aria-label="Brotkrumen">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Zusatzbeitrag 2027</span>
      </nav>

      <header className="mb-6 sm:mb-8">
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
          Zusatzbeitrag 2027: Übersicht aller {ANZAHL} Krankenkassen
        </h1>
        <p className="text-base sm:text-lg text-black/80 max-w-4xl leading-relaxed mb-3">
          Zum 1. Januar 2027 erhöhen <strong>{HOEHER.length} Krankenkassen</strong> ihren Zusatzbeitrag, <strong>{NIEDRIGER.length} senken</strong>{" "}
          ihn und {GLEICH.length} lassen ihn unverändert. Bei {zahlwort(OFFEN.length)} Kassen ist der Satz noch offen. Der amtliche Durchschnitt bleibt bei{" "}
          <strong>{pct1(DURCHSCHNITT)}</strong>.
        </p>
        <p className="text-base sm:text-lg text-black/80 max-w-4xl leading-relaxed mb-4">
          Am günstigsten ist bundesweit die {BUND.name} mit <strong>{pct(BUND.z27!)}</strong>, in {zahlwort(FIRMUS_LAENDER)} Bundesländern die BKK firmus
          mit <strong>{pct(FIRMUS.z27!)}</strong>.
        </p>
        <ReviewerByline updatedDisplay={SEITE.display} />
      </header>

      <ZusatzbeitragVergleich mitSeite={KRANKENKASSEN_2026.map((k) => k.slug)} bbgMonat2026={bbgMonat2026} bbgMonat2027={bbgMonat2027} />
      <p className="text-sm text-black/60 mt-3 mb-12 sm:mb-16 max-w-4xl">
        Stand {KASSENLISTE_STAND.display}. Bei {KASSENLISTE.filter((k) => k.status === "kasse").length} Kassen haben wir den Satz auf der Seite der
        Kasse selbst nachgelesen, die übrigen führen vier Vergleichsportale übereinstimmend. „Geplant“ heißt, dass noch kein Beschluss
        veröffentlicht ist.
      </p>

      <Section
        id="erhoehungen"
        title={`Diese ${HOEHER.length} Krankenkassen erhöhen 2027`}
        intro={`„Im Monat“ zeigt, was Sie als Arbeitnehmer bei ${BEISPIEL.toLocaleString("de-DE")} € brutto mehr zahlen. Ihr Arbeitgeber zahlt denselben Betrag zusätzlich.`}
      >
        <AenderungsTabelle kassen={HOEHER} caption="Krankenkassen mit höherem Zusatzbeitrag ab 1. Januar 2027" />
      </Section>

      <Section
        id="senkungen"
        title={`Diese ${NIEDRIGER.length} Krankenkassen senken 2027`}
        intro={`So viel weniger zahlen Sie bei ${BEISPIEL.toLocaleString("de-DE")} € brutto. Die Senkung kommt automatisch, Sie müssen nichts beantragen.`}
      >
        <AenderungsTabelle kassen={NIEDRIGER} caption="Krankenkassen mit niedrigerem Zusatzbeitrag ab 1. Januar 2027" />
      </Section>

      <Section
        id="guenstigste"
        title="Günstigste Krankenkasse 2027 je Bundesland"
        intro="Nicht jede Kasse nimmt Versicherte aus allen Ländern auf. Die Tabelle zeigt nur Kassen, die Sie im jeweiligen Land frei wählen können."
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Günstigste Krankenkassen 2027 nach Bundesland</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Bundesland</th>
                <th scope="col" className={thCls}>Günstigste Kasse</th>
                <th scope="col" className={`${thCls} hidden sm:table-cell`}>Zweitgünstigste</th>
                <th scope="col" className={thCls}>AOK im Land</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {JE_LAND.map((z) => (
                <tr key={z.land}>
                  <th scope="row" className="py-3 pl-3 pr-1.5 sm:px-5 font-semibold hyphens-auto">{z.land}</th>
                  <td className="py-3 px-1.5 sm:px-5"><KassenLink k={z.erste} /> <span className="font-mono whitespace-nowrap">{pct(z.erste.z27!)}</span></td>
                  <td className="py-3 px-1.5 sm:px-5 hidden sm:table-cell"><KassenLink k={z.zweite} /> <span className="font-mono whitespace-nowrap">{pct(z.zweite.z27!)}</span></td>
                  <td className="py-3 pl-1.5 pr-3 sm:px-5 text-black/75">
                    {z.aok.map((k) => (
                      <span key={k.slug} className="block">{k.name.replace("AOK ", "").replace("/", "/\u200b")} <span className="font-mono whitespace-nowrap">{pct(satzImJahr(k, 2027))}</span></span>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="sonderkuendigung" title="Sonderkündigungsrecht bei Erhöhung" variant="card" prose>
        <p>
          Erhöht Ihre Kasse zum 1. Januar 2027, können Sie bis zum <strong>31. Januar 2027</strong> wechseln, auch wenn Sie noch keine zwölf
          Monate Mitglied sind (§ 175 Abs. 4 SGB V). Die Kasse muss Sie bis Ende Dezember per Brief oder elektronisch darauf hinweisen.
        </p>
        <p>
          Kündigen müssen Sie nicht selbst: Sie stellen den Antrag bei der neuen Kasse, diese meldet den Wechsel. Wer im Januar wechselt, ist
          ab dem 1. April 2027 bei der neuen Kasse versichert und zahlt bis dahin den höheren Satz. Ihrem Arbeitgeber nennen Sie die neue Kasse.
        </p>
        <p>
          Eine Fusion allein löst kein Sonderkündigungsrecht aus. Steigt durch die Fusion Ihr Zusatzbeitrag, gilt es wie bei jeder Erhöhung.
        </p>
      </Section>

      <Section id="fusionen" title="Krankenkassen-Fusionen 2027" intro="Ihre Mitgliedschaft geht bei einer Fusion automatisch auf die neue Kasse über.">
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Fusionen gesetzlicher Krankenkassen 2026 bis 2028</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Termin</th>
                <th scope="col" className={thCls}>Fusion</th>
                <th scope="col" className={`${thCls} hidden sm:table-cell`}>Zusatzbeitrag</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {FUSIONEN.map((f) => (
                <tr key={f.was}>
                  <th scope="row" className="py-3 px-3 sm:px-5 font-semibold">{f.wann}</th>
                  <td className="py-3 px-3 sm:px-5">{f.was}<span className="block sm:hidden text-xs text-black/60 mt-0.5">{f.folge}</span></td>
                  <td className="py-3 px-3 sm:px-5 text-black/75 hidden sm:table-cell">{f.folge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="erklaerung" title="Was ist der Zusatzbeitrag?" variant="plain" prose>
        <p>
          Alle gesetzlichen Kassen erheben denselben allgemeinen Beitragssatz von{" "}
          {ALLGEMEINER_BEITRAGSSATZ.toLocaleString("de-DE", { minimumFractionDigits: 1 })} %. Reicht das Geld nicht, kommt der Zusatzbeitrag der
          Kasse dazu (§ 242 SGB V). Beides teilen sich Arbeitnehmer und Arbeitgeber je zur Hälfte, bei Rentnern übernimmt die
          Rentenversicherung diese Hälfte.
        </p>
        <p>
          Beiträge fallen nur bis zur <Link href="/beitragsbemessungsgrenze-2027" className={linkCls}>Beitragsbemessungsgrenze 2027</Link> an. Sie
          steigt von {formatEUR(bbgMonat2026)} auf {formatEUR(bbgMonat2027)} im Monat. Wer mehr als {formatEUR(bbgMonat2026)} verdient, zahlt
          deshalb auch bei gleichem Zusatzbeitrag mehr. Wie viel Netto am Ende bleibt, zeigt der{" "}
          <Link href="/brutto-netto-rechner-krankenkasse" className={linkCls}>Krankenkassenbeitrag-Rechner</Link>.
        </p>
      </Section>

      {/* Wer "tk zusatzbeitrag 2027" sucht, landet bei Google oft hier statt auf der
          Kassenseite (GSC 16.12.2026: 386 Impressionen, Pos. 10,7). Eigene Links mit
          genau diesem Ankertext zeigen, welche URL die Frage beantwortet. */}
      <Section id="kassen" title="Ihre Kasse im Detail" intro="Mit Quelle, Vergleich zu 2026 und Netto-Rechner.">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[...KRANKENKASSEN_2026]
            .sort((a, b) => a.name.localeCompare(b.name, "de"))
            .map((k) => {
              const s = findKasse(k.slug)!;
              return (
                <li key={k.slug}>
                  <Link
                    href={`/krankenkasse/${k.slug}`}
                    className="flex h-full items-center justify-between gap-3 bg-[#FFFFFF] border border-black/[0.10] rounded-2xl px-4 py-3 hover:border-[#E60A1C]/40 transition-colors"
                  >
                    <span className="text-sm font-semibold text-[#16181D]">{kurzName(k)} Zusatzbeitrag 2027</span>
                    <span className="text-sm font-mono text-black/70 whitespace-nowrap">{pct(satzImJahr(s, 2027))}</span>
                  </Link>
                </li>
              );
            })}
        </ul>
      </Section>

      <AffiliateBox slot="krankenkassenVergleich" />

      <Section id="faq" title="Häufige Fragen zum Zusatzbeitrag 2027" variant="plain">
        <AccordionFaq faqs={faqs} />
      </Section>

      <Section id="quellen" title="Quellen" variant="muted">
        <ul className="list-disc pl-5 space-y-1 text-sm">
          {QUELLEN.map((q) => (
            <li key={q.url}>
              <a href={q.url} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">{q.label}</a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-black/60 mt-4">
          Die Mitteilungen der einzelnen Kassen sind auf den Kassenseiten verlinkt. Alle Angaben ohne Gewähr, verbindlich ist die Satzung Ihrer Kasse.
        </p>
      </Section>
    </div>
  );
}
