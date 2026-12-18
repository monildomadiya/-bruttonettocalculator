import type { Metadata } from "next";
import Link from "next/link";
import ErbschaftsteuerRechner from "./ErbschaftsteuerRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import {
  STUFEN,
  VERHAELTNISSE,
  VERSORGUNG_EHEGATTE,
  VERSORGUNG_KIND,
  ERBFALLKOSTEN_PAUSCHALE,
  erbVerhaeltnis,
  erbschaftsteuer,
  type Verhaeltnis,
} from "@/lib/schenkungsteuer";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Erbschaftssteuer-Rechner, neu gebaut 18.12.2026 auf dem ErbStG-Kern
 * (lib/schenkungsteuer.ts, npm run test:schenkung). Die alte Seite war am
 * 26.10.2026 mangels Klicks entfernt worden; der Nutzer hat den Neubau beauftragt.
 */

const PATH = "/erbschaftssteuer-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Erbschaftssteuer-Rechner 2026/2027: Freibeträge & Steuer";
const DESCRIPTION =
  "Erbschaftsteuer berechnen: Freibetrag (Kind 400.000 €, Ehegatte 500.000 € + 256.000 € Versorgung), Steuerklassen, Sätze 7–50 %, Härteausgleich, Pauschale 15.000 €.";
const STAND = "18. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "erbschaftssteuer rechner",
    "erbschaftsteuer rechner",
    "erbschaftssteuer berechnen",
    "erbschaftssteuer freibetrag",
    "erbschaftssteuer 2027",
    "erbschaftssteuer kinder",
    "erbschaftssteuer tabelle",
    "erbschaftssteuer ehepartner",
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

const FB_ZEILEN: Verhaeltnis[] = ["ehegatte", "kind", "enkelElternteilVerstorben", "enkel", "urenkel", "eltern", "geschwister", "nichteNeffe", "schwieger", "lebensgefaehrte", "sonstige"];

const WERTE = [100_000, 250_000, 500_000, 750_000, 1_000_000, 2_000_000, 5_000_000];
const SPALTEN: Verhaeltnis[] = ["ehegatte", "kind", "enkel", "geschwister", "sonstige"];
const BEISPIELE = WERTE.map((w) => ({ w, s: SPALTEN.map((v) => erbschaftsteuer({ wert: w, verhaeltnis: v }).steuer) }));

const KIND_600 = erbschaftsteuer({ wert: 600_000, verhaeltnis: "kind" });
const EHE_1M = erbschaftsteuer({ wert: 1_000_000, verhaeltnis: "ehegatte" });
const PARTNER_300 = erbschaftsteuer({ wert: 300_000, verhaeltnis: "lebensgefaehrte" });
const STEUERFREI_KIND = 400_000 + ERBFALLKOSTEN_PAUSCHALE;
const STEUERFREI_EHE = 500_000 + VERSORGUNG_EHEGATTE + ERBFALLKOSTEN_PAUSCHALE;

