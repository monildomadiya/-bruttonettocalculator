import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, HeartPulse } from "lucide-react";
import {
  KRANKENKASSEN_2026,
  DURCHSCHNITT_ZUSATZBEITRAG_2026,
  ZUSATZBEITRAG_DURCHSCHNITT_2027,
  ALLGEMEINER_BEITRAGSSATZ,
  GUENSTIGSTE_KASSE,
  TEUERSTE_KASSE,
  ZUSATZBEITRAG_STAND,
  ZUSATZBEITRAG_2027_SCHAETZERKREIS,
  ZUSATZBEITRAG_2027_STAND,
  ZUSATZBEITRAG_2027_FESTLEGUNG,
  kurzName,
  satz2027,
} from "@/data/krankenkassen";
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF, formatEUR } from "@/lib/taxCalculator";
import ZusatzbeitragVergleich from "./ZusatzbeitragVergleich";
import Zusatzbeitrag2027Ausblick from "@/components/Zusatzbeitrag2027Ausblick";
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
 * einer einzelnen Kasse. Diese Seite besitzt "zusatzbeitrag 2027". Wenn im
 * Dezember die Sätze 2027 kommen, NICHT den Hub-Titel auf "Zusatzbeitrag 2027"
 * umstellen — sonst konkurrieren zwei eigene URLs um dasselbe Keyword.
 *
 * Datenpflege ausschließlich in data/krankenkassen.ts.
 */

const CANONICAL = "https://bruttonettocalculator.com/zusatzbeitrag-2027";
// GSC 16.–22.10.2026: 6.353 Impressionen bei 1,9 % CTR auf Pos. 6,6. Die
// Suchenden fragen, ob ihre Kasse erhöht ("welche krankenkasse erhöht die
// beiträge 2027" klickt mit 20 %); der alte Titel versprach nur einen Vergleich.
// GSC 20.11.–17.12.2026: 83.322 Impressionen, 0,4 % CTR, Pos. 9. Die Frage im Titel
// ("Welche Krankenkasse erhöht?") ist seit den Dezember-Beschlüssen beantwortet; die
// Suche, die hier am besten klickt, lautet "zusatzbeitrag krankenkasse 2027 übersicht".
const TITLE = `Zusatzbeitrag 2027: Übersicht aller Krankenkassen (Ø ${(ZUSATZBEITRAG_DURCHSCHNITT_2027 ?? 2.9).toLocaleString("de-DE")} %)`;
/*
 * GSC 8.11.–5.12.2026: 52.108 Impressionen, 478 Klicks — 0,9 % CTR auf Pos. 7,7.
 * Die größte einzelne Suche ("welche krankenkassen erhöhen im dezember die
 * zusatzbeiträge für das nächste jahr") steht sogar auf Pos. 3,8 und klickt mit
 * 0,7 %. Das ist kein Ranking-, sondern ein Snippet-Problem: Die Frage lautet
 * "wer erhöht?", und die alte Description antwortete "die Kassen entscheiden im
 * Dezember". Jetzt steht die Antwort drin — und zwar aus den Daten gerechnet,
 * damit sie nicht veraltet, sobald die nächste Kasse beschließt.
 */
