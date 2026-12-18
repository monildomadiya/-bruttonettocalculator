import type { Metadata } from "next";
import Link from "next/link";
import NettoBruttoRechnerAT from "./NettoBruttoRechnerAT";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { nettoZuBruttoAT, formatEURat as eur } from "@/lib/oesterreich";

/*
 * Semrush AT (18.12.2026): "netto brutto rechner österreich" 4.400 Suchen/Monat,
 * KD 21 — es gab nur die Richtung Brutto → Netto. Rechenkern:
 * nettoZuBruttoAT in lib/oesterreich.ts (Bisektion über berechneBruttoNettoAT,
 * Rundreise-Test in scripts/oesterreich.test.mts).
 */

const URL = "https://bruttonettocalculator.com/netto-brutto-rechner-oesterreich";
const TITLE = "Netto Brutto Rechner Österreich 2026 & 2027";
const DESCRIPTION =
  "Netto in Brutto umrechnen für Österreich: Welches Bruttogehalt brauche ich für mein Wunsch-Netto? Mit 14 Gehältern, SV, Lohnsteuer und Tabelle 2026/2027.";
const STAND = "18. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "netto brutto rechner österreich",
    "netto in brutto österreich",
    "netto brutto rechner",
    "wunschnetto österreich",
    "brutto aus netto berechnen österreich",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/netto-brutto-rechner-oesterreich")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_AT",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const BASIS = {
  bundesland: "wien" as const,
  gehaelter: 14 as const,
  kinderUnter18: 0,
  kinderAb18: 0,
  familienbonusVoll: true,
  avab: false,
  pendler: "keine" as const,
  pendlerKm: 0,
};
const NETTO = [1200, 1500, 1800, 2000, 2200, 2500, 2800, 3000, 3500, 4000];
const zeilen = NETTO.map((n) => ({
  netto: n,
  b26: nettoZuBruttoAT(n, { ...BASIS, jahr: 2026 }).laufend.brutto,
  b27: nettoZuBruttoAT(n, { ...BASIS, jahr: 2027 }).laufend.brutto,
}));
const z2000 = zeilen.find((z) => z.netto === 2000)!;
const z3000 = zeilen.find((z) => z.netto === 3000)!;

const faqs = [
  {
    q: "Wie viel brutto sind 2.000 € netto in Österreich?",
    a: `Für 2.000 € netto im Monat brauchen Angestellte 2026 rund ${eur(z2000.b26)} brutto (14 Gehälter, ohne Absetzbeträge). Urlaubs- und Weihnachtsgeld kommen zusätzlich dazu und sind günstiger besteuert.`,
  },
  {
    q: "Wie viel brutto sind 3.000 € netto?",
    a: `Rund ${eur(z3000.b26)} brutto im Monat (2026). Je höher das Gehalt, desto größer der Abstand zwischen Brutto und Netto, weil der Lohnsteuertarif progressiv ist.`,
  },
  {
    q: "Wie rechnet man Netto in Brutto um?",
    a: "Eine einfache Formel gibt es nicht, weil Sozialversicherung und Lohnsteuer vom Brutto abhängen. Der Rechner sucht deshalb das Bruttogehalt, bei dem nach allen Abzügen genau Ihr Wunsch-Netto übrig bleibt, mit denselben Regeln wie der Brutto-Netto-Rechner.",
  },
  {
    q: "Gilt das Ergebnis auch für Urlaubs- und Weihnachtsgeld?",
    a: "Das Wunsch-Netto bezieht sich auf das laufende Monatsgehalt. Die zwei Sonderzahlungen werden mit dem festen Satz von 6 % besteuert (nach Freibetrag) und erscheinen im Ergebnis gesondert, ebenso das Jahresnetto.",
  },
  {
    q: "Wie verändert sich das nötige Brutto 2027?",
    a: `Durch die Anpassung von Tarifstufen und Sozialversicherung verschiebt sich der Wert leicht: Für 3.000 € netto sind 2027 rund ${eur(z3000.b27)} brutto nötig, 2026 ${eur(z3000.b26)}.`,
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Netto Brutto Rechner Österreich"
        url={URL}
        breadcrumbLabel="Netto Brutto Rechner Österreich"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-18"
      />
      <NettoBruttoRechnerAT />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="tabelle" variant="card" title="Netto-Brutto-Tabelle Österreich 2026 und 2027" prose>
            <p>
              Benötigtes Bruttogehalt pro Monat für ein laufendes Wunsch-Netto. Angestellte in Wien, 14 Gehälter, ohne Kinder,
              Absetzbeträge und Pendlerpauschale.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[420px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Netto / Monat</th>
                    <th className="py-2 px-2 text-right">Brutto 2026</th>
                    <th className="py-2 pl-2 text-right">Brutto 2027</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {zeilen.map((z) => (
                    <tr key={z.netto}>
                      <td className="py-2 pr-3 font-semibold">{eur(z.netto)}</td>
                      <td className="py-2 px-2 text-right font-mono">{eur(z.b26)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{eur(z.b27)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              Die andere Richtung rechnet der{" "}
              <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Brutto Netto Rechner Österreich</Link>
              ; für 2027 gibt es den{" "}
              <Link href="/brutto-netto-rechner-oesterreich-2027" className="text-[#E60A1C] font-semibold hover:underline">Rechner 2027</Link>, für
              Pensionen den{" "}
              <Link href="/pension-brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Pensionsrechner</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Der Rechner sucht das Monatsbrutto, bei dem nach Sozialversicherung (Dienstnehmeranteil inkl. AK-Umlage und
              Wohnbauförderung) und Lohnsteuer nach § 33 EStG 1988 Ihr Wunsch-Netto bleibt. Bis zur Geringfügigkeitsgrenze fallen
              keine Abzüge an, Brutto und Netto sind gleich. Gehaltsverhandlungen in Österreich laufen meist über das
              Jahresbrutto: Multiplizieren Sie das Monatsbrutto mit 14.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Alle Angaben ohne Gewähr, keine Steuerberatung. Rechenwerte und Quellen wie im{" "}
              <Link href="/lohnsteuer-oesterreich" className="text-[#E60A1C] hover:underline">Lohnsteuer-Rechner Österreich</Link>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen: Netto in Brutto (Österreich)">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
