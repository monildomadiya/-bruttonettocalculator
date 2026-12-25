import type { Metadata } from "next";
import Link from "next/link";
import ElternunterhaltRechner from "./ElternunterhaltRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { EU, EU_2026, elternunterhalt } from "@/lib/elternunterhalt";
import { DT_PRESSE } from "@/lib/unterhalt";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Semrush DE (18.12.2026): "elternunterhalt rechner" 1.600 Suchen/Monat, KD 6.
 * Rechenkern lib/elternunterhalt.ts (npm run test:elternunterhalt): DT 2027
 * Anm. D.I (2.750 € / 2.200 €, 70 %), § 94 Abs. 1a SGB XII (100.000 €).
 */

const PATH = "/elternunterhalt-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Elternunterhalt-Rechner 2027: 100.000-€-Grenze & Selbstbehalt";
const DESCRIPTION =
  "Elternunterhalt berechnen: Muss ich fürs Pflegeheim zahlen? 100.000-€-Grenze, Selbstbehalt 2027 von 2.750 € (Ehepaar 4.950 €), 70-%-Regel des BGH, mit Tabelle.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "elternunterhalt rechner",
    "elternunterhalt berechnen",
    "elternunterhalt 100.000 euro",
    "elternunterhalt selbstbehalt 2027",
    "elternunterhalt 2027",
    "elternunterhalt pflegeheim",
    "muss ich für meine eltern zahlen",
    "elternunterhalt verheiratet",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const eur0 = (x: number) => formatEUR(x).replace(/,00\s?€/, " €");
const MIETE_PAAR = EU.mieteInSelbstbehalt + EU.mieteInEhegatte;
const BRUTTO = [100_000, 110_000, 120_000, 140_000, 160_000, 200_000, 250_000];
const zeilen = BRUTTO.map((b) => {
  const a = elternunterhalt({ bruttoJahr: b, verheiratet: false, warmmiete: EU.mieteInSelbstbehalt, bedarfEltern: 99_999, sozialhilfe: true });
  const v = elternunterhalt({ bruttoJahr: b, verheiratet: true, nettoEhegatte: 0, warmmiete: MIETE_PAAR, bedarfEltern: 99_999, sozialhilfe: true });
  return { b, ge: a.gesamteinkommen, netto: a.nettoMonat, allein: a.unterhalt, ehe: v.unterhalt };
});
const B120 = zeilen.find((z) => z.b === 120_000)!;
const GRENZE_BRUTTO = EU.einkommensgrenze + EU.arbeitnehmerPauschbetrag;

