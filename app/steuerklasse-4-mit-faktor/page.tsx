import type { Metadata } from "next";
import Link from "next/link";
import SteuerklassenwechselRechner from "../steuerklassenwechsel-rechner/SteuerklassenwechselRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { vergleichePaar, type PaarErgebnis } from "@/lib/steuerklassenPaar";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Semrush DE (17.12.2026): "steuerklasse 4 mit faktor" (5.400/Monat, Pos. 23),
 * "steuerklasse 4 faktor" (4.400, Pos. 11), "lohnsteuerklasse 4" (3.600, Pos. 26),
 * "steuerklasse mit faktor" (880, Pos. 13), "berechnung steuerklasse 4 mit faktor"
 * (590, Pos. 7) rankten alle nur mit /blog/steuerklasse-nach-heirat. Diese Seite
 * ist die eigene Landingpage für das Faktorverfahren; der Paarvergleich
 * III/V vs. IV/IV bleibt Sache von /steuerklassenwechsel-rechner.
 *
 * Alle Zahlen kommen aus lib/steuerklassenPaar.ts (§ 39f EStG, Steuerjahr 2027).
 */

const URL = "https://bruttonettocalculator.com/steuerklasse-4-mit-faktor";
const TITLE = "Steuerklasse 4 mit Faktor 2027: Rechner & Berechnung";
const DESCRIPTION =
  "Steuerklasse 4 mit Faktor berechnen: Faktor nach § 39f EStG, Netto beider Partner und Nachzahlung im Vergleich zu 4/4 und 3/5. Mit Beispieltabelle 2027.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "steuerklasse 4 mit faktor",
    "steuerklasse 4 faktor",
    "faktorverfahren",
    "steuerklasse mit faktor",
    "berechnung steuerklasse 4 mit faktor",
    "lohnsteuerklasse 4",
    "faktorverfahren rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/steuerklasse-4-mit-faktor")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const by = (r: PaarErgebnis) =>
  Object.fromEntries(r.kombinationen.map((x) => [x.key, x])) as Record<
    PaarErgebnis["kombinationen"][number]["key"],
    PaarErgebnis["kombinationen"][number]
  >;
