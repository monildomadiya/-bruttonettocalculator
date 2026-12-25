import type { Metadata } from "next";
import Link from "next/link";
import KinderzuschlagRechner from "./KinderzuschlagRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { KIZ, WOHNANTEIL, kinderzuschlagBerechnen, kizEndetBei } from "@/lib/kinderzuschlag";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Semrush DE (18.12.2026): "kinderzuschlag rechner" 27.100 Suchen/Monat, KD 26;
 * "kinderzuschlag" 49.500. Die Seite fehlte bisher ganz. Rechenkern:
 * lib/kinderzuschlag.ts, geprüft gegen die Beispiele der DA-KiZ (npm run test:kiz).
 */

const URL = "https://bruttonettocalculator.com/kinderzuschlag-rechner";
const TITLE = "Kinderzuschlag-Rechner 2027: Anspruch & Höhe (bis 297 €)";
const DESCRIPTION =
  "Kinderzuschlag berechnen: Anspruch, Höhe je Kind und Einkommensgrenze nach dem Rechenweg der Familienkasse. Bis 297 € pro Kind, mit Tabelle 2027.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "kinderzuschlag rechner",
    "kinderzuschlag",
    "kinderzuschlag berechnen",
    "kinderzuschlag einkommensgrenze",
    "kinderzuschlag 2027",
    "kiz rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/kinderzuschlag-rechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const PAAR = { alleinerziehend: false, kinderAlter: [4, 8], kindEinkommen: [0, 0], warmmiete: 1000, sonstiges: 0 };
const ALLEIN = { alleinerziehend: true, kinderAlter: [5], kindEinkommen: [0], warmmiete: 750, sonstiges: 0 };
const BRUTTO = [1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500];
const zeilen = BRUTTO.map((b) => ({
  brutto: b,
  paar: kinderzuschlagBerechnen({ ...PAAR, bruttoA: b, bruttoB: 0 }).kiz,
  allein: kinderzuschlagBerechnen({ ...ALLEIN, bruttoA: b, bruttoB: 0 }).kiz,
}));
const endePaar = kizEndetBei(PAAR);
const endeAllein = kizEndetBei(ALLEIN);
const bsp = kinderzuschlagBerechnen({ ...PAAR, bruttoA: 3000, bruttoB: 0 });

