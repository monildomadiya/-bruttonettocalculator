import type { Metadata } from "next";
import Link from "next/link";
import GrenzsteuersatzRechner from "./GrenzsteuersatzRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { ENTWURF, formatEUR } from "@/lib/taxCalculator";
import { TARIF_ECKWERTE, grenzsteuersatzRechnen, progressionsvorbehalt } from "@/lib/grenzsteuersatz";
import { pageImageUrl } from "@/lib/pageImage";
import { PAGE_LAST_UPDATED } from "@/lib/pageDates";

const PATH = "/grenzsteuersatz-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Grenzsteuersatz-Rechner 2027 & 2026 mit Tabelle";
const DESCRIPTION =
  "Grenzsteuersatz berechnen: Steuer auf den nächsten Euro, Durchschnittssteuersatz und Progressionsvorbehalt. Mit Tabelle nach geltendem Tarif und Entwurf 2027.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "grenzsteuersatz rechner", "grenzsteuersatz berechnen", "grenzsteuersatz tabelle 2026", "grenzsteuersatz 2027",
    "durchschnittssteuersatz berechnen", "progressionsvorbehalt rechner", "grenzsteuersatz splittingtabelle", "steuerprogression",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const ZVES = [15000, 20000, 25000, 30000, 40000, 50000, 60000, 70000, 80000, 100000, 150000, 260000, 300000];
const ZVE_PV = [20000, 30000, 40000, 60000];

