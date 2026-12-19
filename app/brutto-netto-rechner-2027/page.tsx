import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, AlertCircle, SlidersHorizontal, Calculator as CalculatorIcon, LineChart, BookOpen, HelpCircle } from "lucide-react";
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
  calculateNetto,
} from "@/lib/taxCalculator";
import { pageImageUrl } from "@/lib/pageImage";
import { LEGISLATION_STATUS, LOHNSTEUER_AB_JANUAR_2027 } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { nettoFuerJahr, nettoJanuar2027, bruttoReihe, eurDe, eurDeSigned } from "@/lib/vergleich2027";

const STAND = pageStand("/brutto-netto-rechner-2027");

const eur = (n: number) => n.toLocaleString("de-DE");

/*
 * „Wie viel mehr Netto?“-Tabelle: Monatsbrutto 2.000–8.000 € in 500-€-Schritten,
 * je eine Tabelle für Steuerklasse I und III. Alle Werte aus der Engine
 * (lib/vergleich2027.ts → calculateNetto). Sozialabgaben 2027 und 2028 mit den
 * Beitragsbemessungsgrenzen der Rechengrößen-Verordnung 2027 (Kabinettsbeschluss; für 2028 gibt
 * es noch keine Werte) — dieselbe Zahl, die der Rechner mit „Sozialabgaben 2027:
 * Entwurf 2027“ zeigt.
 */
const MEHR_NETTO_ZEILEN = bruttoReihe(2000, 8000, 500).map((brutto) => {
  const zeile = (sk: 1 | 3) => {
    const n26 = nettoFuerJahr(brutto, 2026, { steuerklasse: sk }).nettoMonat;
    const n27 = nettoFuerJahr(brutto, 2027, { steuerklasse: sk, sv: "entwurf" }).nettoMonat;
    const n28 = nettoFuerJahr(brutto, 2028, { steuerklasse: sk, sv: "entwurf" }).nettoMonat;
    return { n26, n27, plus27: n27 - n26, n28, plus28: n28 - n26 };
  };
  return { brutto, sk1: zeile(1), sk3: zeile(3) };
});

