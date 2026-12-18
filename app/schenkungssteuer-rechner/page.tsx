import type { Metadata } from "next";
import Link from "next/link";
import SchenkungsteuerRechner from "./SchenkungsteuerRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { STUFEN, VERHAELTNISSE, schenkungsteuer, type Verhaeltnis } from "@/lib/schenkungsteuer";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Semrush DE (18.12.2026): "schenkungssteuer rechner" 3.600 Suchen/Monat, KD 7
 * (plus Schreibweise "schenkungsteuer rechner"). Rechenkern lib/schenkungsteuer.ts,
 * geprüft mit npm run test:schenkung (Tarif, Härteausgleich, § 14).
 */

const PATH = "/schenkungssteuer-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Schenkungssteuer-Rechner 2026/2027: Freibeträge & Steuer";
const DESCRIPTION =
  "Schenkungsteuer berechnen: Freibetrag (Kind 400.000 €, Ehegatte 500.000 €), Steuerklasse, Steuersatz 7–50 %, Härteausgleich und 10-Jahres-Frist. Mit Tabellen.";
const STAND = "18. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "schenkungssteuer rechner",
    "schenkungsteuer rechner",
    "schenkungssteuer berechnen",
    "schenkungssteuer freibetrag",
    "schenkungssteuer 2027",
    "schenkungssteuer kinder",
    "schenkungssteuer tabelle",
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
const pct = (x: number) => `${(x * 100).toLocaleString("de-DE")} %`;

const FREIBETRAG_ZEILEN: Verhaeltnis[] = ["ehegatte", "kind", "enkelElternteilVerstorben", "enkel", "urenkel", "eltern", "geschwister", "nichteNeffe", "lebensgefaehrte", "sonstige"];

const WERTE = [50_000, 100_000, 250_000, 500_000, 750_000, 1_000_000, 2_000_000];
const BEISPIEL_VH: Verhaeltnis[] = ["ehegatte", "kind", "enkel", "geschwister", "sonstige"];
const BEISPIELE = WERTE.map((w) => ({ w, s: BEISPIEL_VH.map((v) => schenkungsteuer({ wert: w, verhaeltnis: v }).steuer) }));

const KIND_500 = schenkungsteuer({ wert: 500_000, verhaeltnis: "kind" });
const FREUND_100 = schenkungsteuer({ wert: 100_000, verhaeltnis: "sonstige" });
const ENKEL_VOR = schenkungsteuer({ wert: 250_000, verhaeltnis: "enkel", vorschenkungen: 250_000 });