export default function Page() {
  const e26 = TARIF_ECKWERTE[2026];
  const e27 = TARIF_ECKWERTE[2027];
  const g = (j: 2026 | 2027, z: number, s = false) => grenzsteuersatzRechnen(j, z, s);
  const bspPv = progressionsvorbehalt(2026, 30000, 10000, false);

  const faqs = [
    {
      q: "Was ist der Grenzsteuersatz?",
      a: `Der Steuersatz, mit dem der nächste verdiente Euro besteuert wird. Er steigt 2026 und vorerst auch 2027 von 14 % ab ${formatEUR(e26.gfb + 1)} zu versteuerndem Einkommen bis 42 % ab ${formatEUR(e26.e2 + 1)} und 45 % ab ${formatEUR(e26.top)}. Bei ${formatEUR(50000)} liegt er bei ${pct(g(2026, 50000).grenzPct)}.`,
    },
    {
      q: "Was ist der Unterschied zwischen Grenzsteuersatz und Durchschnittssteuersatz?",
      a: `Der Durchschnittssteuersatz ist die gesamte Steuer geteilt durch das Einkommen. Er ist immer niedriger, weil die ersten Euros steuerfrei oder niedrig besteuert sind. Bei ${formatEUR(50000)} zu versteuerndem Einkommen beträgt der Grenzsteuersatz ${pct(g(2026, 50000).grenzPct)} und der Durchschnittssteuersatz ${pct(g(2026, 50000).durchschnittPct)}.`,
    },
    {
      q: "Wofür brauche ich den Grenzsteuersatz?",
      a: "Für jede Frage nach dem nächsten Euro: Wie viel bleibt von einer Gehaltserhöhung, was bringen Werbungskosten in der Steuererklärung, lohnt sich die Entgeltumwandlung? 1.000 € zusätzliche Werbungskosten sparen bei 30 % Grenzsteuersatz rund 300 € Steuer.",
    },
    {
      q: "Wie ändert sich der Grenzsteuersatz 2027?",
      a: `Vorerst gar nicht: Bis der Bundestag die Steuerreform beschließt, gilt der Tarif 2026 weiter. Nach dem Regierungsentwurf zum ${ENTWURF.kurzname} steigt der Grundfreibetrag auf ${formatEUR(e27.gfb)}, die 42-%-Zone beginnt erst bei ${formatEUR(e27.e2 + 1)}. Neu: 45 % schon ab ${formatEUR(e27.top)} und 47 % ab ${formatEUR(e27.top2!)}. Für mittlere Einkommen sinkt der Grenzsteuersatz leicht, für sehr hohe steigt er. Das Gesetz könnte rückwirkend zum 1. Januar 2027 gelten.`,
    },
    {
      q: "Wie funktioniert der Progressionsvorbehalt?",
      a: `Steuerfreie Lohnersatzleistungen wie Elterngeld oder Arbeitslosengeld werden nicht besteuert, aber zur Ermittlung des Steuersatzes zum Einkommen addiert. Beispiel: ${formatEUR(30000)} zvE und ${formatEUR(10000)} Elterngeld. Der besondere Steuersatz steigt auf ${pct(bspPv.besondererSatzPct, 2)}, die Steuer um ${formatEUR(bspPv.mehrsteuer)}. Ab 410 € Leistungen ist die Steuererklärung Pflicht.`,
    },
    {
      q: "Wie hoch ist der Grenzsteuersatz bei Ehepaaren mit Splitting?",
      a: `Beim Splitting wird das gemeinsame Einkommen halbiert, besteuert und verdoppelt. Der Grenzsteuersatz eines Paares mit ${formatEUR(80000)} entspricht dem eines Singles mit ${formatEUR(40000)}: ${pct(g(2026, 80000, true).grenzPct)} statt ${pct(g(2026, 80000).grenzPct)}.`,
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Grenzsteuersatz-Rechner 2027 & 2026"
        url={URL}
        breadcrumbLabel="Grenzsteuersatz-Rechner"
        description="Kostenloser Grenzsteuersatz-Rechner: Grenz- und Durchschnittssteuersatz nach § 32a EStG nach dem geltenden Tarif und dem Entwurf 2027, Grenzbelastung mit Soli und Progressionsvorbehalt nach § 32b EStG."
        dateModified={PAGE_LAST_UPDATED[PATH]}
        faqs={faqs}
      />
      <GrenzsteuersatzRechner />

      <Abschnitt
        titel="Grenzsteuersatz-Tabelle 2027 und 2026"
        intro="Grenz- und Durchschnittssteuersatz nach zu versteuerndem Einkommen. Der geltende Tarif 2026 wird auch 2027 angewendet, bis die Steuerreform beschlossen ist. Durchschnittssatz mit Solidaritätszuschlag, ohne Kirchensteuer."
      >
        <Tabelle
          minBreite={720}
          kopf={["Einkommen im Jahr", "Grenzsteuersatz", "mit Reform 2027", "Durchschnitt", "mit Reform 2027", "Grenzsteuersatz Splitting"]}
          zeilen={ZVES.map((z) => [
            formatEUR(z),
            pct(g(2026, z).grenzPct),
            pct(g(2027, z).grenzPct),
            pct(g(2026, z).durchschnittPct),
            pct(g(2027, z).durchschnittPct),
            pct(g(2026, z, true).grenzPct),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Einkommen = zu versteuerndes Einkommen. Reform 2027 nach dem {ENTWURF.langname} ({ENTWURF.drucksache}), noch nicht
          beschlossen. Die Splitting-Spalte gilt für das gemeinsame Einkommen eines Ehepaars.
        </p>
      </Abschnitt>

      <Abschnitt titel="Die Tarifzonen im Überblick" intro="Eckwerte des Einkommensteuertarifs nach § 32a EStG für Alleinstehende, beim Splitting jeweils doppelt.">
        <Tabelle
          kopf={["Zone", "Geltender Tarif", "Reform 2027 (Entwurf)"]}
          zeilen={[
            ["0 % (Grundfreibetrag)", `bis ${formatEUR(e26.gfb)}`, `bis ${formatEUR(e27.gfb)}`],
            ["14 % → 23,97 %", `bis ${formatEUR(e26.e1)}`, `bis ${formatEUR(e27.e1)}`],
            ["23,97 % → 42 %", `bis ${formatEUR(e26.e2)}`, `bis ${formatEUR(e27.e2)}`],
            ["42 %", `bis ${formatEUR(e26.top - 1)}`, `bis ${formatEUR(e27.top - 1)}`],
            ["45 %", `ab ${formatEUR(e26.top)}`, `${formatEUR(e27.top)} bis ${formatEUR(e27.top2! - 1)}`],
            ["47 %", "—", `ab ${formatEUR(e27.top2!)}`],
          ]}
        />
      </Abschnitt>

      <Abschnitt
        titel="Progressionsvorbehalt: Mehrsteuer bei 10.000 € Elterngeld"
        intro="Was steuerfreie Lohnersatzleistungen von 10.000 € im Jahr an Einkommensteuer kosten. Einzelveranlagung nach geltendem Tarif, ohne Soli und Kirchensteuer."
      >
        <Tabelle
          kopf={["Einkommen ohne Leistung", "Mehrsteuer", "Steuer ohne", "Steuer mit", "Bes. Steuersatz"]}
          zeilen={ZVE_PV.map((z) => {
            const p = progressionsvorbehalt(2026, z, 10000, false);
            return [formatEUR(z), formatEUR(p.mehrsteuer), formatEUR(p.ohne), formatEUR(p.mit), pct(p.besondererSatzPct, 2)];
          })}
        />
      </Abschnitt>

      <Textblock titel="Grenzsteuersatz im Alltag">
        <p>
          Den Grenzsteuersatz brauchen Sie, sobald es um zusätzliches Geld geht. Wie viel von einer Gehaltserhöhung netto ankommt,
          rechnet der <Link href="/gehaltserhoehung-rechner" className={linkKlasse}>Gehaltserhöhung-Rechner</Link> — inklusive
          Sozialabgaben, die den Grenzsteuersatz für Angestellte bis zur Beitragsbemessungsgrenze um gut 20 Punkte erhöhen. Was eine
          Steuererklärung bringt, zeigt der <Link href="/steuerrueckerstattung-rechner" className={linkKlasse}>Steuerrückerstattung-Rechner</Link>,
          die gesamte Jahressteuer der <Link href="/einkommensteuer-rechner" className={linkKlasse}>Einkommensteuer-Rechner</Link> und
          den Vergleich der Tarife 2026, 2027 und 2028 der{" "}
          <Link href="/einkommensteuer-rechner-2027" className={linkKlasse}>Einkommensteuer-Rechner 2027</Link>.
        </p>
        <p>
          Den Progressionsvorbehalt spüren vor allem Eltern im Jahr mit{" "}
          <Link href="/elterngeld-rechner" className={linkKlasse}>Elterngeld</Link>, Beschäftigte nach{" "}
          <Link href="/arbeitslosengeld-rechner" className={linkKlasse}>Arbeitslosengeld</Link>,{" "}
          <Link href="/krankengeld-rechner" className={linkKlasse}>Krankengeld</Link> oder{" "}
          <Link href="/kurzarbeitergeld-rechner" className={linkKlasse}>Kurzarbeitergeld</Link> — und Beschäftigte in{" "}
          <Link href="/altersteilzeit-rechner" className={linkKlasse}>Altersteilzeit</Link>, deren Aufstockungsbetrag ebenfalls
          darunter fällt.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlagen: § 32a EStG (geltender Tarif), § 32b EStG (Progressionsvorbehalt), §§ 3, 4 SolZG; Tarif 2027 aus{" "}
          <a href={ENTWURF.quelle} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{ENTWURF.drucksache}</a>.
          Der Rechner nutzt dieselben Formeln wie der Brutto-Netto-Rechner dieser Seite.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum Grenzsteuersatz" faqs={faqs} />
    </>
  );
}
