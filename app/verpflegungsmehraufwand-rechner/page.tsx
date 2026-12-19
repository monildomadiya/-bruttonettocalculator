import type { Metadata } from "next";
import Link from "next/link";
import VerpflegungRechner from "./VerpflegungRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import {
  KUERZUNG,
  SACHBEZUG,
  VERPFLEGUNGSPAUSCHALE,
  berechneVerpflegung,
  essenmarkeHoechstwert,
  mahlzeitTag,
  reiseTage,
  unterkunftWert,
  verpflegungMonat,
} from "@/lib/verpflegung";

/*
 * Verpflegungsmehraufwand (§ 9 Abs. 4a EStG) + Sachbezugswerte 2026/2027 (§ 2 SvEV).
 * Rechenkern lib/verpflegung.ts (npm run test:verpflegung). 2027-Sachbezugswerte
 * aus der 17. SvEV-Änderungsverordnung (BR-Drs. 503/26, BGBl. 2026 I Nr. 324),
 * am Verordnungstext geprüft am 19.12.2026. Pauschalen 2027 unverändert.
 */

const PATH = "/verpflegungsmehraufwand-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Verpflegungsmehraufwand 2027: Rechner, Pauschalen & Sachbezugswerte";
const DESCRIPTION =
  "Verpflegungspauschale 2026/2027 berechnen: 14 € und 28 € pro Tag, Kürzung für Hotelfrühstück (5,60 €) und Mahlzeiten (11,20 €), steuerfreie Erstattung. Plus Sachbezugswerte 2027: 2,43 € / 4,70 €.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "verpflegungsmehraufwand rechner",
    "verpflegungsmehraufwand 2027",
    "verpflegungspauschale 2027",
    "verpflegungspauschale 2026",
    "sachbezugswerte 2027",
    "sachbezugswert mahlzeit 2027",
    "kürzung verpflegungspauschale frühstück",
    "spesen dienstreise 2027",
    "essensmarken 2027",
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

const voll = VERPFLEGUNGSPAUSCHALE.voll;
const K_F = KUERZUNG.fruehstueck * voll;
const K_M = KUERZUNG.mittag * voll;
const REISE3 = berechneVerpflegung({ tage: reiseTage(3, true) });
const reisen = [0, 1, 2, 3, 4, 5].map((n) => ({
  n,
  ohne: berechneVerpflegung({ tage: reiseTage(n, false) }).summe,
  mit: berechneVerpflegung({ tage: reiseTage(n, true) }).summe,
}));
const S26 = SACHBEZUG[2026];
const S27 = SACHBEZUG[2027];
const tagVoll = (j: 2026 | 2027) => Math.round((verpflegungMonat(j) / 30) * 100) / 100;
const qm = (x: number) => x.toLocaleString("de-DE", { minimumFractionDigits: 2 }) + " €/m²";

const sachbezugZeilen: { l: string; a: string; b: string }[] = [
  { l: "Verpflegung im Monat", a: formatEUR(verpflegungMonat(2026)), b: formatEUR(verpflegungMonat(2027)) },
  { l: "Frühstück im Monat", a: formatEUR(S26.fruehstueck), b: formatEUR(S27.fruehstueck) },
  { l: "Mittag- bzw. Abendessen im Monat", a: formatEUR(S26.mittag), b: formatEUR(S27.mittag) },
  { l: "Frühstück je Mahlzeit", a: formatEUR(mahlzeitTag(2026, "fruehstueck")), b: formatEUR(mahlzeitTag(2027, "fruehstueck")) },
  { l: "Mittag- oder Abendessen je Mahlzeit", a: formatEUR(mahlzeitTag(2026, "mittag")), b: formatEUR(mahlzeitTag(2027, "mittag")) },
  { l: "Vollverpflegung je Tag", a: formatEUR(tagVoll(2026)), b: formatEUR(tagVoll(2027)) },
  { l: "Essenmarke: Höchstwert für Bewertung mit Sachbezugswert", a: formatEUR(essenmarkeHoechstwert(2026)), b: formatEUR(essenmarkeHoechstwert(2027)) },
  { l: "Unterkunft im Monat", a: formatEUR(S26.unterkunft), b: formatEUR(S27.unterkunft) },
  { l: "Wohnung (wenn ortsübliche Miete nicht feststellbar)", a: qm(S26.wohnungQm), b: qm(S27.wohnungQm) },
  { l: "Wohnung, einfache Ausstattung", a: qm(S26.wohnungQmEinfach), b: qm(S27.wohnungQmEinfach) },
];

