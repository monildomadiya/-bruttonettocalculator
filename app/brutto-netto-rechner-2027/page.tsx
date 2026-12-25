import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, SlidersHorizontal, Calculator as CalculatorIcon, LineChart, BookOpen, HelpCircle } from "lucide-react";
import Calculator from "@/components/Calculator";
import Reform2027Status from "@/components/Reform2027Status";
import TableOfContents from "@/components/TableOfContents";
import Section from "@/components/ui/Section";
import EntlastungsKurve from "@/components/charts/EntlastungsKurve";
import TarifKurve from "@/components/charts/TarifKurve";
import {
  GRUNDFREIBETRAG,
  ARBEITNEHMER_PAUSCHBETRAG,
  KINDERGELD,
  KINDERFREIBETRAG,
  ENTWURF,
} from "@/lib/taxCalculator";
import { pageImageUrl } from "@/lib/pageImage";
import { LEGISLATION_STATUS, LOHNSTEUER_AB_JANUAR_2027 } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { nettoFuerJahr, nettoJanuar2027, reformEntlastung, bruttoReihe, eurDe, eurDeSigned } from "@/lib/vergleich2027";

const STAND = pageStand("/brutto-netto-rechner-2027");

const eur = (n: number) => n.toLocaleString("de-DE");

/*
 * „Wie viel mehr Netto?“-Tabelle: was die Reform im Monat bringt, Steuerklasse I
 * und III, 2027 und 2028. Nur die Steuer (`reformEntlastung`); was auf der
 * Abrechnung steht, zeigt die Januar-Tabelle darunter. Alle Werte aus der Engine.
 */
const plus = (brutto: number, jahr: 2027 | 2028 = 2027, steuerklasse: 1 | 3 = 1) => reformEntlastung(brutto, jahr, { steuerklasse });
const ENTLASTUNG_ZEILEN = [1500, ...bruttoReihe(2000, 8000, 500), 10000, 15000, 25000].map((brutto) => ({
  brutto,
  werte: [plus(brutto), plus(brutto, 2028), plus(brutto, 2027, 3), plus(brutto, 2028, 3)],
}));

