import type { Metadata } from "next";
import Link from "next/link";
import TeilrenteRechner from "./TeilrenteRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { berechneTeilrente } from "@/lib/teilrente";

/*
 * Teilrente-Rechner. Rechenkern lib/teilrente.ts (npm run test:teilrente).
 * Krankengeld-Grenze aus BGBl. 2026 I Nr. 228 Art. 1 Nr. 20 (in Kraft 1.1.2027),
 * am Gesetzestext geprüft am 19.12.2026. § 42 / § 77 SGB VI: gesetze-im-internet.de.
 */

const PATH = "/teilrente-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Teilrente-Rechner 2027: Teilrente oder Vollrente neben dem Job?";
const DESCRIPTION =
  "Teilrente berechnen: 10 bis 99 % der Altersrente, weniger Abschlag auf den Rest, netto neben dem Gehalt und Break-even. Neu ab 2027: Über ⅔ Teilrente gibt es kein Krankengeld mehr.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "teilrente rechner",
    "teilrente berechnen",
    "teilrente 2027",
    "teilrente oder vollrente",
    "teilrente hinzuverdienst",
    "teilrente krankengeld",
    "teilrente abschlag",
    "flexirente",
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

const a = "text-[#E60A1C] font-semibold hover:underline";
const BASIS = { renteOhneAbschlag: 1500, monateVorzeitig: 24, monateTeilrente: 24 };
const jahre = (m: number) => (m / 12).toLocaleString("de-DE", { maximumFractionDigits: 1 });
const anteile = [25, 50, 66, 75, 90].map((p) => ({ p, r: berechneTeilrente({ ...BASIS, anteil: p / 100 }) }));
const B50 = anteile[1].r;
const gehaelter = [0, 2000, 3000, 4000].map((l) => ({
  l,
  r: berechneTeilrente({ ...BASIS, anteil: 0.5, lohnBruttoMonat: l }),
}));
const G3 = gehaelter[2].r;