const faktorText = (f: number | null) =>
  f === null ? "kein Faktor (1,000)" : f.toLocaleString("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const ausgleichText = (v: number) =>
  Math.abs(v) < 0.5 ? "± 0 €" : v > 0 ? `${formatEUR(v)} Erstattung` : `${formatEUR(-v)} Nachzahlung`;

// Rechenbeispiel (auch im Rechner voreingestellt): 4.500 € und 2.500 € brutto, kinderlos, ohne Kirche.
const bsp = vergleichePaar({ bruttoA: 4500, bruttoB: 2500, kirche: false, kinderlosUeber23: true });
const k = by(bsp);
const lstFaktorJahr = bsp.faktor !== null ? bsp.lohnsteuerIVJahr * bsp.faktor : bsp.lohnsteuerIVJahr;

const PAARE: [number, number][] = [
  [3000, 3000],
  [4000, 3000],
  [4500, 2500],
  [5000, 2000],
  [6000, 2500],
  [6000, 1500],
  [3500, 1000],
];
const tabelle = PAARE.map(([a, b]) => {
  const r = vergleichePaar({ bruttoA: a, bruttoB: b, kirche: false, kinderlosUeber23: true });
  return { a, b, r, k: by(r) };
});

const faqs = [
  {
    q: "Was bedeutet Steuerklasse 4 mit Faktor?",
    a: "Beide Ehepartner sind in Steuerklasse IV, die Lohnsteuer jedes Partners wird aber mit einem Faktor kleiner als 1 multipliziert. Der Faktor sorgt dafür, dass der Splittingvorteil schon monatlich ankommt, und zwar bei beiden Partnern im Verhältnis ihres Gehalts. Rechtsgrundlage ist § 39f EStG.",
  },
  {
    q: "Wie wird der Faktor berechnet?",
    a: `Faktor = Y ÷ X. Y ist die voraussichtliche Einkommensteuer des Paares nach dem Splittingtarif, X die Summe der Lohnsteuer beider Partner in Klasse IV. Das Ergebnis wird auf drei Nachkommastellen abgeschnitten. Bei 4.500 € und 2.500 € brutto im Monat sind es ${formatEUR(bsp.splittingEStJahr)} ÷ ${formatEUR(bsp.lohnsteuerIVJahr)} = ${faktorText(bsp.faktor)}.`,
  },
  {
    q: "Wann lohnt sich Steuerklasse 4 mit Faktor?",
    a: "Wenn die Gehälter auseinanderliegen und Sie keine Nachzahlung wollen. Gegenüber IV/IV bekommen beide sofort mehr Netto, gegenüber III/V wird kaum zu wenig Steuer einbehalten. Verdienen beide etwa gleich viel, ist der Faktor nahe 1 und bringt nichts. Wer vor allem das höchste Monatsnetto will, fährt bei großen Unterschieden mit III/V besser, muss aber meist nachzahlen.",
  },
  {
    q: "Gibt es mit Faktor eine Nachzahlung?",
    a: "Selten und wenn, dann gering. Der Faktor bildet die Jahressteuer des Paares fast genau ab. Abweichungen entstehen, wenn sich Gehälter im Jahr ändern, weitere Einkünfte dazukommen oder Werbungskosten anfallen. Mit Faktor ist die Steuererklärung Pflicht (§ 46 Abs. 2 Nr. 3a EStG).",
  },
  {
    q: "Wie beantrage ich Steuerklasse 4 mit Faktor?",
    a: "Gemeinsam beim Wohnsitzfinanzamt mit dem Antrag auf Steuerklassenwechsel bei Ehegatten/Lebenspartnern, auf Papier oder online über ELSTER. Sie tragen die voraussichtlichen Jahresarbeitslöhne beider Partner ein; das Finanzamt berechnet den Faktor und übermittelt ihn elektronisch an beide Arbeitgeber. Er gilt ab dem Folgemonat.",
  },
  {
    q: "Wie lange gilt der Faktor?",
    a: "Bis zu zwei Kalenderjahre. Ändert sich ein Gehalt deutlich, etwa durch Elternzeit, Teilzeit oder einen Jobwechsel, sollten Sie einen neuen Faktor beantragen, damit die Lohnsteuer wieder passt.",
  },
  {
    q: "Was ist der Unterschied zwischen Steuerklasse 4 und 4 mit Faktor?",
    a: `In reiner Klasse IV wird jeder Partner wie ein Lediger besteuert; der Splittingvorteil kommt erst mit der Steuererklärung. Im Beispiel 4.500 € / 2.500 € bleiben mit IV/IV ${formatEUR(k["IV/IV"].nettoMonat)} im Monat, mit Faktor ${formatEUR(k["IV/IV-Faktor"].nettoMonat)}, also ${formatEUR(k["IV/IV-Faktor"].nettoMonat - k["IV/IV"].nettoMonat)} mehr. Dafür fällt die Erstattung am Jahresende entsprechend kleiner aus.`,
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Steuerklasse 4 mit Faktor Rechner 2027"
        url={URL}
        breadcrumbLabel="Steuerklasse 4 mit Faktor"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <SteuerklassenwechselRechner
        hero={{
          eyebrow: "Faktorverfahren · § 39f EStG · 2027",
          titleLead: "Steuerklasse 4",
          titleAccent: "mit Faktor berechnen",
          intro:
            "Geben Sie beide Bruttogehälter ein: Der Rechner ermittelt Ihren Faktor wie das Finanzamt und zeigt das Netto beider Partner mit Faktor, mit 4/4 und mit 3/5, dazu die Nachzahlung oder Erstattung im Jahr.",
        }}
      />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Steuerklasse 4 mit Faktor in Kürze" prose>
            <p>
              Mit dem <strong>Faktorverfahren</strong> bleiben beide Ehepartner in Steuerklasse IV, aber ihre Lohnsteuer wird mit
              einem Faktor unter 1 gemindert. Bei 4.500 € und 2.500 € brutto beträgt der Faktor{" "}
              <strong>{faktorText(bsp.faktor)}</strong>. Das Paar hat damit {formatEUR(k["IV/IV-Faktor"].nettoMonat)} netto im
              Monat, {formatEUR(k["IV/IV-Faktor"].nettoMonat - k["IV/IV"].nettoMonat)} mehr als mit 4/4. Mit 3/5 wären es{" "}
              {formatEUR(k["III/V"].nettoMonat)}, allerdings mit rund {formatEUR(-k["III/V"].ausgleichJahr)} Nachzahlung im Jahr.
              Mit Faktor liegt die Abweichung bei {ausgleichText(k["IV/IV-Faktor"].ausgleichJahr)}.
            </p>
            <p>
              Der Faktor verteilt den Splittingvorteil gerecht: Jeder Partner trägt die Steuer im Verhältnis seines Gehalts,
              statt dass wie bei 3/5 der Geringverdiener in Klasse V den größten Teil zahlt. Das zählt vor allem, wenn Elterngeld,
              Krankengeld oder Arbeitslosengeld absehbar sind, denn diese Leistungen richten sich nach dem Netto.
            </p>
          </Section>

          <Section id="berechnung" variant="card" title="Berechnung Schritt für Schritt" prose>
            <p>So rechnet das Finanzamt den Faktor, am Beispiel 4.500 € und 2.500 € brutto im Monat (Steuerjahr 2027):</p>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>X: Lohnsteuer beider in Klasse IV.</strong> Zusammen {formatEUR(bsp.lohnsteuerIVJahr)} im Jahr.
              </li>
              <li>
                <strong>Y: Einkommensteuer nach dem Splittingtarif.</strong> Für das gemeinsame zu versteuernde Einkommen{" "}
                {formatEUR(bsp.splittingEStJahr)} im Jahr.
              </li>
              <li>
                <strong>Faktor = Y ÷ X</strong>, auf drei Nachkommastellen abgeschnitten: {formatEUR(bsp.splittingEStJahr)} ÷{" "}
                {formatEUR(bsp.lohnsteuerIVJahr)} = <strong>{faktorText(bsp.faktor)}</strong>.
              </li>
              <li>
                <strong>Lohnsteuer mit Faktor</strong> = Lohnsteuer Klasse IV × Faktor, für beide zusammen{" "}
                {formatEUR(lstFaktorJahr)} im Jahr statt {formatEUR(bsp.lohnsteuerIVJahr)}. Soli und Kirchensteuer werden aus der
                geminderten Lohnsteuer berechnet.
              </li>
            </ol>
            <p>
              Ist der Faktor 1 oder größer, etwa bei gleich hohen Gehältern, trägt das Finanzamt keinen Faktor ein; es bleibt
              bei normaler Steuerklasse IV.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Faktor-Tabelle 2027: Beispiele" prose>
            <p>
              Faktor, Netto des Paares pro Monat und Ausgleich mit der Steuererklärung. Kinderlos, ohne Kirchensteuer,
              Ø-Zusatzbeitrag, keine weiteren Einkünfte.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Brutto A / B</th>
                    <th className="py-2 px-2 text-right">Faktor</th>
                    <th className="py-2 px-2 text-right">Netto 4/4</th>
                    <th className="py-2 px-2 text-right">Netto 4 + Faktor</th>
                    <th className="py-2 px-2 text-right">Netto 3/5</th>
                    <th className="py-2 pl-2 text-right">Ausgleich mit Faktor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {tabelle.map((z) => (
                    <tr key={`${z.a}-${z.b}`}>
                      <td className="py-2 pr-3 font-semibold">
                        {formatEUR(z.a)} / {formatEUR(z.b)}
                      </td>
                      <td className="py-2 px-2 text-right font-mono">{faktorText(z.r.faktor)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.k["IV/IV"].nettoMonat)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{formatEUR(z.k["IV/IV-Faktor"].nettoMonat)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.k["III/V"].nettoMonat)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{ausgleichText(z.k["IV/IV-Faktor"].ausgleichJahr)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Je weiter die Gehälter auseinanderliegen, desto kleiner der Faktor und desto größer der Netto-Vorteil gegenüber 4/4.
              Alle Kombinationen im Detail vergleicht der{" "}
              <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                Steuerklassen-Rechner für Ehepaare
              </Link>
              .
            </p>
          </Section>

          <Section id="antrag" variant="muted" title="Faktor beantragen" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Formular:</strong> Antrag auf Steuerklassenwechsel bei Ehegatten/Lebenspartnern, gemeinsam von beiden
                unterschrieben, oder online über ELSTER.
              </li>
              <li>
                <strong>Angaben:</strong> die voraussichtlichen Jahresarbeitslöhne beider Partner; Freibeträge können Sie im
                selben Antrag berücksichtigen lassen.
              </li>
              <li>
                <strong>Wirkung:</strong> ab dem Folgemonat, Übermittlung an beide Arbeitgeber automatisch (ELStAM).
              </li>
              <li>
                <strong>Gültigkeit:</strong> bis zu zwei Kalenderjahre.
              </li>
              <li>
                <strong>Pflicht:</strong> Mit Faktor müssen Sie eine Einkommensteuererklärung abgeben.
              </li>
            </ul>
            <p>
              Gerade geheiratet? Was nach der Hochzeit automatisch passiert, steht im Ratgeber{" "}
              <Link href="/blog/steuerklasse-nach-heirat" className="text-[#E60A1C] font-semibold hover:underline">
                Steuerklasse nach der Heirat
              </Link>
              . Welche Klasse Ihnen grundsätzlich zusteht, zeigt der{" "}
              <Link href="/welche-steuerklasse-bin-ich" className="text-[#E60A1C] font-semibold hover:underline">
                Steuerklassen-Finder
              </Link>
              , alle sechs Klassen erklärt die Übersicht{" "}
              <Link href="/steuerklassen" className="text-[#E60A1C] font-semibold hover:underline">
                Steuerklassen 2027
              </Link>
              .
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Lohnsteuer je Partner in Klasse IV nach dem amtlichen Programmablaufplan 2026, den Arbeitgeber ab Januar 2027
              vorerst weiter anwenden, Sozialabgaben mit den Werten 2027 und dem Ø-Zusatzbeitrag. Faktor nach § 39f EStG: Splitting-Einkommensteuer geteilt durch die Summe der Lohnsteuer beider in
              Klasse IV, auf drei Nachkommastellen abgeschnitten. Vereinfacht: keine weiteren Einkünfte, Werbungskosten oder
              Freibeträge; der Faktor des Finanzamts kann davon leicht abweichen.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Alle Angaben ohne Gewähr, keine Steuerberatung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__39f.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 39f EStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__32a.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 32a EStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__46.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 46 EStG</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zu Steuerklasse 4 mit Faktor">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
