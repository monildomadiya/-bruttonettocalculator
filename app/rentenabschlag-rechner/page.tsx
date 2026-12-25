import type { Metadata } from "next";
import Link from "next/link";
import RentenabschlagRechner from "./RentenabschlagRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { rentenarten, formatAlter } from "@/lib/renteneintritt";
import { abschlagTabelle, beitragJeEntgeltpunkt, berechneRentenabschlag, formatAlterDativ } from "@/lib/rentenabschlag";

/*
 * Rentenabschlag-Rechner. Rechenkern lib/rentenabschlag.ts
 * (npm run test:rentenabschlag), § 77 und § 187a SGB VI am Gesetzestext
 * geprüft (19.12.2026). Altersgrenzen aus lib/renteneintritt.ts.
 * Abgrenzung: /renteneintrittsalter-rechner beantwortet „wann“, diese Seite
 * „wie viel kostet es in Euro“ und den Ausgleich der Abschläge.
 */

const PATH = "/rentenabschlag-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Rentenabschlag-Rechner 2027: Abschlag in Euro & Ausgleich";
const DESCRIPTION =
  "Rentenabschlag berechnen: 0,3 % je Monat, bis 14,4 % bei Rente mit 63. Was das in Euro kostet, wann sich Warten lohnt und was der Ausgleich kostet.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "rentenabschlag rechner",
    "rentenabschlag berechnen",
    "abschlag rente mit 63",
    "rentenabschläge ausgleichen",
    "ausgleichszahlung rente rechner",
    "rente mit 63 abschlag",
    "rentenabschlag 2027",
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

const TAB = abschlagTabelle([6, 12, 24, 36, 48]);
const RENTEN = [1000, 1500, 2000];
const GEB_1964 = new Date(1964, 5, 15);
const BEGINN_63 = new Date(2027, 6, 1);
const BEISPIELE = RENTEN.map((rente) => ({
  rente,
  r: berechneRentenabschlag({ geburt: GEB_1964, rentenart: "langjaehrig", beginn: BEGINN_63, renteOhneAbschlag: rente, zahlungsjahr: 2027 }),
}));
const B1500 = BEISPIELE[1].r;
/** Wer mit 63 auch aufhört zu arbeiten: fehlende Beiträge aus 48 Monaten bei 45.000 € Jahresgehalt. */
const LUECKE = berechneRentenabschlag({ geburt: GEB_1964, rentenart: "langjaehrig", beginn: BEGINN_63, renteOhneAbschlag: 1500, gehaltJahr: 45000, zahlungsjahr: 2027 });
const JAHRGAENGE = [1960, 1961, 1962, 1963, 1964].map((jg) => {
  const arten = rentenarten(new Date(jg, 5, 15));
  const lj = arten.find((a) => a.key === "langjaehrig")!;
  const sb = arten.find((a) => a.key === "schwerbehindert")!;
  return { jg, lj, sb };
});
const EP_2027 = beitragJeEntgeltpunkt(2027);