const BESCHLOSSEN_2027 = KRANKENKASSEN_2026.filter((k) => k.zusatzbeitrag2027 !== undefined);
const GEPLANT_2027 = KRANKENKASSEN_2026.filter((k) => k.zusatzbeitrag2027 === undefined && k.zusatzbeitrag2027Plan);
const BEKANNT_2027 = [...BESCHLOSSEN_2027, ...GEPLANT_2027];
/** Satz 2027, egal ob beschlossen oder angekündigt; undefined, wenn nur die Richtung bekannt ist. */
const satz2027Von = (k: (typeof BEKANNT_2027)[number]) => k.zusatzbeitrag2027 ?? k.zusatzbeitrag2027Plan?.satz;
const SENKER_2027 = BEKANNT_2027.filter((k) => {
  const s = satz2027Von(k);
  return s !== undefined ? s < k.zusatzbeitrag - 0.0001 : k.zusatzbeitrag2027Plan?.richtung === "sinkt";
});
const ERHOEHER_2027 = BEKANNT_2027.filter((k) => {
  const s = satz2027Von(k);
  return s !== undefined ? s > k.zusatzbeitrag + 0.0001 : k.zusatzbeitrag2027Plan?.richtung === "steigt";
});
const namen = (ks: typeof BEKANNT_2027) => ks.map((k) => k.name).join(", ");
/** "keine erhöht", "1 erhöht (AOK …)", "3 erhöhen" — als Satzteil. */
const ERHOEHT_TEXT =
  ERHOEHER_2027.length === 0 ? "keine erhöht" : ERHOEHER_2027.length === 1 ? `1 erhöht (${namen(ERHOEHER_2027)})` : `${ERHOEHER_2027.length} erhöhen`;
const UNVERAENDERT_2027 = BEKANNT_2027.filter((k) => !SENKER_2027.includes(k) && !ERHOEHER_2027.includes(k));
/** Bekannte Sätze 2027, günstigste zuerst; "geplant" bleibt als Merkmal dabei. */
const RANG_2027 = KRANKENKASSEN_2026.filter((k) => satz2027(k) !== null).sort((a, b) => satz2027(a)!.satz - satz2027(b)!.satz);
const satzText = (k: (typeof BEKANNT_2027)[number]) => {
  const s = satz2027(k);
  if (!s) return "";
  return `${s.satz.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} %${s.fest ? "" : " geplant"}`;
};
const DESCRIPTION = [
  `Zusatzbeitrag 2027: ${BEKANNT_2027.length} Kassensätze sind bekannt, ${ERHOEHT_TEXT}, ${SENKER_2027.length} senken. Durchschnitt amtlich 2,9 %. Alle Sätze und Termine.`,
  `Zusatzbeitrag 2027: ${BEKANNT_2027.length} Kassensätze sind bekannt, ${ERHOEHT_TEXT}, ${SENKER_2027.length} senken. Durchschnitt 2,9 %.`,
  `Zusatzbeitrag 2027: ${BEKANNT_2027.length} Kassensätze sind bekannt, ${ERHOEHER_2027.length} erhöhen, ${SENKER_2027.length} senken. Durchschnitt 2,9 %.`,
].find((d) => d.length <= 160)!;

/** Stand der Seite; der Datenstand der Sätze steht in ZUSATZBEITRAG_STAND. */
const SEITE = pageStand("/zusatzbeitrag-2027");
const SEITEN_STAND = SEITE.display;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "zusatzbeitrag 2027",
    "krankenkasse zusatzbeitrag 2027",
    "durchschnittlicher zusatzbeitrag 2027",
    "tk zusatzbeitrag 2027",
    "aok zusatzbeitrag 2027",
    "barmer zusatzbeitrag 2027",
    "dak zusatzbeitrag 2027",
    "hkk zusatzbeitrag 2027",
    "bkk firmus zusatzbeitrag 2027",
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

const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " %";
const bbgMonat2026 = BBG_2026.kvPvJahr / 12;
const bbgMonat2027 = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgMonat;

// Antwort-Beispiel: Unterschied günstigste vs. teuerste Kasse beim AN-Anteil.
const BEISPIEL = 4000;
const spanneMonat = (BEISPIEL * (TEUERSTE_KASSE.zusatzbeitrag - GUENSTIGSTE_KASSE.zusatzbeitrag)) / 100 / 2;
const anzahl2027 = BEKANNT_2027.length;