const faqs = [
  {
    q: "Wie viel kann man steuerfrei erben?",
    a: `Das hängt vom Verwandtschaftsgrad ab. Ehegatten haben 500.000 € Freibetrag plus 256.000 € Versorgungsfreibetrag, Kinder 400.000 €, Enkel 200.000 € (400.000 €, wenn der Elternteil schon verstorben ist), Eltern beim Erbe 100.000 €. Geschwister, Nichten, Neffen, Lebensgefährten und alle anderen nur 20.000 €. Mit der Erbfallkostenpauschale von 15.000 € erbt ein Kind so bis ${eur0(STEUERFREI_KIND)} steuerfrei, ein Ehegatte bis ${eur0(STEUERFREI_EHE)}.`,
  },
  {
    q: "Wie wird die Erbschaftsteuer berechnet?",
    a: `Wert des Erbes minus Schulden bzw. Erbfallkostenpauschale, minus persönlicher Freibetrag und gegebenenfalls Versorgungsfreibetrag, abgerundet auf volle 100 €, mal Steuersatz. Beispiel: Ein Kind erbt 600.000 €. 600.000 − 15.000 − 400.000 = 185.000 € steuerpflichtig, Steuerklasse I mit 11 %: ${eur0(KIND_600.steuer)}.`,
  },
  {
    q: "Wie viel Erbschaftsteuer zahlt der Ehepartner?",
    a: `Ehegatten und eingetragene Lebenspartner haben die höchsten Freibeträge: 500.000 € plus 256.000 € Versorgungsfreibetrag. Bei 1 Mio. € Erbe fallen ${eur0(EHE_1M.steuer)} an. Der Versorgungsfreibetrag sinkt um den Kapitalwert einer Witwen- oder Witwerrente. Das selbst bewohnte Familienheim ist zusätzlich steuerfrei, wenn der Ehegatte zehn Jahre darin wohnen bleibt.`,
  },
  {
    q: "Wie viel Erbschaftsteuer zahlt der Lebensgefährte?",
    a: `Unverheiratete Partner fallen in Steuerklasse III: 20.000 € Freibetrag, kein Versorgungsfreibetrag und mindestens 30 % Steuer. 300.000 € Erbe kosten ${eur0(PARTNER_300.steuer)}. Wer abgesichert sein will, heiratet oder nutzt zu Lebzeiten Gestaltungen wie eine Lebensversicherung über Kreuz.`,
  },
  {
    q: "Ist das geerbte Elternhaus steuerfrei?",
    a: "Für Kinder ja, wenn sie es unverzüglich selbst beziehen und zehn Jahre darin wohnen, bis zu 200 m² Wohnfläche (§ 13 Abs. 1 Nr. 4c ErbStG). Was darüber liegt, zählt anteilig zum Erbe. Für Ehegatten gilt die Befreiung ohne Flächengrenze. Zieht man vor Ablauf der zehn Jahre aus, fällt die Befreiung rückwirkend weg.",
  },
  {
    q: "Was ist die Erbfallkostenpauschale?",
    a: "Für Bestattung, Grabstein, Grabpflege und Nachlassabwicklung dürfen ohne Nachweis 15.000 € abgezogen werden (seit 6. Dezember 2024, vorher 10.300 €). Die Pauschale gilt einmal je Erbfall und wird unter mehreren Erben nach Anteil verteilt. Höhere Kosten können mit Belegen abgezogen werden.",
  },
  {
    q: "Ändert sich die Erbschaftsteuer 2027?",
    a: "Bisher nicht. Freibeträge und Steuersätze gelten seit 2009 unverändert, eine Reform ist für 2027 nicht beschlossen. Das Bundesverfassungsgericht verhandelt über die Erbschaftsteuer; eine Entscheidung wird 2027 erwartet. Wir passen den Rechner an, sobald sich etwas ändert.",
  },
  {
    q: "Muss ich ein Erbe dem Finanzamt melden?",
    a: "Ja, innerhalb von drei Monaten nach Kenntnis vom Erbfall (§ 30 ErbStG), außer das Erbe beruht auf einem eröffneten notariellen Testament und es gibt keinen Auslandsbezug. Banken, Versicherungen und Nachlassgerichte melden ohnehin an das Finanzamt. Das Finanzamt fordert dann gegebenenfalls eine Erbschaftsteuererklärung an.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Erbschaftssteuer-Rechner 2026/2027"
        url={URL}
        breadcrumbLabel="Erbschaftssteuer-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-18"
      />
      <ErbschaftsteuerRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Erbschaftsteuer in Kürze" prose>
            <p>
              Erbschaftsteuer fällt nur auf den Teil des Erbes an, der über den Freibeträgen liegt. Kinder erben{" "}
              <strong>400.000 € steuerfrei</strong>, Ehegatten <strong>500.000 € plus 256.000 €</strong> Versorgungsfreibetrag.
              Darüber liegt der Steuersatz je nach Verwandtschaft und Höhe zwischen 7 % und 50 %. Zusätzlich darf jeder Erbfall
              pauschal 15.000 € für Bestattung und Abwicklung abziehen.
            </p>
            <p>
              Beispiel: Ein Kind erbt 600.000 € → 185.000 € steuerpflichtig → 11 % → <strong>{eur0(KIND_600.steuer)}</strong>{" "}
              Erbschaftsteuer. Ein Ehegatte zahlt auf 1 Mio. € {eur0(EHE_1M.steuer)}.
            </p>
          </Section>

          <Section id="freibetraege" variant="card" title="Freibeträge und Steuerklassen beim Erbe" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Erbe</th>
                    <th className="py-2 px-2 text-right">Steuerklasse</th>
                    <th className="py-2 px-2 text-right">Freibetrag</th>
                    <th className="py-2 pl-2 text-right">Versorgungsfreibetrag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {FB_ZEILEN.map((k) => {
                    const ev = erbVerhaeltnis(k);
                    return (
                      <tr key={k}>
                        <td className="py-2 pr-3 font-semibold">{VERHAELTNISSE[k].label}</td>
                        <td className="py-2 px-2 text-right font-mono">{["I", "II", "III"][ev.klasse - 1]}</td>
                        <td className="py-2 px-2 text-right font-mono">{eur0(ev.freibetrag)}</td>
                        <td className="py-2 pl-2 text-right font-mono">
                          {k === "ehegatte" ? eur0(VERSORGUNG_EHEGATTE) : k === "kind" ? "bis 52.000 €" : "–"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p>
              Unterschied zur <Link href="/schenkungssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Schenkung</Link>:
              Eltern und Großeltern sind beim Erbe in Steuerklasse I mit 100.000 € Freibetrag (bei einer Schenkung Klasse II
              mit 20.000 €). Den Versorgungsfreibetrag gibt es nur beim Erbe.
            </p>
          </Section>

          <Section id="versorgung" variant="card" title="Versorgungsfreibetrag für Kinder nach Alter" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[320px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Alter des Kindes</th>
                    <th className="py-2 pl-2 text-right">Versorgungsfreibetrag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {VERSORGUNG_KIND.map((s, i) => (
                    <tr key={s.bisAlter}>
                      <td className="py-2 pr-3 font-semibold">
                        {i === 0 ? "bis 5 Jahre" : i === VERSORGUNG_KIND.length - 1 ? "über 20 bis unter 27 Jahre" : `über ${VERSORGUNG_KIND[i - 1].bisAlter} bis ${s.bisAlter} Jahre`}
                      </td>
                      <td className="py-2 pl-2 text-right font-mono">{eur0(s.betrag)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Der Versorgungsfreibetrag (§ 17 ErbStG) kommt zum persönlichen Freibetrag hinzu. Er sinkt um den Kapitalwert einer
              Waisen- bzw. Witwenrente, die nicht der Erbschaftsteuer unterliegt, etwa aus der gesetzlichen Rentenversicherung.
            </p>
          </Section>

          <Section id="steuersaetze" variant="card" title="Steuersätze der Erbschaftsteuer (§ 19 ErbStG)" prose>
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
              Der Satz gilt für den gesamten steuerpflichtigen Erwerb. Knapp über einer Wertgrenze greift der{" "}
              <strong>Härteausgleich</strong> (§ 19 Abs. 3): Die Mehrsteuer ist auf die Hälfte (Sätze bis 30 %) bzw. drei Viertel
              des übersteigenden Betrags begrenzt. Der Rechner wendet ihn automatisch an.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Erbschaftsteuer-Tabelle: Beispiele nach Erbe" prose>
            <p>Alleinerbe, Erbfallkostenpauschale 15.000 €, Kinder über 27 Jahre, ohne Witwenrente und ohne Vorschenkungen.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Erbe</th>
                    <th className="py-2 px-2 text-right">Ehegatte</th>
                    <th className="py-2 px-2 text-right">Kind</th>
                    <th className="py-2 px-2 text-right">Enkel</th>
                    <th className="py-2 px-2 text-right">Geschwister</th>
                    <th className="py-2 pl-2 text-right">Partner/Freund</th>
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

          <Section id="tipps" variant="muted" title="Erbschaftsteuer sparen" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Zu Lebzeiten schenken:</strong> Die Freibeträge gelten alle zehn Jahre neu, siehe <Link href="/schenkungssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Schenkungssteuer-Rechner</Link>.</li>
              <li><strong>Familienheim:</strong> Ehegatten und Kinder erben die selbst genutzte Wohnung steuerfrei, wenn sie zehn Jahre darin wohnen.</li>
              <li><strong>Enkel bedenken:</strong> Jedes Enkelkind hat eigene 200.000 € Freibetrag.</li>
              <li><strong>Heiraten:</strong> Für Lebensgefährten steigt der Freibetrag von 20.000 € auf 500.000 € plus Versorgungsfreibetrag.</li>
              <li><strong>Belege sammeln:</strong> Bestattung, Grabmal und Nachlassabwicklung über 15.000 € lohnen den Einzelnachweis.</li>
            </ul>
            <p>
              Für Hinterbliebene außerdem wichtig: <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente brutto netto</Link> und{" "}
              <Link href="/rentenbesteuerung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rentenbesteuerung</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Steuerklassen nach § 15, Freibeträge nach § 16, Versorgungsfreibetrag nach § 17, Erbfallkostenpauschale nach § 10
              Abs. 5 Nr. 3, Steuersätze und Härteausgleich nach § 19 ErbStG; Abrundung auf volle 100 € (§ 10 Abs. 1), keine
              Festsetzung bis 50 € (§ 22). Schenkungen des Erblassers binnen zehn Jahren werden nach § 14 zusammengerechnet
              (vereinfacht mit der Steuer nach heutigem Recht). Der Rechenkern ist gegen handgerechnete Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Alle Angaben ohne Gewähr, keine Steuerberatung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__16.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 16 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__17.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 17 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__19.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 19 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__10.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 10 ErbStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/erbstg_1974/__13.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 13 ErbStG</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zur Erbschaftsteuer">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
