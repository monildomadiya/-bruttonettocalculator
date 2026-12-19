import type { Metadata } from "next";
import Link from "next/link";
import PflegegeldRechner from "./PflegegeldRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { PFLEGE_2027_STATUS } from "@/lib/config2027";
import {
  ENTLASTUNG_MONAT_2026,
  ENTLASTUNG_QUARTAL_AB_2027,
  JAHRESBETRAG_VERHINDERUNG_KURZZEIT,
  PFLEGE_PAUSCHBETRAG,
  SCHWELLEN,
  VERHINDERUNG_MAX_AB_2027,
  kombinationsleistung,
  pflegegeld,
  pflegegeldTeilmonat,
  sachleistung,
  type Pflegegrad,
} from "@/lib/pflegegeld";

/*
 * Pflegegeld-Rechner 2026/2027/2028. Rechenkern lib/pflegegeld.ts (npm run test:pflegegeld).
 * 2027/2028 aus dem Pflegeneuordnungsgesetz in der Ausschussfassung BT-Drs. 21/9687
 * (geprüft am 19.12.2026) — NICHT aus dem Regierungsentwurf 21/8869, dessen
 * „Entlastungsbudget“ (380/630/890/1.080 €) der Ausschuss gestrichen hat.
 * Sobald die BGBl-Fundstelle vorliegt: Quelle ergänzen.
 */

const PATH = "/pflegegeld-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Pflegegeld 2027: Rechner & Tabelle nach Pflegegrad (Pflegereform)";
const DESCRIPTION =
  "Pflegegeld 2027 je Pflegegrad: 347 €, 599 €, 800 €, 990 € — 2028 je 9 € mehr. Rechner für Pflegegeld, Sachleistung und Kombinationsleistung, Entlastungsbetrag 393 € je Quartal, neue Pflegegrad-Schwellen.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pflegegeld rechner",
    "pflegegeld 2027",
    "pflegegeld 2026",
    "pflegegeld tabelle",
    "pflegegeld pflegegrad 2",
    "pflegegeld pflegegrad 3",
    "kombinationsleistung berechnen",
    "pflegereform 2027",
    "entlastungsbetrag 2027",
    "pflegegrad punkte 2027",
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

const GRADE: Pflegegrad[] = [2, 3, 4, 5];
const KOMBI = kombinationsleistung(3, 2027, sachleistung(3, 2027) / 2);
const s26 = SCHWELLEN.bis2026;
const s27 = SCHWELLEN.ab2027;
const pkt = (x: number) => x.toLocaleString("de-DE");
const schwellenZeilen = ([1, 2, 3, 4, 5] as Pflegegrad[]).map((g, i) => ({
  g,
  alt: `${pkt(s26[i])} bis unter ${i < 4 ? pkt(s26[i + 1]) : "100"}`.replace("bis unter 100", "bis 100"),
  neu: `${pkt(s27[i])} bis unter ${i < 4 ? pkt(s27[i + 1]) : "100"}`.replace("bis unter 100", "bis 100"),
}));
const a = "text-[#E60A1C] font-semibold hover:underline";