const faqs = [
  {
    q: "Wie hoch ist der Kinderzuschlag 2027?",
    a: `Bis zu ${KIZ.hoechstbetrag} € pro Kind und Monat, wie schon seit dem ${KIZ.hoechstbetragSeit}. Darin steckt der Sofortzuschlag von 25 €. Unter diesen Betrag darf der Höchstbetrag nach § 6a Abs. 2 BKGG nicht fallen; den amtlichen Wert für 2027 hat die Familienkasse noch nicht veröffentlicht (Stand ${STAND}). Der Kinderzuschlag kommt zum Kindergeld (${KIZ.kindergeld} €) hinzu.`,
  },
  {
    q: "Wer hat Anspruch auf Kinderzuschlag?",
    a: `Eltern, die für ihr Kind Kindergeld bekommen, mit dem Kind zusammenleben, mindestens ${formatEUR(KIZ.mindesteinkommenPaar)} (Paare) bzw. ${formatEUR(KIZ.mindesteinkommenAllein)} (Alleinerziehende) brutto im Monat verdienen und mit Kinderzuschlag und gegebenenfalls Wohngeld nicht auf Grundsicherungsgeld angewiesen sind. Das Kind muss unter 25 und unverheiratet sein.`,
  },
  {
    q: "Wie hoch darf das Einkommen beim Kinderzuschlag sein?",
    a: `Eine feste Obergrenze gibt es nicht. Liegt das bereinigte Einkommen der Eltern über ihrem Bedarf, sinkt der Kinderzuschlag um 45 % des übersteigenden Erwerbseinkommens. Bei einem Elternpaar mit zwei Kindern und 1.000 € Warmmiete endet er in unserer Rechnung bei etwa ${formatEUR(endePaar)} brutto im Monat, bei Alleinerziehenden mit einem Kind und 750 € Miete bei etwa ${formatEUR(endeAllein)}.`,
  },
  {
    q: "Wird Unterhalt auf den Kinderzuschlag angerechnet?",
    a: "Ja. Eigenes Einkommen des Kindes, etwa Unterhalt oder Unterhaltsvorschuss, mindert seinen Kinderzuschlag um 45 %. Bei 300 € Unterhalt sind das 135 €, es bleiben 162 €. Kindergeld wird nicht angerechnet.",
  },
  {
    q: "Kann man Kinderzuschlag und Wohngeld zusammen bekommen?",
    a: "Ja, beide Leistungen sind kombinierbar und werden oft zusammen beantragt. Wohngeld zählt beim Kinderzuschlag nicht als Einkommen. Wer Kinderzuschlag bekommt, erhält außerdem Leistungen für Bildung und Teilhabe und ist von Kita-Gebühren befreit.",
  },
  {
    q: "Wie beantrage ich den Kinderzuschlag?",
    a: "Online oder schriftlich bei der Familienkasse der Bundesagentur für Arbeit. Bewilligt wird jeweils für sechs Monate; Änderungen im laufenden Zeitraum wirken sich meist erst beim nächsten Antrag aus. Nachweise sind in der Regel die Einkommen der letzten sechs Monate und die Miete.",
  },
  {
    q: "Welches Einkommen zählt beim Kinderzuschlag?",
    a: "Der Durchschnitt der sechs Monate vor dem Bewilligungszeitraum (§ 6a Abs. 8 BKGG). Wer im Januar 2027 beantragt, weist also den Lohn von Juli bis Dezember 2026 nach. Eine Gehaltserhöhung im laufenden Bewilligungszeitraum ändert in der Regel nichts.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Kinderzuschlag-Rechner 2027"
        url={URL}
        breadcrumbLabel="Kinderzuschlag-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <KinderzuschlagRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Kinderzuschlag 2027 in Kürze" prose>
            <p>
              Der Kinderzuschlag (KiZ) unterstützt Familien, deren Einkommen für die Eltern selbst reicht, aber nicht für den
              ganzen Haushalt. Er beträgt <strong>bis zu {KIZ.hoechstbetrag} € pro Kind und Monat</strong> und wird zusätzlich
              zum Kindergeld gezahlt. Voraussetzung ist ein Bruttoeinkommen von mindestens {formatEUR(KIZ.mindesteinkommenPaar)}{" "}
              (Paare) bzw. {formatEUR(KIZ.mindesteinkommenAllein)} (Alleinerziehende).
            </p>
            <p>
              Beispiel: Ein Elternpaar mit zwei Kindern (4 und 8 Jahre), 3.000 € brutto und 1.000 € Warmmiete erhält{" "}
              <strong>{formatEUR(bsp.kiz)}</strong> Kinderzuschlag im Monat. Der Bedarf der Eltern liegt bei{" "}
              {formatEUR(bsp.bedarfEltern)}, angerechnet werden {formatEUR(bsp.erwerbAngerechnet)}; 45 % der Differenz,{" "}
              {formatEUR(bsp.minderungEltern)}, werden vom Höchstbetrag von {formatEUR(bsp.gesamtVorEltern)} abgezogen.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Kinderzuschlag-Tabelle 2027 nach Einkommen" prose>
            <p>
              Kinderzuschlag pro Monat bei einem Verdiener, ohne Unterhalt für die Kinder und ohne weiteres Einkommen. Paar: zwei
              Kinder (4 und 8 Jahre), 1.000 € Warmmiete. Alleinerziehend: ein Kind (5 Jahre), 750 € Warmmiete.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[420px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Brutto / Monat</th>
                    <th className="py-2 px-2 text-right">Paar, 2 Kinder</th>
                    <th className="py-2 pl-2 text-right">Alleinerziehend, 1 Kind</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {zeilen.map((z) => (
                    <tr key={z.brutto}>
                      <td className="py-2 pr-3 font-semibold">{formatEUR(z.brutto)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.paar)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{formatEUR(z.allein)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Bei niedrigem Einkommen gibt es den vollen Betrag, oft aber nur zusammen mit{" "}
              <Link href="/wohngeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Wohngeld</Link>. Ab etwa{" "}
              {formatEUR(endePaar)} (Paar) bzw. {formatEUR(endeAllein)} (alleinerziehend) brutto fällt der Kinderzuschlag in
              diesen Beispielen weg. Höhere Miete oder mehr Kinder verschieben die Grenze nach oben.
            </p>
          </Section>

          <Section id="berechnung" variant="card" title="So wird der Kinderzuschlag berechnet" prose>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Mindesteinkommen prüfen:</strong> {formatEUR(KIZ.mindesteinkommenPaar)} brutto für Paare,{" "}
                {formatEUR(KIZ.mindesteinkommenAllein)} für Alleinerziehende. Kindergeld und Wohngeld zählen nicht mit.
              </li>
              <li>
                <strong>Höchstbetrag je Kind:</strong> {KIZ.hoechstbetrag} €, gemindert um 45 % des eigenen Einkommens des Kindes
                (Unterhalt, Unterhaltsvorschuss).
              </li>
              <li>
                <strong>Bedarf der Eltern:</strong> Regelbedarf (563 € alleinstehend, 2 × 506 € für Paare), bei Alleinerziehenden
                der Mehrbedarf, dazu der Wohnanteil der Eltern an der Warmmiete.
              </li>
              <li>
                <strong>Einkommen der Eltern:</strong> Nettolohn minus Erwerbstätigenfreibetrag (100 € plus 20 / 30 / 10 % von
                Teilen des Bruttolohns, höchstens 378 € je Verdiener).
              </li>
              <li>
                <strong>Abschmelzen:</strong> Liegt das Einkommen über dem Bedarf, sinkt der Kinderzuschlag um 45 % des
                übersteigenden Erwerbseinkommens. Das Ergebnis wird auf volle Euro gerundet.
              </li>
            </ol>
            <p>Den Wohnanteil der Eltern legt die Familienkasse nach Kinderzahl fest:</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[360px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Kinder</th>
                    <th className="py-2 px-2 text-right">Alleinerziehend</th>
                    <th className="py-2 pl-2 text-right">Elternpaar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <tr key={i}>
                      <td className="py-2 pr-3 font-semibold">{i + 1}</td>
                      <td className="py-2 px-2 text-right font-mono">{WOHNANTEIL.allein[i]} %</td>
                      <td className="py-2 pl-2 text-right font-mono">{WOHNANTEIL.paar[i]} %</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="mehr" variant="muted" title="Was der Kinderzuschlag zusätzlich bringt" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Bildung und Teilhabe:</strong> Schulbedarf (Schulstarterpaket), Klassenfahrten, Mittagessen und
                Vereinsbeiträge.
              </li>
              <li>
                <strong>Keine Kita-Gebühren:</strong> Familien mit Kinderzuschlag sind von den Elternbeiträgen befreit.
              </li>
              <li>
                <strong>Kombinierbar mit Wohngeld:</strong> Beide Anträge lohnen sich oft zusammen.
              </li>
            </ul>
            <p>
              Verwandte Rechner: <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld</Link>,{" "}
              <Link href="/wohngeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Wohngeld</Link>,{" "}
              <Link href="/elterngeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Elterngeld</Link>,{" "}
              <Link href="/unterhaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Unterhalt</Link> und{" "}
              <Link href="/buergergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grundsicherungsgeld</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Rechenweg nach § 6a BKGG und der Durchführungsanweisung Kinderzuschlag der Familienkasse (Stand {KIZ.daStand});
              unser Rechenkern ist gegen deren Rechenbeispiele getestet. Nettolohn mit den Werten 2026, weil die sechs Monate vor dem Antrag zählen
              (Elternpaar mit einem Verdiener Klasse III, sonst IV/IV; Alleinerziehende Klasse II). Nicht berücksichtigt:
              Vermögen, Wohngeld und abweichende Mehrbedarfe. Den verbindlichen Betrag setzt die Familienkasse fest.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Alle Angaben ohne Gewähr. Quellen:{" "}
              <a href={KIZ.daUrl} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">DA-KiZ der Familienkasse</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/bkgg_1996/__6a.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 6a BKGG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_2/__11b.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 11b SGB II</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Kinderzuschlag">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