function MehrNettoTabelle({ sk }: { sk: 1 | 3 }) {
  const roemisch = sk === 1 ? "I" : "III";
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[600px]">
        <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
          Steuerklasse {roemisch}: Netto pro Monat 2026, 2027 und 2028
        </caption>
        <thead>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-[11px] font-mono uppercase tracking-wider text-black/70">
            <th scope="col" className="py-2.5 px-3">Monatsbrutto</th>
            <th scope="col" className="py-2.5 px-3 text-right">Netto 2026</th>
            <th scope="col" className="py-2.5 px-3 text-right">Netto 2027</th>
            <th scope="col" className="py-2.5 px-3 text-right">+ € / Monat</th>
            <th scope="col" className="py-2.5 px-3 text-right border-l border-black/10">Netto 2028</th>
            <th scope="col" className="py-2.5 px-3 text-right">+ € / Monat (vs. 2026)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10 tabular-nums">
          {MEHR_NETTO_ZEILEN.map((z) => {
            const w = sk === 1 ? z.sk1 : z.sk3;
            return (
              <tr key={z.brutto}>
                <th scope="row" className="py-2.5 px-3 font-mono font-bold text-[#16181D] whitespace-nowrap">{eurDe(z.brutto)}</th>
                <td className="py-2.5 px-3 text-right font-mono whitespace-nowrap">{eurDe(w.n26)}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap">{eurDe(w.n27)}</td>
                <td className={`py-2.5 px-3 text-right font-mono whitespace-nowrap ${w.plus27 >= 0 ? "text-emerald-700" : "text-[#E60A1C]"}`}>{eurDeSigned(w.plus27)}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold whitespace-nowrap border-l border-black/10">{eurDe(w.n28)}</td>
                <td className={`py-2.5 px-3 text-right font-mono whitespace-nowrap ${w.plus28 >= 0 ? "text-emerald-700" : "text-[#E60A1C]"}`}>{eurDeSigned(w.plus28)}</td>
              </tr>
            );
          })}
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
// Die Beschreibung nennt den aktuellen Verfahrensschritt: Das Thema ist
// query-deserves-freshness, ein veralteter Stand im Snippet kostet Rankings
// (Absturz im September 2026). Der Verfahrensschritt kommt deshalb aus
// LEGISLATION_STATUS (lib/config2027.ts), nicht als fester Text.
const PAGE_TITLE = "Steuerreform 2027 Rechner: Wie viel mehr Netto bleibt?";
// Unter ~160 Zeichen halten, sonst schneidet Google genau den Verfahrensschritt ab.
const PAGE_DESCRIPTION = `Steuerreform 2027: Wie viel mehr Netto? Tabelle nach Gehalt. ${LEGISLATION_STATUS.meta}`;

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

const JANUAR_ZEILEN = [2000, 3000, 4000, 5000, 6000, 7000].map((brutto) => {
  const n26 = nettoFuerJahr(brutto, 2026).nettoMonat;
  const januar = nettoJanuar2027(brutto).netto;
  const reform = nettoFuerJahr(brutto, 2027, { sv: "entwurf" }).nettoMonat;
  return { brutto, n26, januar, reform };
});
const januar4000 = JANUAR_ZEILEN.find((z) => z.brutto === 4000)!;

const faqs = [
  {
    q: "Wann kommt die Steuerreform 2027?",
    a: `Geplant war sie zum 1. Januar 2027, beschlossen ist sie noch nicht. In den letzten Bundestagssitzungen des Jahres (16. bis 18. Dezember 2026) stand das Gesetz nicht auf der Tagesordnung, ein Termin für die 2./3. Lesung im Jahr 2027 ist noch nicht bekannt. Ein späterer Beschluss kann rückwirkend zum 1. Januar 2027 gelten. ${LOHNSTEUER_AB_JANUAR_2027.satz}.`,
  },
  {
    q: "Habe ich im Januar 2027 schon mehr Netto?",
    a: `Durch die Steuerreform noch nicht. Die Lohnsteuer bleibt vorerst wie 2026, die Sozialabgaben laufen schon nach den Werten 2027. Bei 4.000 € brutto in Steuerklasse I (kinderlos, ohne Kirchensteuer) sind das ${eurDe(januar4000.januar)} statt ${eurDe(januar4000.n26)} netto, also ${eurDeSigned(januar4000.januar - januar4000.n26)}. Nach dem Gesetzentwurf wären es ${eurDe(januar4000.reform)}.`,
  },
  {
    q: "Was bringt die Steuerreform 2027 netto?",
    a: `Nach dem Regierungsentwurf, den das Kabinett am 2. September 2026 beschlossen hat, sind es weniger, als die Debatte vermuten lässt: In Steuerklasse I bleiben bei 3.000 € brutto rund 8 € mehr Netto pro Monat, bei 5.000 € gut 10 € — das Maximum von etwa 19 € pro Monat wird bei knapp 8.100 € brutto erreicht. Kernstück sind der höhere Grundfreibetrag und der Arbeitnehmer-Pauschbetrag von ${eur(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} € auf ${eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €. Ab rund 23.000 € brutto im Monat kehrt sich der Effekt um, weil der Entwurf oben einen neuen Steuersatz von 47 % einführt.`,
  },
  {
    q: "Wie hoch ist der Grundfreibetrag 2027?",
    a: `Der Regierungsentwurf eines Einkommensteuerreformgesetzes 2027 sieht ${eur(GRUNDFREIBETRAG.entwurf2027)} € vor (§ 32a Absatz 1 Nummer 1 EStG), gegenüber ${eur(GRUNDFREIBETRAG.amtlich2026)} € im Jahr 2026. Ab dem Veranlagungszeitraum 2028 sollen es ${eur(GRUNDFREIBETRAG.stufe2028)} € sein. Beide Werte hat das Bundeskabinett am 2. September 2026 unverändert aus dem Referentenentwurf übernommen — sie sind aber noch nicht verkündet und können sich im parlamentarischen Verfahren ändern.`,
  },
  {
    q: "Warum rechnet dieser Rechner in Szenarien statt mit festen Werten?",
    a: "Weil auch ein Kabinettsbeschluss noch kein Gesetz ist. Die Zahlen für 2027 und 2028 stehen seit dem 2.09.2026 wörtlich im Regierungsentwurf — dieser Rechner verwendet sie deshalb direkt und schätzt nichts mehr. Bis zur Verkündung im Bundesgesetzblatt können sie sich im Bundestag oder im Bundesrat aber noch ändern. Deshalb steht „Ohne Reform“ als Untergrenze daneben: Sie sehen damit, wie viel im laufenden Verfahren überhaupt auf dem Spiel steht.",
  },
  {
    q: "Wie viel mehr Netto habe ich durch die Steuerreform 2027?",
    a: "Das hängt stark von Ihrem Bruttogehalt, Ihrer Steuerklasse und Ihrer Familiensituation ab. Familien mit Kindern profitieren zusätzlich vom höheren Kindergeld (267 € pro Kind ab 2027, 272 € ab 2028) und Kinderfreibetrag. Wichtig: Die steuerliche Entlastung kann teilweise durch steigende Sozialversicherungsbeiträge gemindert werden: Die Beitragsbemessungsgrenzen steigen zum 1. Januar 2027, und Kinderlose zahlen mehr für die Pflegeversicherung. Geben Sie Ihr Bruttogehalt oben ein und vergleichen Sie die Szenarien.",
  },
  {
    q: "Sind die Sozialabgaben 2027 schon berücksichtigt?",
    a: "Ja — und seit dem 20. November 2026 sind sie endgültig: Der Bundesrat hat der Sozialversicherungsrechengrößen-Verordnung 2027 an diesem Tag zugestimmt (Beitragsbemessungsgrenze Renten- und Arbeitslosenversicherung 8.850 € im Monat, Kranken- und Pflegeversicherung 6.375 € im Monat, Versicherungspflichtgrenze 7.012,50 €). Voreingestellt rechnet der Rechner die Sozialabgaben 2027 wie der Lohnsteuer-Programmablaufplan 2027, den das Bundesfinanzministerium am 8. Oktober 2026 im Entwurf veröffentlicht hat: mit diesen Grenzen und mit 0,9 statt 0,6 Punkten Pflegezuschlag für Kinderlose (Pflegeneuordnungsgesetz, vom Bundestag am 11. Dezember 2026 beschlossen, vom Bundesrat am 18. Dezember 2026 gebilligt). Die übrigen Sätze bleiben: Der durchschnittliche Zusatzbeitrag steht amtlich bei unveränderten 2,9 %, und der Rentenbeitrag bleibt nach dem Rentenversicherungsbericht 2027 voraussichtlich bei 18,6 %. Unter „Sozialabgaben 2027“ können Sie zum Vergleich auf den Stand 2026 umschalten. Die höheren Grenzen wirken erst ab 5.812,50 € brutto im Monat.",
  },
  {
    q: "Welche 2027-Werte stehen bereits fest?",
    a: "Fest stehen der Mindestlohn von 14,60 € pro Stunde, die Minijob-Grenze von 633 €, die Beitragsbemessungsgrenzen (6.375 € im Monat für Kranken- und Pflegeversicherung, 8.850 € für Renten- und Arbeitslosenversicherung) und der durchschnittliche Zusatzbeitrag von 2,9 %. Noch nicht beschlossen ist die Steuerreform: Grundfreibetrag, Tarif, Arbeitnehmer-Pauschbetrag und Kindergeld stehen bisher nur im Regierungsentwurf.",
  },
  {
    q: "Wie funktioniert der Steuerreform-Rechner 2027?",
    a: "Bruttogehalt eingeben, Steuerklasse wählen — der Rechner steht bereits auf dem Steuerjahr 2027. Mit „Entwurf 2027“, „Stufe 2028“ und „Ohne Reform“ vergleichen Sie, was die Reform bei Ihrem Gehalt ändert. Den umgekehrten Weg rechnet der Netto-zu-Brutto-Rechner, ebenfalls für 2027.",
  },
  {
    q: "Wer verliert durch die Steuerreform 2027?",
    a: "Sehr hohe Einkommen. Der Entwurf senkt die Grenze für die Reichensteuer von 45 % von 277.826 € auf 250.000 € zu versteuerndes Einkommen und führt darüber ab 280.000 € einen neuen Satz von 47 % ein. In Steuerklasse I kippt der Effekt bei rund 23.000 € Bruttogehalt im Monat ins Minus. Unabhängig vom Gehalt trifft die Gegenfinanzierung außerdem zwei Gruppen: Der Steuerabzug für Handwerkerleistungen sinkt von 20 % auf 15 % und der Höchstbetrag von 1.200 € auf 900 €, und die Minijob-Pauschsteuer steigt von 2 % auf 5 %.",
  },
  {
    q: "Was ist das EStRefG 2027?",
    a: "Das Einkommensteuerreformgesetz 2027 ist das Gesetzesvorhaben, mit dem die Bundesregierung den Einkommensteuertarif reformieren will. Das Bundesfinanzministerium hat den Referentenentwurf am 18. August 2026 vorgelegt; das Bundeskabinett hat den Regierungsentwurf am 2. September 2026 beschlossen. Seit dem 28. September 2026 liegt er dem Bundestag als Drucksache 21/8235 vor. Am 8. Oktober 2026 hat ihn der Bundestag in erster Lesung beraten und an den Finanzausschuss überwiesen, der ihn federführend berät; am 16. Oktober 2026 hat der Bundesrat Stellung genommen, ohne Tarif oder Grundfreibetrag in Frage zu stellen. Die öffentliche Anhörung im Finanzausschuss fand am 4. November 2026 statt; die 2./3. Lesung im Bundestag steht aus und ist für 2026 nicht mehr angesetzt. Artikel 1 fasst § 32a Absatz 1 EStG für den Veranlagungszeitraum 2027 neu, Artikel 2 für 2028. Enthalten sind außerdem ein höherer Arbeitnehmer-Pauschbetrag, höheres Kindergeld, höhere Kinderfreibeträge sowie Gegenfinanzierungsmaßnahmen.",
  },
  {
    q: "Gilt dieser Rechner auch für Österreich?",
    a: "Nein. Dieser Brutto Netto Rechner bildet ausschließlich das deutsche Lohnsteuer- und Sozialversicherungsrecht ab (§ 32a EStG, SGB IV/V). Für Österreich gelten ein anderer Einkommensteuertarif, andere Beitragssätze sowie zusätzlich AK-Umlage und Sonderzahlungsbesteuerung — die Ergebnisse wären dort nicht übertragbar.",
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
          Steuerreform <span className="text-gradient-accent">2027</span> Rechner — so viel mehr
          Netto bringt der Entwurf
        </h1>
        <p className="text-base sm:text-xl text-black/80 w-full max-w-4xl leading-relaxed">
          Rechnet mit dem Gesetzentwurf im Bundestag (Drucksache 21/8235): Grundfreibetrag{" "}
          {eur(GRUNDFREIBETRAG.entwurf2027)} €, Arbeitnehmer-Pauschbetrag{" "}
          {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €. Brutto eingeben und „Entwurf 2027“, „Stufe 2028“ und
          „Ohne Reform“ direkt vergleichen.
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
        <Calculator initialJahr={2027} standDisplay={null} />
      </div>

      {/* Direkt unter dem Rechner: die Tabelle zur Suche
          „steuerreform 2027 wieviel mehr netto tabelle“. */}
      <Section
        id="tabelle"
        eyebrow="Tabelle"
        eyebrowIcon={LineChart}
        title="Steuerreform 2027: Wie viel mehr Netto? Tabelle nach Gehalt"
        intro="Netto pro Monat, kinderlos, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %. 2027 und 2028 nach dem Regierungsentwurf (vorläufig)."
      >
        <div className="space-y-6">
          <MehrNettoTabelle sk={1} />
          <MehrNettoTabelle sk={3} />
        </div>
        <p className="text-xs text-black/55 mt-3 leading-relaxed">
          „+ € / Monat“ = Netto 2027 bzw. 2028 minus Netto 2026. Lohnsteuer 2027 nach Artikel 1, 2028 nach Artikel 2 des
          Regierungsentwurfs ({LEGISLATION_STATUS.drucksache}, Entwurf). Sozialabgaben 2027 mit den
          Beitragsbemessungsgrenzen der Rechengrößen-Verordnung 2027 (vom Bundesrat am 20.11.2026 beschlossen) und 0,9 % Pflegezuschlag für Kinderlose, sonst Beitragssätze wie 2026 — wie im PAP-2027-Entwurf des BMF; für 2028
          sind noch keine Werte festgelegt, angenommen sind die Werte 2027. Deshalb wird das Plus oberhalb der
          Beitragsbemessungsgrenze 2026 (5.812,50 € brutto) kleiner oder negativ. Die Steuerreform ist noch nicht beschlossen.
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
          ). Die Sozialabgaben rechnet Ihr Arbeitgeber dagegen schon mit den Werten 2027. So sieht das in Steuerklasse I aus:
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[520px]">
            <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
              Netto pro Monat: Dezember 2026, Januar 2027 und nach der Reform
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
        <p className="text-xs text-black/55">
          Kinderlos, ohne Kirchensteuer, Zusatzbeitrag 2,9 % in beiden Jahren. Im Januar kommen der höhere Pflegezuschlag für
          Kinderlose (0,9 statt 0,6 Punkte; seit 18. Dezember 2026 beschlossen) und die neuen Beitragsbemessungsgrenzen dazu. Ändert Ihre Kasse ihren{" "}
          <Link href="/zusatzbeitrag-2027" className="text-[#E60A1C] font-semibold hover:underline">Zusatzbeitrag 2027</Link>,
          verschiebt sich das Netto zusätzlich.
        </p>
      </Section>

      <Section eyebrow="So wird gerechnet" eyebrowIcon={CalculatorIcon} title="Worauf dieser Rechner 2027 basiert" prose>
        <p>
          Am 2. September 2026 hat das Bundeskabinett den{" "}
          <strong className="text-[#16181D] font-semibold">Regierungsentwurf eines Einkommensteuerreformgesetzes 2027</strong>{" "}
          beschlossen. Er fasst § 32a EStG für 2027 und 2028 komplett neu — dieser{" "}
          <strong className="text-[#16181D] font-semibold">Steuerreform-Rechner</strong> rechnet
          mit genau diesen Zahlen statt mit Schätzungen: Grundfreibetrag{" "}
          {eur(GRUNDFREIBETRAG.entwurf2027)} €, Arbeitnehmer-Pauschbetrag{" "}
          {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} € und oben ein neuer Spitzensatz von 47 %.
          Seit dem 28. September 2026 liegt der Entwurf dem Bundestag als Drucksache 21/8235 vor; nach
          der ersten Lesung am 8. Oktober 2026 berät ihn jetzt der Finanzausschuss (Anhörung am 4. November 2026 war öffentlich). Verkündet ist das Gesetz noch nicht —
          Bundestag und Bundesrat müssen noch zustimmen, deshalb steht „Ohne Reform“ weiter als
          Untergrenze daneben. Ihr reguläres Netto für 2026 und 2027 ohne Szenarien rechnet der{" "}
          <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">
            Brutto Netto Rechner 2026/2027
          </Link>{" "}
          auf der Startseite.
        </p>
        <div className="flex items-start gap-3 sm:gap-4 bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 sm:p-6">
        <SlidersHorizontal size={22} className="text-[#E60A1C] flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#16181D] font-bold">So lesen Sie die Szenarien:</strong>{" "}
          „Entwurf 2027“ rechnet mit Artikel 1 des Regierungsentwurfs — Grundfreibetrag{" "}
          {eur(GRUNDFREIBETRAG.entwurf2027)} €, wirksam ab dem 1.1.2027. „Stufe 2028“ ist die
          zweite Stufe desselben Entwurfs (Artikel 2, Grundfreibetrag{" "}
          {eur(GRUNDFREIBETRAG.stufe2028)} €). „Ohne Reform“ bleibt Ihre Untergrenze für den Fall,
          dass das Verfahren scheitert — auch ein Kabinettsbeschluss ist noch kein Gesetz. Der Abstand
          zwischen „Ohne Reform“ und „Entwurf 2027“ ist genau das, was im laufenden Verfahren auf
          dem Spiel steht; der Status dazu steht direkt darunter.
        </p>
        </div>
      </Section>

      {/*
        Zwei Diagramme statt einer weiteren Zahlenkolonne: Die erste Kurve
        beantwortet die eigentliche Suchfrage („wie viel mehr Netto bei meinem
        Gehalt?“) über den gesamten Gehaltsbereich auf einmal, die zweite zeigt
        die Tarifänderung, aus der sie folgt. Beide werden serverseitig aus der
        Rechen-Engine erzeugt.
      */}
      <Section
        eyebrow="Grafik"
        eyebrowIcon={LineChart}
        title="Was der Entwurf für Ihr Netto bedeutet"
        intro="Beide Kurven rechnet die Engine dieses Rechners aus dem Gesetzentwurf — über den gesamten Gehaltsbereich statt nur für einen Beispielwert."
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
        Der zweite Baustein des Jahres 2027, die Sozialabgaben, steht schon fest:{" "}
        <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">
          die Beitragsbemessungsgrenzen 2027
        </Link>{" "}
        steigen auf 6.375 € (Kranken- und Pflegeversicherung) und 8.850 € im Monat (Rente und
        Arbeitslosenversicherung); der Bundesrat hat der Verordnung am 20. November 2026 zugestimmt. Der Rechner oben rechnet 2027 voreingestellt damit und mit 0,9 statt 0,6 Punkten
        Pflegezuschlag für Kinderlose — so wie der Lohnsteuer-Programmablaufplan 2027 im Entwurf des BMF. Unter
        „Sozialabgaben 2027“ können Sie zum Vergleich auf den Stand 2026 umschalten. Was zusätzlich höhere Beitragssätze kosten würden, zeigt der{" "}
        <Link href="/sozialabgaben-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">
          Sozialabgaben-Rechner 2027
        </Link>
        .
      </p>
      </Section>

      {/* Steuerreform 2027 content section — targets "steuerreform 2027 rechner" cluster */}
      <Section id="aenderungen" variant="muted" eyebrow="Überblick" eyebrowIcon={BookOpen} title="Steuerreform 2027: Das ändert sich beim Netto" prose>
          <p>
            Die <strong className="text-[#16181D] font-semibold">Steuerreform 2027</strong> soll die
            sogenannte kalte Progression ausgleichen — also die schleichende Mehrbelastung, wenn
            Gehaltssteigerungen nur die Inflation ausgleichen, aber dennoch in einen höheren
            Steuersatz führen. Mit dem <strong className="text-[#16181D] font-semibold">Steuerreform 2027 Rechner</strong>{" "}
            auf dieser Seite berechnen Sie den Effekt für Ihr persönliches Gehalt.
          </p>
          <ul className="space-y-3">
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Grundfreibetrag {eur(GRUNDFREIBETRAG.entwurf2027)} €</strong> ab 2027 und {eur(GRUNDFREIBETRAG.stufe2028)} € ab 2028 (2026: {eur(GRUNDFREIBETRAG.amtlich2026)} €): Ein größerer Teil des Einkommens bleibt steuerfrei — das Netto-Plus, das alle Steuerklassen erreicht.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Arbeitnehmer-Pauschbetrag steigt auf {eur(ARBEITNEHMER_PAUSCHBETRAG.reform)} €</strong> (von {eur(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} €): Wirkt wie eine Erhöhung des Freibetrags und senkt das zu versteuernde Einkommen direkt.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Kindergeld {eur(KINDERGELD.entwurf2027)} € ab 2027</strong> und {eur(KINDERGELD.stufe2028)} € ab 2028, Kinderfreibetrag je Elternteil {eur(KINDERFREIBETRAG.entwurf2027)} € beziehungsweise {eur(KINDERFREIBETRAG.stufe2028)} €: Zusätzliche Entlastung für Familien — ob Kindergeld oder Freibetrag für Sie mehr bringt, zeigt der <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld-Rechner 2027</Link>.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Abgeflachte zweite Progressionszone:</strong> Der Spitzensteuersatz von 42 % greift erst ab 70.601 € statt ab 69.879 € zu versteuerndem Einkommen — davon profitieren vor allem mittlere Einkommen.</span>
            </li>
            <li className="flex gap-3">
              <span className="text-[#E60A1C] font-bold">›</span>
              <span><strong className="text-[#16181D]">Gegenfinanzierung im selben Entwurf:</strong> Die Reichensteuer von 45 % greift künftig ab 250.000 € statt ab 277.826 €, darüber kommt ein neuer Satz von 47 % ab 280.000 €. Der Abzug für Handwerkerleistungen sinkt von 20 auf 15 % und höchstens 900 €, die Minijob-Pauschsteuer steigt von 2 auf 5 %. Für sehr hohe Einkommen ist die Reform deshalb unter dem Strich eine Mehrbelastung.</span>
            </li>
          </ul>
          <p>
            Wie viel mehr Netto vom Brutto Sie 2027 konkret haben, hängt von Ihrem Gehalt und Ihrer
            Steuerklasse ab. Schalten Sie im Rechner auf das Steuerjahr 2027 und vergleichen Sie die Szenarien mit dem
            geltenden Recht 2026; den umgekehrten Weg rechnet der{" "}
            <Link href="/rechner/netto-zu-brutto?jahr=2027" className="text-[#E60A1C] font-semibold hover:underline">
              Netto-zu-Brutto-Rechner
            </Link>{" "}
            ebenfalls für 2027. Den aktuellen Vergleichswert
            für dieses Jahr finden Sie im{" "}
            <Link href="/brutto-netto-rechner-2026" className="text-[#E60A1C] font-semibold hover:underline">
              Brutto Netto Rechner 2026
            </Link>
            ; die Jahressteuer auf Ihr zu versteuerndes Einkommen 2026, 2027 und 2028 im{" "}
            <Link href="/einkommensteuer-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Einkommensteuer-Rechner 2027
            </Link>
            ; den bereits beschlossenen Stundenlohn ab 2027 im{" "}
            <Link href="/mindestlohn" className="text-[#E60A1C] font-semibold hover:underline">
              Mindestlohn-Rechner
            </Link>
            .
          </p>
          <p className="text-xs text-black/50">
            Hinweis: Die genannten Werte stammen aus dem Gesetzentwurf der Bundesregierung
            (BT-Drucksache 21/8235 vom 28.09.2026). Verbindlich werden sie erst mit der Verkündung —
            im parlamentarischen Verfahren können sie sich noch ändern. Die volle Entlastung wirkt
            ab 2028.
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