const faqs = [
  {
    q: "Ab welchem Einkommen muss ich Elternunterhalt zahlen?",
    a: `Bekommt Ihr Elternteil Sozialhilfe, etwa Hilfe zur Pflege im Heim, erst wenn Ihr jährliches Gesamteinkommen 100.000 € übersteigt (§ 94 Abs. 1a SGB XII). Gemeint ist die Summe der Einkünfte nach dem Einkommensteuerrecht: bei Angestellten das Bruttogehalt minus Werbungskosten (mindestens 1.230 €). Ohne weitere Einkünfte liegt die Grenze damit bei rund ${eur0(GRENZE_BRUTTO)} Bruttogehalt. Das Einkommen von Ehepartnern zählt nicht mit, Vermögen ebenfalls nicht.`,
  },
  {
    q: "Wie hoch ist der Selbstbehalt beim Elternunterhalt 2027?",
    a: `Nach der Düsseldorfer Tabelle 2027 mindestens ${eur0(EU.selbstbehalt)} im Monat für das unterhaltspflichtige Kind (inklusive ${eur0(EU.mieteInSelbstbehalt)} Warmmiete) und mindestens ${eur0(EU.selbstbehaltEhegatte)} für den zusammenlebenden Ehepartner (inklusive ${eur0(EU.mieteInEhegatte)} Warmmiete). Zusätzlich bleiben 70 % des Einkommens darüber frei; nur 30 % stehen für den Unterhalt zur Verfügung. 2026 waren es ${eur0(EU_2026.selbstbehalt)} und ${eur0(EU_2026.selbstbehaltEhegatte)}.`,
  },
  {
    q: "Wie viel Elternunterhalt muss ich bei 120.000 € brutto zahlen?",
    a: `Alleinstehend, Steuerklasse I, ${eur0(EU.mieteInSelbstbehalt)} Warmmiete und ohne weitere Abzüge höchstens ${formatEUR(B120.allein)} im Monat; verheiratet mit einem Ehepartner ohne Einkommen ${formatEUR(B120.ehe)}. Mehr als die tatsächlich ungedeckten Heimkosten muss niemand zahlen.`,
  },
  {
    q: "Was hat sich durch das BGH-Urteil von 2024 geändert?",
    a: "Der Bundesgerichtshof hat am 23.10.2024 (XII ZB 6/24) entschieden, dass der Selbstbehalt beim Elternunterhalt den Gedanken des Angehörigen-Entlastungsgesetzes aufnehmen muss. Die Düsseldorfer Tabelle hat daraufhin ab 2026 feste Mindestbeträge eingeführt (2.650 € und 2.120 €, seit Januar 2027 2.750 € und 2.200 €) und den anrechnungsfreien Teil des Mehreinkommens von 50 % auf 70 % erhöht. Kinder zahlen dadurch deutlich weniger als früher.",
  },
  {
    q: "Wird das Einkommen meines Ehepartners angerechnet?",
    a: "Für die 100.000-€-Grenze nicht. Bei der Höhe des Unterhalts spielt es mittelbar eine Rolle: Verdient der Ehepartner gut, ist Ihr Anteil am Familienbedarf kleiner und Sie können mehr von Ihrem eigenen Einkommen leisten. Direkt zahlen muss der Schwiegersohn oder die Schwiegertochter nie.",
  },
  {
    q: "Muss ich mein Vermögen für die Pflege meiner Eltern einsetzen?",
    a: "Liegt Ihr Einkommen unter 100.000 €, nein: Dann darf das Sozialamt gar nicht auf Sie zugreifen. Darüber kann auch Vermögen herangezogen werden, aber großzügig geschützt: das selbst genutzte Haus, ein angemessenes Altersvorsorgevermögen (Richtwert 5 % des Bruttos über das Berufsleben, verzinst) und eine Rücklage bleiben unangetastet.",
  },
  {
    q: "Wie wird Elternunterhalt unter Geschwistern aufgeteilt?",
    a: "Geschwister haften anteilig nach ihrer Leistungsfähigkeit (§ 1606 Abs. 3 BGB). Wer unter 100.000 € Gesamteinkommen liegt, fällt beim Sozialamt aus; sein Anteil wird aber nicht auf die anderen umgelegt. Beispiel: Zwei Geschwister mit je 300 € Leistungsfähigkeit und 500 € Bedarf zahlen je 250 €.",
  },
  {
    q: "Muss ich dem Sozialamt meine Einkommensverhältnisse offenlegen?",
    a: "Erst wenn tatsächliche Anhaltspunkte dafür bestehen, dass Ihr Einkommen über 100.000 € liegt. Zunächst wird vermutet, dass die Grenze nicht überschritten ist. Das Sozialamt darf aber vom Elternteil Angaben verlangen, aus denen sich das ableiten lässt, etwa den Beruf der Kinder.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Elternunterhalt-Rechner 2027"
        url={URL}
        breadcrumbLabel="Elternunterhalt-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <ElternunterhaltRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Elternunterhalt in Kürze" prose>
            <p>
              Die meisten Kinder zahlen <strong>keinen Elternunterhalt</strong>: Bekommt der Vater oder die Mutter Sozialhilfe
              für Pflegeheim oder Grundsicherung, darf das Sozialamt nur Kinder mit einem Jahreseinkommen von{" "}
              <strong>mehr als 100.000 €</strong> heranziehen. Das sind nach Schätzungen nur wenige Prozent.
            </p>
            <p>
              Wer darüber liegt, behält mindestens {eur0(EU.selbstbehalt)} im Monat (Ehepaare {eur0(EU.selbstbehalt + EU.selbstbehaltEhegatte)})
              und zusätzlich 70 % des Einkommens darüber. Bei 120.000 € brutto sind das, alleinstehend, höchstens{" "}
              <strong>{formatEUR(B120.allein)}</strong> Unterhalt im Monat.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Elternunterhalt-Tabelle 2027 nach Einkommen" prose>
            <p>
              Höchstbetrag pro Monat, wenn die Heimkosten höher sind. Angestellt, nur Gehalt, Werbungskosten-Pauschbetrag, ohne
              Kirchensteuer, Altersvorsorge, Kinder und Kredite. Alleinstehend: Steuerklasse I, {eur0(EU.mieteInSelbstbehalt)} Warmmiete.
              Verheiratet: Steuerklasse III, Ehepartner ohne Einkommen, {eur0(MIETE_PAAR)} Warmmiete.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Brutto / Jahr</th>
                    <th className="py-2 px-2 text-right">Gesamteinkommen</th>
                    <th className="py-2 px-2 text-right">Netto / Monat (I)</th>
                    <th className="py-2 px-2 text-right">Alleinstehend</th>
                    <th className="py-2 pl-2 text-right">Verheiratet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {zeilen.map((z) => (
                    <tr key={z.b}>
                      <td className="py-2 pr-3 font-semibold">{eur0(z.b)}</td>
                      <td className="py-2 px-2 text-right font-mono">{eur0(z.ge)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.netto)}</td>
                      <td className="py-2 px-2 text-right font-mono">{z.allein === 0 ? "0 € (unter Grenze)" : formatEUR(z.allein)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{z.ehe === 0 && z.ge <= EU.einkommensgrenze ? "0 € (unter Grenze)" : formatEUR(z.ehe)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="berechnung" variant="card" title="So wird Elternunterhalt berechnet" prose>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>100.000-€-Grenze prüfen:</strong> Gesamteinkommen nach § 16 SGB IV, also Bruttogehalt minus Werbungskosten
                plus andere Einkünfte. Bis 100.000 € ist Schluss, wenn der Elternteil Sozialhilfe bekommt.
              </li>
              <li>
                <strong>Bereinigtes Netto:</strong> Nettoeinkommen minus 5 % berufsbedingte Aufwendungen (50 bis 150 €), private
                Altersvorsorge bis 5 % des Bruttos, Unterhalt für eigene Kinder und anerkannte Kreditraten.
              </li>
              <li>
                <strong>Selbstbehalt:</strong> {eur0(EU.selbstbehalt)} (inkl. {eur0(EU.mieteInSelbstbehalt)} Warmmiete), bei
                Verheirateten zusätzlich {eur0(EU.selbstbehaltEhegatte)} für den Ehepartner. Höhere unvermeidbare Miete erhöht
                ihn.
              </li>
              <li>
                <strong>70 % bleiben frei:</strong> Vom Einkommen über dem Selbstbehalt stehen nur 30 % für den Unterhalt zur
                Verfügung. Bei Ehepaaren wird das für das Familieneinkommen gerechnet und nach Einkommensanteilen verteilt.
              </li>
              <li>
                <strong>Höchstens der Bedarf:</strong> Gezahlt wird nie mehr als die ungedeckten Kosten des Elternteils, also z. B.
                Heimkosten minus Rente, Pflegekasse und eigenes Vermögen.
              </li>
            </ol>
          </Section>

          <Section id="mehr" variant="muted" title="Pflege der Eltern: weitere Rechner" prose>
            <p>
              <Link href="/pflegegeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Pflegegeld bei häuslicher Pflege</Link>,{" "}
              <Link href="/grundsicherung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grundsicherung im Alter</Link>,{" "}
              <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente brutto netto</Link>,{" "}
              <Link href="/unterhaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Kindesunterhalt</Link> und{" "}
              <Link href="/erbschaftssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Erbschaftsteuer</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Selbstbehalt und 70-%-Quote nach der Düsseldorfer Tabelle 2027 (Anm. D.I), veröffentlicht am {DT_PRESSE.datum}, auf
              Grundlage von BGH, Beschluss vom 23.10.2024, XII ZB 6/24; Einkommensgrenze nach § 94 Abs. 1a SGB XII mit § 16
              SGB IV. Das Netto entspricht der Gehaltsabrechnung ab Januar 2027. Der Rechenkern ist gegen handgerechnete Fälle
              getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Rechtsberatung. Quellen:{" "}
              <a href="https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/index.php" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">Düsseldorfer Tabelle (OLG Düsseldorf)</a>,{" "}
              <a href={DT_PRESSE.url} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">Pressemitteilung zur Tabelle 2027</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_12/__94.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 94 SGB XII</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_4/__16.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 16 SGB IV</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/bgb/__1603.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 1603 BGB</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Elternunterhalt">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