const faqs = [
  {
    q: "Was ist eine Teilrente?",
    a: "Sie beziehen nur einen Teil Ihrer Altersrente — mindestens 10 %, sonst frei wählbar, etwa 50 % oder 66 % (§ 42 SGB VI). Den Rest bekommen Sie später, wenn Sie zur Vollrente wechseln. Die Teilrente gibt es für jede Altersrente, auch vor der Regelaltersgrenze mit Abschlag.",
  },
  {
    q: "Wie viel darf ich neben der Teilrente verdienen?",
    a: "Unbegrenzt. Seit 2023 gibt es für Altersrenten keine Hinzuverdienstgrenze mehr, auch nicht vor der Regelaltersgrenze. Die Teilrente ist also kein Muss, um arbeiten zu dürfen. Sie lohnt sich wegen des geringeren Abschlags auf den Rest, wegen der Steuer und wegen des Krankengeldes.",
  },
  {
    q: "Bekomme ich mit Teilrente Krankengeld?",
    a: "Ab 1. Januar 2027 nur, wenn die Teilrente höchstens zwei Drittel der Vollrente beträgt. Eine höhere Teilrente schließt — wie die Vollrente — das Krankengeld aus (§ 50 Abs. 1 SGB V in der Fassung des GKV-Beitragssatzstabilisierungsgesetzes, BGBl. 2026 I Nr. 228). Wer neben der Rente arbeitet und bei längerer Krankheit abgesichert bleiben will, wählt also höchstens 66 %.",
  },
  {
    q: "Spart die Teilrente Rentenabschlag?",
    a: `Ja, für den Teil, den Sie noch nicht beziehen. Der bezogene Teil behält seinen Abschlag dauerhaft. Für den Rest sinkt der Abschlag um 0,3 % für jeden Monat, den Sie ihn nicht vorzeitig nehmen (§ 77 Abs. 3 SGB VI). Beispiel: ${formatEUR(BASIS.renteOhneAbschlag)} Rente, 24 Monate früher, 50 % Teilrente bis zur Regelaltersgrenze: danach ${formatEUR(B50.vollrenteSpaeter)} statt ${formatEUR(B50.vollrenteJetzt)}, also ${formatEUR(B50.mehrBrutto)} mehr im Monat, lebenslang.`,
  },
  {
    q: "Lohnt sich die Teilrente?",
    a: `Brutto gleicht sich der Verzicht erst nach rund ${jahre(B50.breakEvenMonateBrutto)} Jahren aus — so viel wie beim Rentenabschlag selbst. Netto oft viel früher: Wer gut verdient, zahlt auf eine volle Rente neben dem Gehalt hohe Steuer. Bei ${formatEUR(3000)} Gehalt lohnt sich die 50-%-Teilrente im Beispiel netto schon nach ${jahre(G3.breakEvenMonateNetto)} Jahren. Wer das Geld sofort braucht oder mit kurzer Lebenserwartung rechnet, fährt mit der Vollrente besser.`,
  },
  {
    q: "Kann ich die Höhe der Teilrente ändern?",
    a: "Ja. Sie können die Teilrente bei der Rentenversicherung erhöhen, senken oder in eine Vollrente umwandeln lassen. Ein Wechsel in eine andere Rentenart ist nach der Bewilligung einer Altersrente aber nicht mehr möglich (§ 34 Abs. 2 SGB VI) — etwa von der Rente für langjährig Versicherte in die für schwerbehinderte Menschen.",
  },
  {
    q: "Zahle ich mit Teilrente weiter Rentenbeiträge?",
    a: "Ja, wenn Sie angestellt arbeiten. Vor der Regelaltersgrenze bleiben Sie rentenversicherungspflichtig, die neuen Entgeltpunkte erhöhen Ihre Rente ab der Regelaltersgrenze und danach jährlich zum 1. Juli (§ 66 Abs. 3a SGB VI). Das gilt bei Teil- und Vollrente gleich.",
  },
  {
    q: "Wie wird die Teilrente versteuert?",
    a: "Wie jede gesetzliche Rente: Der Besteuerungsanteil richtet sich nach dem Jahr des Rentenbeginns (2027: 84,5 %). Neben einem Gehalt wird die Rente mit Ihrem persönlichen Steuersatz besteuert — deshalb ist die Netto-Teilrente deutlich kleiner als die Brutto-Teilrente. Lohnsteuer wird auf die Rente nicht einbehalten; Sie müssen eine Steuererklärung abgeben.",
  },
  {
    q: "Gibt es die Teilrente auch nach der Regelaltersgrenze?",
    a: "Ja. Dann gibt es keinen Abschlag, sondern für den nicht bezogenen Teil 0,5 % Zuschlag je Monat. Wer nach der Regelaltersgrenze weiterarbeitet, kann außerdem bis 2.000 € Lohn im Monat steuerfrei verdienen (Aktivrente) — unabhängig davon, ob er Teil- oder Vollrente bezieht.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Teilrente-Rechner 2027"
        url={URL}
        breadcrumbLabel="Teilrente-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <TeilrenteRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Teilrente in Kürze" prose>
            <p>
              Eine Teilrente ist ein frei gewählter Teil der Altersrente, <strong>mindestens 10 %</strong>. Hinzuverdienen dürfen Sie
              unbegrenzt. Der Vorteil: Auf den noch nicht bezogenen Teil fällt weniger Abschlag an, und neben einem Gehalt zahlen Sie auf die
              kleinere Rente weniger Steuer. <strong>Neu ab 2027:</strong> Liegt die Teilrente über zwei Dritteln der Vollrente, gibt es kein
              Krankengeld mehr.
            </p>
            <p>
              Beispiel: {formatEUR(BASIS.renteOhneAbschlag)} Rente, zwei Jahre vorzeitig, 50 % Teilrente — {formatEUR(B50.teilrente)} jetzt,
              ab der Regelaltersgrenze {formatEUR(B50.vollrenteSpaeter)} statt {formatEUR(B50.vollrenteJetzt)} lebenslang.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Tabelle: Teilrente nach Prozentsatz" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Teilrente</th>
                    <th className="py-2 px-2 text-right">in den 2 Jahren</th>
                    <th className="py-2 px-2 text-right">Vollrente danach</th>
                    <th className="py-2 px-2 text-right">mehr / Monat</th>
                    <th className="py-2 pl-2 text-right">Krankengeld 2027</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  <tr>
                    <td className="py-2 pr-3 font-semibold">100 % (Vollrente)</td>
                    <td className="py-2 px-2 text-right font-mono">{formatEUR(B50.vollrenteJetzt)}</td>
                    <td className="py-2 px-2 text-right font-mono">{formatEUR(B50.vollrenteJetzt)}</td>
                    <td className="py-2 px-2 text-right font-mono">–</td>
                    <td className="py-2 pl-2 text-right">nein</td>
                  </tr>
                  {anteile.map(({ p, r }) => (
                    <tr key={p}>
                      <td className="py-2 pr-3 font-semibold">{p} %</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.teilrente)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.vollrenteSpaeter)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">+ {formatEUR(r.mehrBrutto)}</td>
                      <td className="py-2 pl-2 text-right">{r.krankengeldAb2027 ? "ja" : "nein"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              {formatEUR(BASIS.renteOhneAbschlag)} Rente ohne Abschlag, Beginn 24 Monate vorzeitig (7,2 % Abschlag), Wechsel zur Vollrente
              an der abschlagsfreien Altersgrenze. Brutto im Monat.
            </p>
          </Section>

          <Section id="netto" variant="card" title="Netto: 50 % Teilrente neben dem Gehalt" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Gehalt brutto</th>
                    <th className="py-2 px-2 text-right">Vollrente netto</th>
                    <th className="py-2 px-2 text-right">Teilrente netto</th>
                    <th className="py-2 pl-2 text-right">lohnt sich nach</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {gehaelter.map(({ l, r }) => (
                    <tr key={l}>
                      <td className="py-2 pr-3 font-semibold">{l ? formatEUR(l) : "kein Gehalt"}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.nettoVoll)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.nettoTeil)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{jahre(r.breakEvenMonateNetto)} Jahren</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Netto = Rente minus Kranken- und Pflegeversicherung der Rentner und minus der Steuer, die durch die Rente zusätzlich anfällt
              (Steuer 2027, Rentenbeginn 2027, mit Kindern, ohne Kirchensteuer). „Lohnt sich nach“ zählt ab dem Wechsel zur Vollrente.
            </p>
          </Section>

          <Section id="mehr" variant="muted" title="Passende Rechner" prose>
            <p>
              Den Abschlag in Euro und die Ausgleichszahlung zeigt der <Link href="/rentenabschlag-rechner" className={a}>Rentenabschlag-Rechner</Link>,
              ab wann Sie in Rente gehen können der <Link href="/renteneintrittsalter-rechner" className={a}>Renteneintrittsalter-Rechner</Link>.
              Arbeiten nach der Regelaltersgrenze: <Link href="/aktivrente-rechner" className={a}>Aktivrente-Rechner</Link>. Die Steuer auf
              Rente plus Gehalt: <Link href="/rentenbesteuerung-rechner" className={a}>Rentenbesteuerung-Rechner</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Teilrente = Rente ohne Abschlag × Zugangsfaktor × Prozentsatz. Der bezogene Teil behält den Zugangsfaktor, der Rest bekommt den
              Zugangsfaktor zum Zeitpunkt des Wechsels (§ 77 Abs. 3 SGB VI). Netto mit unserem Rentner-Rechenkern (KVdR, Pflegeversicherung,
              Einkommensteuer 2027 nach dem Regierungsentwurf). Neue Entgeltpunkte aus der Weiterarbeit entstehen in beiden Varianten gleich und
              sind nicht eingerechnet. Getestet gegen handgerechnete Fälle.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Rentenberatung; verbindlich ist der Bescheid der Deutschen
              Rentenversicherung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__42.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 42 SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__77.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 77 SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__66.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 66 SGB VI</a>,{" "}
              <a href="https://www.recht.bund.de/bgbl/1/2026/228/VO.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">BGBl. 2026 I Nr. 228</a> (§ 50 SGB V ab 2027).
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zur Teilrente">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