const unterkunftZeilen = [
  { l: "Unterkunft allein", w: unterkunftWert({ jahr: 2027 }) },
  { l: "im Haushalt des Arbeitgebers oder Gemeinschaftsunterkunft (−15 %)", w: unterkunftWert({ jahr: 2027, haushaltOderGemeinschaft: true }) },
  { l: "Jugendliche unter 18 / Auszubildende (−15 %)", w: unterkunftWert({ jahr: 2027, jugendlichOderAzubi: true }) },
  { l: "mit 2 Beschäftigten belegt (−40 %)", w: unterkunftWert({ jahr: 2027, belegung: 2 }) },
  { l: "mit 3 Beschäftigten belegt (−50 %)", w: unterkunftWert({ jahr: 2027, belegung: 3 }) },
  { l: "mit mehr als 3 Beschäftigten belegt (−60 %)", w: unterkunftWert({ jahr: 2027, belegung: 4 }) },
];

const faqs = [
  {
    q: "Wie hoch ist die Verpflegungspauschale 2027?",
    a: `Unverändert ${formatEUR(VERPFLEGUNGSPAUSCHALE.teil)} für einen Tag mit mehr als 8 Stunden Abwesenheit sowie für An- und Abreisetage einer mehrtägigen Reise und ${formatEUR(voll)} für jeden vollen Tag mit 24 Stunden Abwesenheit (§ 9 Abs. 4a EStG). Die Beträge gelten seit 2020; auch das Einkommensteuerreformgesetz 2027 ändert sie im Entwurf nicht.`,
  },
  {
    q: "Wie wird die Verpflegungspauschale bei Hotelfrühstück gekürzt?",
    a: `Stellt der Arbeitgeber eine Mahlzeit, wird die Pauschale gekürzt: für ein Frühstück um ${formatEUR(K_F)} (20 % von 28 €), für ein Mittag- oder Abendessen um je ${formatEUR(K_M)} (40 %). Die Kürzung richtet sich immer nach der vollen Tagespauschale, auch an einem 14-€-Tag, darf aber nicht unter 0 € führen. Beispiel: drei Übernachtungen mit Frühstück ergeben ${formatEUR(REISE3.pauschalen)} Pauschalen minus ${formatEUR(REISE3.kuerzungen)} = ${formatEUR(REISE3.summe)}.`,
  },
  {
    q: "Was sind die Sachbezugswerte 2027?",
    a: `Ab 1. Januar 2027 gelten für Verpflegung ${formatEUR(verpflegungMonat(2027))} im Monat (Frühstück ${formatEUR(S27.fruehstueck)}, Mittag- und Abendessen je ${formatEUR(S27.mittag)}), für eine einzelne Mahlzeit also ${formatEUR(mahlzeitTag(2027, "fruehstueck"))} für ein Frühstück und ${formatEUR(mahlzeitTag(2027, "mittag"))} für ein Mittag- oder Abendessen. Unterkunft: ${formatEUR(S27.unterkunft)} im Monat. Festgelegt durch die 17. Verordnung zur Änderung der Sozialversicherungsentgeltverordnung (Bundesrat zugestimmt am 16.10.2026).`,
  },
  {
    q: "Wie viel darf eine Essenmarke 2027 wert sein?",
    a: `Eine Essenmarke wird mit dem Sachbezugswert von ${formatEUR(mahlzeitTag(2027, "mittag"))} bewertet, wenn ihr Wert den Sachbezugswert um nicht mehr als 3,10 € übersteigt (R 8.1 Abs. 7 LStR) — 2027 also bis ${formatEUR(essenmarkeHoechstwert(2027))}. Zahlt der Mitarbeiter mindestens den Sachbezugswert selbst, ist nichts zu versteuern; sonst kann der Arbeitgeber die Differenz pauschal mit 25 % versteuern.`,
  },
  {
    q: "Wann gibt es die 14-€-Pauschale bei eintägigen Reisen?",
    a: "Wenn Sie an dem Tag mehr als 8 Stunden von Ihrer Wohnung und Ihrer ersten Tätigkeitsstätte weg sind. Geht die Tätigkeit ohne Übernachtung über Mitternacht, zählt sie für den Tag, an dem Sie überwiegend abwesend waren. Wer 8 Stunden oder weniger unterwegs ist, bekommt keine Pauschale.",
  },
  {
    q: "Was ist die Dreimonatsfrist?",
    a: "Die Pauschalen gibt es nur für die ersten drei Monate einer längerfristigen Tätigkeit an derselben auswärtigen Tätigkeitsstätte. Eine Unterbrechung von mindestens vier Wochen — etwa durch Urlaub, Krankheit oder Einsatz woanders — lässt die Frist neu beginnen. Fahrt- und Übernachtungskosten sind davon nicht betroffen.",
  },
  {
    q: "Darf der Arbeitgeber mehr als die Pauschale zahlen?",
    a: `Steuerfrei nur bis zur (gekürzten) Pauschale (§ 3 Nr. 16 EStG). Den Betrag darüber kann er pauschal mit 25 % versteuern, bis zum Doppelten der ungekürzten Pauschalen (§ 40 Abs. 2 Satz 1 Nr. 4 EStG); was darüber hinausgeht, ist normaler Arbeitslohn. Zahlt der Arbeitgeber weniger als die Pauschale, können Sie die Differenz als Werbungskosten absetzen.`,
  },
  {
    q: "Werden Mahlzeiten auf der Dienstreise versteuert?",
    a: `Übliche Mahlzeiten bis 60 €, die der Arbeitgeber auf einer Auswärtstätigkeit stellt, werden nicht versteuert, wenn Sie für den Tag eine Verpflegungspauschale beanspruchen könnten — stattdessen wird die Pauschale gekürzt. Gibt es keine Pauschale (bis 8 Stunden oder nach drei Monaten), ist die Mahlzeit mit dem Sachbezugswert zu versteuern: 2027 ${formatEUR(mahlzeitTag(2027, "mittag"))} für ein Mittagessen.`,
  },
  {
    q: "Gelten im Ausland andere Pauschalen?",
    a: "Ja. Für Auslandsreisen setzt das Bundesministerium der Finanzen länderweise Pauschalen fest — 120 % bzw. 80 % der Auslandstagegelder nach dem Bundesreisekostengesetz. Maßgeblich ist der Ort, den Sie vor 24 Uhr Ortszeit zuletzt erreichen. Die Kürzung für Mahlzeiten richtet sich dann nach der vollen Pauschale des jeweiligen Landes. Dieser Rechner rechnet nur die Inlandspauschalen.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Verpflegungsmehraufwand-Rechner 2027"
        url={URL}
        breadcrumbLabel="Verpflegungsmehraufwand-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <VerpflegungRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Verpflegungspauschale 2026 und 2027 in Kürze" prose>
            <p>
              Für beruflich veranlasste Reisen gibt es <strong>{formatEUR(VERPFLEGUNGSPAUSCHALE.teil)}</strong> für Tage mit mehr als 8 Stunden
              Abwesenheit sowie An- und Abreisetage und <strong>{formatEUR(voll)}</strong> für volle Tage. Stellt der Arbeitgeber Mahlzeiten,
              wird gekürzt: <strong>{formatEUR(K_F)}</strong> je Frühstück, <strong>{formatEUR(K_M)}</strong> je Mittag- oder Abendessen. 2027
              bleiben die Pauschalen gleich; neu sind nur die Sachbezugswerte.
            </p>
            <p>
              Beispiel: drei Nächte im Hotel mit Frühstück — Anreise {formatEUR(14)}, zwei volle Tage je {formatEUR(28 - K_F)}, Abreise{" "}
              {formatEUR(14 - K_F)}, zusammen <strong>{formatEUR(REISE3.summe)}</strong>.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Tabelle: Verpflegungsmehraufwand nach Reisedauer" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Reise</th>
                    <th className="py-2 px-2 text-right">ohne gestellte Mahlzeiten</th>
                    <th className="py-2 pl-2 text-right">mit Hotelfrühstück</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {reisen.map((r) => (
                    <tr key={r.n}>
                      <td className="py-2 pr-3 font-semibold">
                        {r.n === 0 ? "eintägig, mehr als 8 Std." : `${r.n} Übernachtung${r.n > 1 ? "en" : ""} (${r.n + 1} Tage)`}
                      </td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(r.ohne)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{r.n === 0 ? "–" : formatEUR(r.mit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">Inland, 2026 und 2027 gleich. Bei mehreren Mahlzeiten je Tag wird höchstens bis 0 € gekürzt.</p>
          </Section>

          <Section id="sachbezugswerte" variant="card" title="Sachbezugswerte 2027 und 2026" prose>
            <p>
              Sachbezugswerte bewerten Mahlzeiten und Unterkunft, die der Arbeitgeber stellt — für Lohnsteuer und Sozialversicherung. Die
              Werte für 2027 hat der Bundesrat am 16. Oktober 2026 beschlossen (BR-Drs. 503/26).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Sachbezug</th>
                    <th className="py-2 px-2 text-right">2026</th>
                    <th className="py-2 pl-2 text-right">2027</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {sachbezugZeilen.map((z) => (
                    <tr key={z.l}>
                      <td className="py-2 pr-3 font-semibold">{z.l}</td>
                      <td className="py-2 px-2 text-right font-mono">{z.a}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{z.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Je Mahlzeit = Monatswert ÷ 30. Essenmarke: Sachbezugswert + 3,10 € (R 8.1 Abs. 7 LStR). Gibt der Arbeitgeber Verpflegung auch für
              Familienangehörige aus, erhöhen sich die Werte je Angehörigem um 30 bis 100 % (§ 2 Abs. 2 SvEV).
            </p>
          </Section>

          <Section id="unterkunft" variant="card" title="Unterkunft 2027: Werte mit Abschlägen" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[420px]">
                <tbody className="divide-y divide-black/[0.06]">
                  {unterkunftZeilen.map((z) => (
                    <tr key={z.l}>
                      <td className="py-2 pr-3">{z.l}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{formatEUR(z.w)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Die Abschläge werden zusammengerechnet: eine Auszubildende in einer Gemeinschaftsunterkunft im Zweibettzimmer kommt auf{" "}
              {formatEUR(unterkunftWert({ jahr: 2027, haushaltOderGemeinschaft: true, jugendlichOderAzubi: true, belegung: 2 }))} (−70 %).
            </p>
          </Section>

          <Section id="regeln" variant="card" title="Wann es die Pauschale gibt — und wann nicht" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Auswärtstätigkeit:</strong> Sie arbeiten außerhalb Ihrer Wohnung und Ihrer ersten Tätigkeitsstätte, etwa beim Kunden,
                auf Montage oder auf Baustellen. Der tägliche Weg ins eigene Büro zählt nicht.
              </li>
              <li>
                <strong>Erste Tätigkeitsstätte:</strong> Wer keine hat (z. B. Außendienst, Berufskraftfahrer), bekommt die Pauschale ab
                mehr als 8 Stunden Abwesenheit von der Wohnung.
              </li>
              <li>
                <strong>Doppelte Haushaltsführung:</strong> Pauschalen nur für die ersten drei Monate am neuen Beschäftigungsort.
              </li>
              <li>
                <strong>Belege:</strong> Keine Essensquittungen nötig, aber ein Nachweis von Reisedauer und Ziel (Reisekostenabrechnung,
                Fahrtenbuch, Kalender).
              </li>
            </ul>
          </Section>

          <Section id="mehr" variant="muted" title="Passende Rechner" prose>
            <p>
              Fahrten zur Arbeit rechnet der{" "}
              <Link href="/pendlerpauschale-rechner" className="text-[#E60A1C] font-semibold hover:underline">Pendlerpauschale-Rechner</Link>, was die
              Werbungskosten in der Steuererklärung bringen der{" "}
              <Link href="/steuerrueckerstattung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Steuerrückerstattung-Rechner</Link>.
              Alle Posten der Steuererklärung: <Link href="/blog/werbungskosten-2026" className="text-[#E60A1C] font-semibold hover:underline">Werbungskosten 2026</Link>.
              Für Schichtarbeit gibt es den{" "}
              <Link href="/zuschlaege-rechner" className="text-[#E60A1C] font-semibold hover:underline">Zuschläge-Rechner</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Pauschale je Tag nach § 9 Abs. 4a EStG, minus 20 % bzw. 40 % der vollen Tagespauschale für jede gestellte Mahlzeit, höchstens bis
              0 €; eine Zuzahlung für die Mahlzeit mindert die Kürzung. Die Sachbezugswerte stammen aus der Sozialversicherungsentgeltverordnung;
              die Werte 2027 haben wir am Verordnungstext geprüft. Unser Rechenkern ist gegen handgerechnete Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Steuerberatung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__9.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 9 EStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__40.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 40 EStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svev/__2.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 2 SvEV</a>,{" "}
              <a href="https://dserver.bundestag.de/brd/2026/0503-26.pdf" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">BR-Drs. 503/26</a>,
              BMF-Schreiben Reisekosten vom 25.11.2020.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zu Verpflegungspauschale und Sachbezugswerten">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
