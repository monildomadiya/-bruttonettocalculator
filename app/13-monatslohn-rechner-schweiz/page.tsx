import type { Metadata } from "next";
import Link from "next/link";
import DreizehnterRechner from "./DreizehnterRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { CH_JAHR, dreizehnterAnteilig, ferienzuschlagPct, formatCHF, lohnSchweiz } from "@/lib/schweiz";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/13-monatslohn-rechner-schweiz";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "13. Monatslohn Rechner Schweiz: pro rata & Stundenlohn";
const DESCRIPTION =
  "13. Monatslohn berechnen: anteilig bei Ein- oder Austritt (pro rata), 8,33 % im Stundenlohn und netto nach AHV, ALV und NBU. Mit Tabelle und Regeln.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "13. monatslohn rechner", "13. monatslohn berechnen", "13. monatslohn pro rata", "13. monatslohn schweiz",
    "13 monatslohn stundenlohn", "13. monatslohn bei kündigung", "13. monatslohn netto", "13. monatslohn pro rata berechnen",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_CH", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const LOEHNE = [4000, 5000, 6000, 7000, 8000];
const MONATE = [3, 6, 9, 12];

export default function Page() {
  const faqs = [
    {
      q: "Wie berechnet man den 13. Monatslohn pro rata?",
      a: `Monatslohn × gearbeitete Monate ÷ 12. Wer am 1. April eintritt und das ganze restliche Jahr arbeitet, erhält 9/12: bei ${formatCHF(6000)} also ${formatCHF(dreizehnterAnteilig(6000, 9))}. Tage werden in der Praxis meist auf den Monat genau oder tageweise (÷ 365) berechnet — das regelt der Vertrag.`,
    },
    {
      q: "Habe ich bei Kündigung Anspruch auf den 13. Monatslohn?",
      a: "Ja, anteilig, wenn der 13. Monatslohn vertraglich vereinbart ist — er ist dann fester Lohnbestandteil (Art. 322d OR gilt nur für Gratifikationen). Ausbezahlt wird er mit dem letzten Lohn. Anders bei einer freiwilligen Gratifikation oder einem Bonus: Dort entscheidet der Vertrag, ob bei Austritt etwas geschuldet ist.",
    },
    {
      q: "Wie viel ist der 13. Monatslohn im Stundenlohn?",
      a: "8,33 % des Grundlohns (ein Zwölftel). Bei 30 CHF Stundenlohn sind das 2,50 CHF pro Stunde. Viele GAV (z. B. Gastgewerbe L-GAV, Bau) schreiben den 13. Monatslohn vor; dann muss er auf der Lohnabrechnung separat ausgewiesen sein.",
    },
    {
      q: "Welche Abzüge hat der 13. Monatslohn?",
      a: "Dieselben wie der normale Lohn: AHV/IV/EO 5,3 %, ALV 1,1 %, NBU und gegebenenfalls Krankentaggeld. Der Pensionskassen-Beitrag wird meist auf zwölf Monate verteilt und deshalb beim 13. nicht separat abgezogen. Bei quellensteuerpflichtigen Personen kommt Quellensteuer dazu — oft spürbar höher, weil der Monat mehr Lohn enthält.",
    },
    {
      q: "Wann wird der 13. Monatslohn ausbezahlt?",
      a: "Meist im November oder Dezember, oft auch hälftig im Juni und im Dezember. Den Zeitpunkt legt der Arbeitsvertrag oder der Gesamtarbeitsvertrag fest. Wer vorher austritt, bekommt den Anteil mit dem letzten Lohn.",
    },
    {
      q: "Ist der 13. Monatslohn obligatorisch?",
      a: "Gesetzlich nicht. Er ist geschuldet, wenn Arbeitsvertrag, Gesamtarbeitsvertrag oder Normalarbeitsvertrag ihn vorsehen — in der Schweiz ist das die Regel. Ein im Vertrag als „13. Monatslohn“ bezeichneter Betrag ist Lohn, keine freiwillige Gratifikation.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="13. Monatslohn Rechner Schweiz"
        url={URL}
        breadcrumbLabel="13. Monatslohn Rechner"
        description="Kostenloser Rechner für den 13. Monatslohn in der Schweiz: pro rata bei Ein- und Austritt, 8,33 % im Stundenlohn, Netto nach Sozialabzügen."
        faqs={faqs}
      />
      <DreizehnterRechner />

      <Abschnitt titel="13. Monatslohn pro rata: Tabelle" intro="Bruttobetrag nach Monatslohn und gearbeiteten Monaten im Kalenderjahr.">
        <Tabelle
          kopf={["Monatslohn", ...MONATE.map((m) => `${m} Monate`)]}
          zeilen={LOEHNE.map((l) => [formatCHF(l), ...MONATE.map((m) => formatCHF(dreizehnterAnteilig(l, m)))])}
        />
      </Abschnitt>

      <Abschnitt
        id="netto"
        titel={`13. Monatslohn netto ${CH_JAHR}`}
        intro="Ganzer 13. Monatslohn nach AHV/IV/EO (5,3 %), ALV (1,1 %, bis zum Höchstlohn von 148'200 CHF im Jahr), NBU (1,0 %) und Krankentaggeld (0,5 %). Ohne Quellensteuer; der Pensionskassen-Abzug fällt beim 13. nicht an."
      >
        <Tabelle
          kopf={["Monatslohn", "13. netto", "Normaler Monat netto", "Netto im Jahr"]}
          zeilen={LOEHNE.map((l) => {
            const r = lohnSchweiz({ jahr: CH_JAHR, monatslohn: l, anzahlLoehne: 13, alter: 40, nbuPct: 1, ktgPct: 0.5 });
            return [formatCHF(l), formatCHF(r.netto13), formatCHF(r.monat.netto), formatCHF(r.nettoJahr)];
          })}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Alter 40, Pensionskasse mit dem BVG-Minimum. NBU und Krankentaggeld sind Beispielsätze, Ihre stehen auf der Lohnabrechnung.
        </p>
      </Abschnitt>

      <Abschnitt
        id="stundenlohn"
        titel="13. Monatslohn im Stundenlohn: Zuschlag je Stunde"
        intro="Bei 8,33 % auf den Grundlohn. In vielen Verträgen kommt vorher der Ferienzuschlag dazu (8,33 % bei vier Wochen Ferien), der 13. wird dann auf Grundlohn und Ferien gerechnet."
      >
        <Tabelle
          kopf={["Grundlohn", "13. auf Grundlohn", "Ferienzuschlag (4 Wochen)", "13. mit Ferien", "Gesamt je Stunde"]}
          minBreite={680}
          zeilen={[25, 28, 30, 35, 40, 50].map((s) => {
            const ferien = (s * ferienzuschlagPct(4)) / 100;
            const mit = (s + ferien) / 12;
            return [formatCHF(s), formatCHF(s / 12), formatCHF(ferien), formatCHF(mit), formatCHF(s + ferien + mit)];
          })}
        />
      </Abschnitt>

      <Textblock titel="13. Monatslohn und Jahreslohn">
        <p>
          Wer Löhne vergleicht, sollte immer den Jahreslohn nehmen: 6'000 CHF × 13 sind 78'000 CHF, 6'500 CHF × 12 sind ebenfalls
          78'000 CHF. Wie viel netto übrig bleibt, rechnet der{" "}
          <Link href="/brutto-netto-rechner-schweiz" className={linkKlasse}>Brutto Netto Rechner Schweiz</Link> mit 12 oder 13 Löhnen.
          Der Pensionskassen-Abzug hängt am Jahreslohn — siehe{" "}
          <Link href="/bvg-abzug-rechner" className={linkKlasse}>BVG-Abzug-Rechner</Link>; die Sozialabzüge im Einzelnen erklärt{" "}
          <Link href="/ahv-abzug-schweiz" className={linkKlasse}>AHV-Abzug 2027 &amp; 2026</Link>.
        </p>
        <p>
          In Deutschland heisst das Pendant Weihnachtsgeld oder Jahressonderzahlung und wird anders besteuert — dazu der{" "}
          <Link href="/weihnachtsgeld-rechner" className={linkKlasse}>Weihnachtsgeld-Rechner</Link>; in Österreich gibt es 13. und
          14. Gehalt mit begünstigter Steuer, siehe{" "}
          <Link href="/brutto-netto-rechner-oesterreich" className={linkKlasse}>Brutto-Netto-Rechner Österreich</Link>.
        </p>
        <p className="text-xs text-black/55">Rechtsgrundlagen: Art. 322, 322d OR; Gesamtarbeitsverträge. Keine Rechtsberatung.</p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum 13. Monatslohn" faqs={faqs} />
    </>
  );
}