function MehrNettoTabelle() {
  const kopf = "py-2 px-2 sm:px-3 text-right font-semibold";
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs sm:text-base tabular-nums">
        <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
          Mehr Netto pro Monat durch die Steuerreform (Gesetzentwurf)
        </caption>
        <thead className="text-xs text-black/70">
          <tr className="bg-[#F1F3F5]">
            <th scope="col" rowSpan={2} className="py-2 px-2 sm:px-3 font-semibold align-bottom">Brutto</th>
            <th scope="colgroup" colSpan={2} className="pt-2 px-2 sm:px-3 text-right font-bold text-[#16181D]">Steuerklasse I</th>
            <th scope="colgroup" colSpan={2} className="pt-2 px-2 sm:px-3 text-right font-bold text-[#16181D] border-l border-black/10">Steuerklasse III</th>
          </tr>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10]">
            <th scope="col" className={kopf}>2027</th>
            <th scope="col" className={kopf}>ab 2028</th>
            <th scope="col" className={`${kopf} border-l border-black/10`}>2027</th>
            <th scope="col" className={kopf}>ab 2028</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10">
          {ENTLASTUNG_ZEILEN.map((z) => (
            <tr key={z.brutto}>
              <th scope="row" className="py-2.5 px-2 sm:px-3 font-mono font-bold text-[#16181D] whitespace-nowrap">{eur(z.brutto)} €</th>
              {z.werte.map((w, i) => (
                <td
                  key={i}
                  className={`py-2.5 px-2 sm:px-3 text-right font-mono whitespace-nowrap ${i === 2 ? "border-l border-black/10" : ""} ${w >= 0.005 ? "text-emerald-700" : w <= -0.005 ? "text-[#C40818]" : "text-black/60"}`}
                >
                  {eurDeSigned(w)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Suchintention dieser Seite: die REFORM-Frage („Steuerreform 2027 Rechner“,
// „wie viel mehr Netto 2027“). Die Kopfsuche „brutto netto rechner 2027“ gehört
// der Startseite — sie stand dort am 23.–29.9.2026 auf Pos. 1,9. Als Titel, H1
// und Startseiten-Chip hier ebenfalls exakt „Brutto Netto Rechner 2027“ lauteten,
// wählte Google ab Oktober diese Seite statt der Startseite (4.10.: #3 statt #1–2,
// Startseite auf #13). Deshalb hier keinen Exact-Match-Titel und keine
// Exact-Match-Ankertexte auf diese URL — siehe auch app/page.tsx.
//
// Die Beschreibung beantwortet die Suchfrage mit Beträgen aus der Engine und sagt,
// dass das Gesetz aussteht: Ein veralteter Stand im Snippet kostet bei diesem
// Thema Rankings (Absturz im September 2026). Nach dem Beschluss hier anpassen.
const PAGE_TITLE = "Steuerreform 2027 Rechner: Wie viel mehr Netto bleibt?";
// Unter ~160 Zeichen halten.
const PAGE_DESCRIPTION = `Wie viel mehr Netto bringt die Steuerreform 2027? Bei 3.000 € brutto rund ${Math.round(plus(3000))} € im Monat, bei 5.000 € ${Math.round(plus(5000))} €. Rechner und Tabelle, Gesetz noch nicht beschlossen.`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description:
    PAGE_DESCRIPTION,
  keywords: [
    "steuerreform 2027 rechner",
    "steuerreform rechner 2027",
    "steuerreform 2027",
    "brutto netto rechner 2027 steuerreform",
    "steuerentlastung 2027 rechner",
    "einkommensteuer 2027 rechner",
    "steuerreform 2027 netto",
    "steuer rechner 2027",
    "grundfreibetrag 2027",
    "grundfreibetrag 12900",
    "kindergeld 2027",
    "kindergeld 272 euro",
    "einkommensteuer reform 2027",
    "wie viel mehr netto 2027",
    "mehr netto vom brutto 2027",
    "kinderfreibetrag 2027",
    "arbeitnehmerpauschbetrag 2027",
    "mindestlohn 2027",
    "steuerreform 2027 stand",
    "estrefg 2027",
    "referentenentwurf steuerreform 2027",
    "einkommensteuerreformgesetz 2027",
    "grundfreibetrag 12564",
    "spitzensteuersatz 47 prozent",
    "reichensteuer 250000",
    "steuerreform 2028",
    "grundfreibetrag 2028",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/brutto-netto-rechner-2027" },
  openGraph: {
    images: [pageImageUrl("/brutto-netto-rechner-2027")],
    title: PAGE_TITLE,
    description:
      PAGE_DESCRIPTION,
    url: "https://bruttonettocalculator.com/brutto-netto-rechner-2027",
    locale: "de_DE",
    type: "website",
  },
};

const JANUAR_ZEILEN = [2000, 3000, 4000, 5000, 6000, 7000, 8000].map((brutto) => {
  const n26 = nettoFuerJahr(brutto, 2026).nettoMonat;
  const januar = nettoJanuar2027(brutto).netto;
  const reform = nettoFuerJahr(brutto, 2027).nettoMonat;
  return { brutto, n26, januar, reform };
});
const januar4000 = JANUAR_ZEILEN.find((z) => z.brutto === 4000)!;

const faqs = [
  {
    q: "Wie viel mehr Netto bringt die Steuerreform 2027?",
    a: `Nach dem Gesetzentwurf in Steuerklasse I ${eurDe(plus(3000))} im Monat bei 3.000 € brutto und ${eurDe(plus(5000))} bei 5.000 €. Mehr als rund ${Math.ceil(plus(9000))} € im Monat werden es in dieser Klasse 2027 nicht. Ab 2028 wären es ${eurDe(plus(3000, 2028))} und ${eurDe(plus(5000, 2028))}. Dazu soll das Kindergeld von ${KINDERGELD.amtlich2026} auf ${KINDERGELD.entwurf2027} € je Kind steigen, 2028 auf ${KINDERGELD.stufe2028} €. Gerechnet ist ohne Kirchensteuer und nur die Steuer; die höheren Sozialabgaben 2027 zehren einen Teil wieder auf.`,
  },
  {
    q: "Wann kommt die Steuerreform 2027?",
    a: `Geplant war sie zum 1. Januar 2027, beschlossen ist sie noch nicht. In den letzten Bundestagssitzungen des Jahres (16. bis 18. Dezember 2026) stand das Gesetz nicht auf der Tagesordnung, ein Termin für die 2./3. Lesung ist nicht bekannt. Ein späterer Beschluss kann rückwirkend zum 1. Januar 2027 gelten. ${LOHNSTEUER_AB_JANUAR_2027.satz}.`,
  },
  {
    q: "Habe ich im Januar 2027 schon mehr Netto?",
    a: `Durch die Steuerreform noch nicht. Die Lohnsteuer bleibt vorerst wie 2026, die Sozialabgaben laufen schon nach den Werten 2027. Bei 4.000 € brutto in Steuerklasse I (kinderlos, ohne Kirchensteuer) bleiben ${eurDe(januar4000.januar)} statt ${eurDe(januar4000.n26)} netto, also ${eurDe(Math.abs(januar4000.januar - januar4000.n26))} weniger. Nach dem Gesetzentwurf wären es ${eurDe(januar4000.reform)}.`,
  },
  {
    q: "Wie hoch ist der Grundfreibetrag 2027?",
    a: `Ab Januar 2027 gilt vorerst weiter der Wert von 2026: ${eur(GRUNDFREIBETRAG.amtlich2026)} €. Mit der Steuerreform soll er auf ${eur(GRUNDFREIBETRAG.entwurf2027)} € steigen und 2028 auf ${eur(GRUNDFREIBETRAG.stufe2028)} €, für Ehepaare jeweils auf das Doppelte.`,
  },
  {
    q: "Wie funktioniert der Steuerreform-Rechner 2027?",
    a: "Bruttogehalt eingeben und Steuerklasse wählen. Der Rechner steht auf „Mit Reform“ und zeigt unter dem Ergebnis Ihr Netto 2026, ab Januar 2027 und mit der Reform. Mit den Knöpfen „Ab Januar“ und „Stufe 2028“ wechseln Sie die Steuerregeln. Die Zahlen der Reform stammen aus dem Gesetzentwurf und können sich bis zum Beschluss noch ändern.",
  },
  {
    q: "Sind die höheren Sozialabgaben 2027 eingerechnet?",
    a: "Im Rechner und in der Tabelle für Januar ja: Beitragsbemessungsgrenzen von 6.375 € (Kranken- und Pflegeversicherung) und 8.850 € (Renten- und Arbeitslosenversicherung) im Monat, 0,9 % Pflegezuschlag für Kinderlose und 18,6 % Rentenbeitrag. Diese Werte sind beschlossen. Beim Zusatzbeitrag ist der Durchschnitt von 2,9 % voreingestellt, Sie können Ihre Krankenkasse auswählen. Für 2028 gibt es noch keine Werte, dort rechnet er mit denen von 2027.",
  },
  {
    q: "Welche Werte für 2027 stehen bereits fest?",
    a: "Der Mindestlohn von 14,60 € pro Stunde, die Minijob-Grenze von 633 €, die Beitragsbemessungsgrenzen (6.375 € und 8.850 € im Monat), der durchschnittliche Zusatzbeitrag von 2,9 % und der höhere Pflegezuschlag für Kinderlose. Nicht beschlossen ist die Steuerreform: Grundfreibetrag, Steuertarif, Arbeitnehmer-Pauschbetrag und Kindergeld stehen bisher nur im Gesetzentwurf.",
  },
  {
    q: "Wer zahlt durch die Steuerreform 2027 mehr?",
    a: "Menschen mit sehr hohem Einkommen. Die 45 % sollen schon ab 250.000 € zu versteuerndem Einkommen gelten (bisher 277.826 €), ab 280.000 € kommt ein neuer Satz von 47 % dazu. In Steuerklasse I bleibt dadurch ab rund 23.000 € brutto im Monat weniger netto. Außerdem soll der Steuerabzug für Handwerkerleistungen von 20 auf 15 % und höchstens 900 € sinken und die Pauschsteuer für Minijobs von 2 auf 5 % steigen.",
  },
  {
    q: "Was ist das EStRefG 2027?",
    a: "Das Einkommensteuerreformgesetz 2027, mit dem die Bundesregierung den Steuertarif ändern will. Das Kabinett hat den Entwurf am 2. September 2026 beschlossen, seit dem 28. September liegt er dem Bundestag als Drucksache 21/8235 vor. Die erste Lesung war am 8. Oktober, der Bundesrat hat am 16. Oktober Stellung genommen, die Anhörung im Finanzausschuss war am 4. November. Artikel 1 regelt den Tarif für 2027, Artikel 2 den für 2028.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: PAGE_TITLE,
  url: "https://bruttonettocalculator.com/brutto-netto-rechner-2027",
  inLanguage: "de-DE",
  dateModified: STAND.iso,
  description:
    PAGE_DESCRIPTION,
  about: { "@type": "Thing", name: "Einkommensteuerreform 2027 (Deutschland)" },
  citation: {
    "@type": "Legislation",
    name: "Regierungsentwurf eines Einkommensteuerreformgesetzes 2027 (EStRefG 2027)",
    legislationJurisdiction: "Deutschland",
    legislationDate: ENTWURF.stand,
    url: ENTWURF.quelle,
  },
  spatialCoverage: { "@type": "Country", name: "Deutschland" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Steuerreform-Rechner 2027", item: "https://bruttonettocalculator.com/brutto-netto-rechner-2027" },
  ],
};

export default function Rechner2027Page() {
  return (
    <section className="w-full max-w-6xl mx-auto px-5 pt-6 sm:pt-20 pb-16 min-h-[80vh]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      {/* Mobil muss der Rechner im ersten Bildschirm beginnen: Über dem Rechner
          steht deshalb nur ein kurzer Lead, die ausführliche Einordnung folgt
          direkt unter dem Rechner (gleicher Text, nur tiefer). */}
      <div className="mb-4 sm:mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full">
            <Sparkles size={14} /> Im Bundestag · Drucksache 21/8235
          </span>
          <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-black/60 font-bold bg-black/[0.05] border border-black/10 px-4 py-1.5 rounded-full">
            <span aria-hidden="true">🇩🇪</span> Gilt für Deutschland
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#16181D] mb-3 sm:mb-4 tracking-tight">
          Steuerreform <span className="text-gradient-accent">2027</span> Rechner: So viel mehr
          Netto bringt der Entwurf
        </h1>
        <p className="text-base sm:text-xl text-black/80 w-full max-w-4xl leading-relaxed">
          Rechnet mit dem Gesetzentwurf im Bundestag (Drucksache 21/8235): Grundfreibetrag{" "}
          {eur(GRUNDFREIBETRAG.entwurf2027)} €, Arbeitnehmer-Pauschbetrag{" "}
          {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €. Geben Sie Ihr Brutto ein und vergleichen Sie Ihr Netto mit
          2026 und mit der Abrechnung ab Januar 2027.
        </p>
        <p className="mt-3 text-xs sm:text-sm text-black/60 font-medium">
          Aktualisiert am <time dateTime={STAND.iso}>{STAND.display}</time> · {LEGISLATION_STATUS.kopf}
        </p>
        <p className="mt-2 text-sm sm:text-base text-black/80">
          Nur Ihr normales Netto 2027 berechnen? →{" "}
          <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">
            Brutto Netto Rechner 2027
          </Link>
        </p>
      </div>

      <TableOfContents
        className="mb-4 sm:mb-8"
        items={[
          { id: "tabelle", label: "Tabelle nach Gehalt" },
          { id: "januar-2027", label: "Netto im Januar 2027" },
          { id: "entlastung", label: "Mehr Netto im Verlauf" },
          { id: "tarif", label: "Was sich am Tarif ändert" },
          { id: "reform-status-heading", label: "Stand der Reform" },
          { id: "bereits-fest", label: "Was 2027 schon feststeht" },
          { id: "aenderungen", label: "Die Änderungen im Überblick" },
          { id: "faq", label: "Häufige Fragen" },
        ]}
      />

      <div className="w-full max-w-6xl mx-auto mb-10 sm:mb-14">
        {/* standDisplay={null}: das einzige Datum der Seite steht unter der H1. */}
        <Calculator initialJahr={2027} initialSzenario="entwurf2027" jahresvergleich standDisplay={null} />
      </div>

      {/* Direkt unter dem Rechner: die Tabelle zur Suche
          „steuerreform 2027 wieviel mehr netto tabelle“. */}
      <Section
        id="tabelle"
        eyebrow="Tabelle"
        eyebrowIcon={LineChart}
        title="Steuerreform 2027: Wie viel mehr Netto? Tabelle nach Gehalt"
        intro={`Ein Lediger mit 3.000 € brutto hätte 2027 rund ${Math.round(plus(3000))} € mehr im Monat, bei 5.000 € wären es ${Math.round(plus(5000))} €. Die Tabelle zeigt nur die Wirkung der Steuer, ohne Kirchensteuer.`}
      >
        <MehrNettoTabelle />
        <p className="text-xs text-black/60 mt-3 leading-relaxed">
          Steuerklasse IV wie I. Grundlage: Artikel 1 (2027) und 2 (2028) des Gesetzentwurfs ({LEGISLATION_STATUS.drucksache}),
          verglichen mit dem Tarif 2026 bei gleichen Sozialabgaben und einem Zusatzbeitrag von 2,9 %. In Klasse III fällt bis
          etwa 2.700 € brutto keine Lohnsteuer an, deshalb ändert sich dort nichts.
        </p>
      </Section>

      <Section
        id="januar-2027"
        eyebrow="Abrechnung"
        eyebrowIcon={CalculatorIcon}
        title="Netto im Januar 2027: Lohnsteuer vorerst wie 2026"
        prose
      >
        <p>
          {LOHNSTEUER_AB_JANUAR_2027.satz} (
          <a href={LOHNSTEUER_AB_JANUAR_2027.quelle} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] font-semibold hover:underline">
            {LOHNSTEUER_AB_JANUAR_2027.quelleName}
          </a>
          ). Die Sozialabgaben rechnet Ihr Arbeitgeber schon mit den Werten 2027. So sieht das in Steuerklasse I aus:
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[520px]">
            <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
              Netto pro Monat: Dezember 2026, Januar 2027 und mit der Reform
            </caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-[11px] font-mono uppercase tracking-wider text-black/70">
                <th scope="col" className="py-2.5 px-3">Monatsbrutto</th>
                <th scope="col" className="py-2.5 px-3 text-right">Dez. 2026</th>
                <th scope="col" className="py-2.5 px-3 text-right">Jan. 2027</th>
                <th scope="col" className="py-2.5 px-3 text-right">Differenz</th>
                <th scope="col" className="py-2.5 px-3 text-right">Mit Reform</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {JANUAR_ZEILEN.map((z) => (
                <tr key={z.brutto}>
                  <th scope="row" className="py-2.5 px-3 font-mono font-bold text-[#16181D] whitespace-nowrap">{eurDe(z.brutto)}</th>
                  <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">{eurDe(z.n26)}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">{eurDe(z.januar)}</td>
                  <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">{eurDeSigned(z.januar - z.n26)}</td>
                  <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">{eurDe(z.reform)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Das Minus im Januar kommt vom höheren Pflegezuschlag für Kinderlose (0,9 statt 0,6 Punkte) und ab 5.812,50 € brutto
          von den neuen{" "}
          <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">Beitragsbemessungsgrenzen 2027</Link>.
          Mit der Reform steigt das Netto stärker, als die Tabelle oben zeigt, weil der neue Programmablaufplan auch die höheren
          Sozialabgaben steuerlich berücksichtigt. Diesen Teil bekämen Sie sonst über die Steuererklärung zurück.
        </p>
        <p className="text-xs text-black/60">
          Kinderlos, ohne Kirchensteuer, Zusatzbeitrag 2,9 % in beiden Jahren. Ändert Ihre Kasse ihren{" "}
          <Link href="/zusatzbeitrag-2027" className="text-[#E60A1C] font-semibold hover:underline">Zusatzbeitrag 2027</Link>,
          verschiebt sich das Netto zusätzlich.
        </p>
      </Section>

      <Section eyebrow="So wird gerechnet" eyebrowIcon={SlidersHorizontal} title="Was die drei Steuerregeln im Rechner bedeuten" prose>
        <ul className="space-y-3">
          <li>
            <strong className="text-[#16181D]">„Ab Januar“:</strong> So rechnen Arbeitgeber ab Januar 2027 ab, solange die Reform
            nicht beschlossen ist. Der Grundfreibetrag bleibt bei {eur(GRUNDFREIBETRAG.amtlich2026)} €.
          </li>
          <li>
            <strong className="text-[#16181D]">„Mit Reform“:</strong> die erste Stufe des Gesetzentwurfs mit{" "}
            {eur(GRUNDFREIBETRAG.entwurf2027)} € Grundfreibetrag und {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €
            Arbeitnehmer-Pauschbetrag. Sie soll für das ganze Jahr 2027 gelten.
          </li>
          <li>
            <strong className="text-[#16181D]">„Stufe 2028“:</strong> die zweite Stufe mit {eur(GRUNDFREIBETRAG.stufe2028)} €
            Grundfreibetrag. Für die Sozialabgaben 2028 gibt es noch keine Werte, angesetzt sind die von 2027.
          </li>
        </ul>
        <p>
          Ihr Netto ohne Reform finden Sie auch direkt im{" "}
          <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto Netto Rechner 2027</Link> auf der Startseite.
        </p>
      </Section>

      {/*
        Zwei Diagramme: Die erste Kurve beantwortet die eigentliche Suchfrage
        („wie viel mehr Netto bei meinem Gehalt?“) über den gesamten
        Gehaltsbereich, die zweite zeigt die Tarifänderung, aus der sie folgt.
        Beide werden serverseitig aus der Rechen-Engine erzeugt.
      */}
      <Section
        eyebrow="Grafik"
        eyebrowIcon={LineChart}
        title="Was der Entwurf für Ihr Netto bedeutet"
      >
        <div id="entlastung">
          <EntlastungsKurve />
        </div>
        <div id="tarif">
          <TarifKurve />
        </div>
      </Section>

      <Reform2027Status />

      <Section prose>
      <p>
        Die Sozialabgaben stehen anders als die Steuer schon fest:{" "}
        <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">
          Die Beitragsbemessungsgrenzen 2027
        </Link>{" "}
        steigen auf 6.375 € (Kranken- und Pflegeversicherung) und 8.850 € im Monat (Renten- und Arbeitslosenversicherung),
        Kinderlose zahlen 0,9 statt 0,6 Punkte Pflegezuschlag. Was das bei Ihrem Gehalt kostet, zeigt der{" "}
        <Link href="/sozialabgaben-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">
          Sozialabgaben-Rechner 2027
        </Link>
        .
      </p>
      </Section>

      {/* Steuerreform 2027 content section — targets "steuerreform 2027 rechner" cluster */}
      <Section id="aenderungen" variant="muted" eyebrow="Überblick" eyebrowIcon={BookOpen} title="Steuerreform 2027: Das ändert sich beim Netto" prose>
          <p>
            Die Steuerreform soll vor allem die kalte Progression ausgleichen: Ohne Anpassung führt ein Gehaltsplus, das nur die
            Inflation ausgleicht, in einen höheren Steuersatz. Das steht im Gesetzentwurf:
          </p>
          <ul className="space-y-3">
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Grundfreibetrag {eur(GRUNDFREIBETRAG.entwurf2027)} €</strong> ab 2027 und {eur(GRUNDFREIBETRAG.stufe2028)} € ab 2028 (2026: {eur(GRUNDFREIBETRAG.amtlich2026)} €): Ein größerer Teil des Einkommens bleibt steuerfrei.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Arbeitnehmer-Pauschbetrag steigt auf {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €</strong> (von {eur(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} €): Er wird vom Gehalt abgezogen, bevor die Steuer berechnet wird.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Kindergeld {eur(KINDERGELD.entwurf2027)} € ab 2027</strong> und {eur(KINDERGELD.stufe2028)} € ab 2028, Kinderfreibetrag je Elternteil {eur(KINDERFREIBETRAG.entwurf2027)} € beziehungsweise {eur(KINDERFREIBETRAG.stufe2028)} €: Ob Kindergeld oder Freibetrag für Sie mehr bringt, zeigt der <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld-Rechner 2027</Link>.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Spitzensteuersatz später:</strong> Die 42 % gelten erst ab 70.601 € statt ab 69.879 € zu versteuerndem Einkommen.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Zur Finanzierung:</strong> 45 % gelten schon ab 250.000 € statt ab 277.826 €, ab 280.000 € kommen 47 % dazu. Der Abzug für Handwerkerleistungen sinkt von 20 auf 15 % und höchstens 900 €, die Pauschsteuer für Minijobs steigt von 2 auf 5 %.</span>
            </li>
          </ul>
          <p>
            Die Jahressteuer auf Ihr zu versteuerndes Einkommen für 2026, 2027 und 2028 zeigt der{" "}
            <Link href="/einkommensteuer-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Einkommensteuer-Rechner 2027
            </Link>
            , das nötige Brutto für ein Wunschnetto der{" "}
            <Link href="/rechner/netto-zu-brutto" className="text-[#E60A1C] font-semibold hover:underline">
              Netto-zu-Brutto-Rechner
            </Link>
            . Mit den Regeln für dieses Jahr rechnet der{" "}
            <Link href="/brutto-netto-rechner-2026" className="text-[#E60A1C] font-semibold hover:underline">
              Brutto Netto Rechner 2026
            </Link>
            , den höheren Stundenlohn ab 2027 der{" "}
            <Link href="/mindestlohn" className="text-[#E60A1C] font-semibold hover:underline">
              Mindestlohn-Rechner
            </Link>
            .
          </p>
          <p className="text-xs text-black/50">
            Alle Werte stammen aus dem{" "}
            <a href={LEGISLATION_STATUS.quelle} target="_blank" rel="noopener noreferrer" className="underline">
              Gesetzentwurf der Bundesregierung
            </a>{" "}
            (BT-Drucksache 21/8235 vom 28.09.2026) und können sich bis zum Beschluss noch ändern.
          </p>
      </Section>

      {/* SEO Q&A section for 2027 long-tail queries */}
      <Section id="faq" variant="muted" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Steuerreform 2027">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 text-sm sm:text-base">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="font-bold text-[#16181D] text-base sm:text-lg mb-2">{faq.q}</h3>
              <p className="text-black/70 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </Section>
    </section>
  );
}