const faqs = [
  {
    q: "Wie viel darf man steuerfrei schenken?",
    a: "So viel wie der persönliche Freibetrag: Ehegatten 500.000 €, Kinder 400.000 €, Enkel 200.000 € (400.000 €, wenn der Elternteil verstorben ist), Urenkel 100.000 €. Eltern, Geschwister, Nichten, Neffen, Lebensgefährten und alle anderen haben nur 20.000 €. Der Freibetrag gilt je Schenker und Empfänger und wird alle zehn Jahre neu fällig.",
  },
  {
    q: "Wie berechnet man die Schenkungsteuer?",
    a: `Wert der Schenkung minus Freibetrag, abgerundet auf volle 100 €, mal Steuersatz der Steuerklasse. Beispiel: Ein Kind bekommt 500.000 €. Nach 400.000 € Freibetrag bleiben 100.000 €, Steuerklasse I mit 11 %: ${eur0(KIND_500.steuer)} Schenkungsteuer.`,
  },
  {
    q: "Was ist die 10-Jahres-Frist bei Schenkungen?",
    a: `Alle Schenkungen derselben Person an denselben Empfänger innerhalb von zehn Jahren werden zusammengerechnet (§ 14 ErbStG). Der Freibetrag gilt also einmal je zehn Jahre. Danach steht er wieder voll zur Verfügung. Beispiel: Ein Enkel bekommt 250.000 € und fünf Jahre später noch einmal 250.000 €. Die zweite Schenkung kostet ${eur0(ENKEL_VOR.steuer)} Steuer, weil der Freibetrag von 200.000 € schon verbraucht ist.`,
  },
  {
    q: "Wie hoch ist die Schenkungsteuer bei Schenkungen an Freunde oder den Lebensgefährten?",
    a: `Unverheiratete Partner und Freunde fallen in Steuerklasse III: 20.000 € Freibetrag und mindestens 30 % Steuer. 100.000 € an den Lebensgefährten kosten ${eur0(FREUND_100.steuer)}. Mit der Heirat gilt Steuerklasse I mit 500.000 € Freibetrag.`,
  },
  {
    q: "Ändern sich die Freibeträge 2027?",
    a: "Bisher nicht. Die Freibeträge gelten seit 2009 unverändert, eine Reform ist für 2027 nicht beschlossen. Das Bundesverfassungsgericht verhandelt über die Erbschaft- und Schenkungsteuer; eine Entscheidung wird 2027 erwartet. Sobald sich etwas ändert, passen wir den Rechner an.",
  },
  {
    q: "Ist das Schenken eines Hauses an den Ehepartner steuerfrei?",
    a: "Ja. Die Schenkung des selbst bewohnten Familienheims an den Ehegatten oder eingetragenen Lebenspartner ist unabhängig vom Wert steuerfrei (§ 13 Abs. 1 Nr. 4a ErbStG) und verbraucht den Freibetrag von 500.000 € nicht. Andere Immobilien zählen mit ihrem steuerlichen Wert.",
  },
  {
    q: "Muss ich eine Schenkung dem Finanzamt melden?",
    a: "Ja, innerhalb von drei Monaten, und zwar Schenker und Beschenkter (§ 30 ErbStG), auch wenn wegen des Freibetrags keine Steuer anfällt. Notariell beurkundete Schenkungen meldet der Notar. Die Meldung belegt außerdem, wann die 10-Jahres-Frist begonnen hat.",
  },
  {
    q: "Wer zahlt die Schenkungsteuer?",
    a: "Grundsätzlich der Beschenkte; der Schenker haftet aber mit. Übernimmt der Schenker die Steuer, gilt die übernommene Steuer als weitere Schenkung und erhöht den steuerpflichtigen Erwerb.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Schenkungssteuer-Rechner 2026/2027"
        url={URL}
        breadcrumbLabel="Schenkungssteuer-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-18"
      />
      <SchenkungsteuerRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Schenkungsteuer in Kürze" prose>
            <p>
              Schenkungsteuer fällt erst an, wenn der Wert der Schenkung den <strong>persönlichen Freibetrag</strong> übersteigt.
              Kinder können von jedem Elternteil <strong>400.000 € alle zehn Jahre</strong> steuerfrei bekommen, Ehegatten
              500.000 €. Über dem Freibetrag liegt der Steuersatz je nach Verwandtschaft zwischen 7 % und 50 %.
            </p>
            <p>
              Beispiel: 500.000 € an ein Kind → 100.000 € steuerpflichtig → 11 % → <strong>{eur0(KIND_500.steuer)}</strong>{" "}
              Schenkungsteuer. Verteilt auf zwei Schenkungen im Abstand von mehr als zehn Jahren oder auf beide Eltern als
              Schenker wäre derselbe Betrag steuerfrei.
            </p>
          </Section>

          <Section id="freibetraege" variant="card" title="Freibeträge und Steuerklassen bei Schenkungen" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[420px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Empfänger</th>
                    <th className="py-2 px-2 text-right">Steuerklasse</th>
                    <th className="py-2 pl-2 text-right">Freibetrag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {FREIBETRAG_ZEILEN.map((k) => (
                    <tr key={k}>
                      <td className="py-2 pr-3 font-semibold">{VERHAELTNISSE[k].label}</td>
                      <td className="py-2 px-2 text-right font-mono">{["I", "II", "III"][VERHAELTNISSE[k].klasse - 1]}</td>
                      <td className="py-2 pl-2 text-right font-mono">{eur0(VERHAELTNISSE[k].freibetrag)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Achtung bei Eltern und Großeltern: Bei einer <em>Schenkung</em> an sie gilt Steuerklasse II mit 20.000 €, beim{" "}
              <em>Erbe</em> Steuerklasse I mit 100.000 €. Die Freibeträge gelten je Paar aus Schenker und Empfänger: Ein Kind
              kann von Mutter und Vater zusammen 800.000 € in zehn Jahren steuerfrei bekommen.
            </p>
          </Section>

          <Section id="steuersaetze" variant="card" title="Steuersätze der Schenkungsteuer (§ 19 ErbStG)" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[420px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Steuerpflichtiger Erwerb bis</th>
                    <th className="py-2 px-2 text-right">Klasse I</th>
                    <th className="py-2 px-2 text-right">Klasse II</th>
                    <th className="py-2 pl-2 text-right">Klasse III</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {STUFEN.map((s) => (
                    <tr key={s.bis}>
                      <td className="py-2 pr-3 font-semibold">{Number.isFinite(s.bis) ? eur0(s.bis) : "darüber"}</td>
                      {s.satz.map((x, i) => (
                        <td key={i} className="py-2 px-2 text-right font-mono">{pct(x)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Der Satz gilt für den ganzen steuerpflichtigen Erwerb, nicht stufenweise. Damit eine Wertgrenze nicht zu einem
              Sprung führt, gibt es den <strong>Härteausgleich</strong> (§ 19 Abs. 3): Knapp über einer Grenze wird die Mehrsteuer
              auf die Hälfte (bei Sätzen bis 30 %) bzw. drei Viertel des übersteigenden Betrags begrenzt. Der Rechner
              berücksichtigt das automatisch.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Schenkungsteuer-Tabelle: Beispiele nach Betrag" prose>
            <p>Eine einzelne Schenkung ohne frühere Schenkungen in den letzten zehn Jahren.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Schenkung</th>
                    <th className="py-2 px-2 text-right">Ehegatte</th>
                    <th className="py-2 px-2 text-right">Kind</th>
                    <th className="py-2 px-2 text-right">Enkel</th>
                    <th className="py-2 px-2 text-right">Geschwister</th>
                    <th className="py-2 pl-2 text-right">Freund/Partner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {BEISPIELE.map((b) => (
                    <tr key={b.w}>
                      <td className="py-2 pr-3 font-semibold">{eur0(b.w)}</td>
                      {b.s.map((x, i) => (
                        <td key={i} className="py-2 px-2 text-right font-mono">{x === 0 ? "steuerfrei" : eur0(x)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="tipps" variant="muted" title="Schenkungsteuer legal sparen" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Früh und in Etappen schenken:</strong> Der Freibetrag lebt alle zehn Jahre neu auf.</li>
              <li><strong>Beide Eltern als Schenker:</strong> Jedes Elternteil hat einen eigenen Freibetrag von 400.000 € je Kind.</li>
              <li><strong>Familienheim an den Ehegatten:</strong> steuerfrei, unabhängig vom Wert.</li>
              <li><strong>Nießbrauch vorbehalten:</strong> Wer eine Immobilie verschenkt und weiter darin wohnt oder die Miete behält, mindert den steuerlichen Wert.</li>
              <li><strong>Heiraten:</strong> Für Lebensgefährten der größte Hebel, von 20.000 € auf 500.000 € Freibetrag.</li>
            </ul>
            <p>
              Verwandte Rechner: <Link href="/erbschaftssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Erbschaftsteuer</Link>,{" "}
              <Link href="/einkommensteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Einkommensteuer</Link>,{" "}
              <Link href="/grenzsteuersatz-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grenzsteuersatz</Link> und{" "}
              <Link href="/schonvermoegen-rechner" className="text-[#E60A1C] font-semibold hover:underline">Schonvermögen</Link> (Schenkungen können bei Sozialleistungen zurückgefordert werden).
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Freibeträge nach § 16, Steuerklassen nach § 15, Steuersätze und Härteausgleich nach § 19 ErbStG; der steuerpflichtige
              Erwerb wird auf volle 100 € abgerundet (§ 10), Steuern bis 50 € werden nicht festgesetzt (§ 22). Frühere Schenkungen
              binnen zehn Jahren werden nach § 14 zusammengerechnet, vereinfacht mit der Steuer nach heutigem Recht. Unser
              Rechenkern ist gegen handgerechnete Beispiele getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Alle Angaben ohne Gewähr, keine Steuerberatung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__16.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 16 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__19.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 19 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__14.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 14 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__15.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 15 ErbStG</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zur Schenkungsteuer">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