const faqs = [
  {
    q: "Wie hoch ist der durchschnittliche Zusatzbeitrag 2027?",
    a:
      ZUSATZBEITRAG_DURCHSCHNITT_2027 !== null
        ? `Das Bundesgesundheitsministerium hat den durchschnittlichen Zusatzbeitrag 2027 auf ${pct(ZUSATZBEITRAG_DURCHSCHNITT_2027)} festgelegt (2026: ${pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}). Er ist ein Rechenwert; Ihre Kasse erhebt ihren eigenen Satz.`
        : `Nach dem GKV-Schätzerkreis vom ${ZUSATZBEITRAG_2027_SCHAETZERKREIS.datum} rechnerisch unverändert ${pct(ZUSATZBEITRAG_2027_SCHAETZERKREIS.wert)} (2026: ${pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}). Amtlich gibt ihn das Bundesgesundheitsministerium bis zum 1. November 2026 bekannt (§ 242a SGB V). Er ist ein Rechenwert; Ihre Kasse beschließt ihren eigenen Satz im Dezember und kann darüber liegen.`,
  },
  {
    q: "Welche Krankenkassen erhöhen den Zusatzbeitrag 2027?",
    a:
      BEKANNT_2027.length > 0
        ? `Stand ${ZUSATZBEITRAG_2027_STAND}: ${ERHOEHER_2027.length === 0 ? "keine" : ERHOEHER_2027.map((k) => `${k.name} (${satzText(k)}, 2026: ${k.zusatzbeitrag.toLocaleString("de-DE", { minimumFractionDigits: 2 })} %)`).join(", ")}. Für ${BEKANNT_2027.length} von ${KRANKENKASSEN_2026.length} Kassen unserer Auswahl haben wir eine Angabe für 2027. ${SENKER_2027.length} senken ihren Satz: ${namen(SENKER_2027)}. Unverändert bleiben soll er bei: ${namen(UNVERAENDERT_2027)}. Verbindlich ist, was in der Tabelle als „steht fest“ markiert ist; „geplant“ heißt, dass noch kein Beschluss der Kasse veröffentlicht ist. Die letzten Sitzungen sind am 18. und 19. Dezember 2026.`
        : `Stand ${SEITEN_STAND} hat noch keine Kasse unserer Auswahl ihren Satz für 2027 beschlossen. Die Verwaltungsräte tagen meist im Dezember. Der Schätzerkreis hält rechnerisch einen Durchschnitt von ${pct(ZUSATZBEITRAG_2027_SCHAETZERKREIS.wert)} für ausreichend, jede Kasse kann aber darüber oder darunter liegen. Prognosen einzelner Kassen tragen wir nicht ein, nur beschlossene Sätze.`,
  },
  {
    q: "Wann veröffentlichen die Krankenkassen ihren Zusatzbeitrag 2027?",
    a: "Im Dezember, meist zwischen dem 15. und 19. Bis zum 18. Dezember 2026 haben unter anderem TK (2,69 %), BARMER (3,29 %), DAK (3,2 %), hkk (2,59 %) und AOK PLUS (3,38 %) beschlossen; als letzte große Kasse entscheidet am 19. Dezember die KKH. Wir tragen jeden Satz in die Tabelle ein, sobald die Kasse ihn veröffentlicht hat. Schätzungen zeigen wir nicht.",
  },
  {
    q: "Was kostet mich der Zusatzbeitrag?",
    a: `Sie zahlen die Hälfte des Zusatzbeitrags Ihrer Kasse auf Ihr Bruttogehalt bis zur Beitragsbemessungsgrenze (2026: ${formatEUR(bbgMonat2026)} im Monat). Bei ${formatEUR(BEISPIEL)} brutto und ${pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)} sind das ${formatEUR((BEISPIEL * DURCHSCHNITT_ZUSATZBEITRAG_2026) / 100 / 2)} im Monat. Jeder Zehntelprozentpunkt mehr kostet Sie bei diesem Gehalt 2 € im Monat.`,
  },
  {
    q: "Kann ich kündigen, wenn meine Kasse den Zusatzbeitrag erhöht?",
    a: "Ja. Erhöht die Kasse ihren Zusatzbeitrag, haben Sie ein Sonderkündigungsrecht bis zum Ende des Monats, in dem die Erhöhung wirksam wird (§ 175 Abs. 4 SGB V). Bei einer Erhöhung zum 1. Januar 2027 also bis zum 31. Januar 2027. Die Kasse muss Sie vorher schriftlich informieren. Die Kündigung wird zum Ende des übernächsten Monats wirksam, bis dahin zahlen Sie den höheren Satz.",
  },
  // Google Trends DE (7 Tage bis 17.12.2026): „kann man als rentner die krankenkasse
  // wechseln“ +150 %, „bis wann krankenkasse wechseln“ +50 %.
  {
    q: "Kann man als Rentner die Krankenkasse wechseln?",
    a: "Ja. Gesetzlich versicherte Rentner können unter denselben Bedingungen wechseln wie Beschäftigte, eine Altersgrenze gibt es nicht. Nach zwölf Monaten Mitgliedschaft geht das jederzeit zum Ende des übernächsten Monats, bei einer Beitragserhöhung auch früher. Gesundheitsfragen darf die neue Kasse nicht stellen. Der Zusatzbeitrag wird je zur Hälfte von Ihnen und der Rentenversicherung getragen.",
  },
  {
    q: "Bis wann muss ich die Krankenkasse wechseln?",
    a: "Einen Stichtag im Jahr gibt es nicht. Wer mindestens zwölf Monate bei seiner Kasse war und bis zum 31. Dezember 2026 den Antrag bei der neuen stellt, ist dort ab dem 1. März 2027 versichert, bei Antrag im Januar ab dem 1. April. Die Kündigung bei der alten Kasse übernimmt die neue. Nur das Sonderkündigungsrecht bei einer Erhöhung zum 1. Januar 2027 endet am 31. Januar 2027.",
  },
  {
    q: "Welche Krankenkasse ist 2027 am günstigsten?",
    a:
      anzahl2027 > 0
        ? `Nach den bisher bekannten Sätzen (Stand ${ZUSATZBEITRAG_2027_STAND}): ${RANG_2027.slice(0, 3).map((k) => `${k.name} mit ${satzText(k)}`).join(", ")}. Nicht jede Kasse ist in jedem Bundesland wählbar, und von ${KRANKENKASSEN_2026.length - RANG_2027.length} Kassen unserer Auswahl fehlt der Satz noch.`
        : `Das steht erst fest, wenn die Kassen ihre Sätze im Dezember veröffentlichen. 2026 war in unserer Auswahl die ${GUENSTIGSTE_KASSE.name} mit ${pct(GUENSTIGSTE_KASSE.zusatzbeitrag)} am günstigsten, die ${TEUERSTE_KASSE.name} mit ${pct(TEUERSTE_KASSE.zusatzbeitrag)} am teuersten.`,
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
      name: "Zusatzbeiträge der Krankenkassen 2026 und 2027",
      description:
        "Kassenindividuelle Zusatzbeiträge zur gesetzlichen Krankenversicherung 2026 und, sobald veröffentlicht, 2027 für AOK-Regionalkassen, TK, BARMER, DAK-Gesundheit, hkk, KNAPPSCHAFT und weitere Kassen.",
      temporalCoverage: "2026/2027",
      dateModified: SEITE.iso,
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
  { label: "§ 242 SGB V — Kassenindividueller Zusatzbeitrag", url: "https://www.gesetze-im-internet.de/sgb_5/__242.html" },
  { label: "§ 242a SGB V — Durchschnittlicher Zusatzbeitragssatz", url: "https://www.gesetze-im-internet.de/sgb_5/__242a.html" },
  { label: "§ 175 SGB V — Kassenwahl und Sonderkündigungsrecht", url: "https://www.gesetze-im-internet.de/sgb_5/__175.html" },
  { label: "GKV-Spitzenverband — Krankenkassenliste", url: "https://www.gkv-spitzenverband.de/service/krankenkassenliste/krankenkassen.jsp" },
  { label: ZUSATZBEITRAG_2027_FESTLEGUNG.quelleName, url: ZUSATZBEITRAG_2027_FESTLEGUNG.quelle },
  { label: BBG_2027_STATUS.quelleName, url: BBG_2027_STATUS.quelle },
];

export default function Zusatzbeitrag2027Page() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <nav className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium" aria-label="Brotkrumen">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Zusatzbeitrag 2027</span>
      </nav>

      <header className="mb-8 sm:mb-10">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-4">
          <HeartPulse size={14} /> Datenstand {ZUSATZBEITRAG_2027_STAND}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
          Zusatzbeitrag 2027: Alle Krankenkassen im Vergleich
        </h1>
        <p className="text-base sm:text-lg text-black/80 max-w-4xl leading-relaxed mb-4">
          {ZUSATZBEITRAG_DURCHSCHNITT_2027 !== null ? (
            <>
              Der durchschnittliche Zusatzbeitrag 2027 beträgt <strong>{pct(ZUSATZBEITRAG_DURCHSCHNITT_2027)}</strong> (2026:{" "}
              {pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}).
            </>
          ) : (
            <>
              Der durchschnittliche Zusatzbeitrag 2027 wird bis zum <strong>1. November 2026</strong> festgelegt, die Kassen
              beschließen ihre Sätze meist im Dezember.
            </>
          )}{" "}
          {anzahl2027 > 0
            ? `Für ${anzahl2027} von ${KRANKENKASSEN_2026.length} Kassen dieser Auswahl gibt es eine Angabe zu 2027: Bei ${BESCHLOSSEN_2027.length} steht der Satz fest, bei ${GEPLANT_2027.length} ist er geplant, aber noch nicht als Beschluss veröffentlicht. ${SENKER_2027.length} senken, ${ERHOEHT_TEXT}.`
            : "Die Kassen beschließen ihre eigenen Sätze meist im Dezember; bis dahin gelten die Sätze 2026:"}{" "}
          {RANG_2027.length > 0 && (
            <>
              Am günstigsten ist nach heutigem Stand die {RANG_2027[0].name} mit <strong>{satzText(RANG_2027[0])}</strong>.{" "}
            </>
          )}
          2026 reicht die Spanne von {pct(GUENSTIGSTE_KASSE.zusatzbeitrag)} ({GUENSTIGSTE_KASSE.name}) bis{" "}
          {pct(TEUERSTE_KASSE.zusatzbeitrag)} ({TEUERSTE_KASSE.name}); bei {formatEUR(BEISPIEL)} brutto macht das{" "}
          <strong>{formatEUR(spanneMonat)} im Monat</strong> aus.
        </p>
        <ReviewerByline updatedDisplay={SEITEN_STAND} />
      </header>

      <ZusatzbeitragVergleich kassen={KRANKENKASSEN_2026} bbgMonat2026={bbgMonat2026} bbgMonat2027={bbgMonat2027} />

      {/* Wer "tk zusatzbeitrag 2027" sucht, landet bei Google oft hier statt auf der
          Kassenseite (GSC 16.12.2026: 386 Impressionen, Pos. 10,7). Eigene Links mit
          genau diesem Ankertext zeigen, welche URL die Frage beantwortet. */}
      <section data-section="" id="kassen" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Zusatzbeitrag 2027 nach Krankenkasse</h2>
        <p className="text-sm sm:text-base text-black/70 mb-5 max-w-3xl">
          Auf jeder Kassenseite: der Satz 2027 mit Quelle, der Vergleich zu 2026 und was er bei Ihrem Gehalt netto ausmacht.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {[...KRANKENKASSEN_2026]
            .sort((a, b) => a.name.localeCompare(b.name, "de"))
            .map((k) => (
              <li key={k.slug}>
                <Link
                  href={`/krankenkasse/${k.slug}`}
                  className="flex h-full items-center justify-between gap-3 bg-[#FFFFFF] border border-black/[0.10] rounded-2xl px-4 py-3 hover:border-[#E60A1C]/40 transition-colors"
                >
                  <span className="text-sm font-semibold text-[#16181D]">{kurzName(k)} Zusatzbeitrag 2027</span>
                  <span className="text-xs font-mono text-black/60 text-right">{satzText(k) || "noch offen"}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <div className="mt-12">
        <Zusatzbeitrag2027Ausblick aufVergleichsseite />
      </div>

      <Section
        id="sonderkuendigung"
        title="Sonderkündigungsrecht bei Erhöhung"
        variant="card"
        prose
      >
        <p>
          Erhöht Ihre Kasse den Zusatzbeitrag, dürfen Sie außerordentlich kündigen, auch wenn Sie noch keine zwölf Monate Mitglied
          sind (§ 175 Abs. 4 SGB V). Die Frist läuft bis zum Ende des Monats, in dem die Erhöhung wirksam wird. Bei einer Erhöhung
          zum 1. Januar 2027 also bis zum <strong>31. Januar 2027</strong>. Die Kasse muss Sie spätestens einen Monat vorher
          schriftlich informieren und dabei auf das Sonderkündigungsrecht, den durchschnittlichen Zusatzbeitrag und die Übersicht
          des GKV-Spitzenverbands hinweisen.
        </p>
        <p>
          Praktisch kündigen Sie nicht selbst: Sie wählen die neue Kasse, und diese meldet den Wechsel der alten Kasse. Die
          Mitgliedschaft endet zum Ablauf des übernächsten Monats. Ohne Beitragserhöhung können Sie nach zwölf Monaten
          Mitgliedschaft mit derselben Frist wechseln. Für Ihren Arbeitgeber ändert sich nur die Kasse, an die er die Beiträge
          abführt.
        </p>
      </Section>

      <Section id="erklaerung" title="Was ist der Zusatzbeitrag?" variant="plain" prose>
        <p>
          Alle gesetzlichen Krankenkassen erheben denselben allgemeinen Beitragssatz von{" "}
          {ALLGEMEINER_BEITRAGSSATZ.toLocaleString("de-DE", { minimumFractionDigits: 1 })} % (§ 241 SGB V). Reicht das Geld nicht,
          verlangt jede Kasse zusätzlich einen eigenen Zusatzbeitrag (§ 242 SGB V). Beide Sätze teilen sich Arbeitnehmer und
          Arbeitgeber je zur Hälfte, Rentner und Rentenversicherung ebenso. Der durchschnittliche Zusatzbeitrag nach § 242a SGB V
          ist nur ein Rechenwert, etwa für Minijob-Pauschalen und Midijobs. Ihre Gehaltsabrechnung richtet sich nach dem Satz
          Ihrer Kasse.
        </p>
        <p>
          Beiträge fallen nur bis zur Beitragsbemessungsgrenze an: 2026 {formatEUR(bbgMonat2026)} im Monat, 2027{" "}
          {formatEUR(bbgMonat2027)}. Wer darüber verdient, zahlt 2027 also auch bei gleichem Satz mehr. Mehr dazu
          auf der Seite{" "}
          <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">Beitragsbemessungsgrenze 2027</Link>.
          Was der Zusatzbeitrag Ihrer Kasse für Ihr Netto bedeutet, rechnet der{" "}
          <Link href="/brutto-netto-rechner-krankenkasse" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner mit Krankenkasse</Link>;
          im{" "}
          <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner 2026/2027</Link>{" "}
          stellen Sie den Satz unter „Krankenkasse“ ein.
        </p>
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
          Kassensätze: öffentliche Satzungsangaben der Kassen, Auswahl von {KRANKENKASSEN_2026.length} Kassen (rund 95 gesetzliche
          Kassen insgesamt), Datenstand {ZUSATZBEITRAG_STAND}. Stand der Seite: {SEITEN_STAND}. Alle Angaben ohne Gewähr, keine
          Beratung.
        </p>
      </Section>
    </div>
  );
}