const faqs = [
  {
    q: "Wie hoch ist der Rentenabschlag?",
    a: "0,3 % für jeden Monat, den die Altersrente vor der abschlagsfreien Altersgrenze beginnt (§ 77 SGB VI), also 3,6 % pro Jahr. Bei der Rente mit 63 für langjährig Versicherte sind das für alle ab 1964 Geborenen 48 Monate und damit 14,4 %, bei Schwerbehinderten ab 62 höchstens 10,8 %.",
  },
  {
    q: "Wie viel Euro kostet die Rente mit 63?",
    a: `Bei 14,4 % Abschlag und ${formatEUR(1500)} Rente ohne Abschlag sind es ${formatEUR(B1500.abschlagEuro)} im Monat, also ${formatEUR(B1500.renteMit)} statt ${formatEUR(1500)}, und zwar lebenslang. Hören Sie früher auf zu arbeiten, kommen die fehlenden Beiträge dazu: Bei 45.000 € Jahresgehalt sind vier Jahre rund ${LUECKE.epLuecke.toLocaleString("de-DE", { maximumFractionDigits: 1 })} Entgeltpunkte, also etwa ${Math.round(LUECKE.lueckeEuro)} € weniger Rente vor Abschlag.`,
  },
  {
    q: "Gilt der Rentenabschlag lebenslang?",
    a: "Ja. Der Abschlag fällt nicht weg, wenn Sie die Regelaltersgrenze erreichen. Er wirkt auch auf eine spätere Witwen- oder Witwerrente, die aus Ihrer Rente berechnet wird. Rentenerhöhungen gibt es trotzdem: Sie werden auf die gekürzte Rente berechnet.",
  },
  {
    q: "Ab welchem Alter lohnt sich die Rente mit 63 nicht mehr?",
    a: `Wer 48 Monate früher geht, hat bis zur Regelaltersgrenze 48 Monatsrenten Vorsprung. Danach fehlen 14,4 % jeden Monat. Ohne fehlende Beiträge und Rentenerhöhungen ist der Vorsprung nach etwa 23,8 Jahren aufgebraucht, mit Regelaltersgrenze 67 also mit ${formatAlterDativ(B1500.breakEvenAlter!)}. Wer älter wird, hätte mit dem Warten insgesamt mehr bekommen. Bei 12 Monaten früher liegt der Punkt bei ${TAB[1].breakEvenJahre.toLocaleString("de-DE")} Jahren nach der Regelaltersgrenze.`,
  },
  {
    q: "Kann man Rentenabschläge ausgleichen?",
    a: `Ja, mit einer Sonderzahlung an die Rentenversicherung nach § 187a SGB VI. Voraussetzung ist eine Auskunft über die Höhe, die Sie ab 50 beantragen können, und die Erklärung, vorzeitig in Rente gehen zu wollen. Teilzahlungen sind möglich, zurückgezahlt wird nichts — auch nicht, wenn Sie später doch bis zur Regelaltersgrenze arbeiten (dann erhöht die Zahlung Ihre Rente).`,
  },
  {
    q: "Was kostet der Ausgleich der Abschläge?",
    a: `Je gemindertem persönlichem Entgeltpunkt zahlen Sie den Beitragssatz (18,6 %) auf das vorläufige Durchschnittsentgelt, geteilt durch den Zugangsfaktor: 2027 sind das ${formatEUR(EP_2027)} ÷ 0,856 = ${formatEUR(B1500.ausgleich.kostenJeEp)} bei 14,4 % Abschlag. Für ${formatEUR(1500)} Rente bedeutet ein voller Ausgleich rund ${formatEUR(B1500.ausgleich.betrag)}; das hat sich nach rund ${Math.round((B1500.ausgleich.amortisationMonate ?? 0) / 12)} Jahren Rentenbezug wieder hereingeholt.`,
  },
  {
    q: "Ist die Ausgleichszahlung steuerlich absetzbar?",
    a: "Ja, als Beitrag zur gesetzlichen Rentenversicherung gehört sie zu den Altersvorsorgeaufwendungen (§ 10 Abs. 1 Nr. 2 EStG), die seit 2023 voll absetzbar sind — bis zum jährlichen Höchstbetrag zusammen mit den übrigen Rentenbeiträgen. Deshalb lohnt es sich oft, die Zahlung auf mehrere Jahre zu verteilen. Zahlt der Arbeitgeber, ist das zur Hälfte steuerfrei (§ 3 Nr. 28 EStG).",
  },
  {
    q: "Welche Renten haben keinen Abschlag?",
    a: "Die Regelaltersrente und die Rente für besonders langjährig Versicherte nach 45 Beitragsjahren (ab Jahrgang 1964 mit 65). Abschläge gibt es bei der Rente für langjährig Versicherte (35 Jahre, ab 63), für schwerbehinderte Menschen (ab 62) und bei der Erwerbsminderungsrente (höchstens 10,8 %). Wer die Rente nach der Regelaltersgrenze aufschiebt, bekommt 0,5 % Zuschlag je Monat.",
  },
  {
    q: "Darf ich mit Abschlag in Rente gehen und weiterarbeiten?",
    a: "Ja, seit 2023 ohne Hinzuverdienstgrenze. Der Abschlag bleibt trotzdem. Wer weiterarbeitet und Rentenbeiträge zahlt, bekommt daraus zusätzliche Entgeltpunkte, die jedes Jahr zum 1. Juli der Rente zugeschlagen werden.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Rentenabschlag-Rechner 2027"
        url={URL}
        breadcrumbLabel="Rentenabschlag-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <RentenabschlagRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Rentenabschlag in Kürze" prose>
            <p>
              Jeder Monat, den die Altersrente vor der abschlagsfreien Grenze beginnt, kostet <strong>0,3 %</strong> — dauerhaft. Bei der
              Rente mit 63 nach 35 Versicherungsjahren sind das ab Jahrgang 1964 <strong>48 Monate = 14,4 %</strong>. Aus{" "}
              {formatEUR(1500)} Rente werden {formatEUR(B1500.renteMit)}.
            </p>
            <p>
              Gegenrechnung: Bis 67 bekommen Sie 48 Monatsrenten mehr. Dieser Vorsprung ist mit etwa{" "}
              <strong>{formatAlterDativ(B1500.breakEvenAlter!)}</strong> aufgebraucht. Den Abschlag können Sie ab 50 durch eine Sonderzahlung
              ausgleichen; bei {formatEUR(1500)} Rente kostet das 2027 rund <strong>{formatEUR(B1500.ausgleich.betrag)}</strong>.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Rentenabschlag-Tabelle: Prozent und Break-even" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Früher in Rente</th>
                    <th className="py-2 px-2 text-right">Abschlag</th>
                    <th className="py-2 px-2 text-right">bei 1.500 € Rente</th>
                    <th className="py-2 pl-2 text-right">Vorsprung aufgebraucht nach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {TAB.map((t) => (
                    <tr key={t.monate}>
                      <td className="py-2 pr-3 font-semibold">{t.monate} Monate</td>
                      <td className="py-2 px-2 text-right font-mono">{t.prozent.toLocaleString("de-DE")} %</td>
                      <td className="py-2 px-2 text-right font-mono">− {formatEUR((1500 * t.prozent) / 100)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{t.breakEvenJahre.toLocaleString("de-DE")} Jahren</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Break-even: Jahre nach der abschlagsfreien Altersgrenze, brutto, ohne Rentenerhöhungen und ohne fehlende Beiträge.
            </p>
          </Section>

          <Section id="jahrgaenge" variant="card" title="Abschlag bei Rente mit 63 nach Jahrgang" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[600px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Jahrgang</th>
                    <th className="py-2 px-2 text-right">Ohne Abschlag (35 J.)</th>
                    <th className="py-2 px-2 text-right">Abschlag mit 63</th>
                    <th className="py-2 pl-2 text-right">Schwerbehindert: frühestens / Abschlag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {JAHRGAENGE.map((z) => (
                    <tr key={z.jg}>
                      <td className="py-2 pr-3 font-semibold">{z.jg === 1964 ? "1964 und jünger" : z.jg}</td>
                      <td className="py-2 px-2 text-right">{formatAlter(z.lj.alterAbschlagsfrei)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{z.lj.abschlagPct.toLocaleString("de-DE")} %</td>
                      <td className="py-2 pl-2 text-right">
                        {formatAlter(z.sb.alterFruehestens!)} / {z.sb.abschlagPct.toLocaleString("de-DE")} %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Wann genau Ihre Rente beginnen kann, mit Monat und Jahr, zeigt der{" "}
              <Link href="/renteneintrittsalter-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rechner für das Renteneintrittsalter</Link>.
            </p>
          </Section>

          <Section id="ausgleich" variant="card" title="Rentenabschläge ausgleichen: Kosten 2027" prose>
            <p>
              Rente mit 63, Jahrgang 1964 (14,4 % Abschlag), voller Ausgleich nach § 187a SGB VI. Je Entgeltpunkt 2027:{" "}
              {formatEUR(EP_2027)} (18,6 % × 53.452 €), geteilt durch den Zugangsfaktor 0,856.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Rente ohne Abschlag</th>
                    <th className="py-2 px-2 text-right">Abschlag / Monat</th>
                    <th className="py-2 px-2 text-right">Ausgleichszahlung</th>
                    <th className="py-2 pl-2 text-right">zurück nach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {BEISPIELE.map(({ rente, r }) => (
                    <tr key={rente}>
                      <td className="py-2 pr-3 font-semibold">{formatEUR(rente)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.abschlagEuro)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{formatEUR(r.ausgleich.betrag)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{Math.round(((r.ausgleich.amortisationMonate ?? 0) / 12) * 10) / 10} Jahren</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Brutto gerechnet. Weil die Zahlung steuerlich absetzbar ist und die Rente teils versteuert wird, rechnet es sich netto
              oft schneller. Wie viel von Ihrer Rente netto bleibt, zeigt der{" "}
              <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente-Brutto-Netto-Rechner</Link>.
            </p>
          </Section>

          <Section id="mehr" variant="muted" title="Weitere Rentenrechner" prose>
            <p>
              <Link href="/rentenrechner" className="text-[#E60A1C] font-semibold hover:underline">Rentenrechner</Link>,{" "}
              <Link href="/rentenpunkte-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rentenpunkte</Link>,{" "}
              <Link href="/teilrente-rechner" className="text-[#E60A1C] font-semibold hover:underline">Teilrente</Link>,{" "}
              <Link href="/erwerbsminderungsrente-rechner" className="text-[#E60A1C] font-semibold hover:underline">Erwerbsminderungsrente</Link>,{" "}
              <Link href="/aktivrente-rechner" className="text-[#E60A1C] font-semibold hover:underline">Aktivrente</Link> und{" "}
              <Link href="/rentenbesteuerung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rentenbesteuerung</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Zugangsfaktor nach § 77 Abs. 2 SGB VI (1 − 0,003 je Monat). Ausgleichszahlung nach § 187a Abs. 3 in Verbindung mit § 187
              Abs. 3 SGB VI: Beitragssatz 18,6 % (2026 und 2027, Bekanntmachung vom 8.12.2026) auf das vorläufige Durchschnittsentgelt
              (2026: 51.944 €, 2027: 53.452 €), geteilt durch den Zugangsfaktor. Entgeltpunkte aus der Rente mit dem aktuellen
              Rentenwert 42,52 €; fehlende Beiträge mit dem Durchschnittsentgelt 2027, höchstens bis zur Beitragsbemessungsgrenze.
              Altersgrenzen nach §§ 35–37, 235–236a SGB VI. Unser Rechenkern ist gegen handgerechnete Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, verbindlich rechnet die Deutsche Rentenversicherung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__77.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 77 SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__187a.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 187a SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__187.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 187 SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/rvbeitrsbek_2027/BJNR1770A0026.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">Beitragssatz 2027</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Rentenabschlag">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