const faqs = [
  {
    q: "Wie hoch ist das Pflegegeld 2027?",
    a: `Genauso hoch wie 2026: ${formatEUR(pflegegeld(2, 2027))} bei Pflegegrad 2, ${formatEUR(pflegegeld(3, 2027))} bei Pflegegrad 3, ${formatEUR(pflegegeld(4, 2027))} bei Pflegegrad 4 und ${formatEUR(pflegegeld(5, 2027))} bei Pflegegrad 5 im Monat. Die für 2028 geplante allgemeine Erhöhung entfällt; stattdessen steigt das Pflegegeld zum 1. Januar 2028 um je 9 €. Ab 2029 werden die Beträge jährlich angepasst.`,
  },
  {
    q: "Wie hoch ist das Pflegegeld 2028?",
    a: `${formatEUR(pflegegeld(2, 2028))} (Pflegegrad 2), ${formatEUR(pflegegeld(3, 2028))} (Pflegegrad 3), ${formatEUR(pflegegeld(4, 2028))} (Pflegegrad 4) und ${formatEUR(pflegegeld(5, 2028))} (Pflegegrad 5). Die Pflegesachleistung bleibt 2028 unverändert.`,
  },
  {
    q: "Gibt es bei Pflegegrad 1 Pflegegeld?",
    a: `Nein. Bei Pflegegrad 1 gab es nie Pflegegeld. 2026 bekommen Menschen mit Pflegegrad 1 aber den Entlastungsbetrag von ${formatEUR(ENTLASTUNG_MONAT_2026)} im Monat. Ab 2027 gibt es ihn nur noch ab Pflegegrad 2. Wer am 31. Dezember 2026 schon in Pflegegrad 1 eingestuft war, kann ihn noch bis 30. Juni 2028 nutzen.`,
  },
  {
    q: "Wie wird die Kombinationsleistung berechnet?",
    a: `Das Pflegegeld sinkt um den Prozentsatz, zu dem Sie die Pflegesachleistung nutzen (§ 38 SGB XI). Beispiel Pflegegrad 3 im Jahr 2027: Der Pflegedienst rechnet ${formatEUR(KOMBI.sachGenutzt)} ab, das ist die Hälfte von ${formatEUR(KOMBI.sachleistungMax)}. Dann gibt es noch die Hälfte des Pflegegeldes: ${formatEUR(KOMBI.pflegegeld)}. An die Aufteilung sind Sie sechs Monate gebunden.`,
  },
  {
    q: "Was ändert sich beim Pflegegrad ab 2027?",
    a: `Die Punkte-Schwellen steigen: Pflegegrad 1 gibt es ab 2027 erst ab ${pkt(s27[0])} statt ${pkt(s26[0])} Punkten, Pflegegrad 2 ab ${pkt(s27[1])} statt ${pkt(s26[1])} und Pflegegrad 3 ab ${pkt(s27[2])} statt ${pkt(s26[2])} Punkten. Pflegegrad 4 und 5 bleiben bei 70 und 90 Punkten. Maßgeblich ist das Recht am Tag des Antrags. Ein bestehender Pflegegrad geht allein wegen der neuen Schwellen nicht verloren (§ 142b SGB XI).`,
  },
  {
    q: "Wie hoch ist der Entlastungsbetrag 2027?",
    a: `${formatEUR(ENTLASTUNG_QUARTAL_AB_2027)} je Kalendervierteljahr für Pflegegrad 2 bis 5, das entspricht den bisherigen ${formatEUR(ENTLASTUNG_MONAT_2026)} im Monat. Neu: Sie können den ganzen Quartalsbetrag schon zu Beginn des Quartals nutzen, nicht verbrauchte Beträge verfallen aber am Quartalsende. Reste aus 2026 können Sie noch bis 30. Juni 2027 einsetzen.`,
  },
  {
    q: "Was ist mit Verhinderungspflege und Kurzzeitpflege ab 2027?",
    a: `Beide bleiben. Sie teilen sich ab 2027 einen „Überbrückungsbetrag“ von bis zu ${formatEUR(JAHRESBETRAG_VERHINDERUNG_KURZZEIT)} im Jahr, wie der heutige Gemeinsame Jahresbetrag. Für Verhinderungspflege gilt eine neue Obergrenze je Pflegegrad: ${formatEUR(VERHINDERUNG_MAX_AB_2027[2])} bei Pflegegrad 2, ${formatEUR(VERHINDERUNG_MAX_AB_2027[3])} bei 3, ${formatEUR(VERHINDERUNG_MAX_AB_2027[4])} bei 4 und ${formatEUR(VERHINDERUNG_MAX_AB_2027[5])} bei 5. Während der Verhinderungs- oder Kurzzeitpflege wird bis zu acht Wochen das halbe Pflegegeld weitergezahlt.`,
  },
  {
    q: "Muss man Pflegegeld versteuern?",
    a: `Nein. Pflegegeld ist für die pflegebedürftige Person steuerfrei. Gibt sie es an pflegende Angehörige weiter, ist es auch für diese steuerfrei (§ 3 Nr. 36 EStG). Die Pflegeperson kann zusätzlich einen Pflege-Pauschbetrag geltend machen: ${formatEUR(PFLEGE_PAUSCHBETRAG[2])} bei Pflegegrad 2, ${formatEUR(PFLEGE_PAUSCHBETRAG[3])} bei 3 und ${formatEUR(PFLEGE_PAUSCHBETRAG[4])} bei 4 oder 5 im Jahr (§ 33b Abs. 6 EStG).`,
  },
  {
    q: "Wird das Pflegegeld bei Krankenhausaufenthalt oder im Sterbemonat gekürzt?",
    a: `Bei einem Krankenhausaufenthalt, einer Reha oder häuslicher Krankenpflege wird das Pflegegeld in den ersten acht Wochen weitergezahlt (§ 34 Abs. 2 SGB XI). Besteht der Anspruch nicht den ganzen Monat, wird pro Tag 1/30 gezahlt; bei Pflegegrad 2 sind das für 15 Tage ${formatEUR(pflegegeldTeilmonat(2, 2027, 15))}. Im Sterbemonat wird das Pflegegeld bis zum Monatsende gezahlt.`,
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Pflegegeld-Rechner 2027"
        url={URL}
        breadcrumbLabel="Pflegegeld-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <PflegegeldRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Pflegegeld 2027 in Kürze" prose>
            <p>
              Das Pflegegeld bleibt 2027 unverändert: <strong>{formatEUR(pflegegeld(2, 2027))}</strong> (Pflegegrad 2),{" "}
              <strong>{formatEUR(pflegegeld(3, 2027))}</strong> (3), <strong>{formatEUR(pflegegeld(4, 2027))}</strong> (4) und{" "}
              <strong>{formatEUR(pflegegeld(5, 2027))}</strong> (5) im Monat. Zum 1. Januar 2028 steigt es um je 9 €. Neu ab 2027 sind
              strengere Punkte-Schwellen für die Pflegegrade 1 bis 3 und der Entlastungsbetrag von {formatEUR(ENTLASTUNG_QUARTAL_AB_2027)} je
              Quartal, den es nur noch ab Pflegegrad 2 gibt.
            </p>
            <p>
              {PFLEGE_2027_STATUS.satz}. Der Regierungsentwurf hatte noch ein höheres „Entlastungsbudget“ statt des Pflegegeldes vorgesehen;
              das hat der Gesundheitsausschuss gestrichen.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Pflegegeld-Tabelle 2026, 2027 und 2028" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Pflegegrad</th>
                    <th className="py-2 px-2 text-right">Pflegegeld 2026</th>
                    <th className="py-2 px-2 text-right">Pflegegeld 2027</th>
                    <th className="py-2 px-2 text-right">Pflegegeld 2028</th>
                    <th className="py-2 pl-2 text-right">Sachleistung 2026–2028</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  <tr>
                    <td className="py-2 pr-3 font-semibold">1</td>
                    <td className="py-2 px-2 text-right font-mono">–</td>
                    <td className="py-2 px-2 text-right font-mono">–</td>
                    <td className="py-2 px-2 text-right font-mono">–</td>
                    <td className="py-2 pl-2 text-right font-mono">–</td>
                  </tr>
                  {GRADE.map((g) => (
                    <tr key={g}>
                      <td className="py-2 pr-3 font-semibold">{g}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(pflegegeld(g, 2026))}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{formatEUR(pflegegeld(g, 2027))}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(pflegegeld(g, 2028))}</td>
                      <td className="py-2 pl-2 text-right font-mono">{formatEUR(sachleistung(g, 2027))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Beträge je Monat. Pflegegeld nach § 37, Sachleistung (Pflegedienst) nach § 36 SGB XI. Ab 2029 steigen alle Leistungsbeträge
              jährlich mit der Kerninflation, höchstens mit den Löhnen.
            </p>
          </Section>

          <Section id="pflegegrad-punkte" variant="card" title="Pflegegrad-Punkte: alte und neue Schwellen ab 2027" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[440px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Pflegegrad</th>
                    <th className="py-2 px-2 text-right">Antrag bis 31.12.2026</th>
                    <th className="py-2 pl-2 text-right">Antrag ab 1.1.2027</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {schwellenZeilen.map((z) => (
                    <tr key={z.g}>
                      <td className="py-2 pr-3 font-semibold">{z.g}</td>
                      <td className="py-2 px-2 text-right font-mono">{z.alt}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{z.neu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Gesamtpunkte aus dem Gutachten des Medizinischen Dienstes (§ 15 Abs. 3 SGB XI). Wer heute einen Pflegegrad hat, behält ihn bis
              zur nächsten Begutachtung; auch dann führen allein die neuen Schwellen nicht zum Verlust des Pflegegrades (§ 142b). Für Kinder
              bis 18 Monate gelten eigene Regeln.
            </p>
          </Section>

          <Section id="weitere-leistungen" variant="card" title="Weitere Leistungen bei häuslicher Pflege" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Entlastungsbetrag:</strong> 2026 {formatEUR(ENTLASTUNG_MONAT_2026)} im Monat (Pflegegrad 1–5), ab 2027{" "}
                {formatEUR(ENTLASTUNG_QUARTAL_AB_2027)} je Quartal (Pflegegrad 2–5), für Alltagshilfen, Tages- und Nachtpflege oder
                Kurzzeitpflege, nur gegen Beleg.
              </li>
              <li>
                <strong>Umwandlung:</strong> Bis zu 40 % der Pflegesachleistung dürfen für anerkannte Angebote zur Unterstützung im Alltag
                genutzt werden; das bleibt auch ab 2027.
              </li>
              <li>
                <strong>Verhinderungs- und Kurzzeitpflege:</strong> zusammen bis zu {formatEUR(JAHRESBETRAG_VERHINDERUNG_KURZZEIT)} im Jahr.
                Springen nahe Angehörige nicht beruflich ein, zahlt die Kasse dafür höchstens das Zweifache des Pflegegeldes.
              </li>
              <li>
                <strong>Tages- und Nachtpflege:</strong> zusätzlich, ohne Anrechnung auf Pflegegeld oder Sachleistung.
              </li>
              <li>
                <strong>Pflegehilfsmittel zum Verbrauch</strong> (Handschuhe, Desinfektion): 2026 bis 42 € im Monat. Ab 2027 bleibt dieser
                Anspruch laut Ausschussbegründung nur für Pflegebedürftige bis 25 Jahre; Ältere sollen sie über das Pflegegeld bezahlen.
              </li>
            </ul>
          </Section>

          <Section id="mehr" variant="muted" title="Passende Rechner" prose>
            <p>
              Den Beitrag zur Pflegeversicherung (2027 mit 0,9 % Kinderlosenzuschlag) zeigt der{" "}
              <Link href="/" className={a}>Brutto-Netto-Rechner</Link>. Wer Angehörige pflegt und weniger arbeitet, rechnet die Folgen mit dem{" "}
              <Link href="/teilzeitrechner" className={a}>Teilzeit-Rechner</Link>. Zahlt das Sozialamt für das Pflegeheim der Eltern: <Link href="/elternunterhalt-rechner" className={a}>Elternunterhalt-Rechner</Link>. Für Rentner:{" "}
              <Link href="/rente-brutto-netto-rechner" className={a}>Rente brutto netto</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Pflegegeld und Sachleistung je Pflegegrad nach §§ 36 und 37 SGB XI; die Kombinationsleistung kürzt das Pflegegeld um den
              genutzten Anteil der Sachleistung (§ 38). Die Werte 2027 und 2028 haben wir an der Ausschussfassung des
              Pflegeneuordnungsgesetzes geprüft, die Bundestag und Bundesrat beschlossen haben. Unser Rechenkern ist gegen handgerechnete
              Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Pflegeberatung; verbindlich entscheidet Ihre Pflegekasse. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_11/__37.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 37 SGB XI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_11/__36.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 36 SGB XI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_11/__38.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 38 SGB XI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_11/__45b.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 45b SGB XI</a>,{" "}
              <a href="https://dserver.bundestag.de/btd/21/096/2109687.pdf" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">BT-Drs. 21/9687</a>,{" "}
              <a href={PFLEGE_2027_STATUS.quelle} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">{PFLEGE_2027_STATUS.quelleName}</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Pflegegeld">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
