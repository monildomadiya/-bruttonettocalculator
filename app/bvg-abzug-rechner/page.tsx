import type { Metadata } from "next";
import Link from "next/link";
import BvgRechner from "./BvgRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { CH_QUELLEN, CH_WERTE, altersgutschriftPct, formatCHF, koordinierterLohn } from "@/lib/schweiz";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/bvg-abzug-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "BVG-Abzug-Rechner 2026 & 2027: Pensionskasse nach Alter";
const DESCRIPTION =
  "BVG-Abzug berechnen: koordinierter Lohn, Altersgutschriften 7/10/15/18 % nach Alter und Arbeitnehmeranteil — Tabelle mit den BVG-Grenzbeträgen 2026 und 2027 (Koordinationsabzug 26'880 CHF).";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "bvg abzug rechner", "bvg abzug berechnen", "bvg abzug nach alter", "bvg abzug tabelle", "bvg abzug 2026",
    "koordinationsabzug 2027", "bvg eintrittsschwelle 2027", "pensionskasse abzug berechnen",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_CH", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const LOEHNE = [30000, 50000, 70000, 90000, 120000];
const ALTER = [30, 40, 50, 60];

export default function Page() {
  const w26 = CH_WERTE[2026].bvg;
  const w27 = CH_WERTE[2027].bvg;
  const anMonat = (lohn: number, alter: number, jahr: 2026 | 2027) => (koordinierterLohn(lohn, jahr) * altersgutschriftPct(alter)) / 100 / 2 / 12;

  const faqs = [
    {
      q: "Wie berechnet man den BVG-Abzug?",
      a: `Koordinierter Lohn × Altersgutschrift ÷ 2. Der koordinierte Lohn ist der AHV-Jahreslohn (höchstens ${formatCHF(w26.obereLimite)}) minus Koordinationsabzug ${formatCHF(w26.koordination)}, 2026. Beispiel: ${formatCHF(78000)} Lohn, 40 Jahre: (78'000 − 26'460) × 10 % ÷ 2 = ${formatCHF(anMonat(78000, 40, 2026) * 12)} im Jahr, ${formatCHF(anMonat(78000, 40, 2026))} im Monat.`,
    },
    {
      q: "Wie hoch ist der BVG-Abzug nach Alter?",
      a: "Die Altersgutschriften betragen 7 % des koordinierten Lohns von 25 bis 34 Jahren, 10 % von 35 bis 44, 15 % von 45 bis 54 und 18 % ab 55 bis zum Referenzalter. Der Arbeitnehmer trägt höchstens die Hälfte — also 3,5 / 5 / 7,5 / 9 %.",
    },
    {
      q: "Was ändert sich beim BVG 2027?",
      a: `Die Grenzbeträge folgen der AHV-Rentenerhöhung um rund 1,59 %: Eintrittsschwelle ${formatCHF(w27.eintritt)} (bisher ${formatCHF(w26.eintritt)}), Koordinationsabzug ${formatCHF(w27.koordination)} (bisher ${formatCHF(w26.koordination)}), obere Limite ${formatCHF(w27.obereLimite)}. Weil der Koordinationsabzug steigt, sinkt der obligatorische BVG-Abzug bei gleichem Lohn um ein paar Franken.`,
    },
    {
      q: "Ab welchem Lohn muss man in die Pensionskasse?",
      a: `Ab einem AHV-Jahreslohn von ${formatCHF(w26.eintritt)} (2026) bzw. ${formatCHF(w27.eintritt)} (2027) beim selben Arbeitgeber, ab 17 Jahren für Tod und Invalidität und ab 25 Jahren auch fürs Alter. Wer knapp darüber liegt, wird mindestens mit dem minimalen koordinierten Lohn von ${formatCHF(w26.minKoordiniert)} versichert.`,
    },
    {
      q: "Warum ist mein BVG-Abzug höher als im Rechner?",
      a: "Weil die meisten Pensionskassen mehr als das Minimum versichern: ohne oder mit tieferem Koordinationsabzug, auch Lohnteile über der oberen Limite, höhere Sparsätze, dazu Risiko- und Verwaltungskosten. Massgebend ist das Reglement Ihrer Kasse — der Rechner zeigt die gesetzliche Untergrenze.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="BVG-Abzug-Rechner 2026 & 2027"
        url={URL}
        breadcrumbLabel="BVG-Abzug-Rechner"
        description="Kostenloser BVG-Abzug-Rechner: koordinierter Lohn, Altersgutschrift nach Alter und Arbeitnehmeranteil der Pensionskasse mit den Grenzbeträgen 2026 und 2027."
        faqs={faqs}
      />
      <BvgRechner />

      <Abschnitt titel="BVG-Abzug nach Alter und Lohn (Monat, 2027)" intro="Arbeitnehmeranteil im Obligatorium, hälftige Teilung, Grenzbeträge ab 1. Januar 2027. Jahreslohn inkl. 13. Monatslohn.">
        <Tabelle
          minBreite={640}
          kopf={["Jahreslohn", ...ALTER.map((a) => `${a} Jahre`)]}
          zeilen={LOEHNE.map((l) => [formatCHF(l), ...ALTER.map((a) => formatCHF(anMonat(l, a, 2027)))])}
        />
      </Abschnitt>

      <Abschnitt titel="BVG-Grenzbeträge 2026 und 2027" intro="Gekoppelt an die maximale AHV-Altersrente (2027: 2'560 CHF im Monat).">
        <Tabelle
          kopf={["Grenzbetrag", "2026", "2027"]}
          zeilen={[
            ["Eintrittsschwelle (¾ AHV-Maximalrente)", formatCHF(w26.eintritt), formatCHF(w27.eintritt)],
            ["Koordinationsabzug (⅞)", formatCHF(w26.koordination), formatCHF(w27.koordination)],
            ["Obere Limite (3×)", formatCHF(w26.obereLimite), formatCHF(w27.obereLimite)],
            ["Max. koordinierter Lohn", formatCHF(w26.obereLimite - w26.koordination), formatCHF(w27.obereLimite - w27.koordination)],
            ["Min. koordinierter Lohn (⅛)", formatCHF(w26.minKoordiniert), formatCHF(w27.minKoordiniert)],
            ["Säule 3a mit Pensionskasse", formatCHF(CH_WERTE[2026].saeule3a), formatCHF(CH_WERTE[2027].saeule3a)],
          ]}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quelle: Art. 2, 7, 8, 16 BVG; BSV,{" "}
          <a href={CH_QUELLEN.betraege2027} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Beträge gültig ab dem 1. Januar 2027</a>.
        </p>
      </Abschnitt>

      <Textblock titel="BVG im Lohnzettel">
        <p>
          Der BVG-Abzug ist neben AHV/IV/EO und ALV der grösste Posten auf der Schweizer Lohnabrechnung. Den kompletten Nettolohn
          mit allen Abzügen rechnet der <Link href="/brutto-netto-rechner-schweiz" className={linkKlasse}>Brutto Netto Rechner Schweiz</Link>,
          die AHV-Sätze erklärt <Link href="/ahv-abzug-schweiz" className={linkKlasse}>AHV-Abzug 2026 &amp; 2027</Link>. Ob ein
          13. Monatslohn BVG-pflichtig ist, hängt davon ab, ob er im versicherten Jahreslohn enthalten ist — meistens ja; mehr dazu
          im <Link href="/13-monatslohn-rechner-schweiz" className={linkKlasse}>13.-Monatslohn-Rechner</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum BVG-Abzug" faqs={faqs} />
    </>
  );
}
