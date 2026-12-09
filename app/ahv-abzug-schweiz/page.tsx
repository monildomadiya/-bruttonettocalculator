import type { Metadata } from "next";
import Link from "next/link";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, ToolHero, linkKlasse } from "@/components/ToolKit";
import { CH_QUELLEN, CH_WERTE, formatCHF } from "@/lib/schweiz";
import { pageImageUrl } from "@/lib/pageImage";
import { Landmark } from "lucide-react";

const PATH = "/ahv-abzug-schweiz";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "AHV-Abzug 2026 & 2027: 5,3 % vom Lohn — Tabelle";
const DESCRIPTION =
  "AHV-Abzug Schweiz 2026 und 2027: AHV 4,35 %, IV 0,7 %, EO 0,25 % = 5,3 % plus ALV 1,1 %. Tabelle nach Lohn, Arbeitgeberanteil, Rentner-Freibetrag und was die 13. AHV-Rente ändert.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "ahv abzug 2026", "ahv abzug 2027", "ahv abzug prozent", "ahv iv eo abzug 2026", "ahv alv abzug 2026",
    "ahv abzug arbeitnehmer", "ahv abzug ab welchem alter", "ahv abzug rentner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_CH", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const LOEHNE = [3000, 4000, 5000, 6000, 7000, 8000, 10000, 13000, 15000];
const ALV_MONAT = CH_WERTE[2026].alvHoechstlohnJahr / 12;

export default function Page() {
  const ahv = (l: number) => l * 0.053;
  const alv = (l: number) => Math.min(l, ALV_MONAT) * 0.011;

  const faqs = [
    {
      q: "Wie viel Prozent AHV wird vom Lohn abgezogen?",
      a: "5,3 % — davon 4,35 % AHV, 0,7 % IV und 0,25 % EO. Der Arbeitgeber zahlt noch einmal 5,3 %, zusammen 10,6 %. Eine Obergrenze gibt es nicht: Auch Lohnteile über 148'200 CHF sind voll AHV-pflichtig, bringen aber keine höhere Rente.",
    },
    {
      q: "Ändert sich der AHV-Abzug 2027?",
      a: "Nein, er bleibt bei 5,3 %. Für die Finanzierung der 13. AHV-Rente hatte das Parlament eine Mehrwertsteuer-Erhöhung statt höherer Lohnprozente beschlossen; die Vorlage wurde am 29. November 2026 an der Urne abgelehnt. Neue Lohnbeiträge müssten erst vom Parlament beschlossen werden — für 2027 gibt es keine.",
    },
    {
      q: "Ab welchem Alter muss man AHV zahlen?",
      a: "Erwerbstätige ab dem 1. Januar nach dem 17. Geburtstag. Nichterwerbstätige ab dem 1. Januar nach dem 20. Geburtstag — 2027 mindestens 541 CHF im Jahr. Wer weniger als 2'500 CHF im Jahr bei einem Arbeitgeber verdient, ist grundsätzlich befreit, kann die Beiträge aber verlangen (ausser im Privathaushalt, wo ab dem ersten Franken abgerechnet wird).",
    },
    {
      q: "Zahlen Rentner AHV-Beiträge?",
      a: "Ja, wer nach dem Referenzalter weiterarbeitet, zahlt AHV/IV/EO — aber erst auf den Teil des Lohns über dem Freibetrag von 1'400 CHF im Monat (16'800 CHF im Jahr) pro Arbeitgeber. ALV fällt nicht mehr an. Auf den Freibetrag kann man verzichten, um die eigene Rente noch aufzubessern.",
    },
    {
      q: "Was ist der ALV-Abzug?",
      a: `Die Arbeitslosenversicherung kostet 1,1 % des Lohns bis ${formatCHF(CH_WERTE[2026].alvHoechstlohnJahr)} im Jahr (${formatCHF(ALV_MONAT)} im Monat), Arbeitgeber noch einmal 1,1 %. Auf Lohnteile darüber wird seit 2023 kein Solidaritätsbeitrag mehr erhoben.`,
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="AHV-Abzug Schweiz 2026 & 2027"
        url={URL}
        breadcrumbLabel="AHV-Abzug Schweiz"
        description="AHV/IV/EO- und ALV-Abzüge vom Lohn in der Schweiz 2026 und 2027 mit Tabelle nach Bruttolohn, Arbeitgeberanteil und Sonderfällen."
        faqs={faqs}
      />
      <div className="bg-[#F4F5F7] text-[#16181D]">
        <ToolHero badge={<><Landmark size={14} /> AHVG · IVG · EOG · AVIG</>} titel="AHV-Abzug 2026 & 2027:" akzent="5,3 % vom Lohn">
          Was die AHV, IV, EO und Arbeitslosenversicherung <strong className="text-[#16181D]">jeden Monat</strong> vom Bruttolohn
          abziehen — mit Tabelle, Arbeitgeberanteil und den Regeln für Junge und Rentner. Den kompletten Nettolohn rechnet der{" "}
          <Link href="/brutto-netto-rechner-schweiz" className={linkKlasse}>Brutto Netto Rechner Schweiz</Link>.
        </ToolHero>
      </div>

      <Abschnitt titel="Beitragssätze 2026 und 2027" intro="Prozent des AHV-pflichtigen Lohns. Gleich in beiden Jahren.">
        <Tabelle
          kopf={["Versicherung", "Arbeitnehmer", "Arbeitgeber", "Total"]}
          zeilen={[
            ["AHV (Alters- und Hinterlassenenversicherung)", "4,35 %", "4,35 %", "8,7 %"],
            ["IV (Invalidenversicherung)", "0,7 %", "0,7 %", "1,4 %"],
            ["EO (Erwerbsersatz, Mutterschaft)", "0,25 %", "0,25 %", "0,5 %"],
            ["AHV/IV/EO zusammen", "5,3 %", "5,3 %", "10,6 %"],
            [`ALV bis ${formatCHF(CH_WERTE[2026].alvHoechstlohnJahr)}`, "1,1 %", "1,1 %", "2,2 %"],
          ]}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Arbeitgeber zahlen zusätzlich Verwaltungskosten der Ausgleichskasse und die Familienzulagen-Beiträge (je Kanton
          verschieden) — diese gehen nicht vom Lohn ab.
        </p>
      </Abschnitt>

      <Abschnitt titel="AHV- und ALV-Abzug nach Monatslohn" intro="Arbeitnehmeranteile pro Monat bei 12 Monatslöhnen, 2026 und 2027 identisch.">
        <Tabelle
          minBreite={620}
          kopf={["Bruttolohn / Monat", "AHV/IV/EO 5,3 %", "ALV 1,1 %", "Zusammen", "Arbeitgeber"]}
          zeilen={LOEHNE.map((l) => [formatCHF(l), formatCHF(ahv(l)), formatCHF(alv(l)), formatCHF(ahv(l) + alv(l)), formatCHF(ahv(l) + alv(l))])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Die ALV-Grenze gilt pro Jahr; bei 13 Monatslöhnen liegt sie pro Auszahlung bei {formatCHF(CH_WERTE[2026].alvHoechstlohnJahr / 13)}.
          Quelle für 2027:{" "}
          <a href={CH_QUELLEN.betraege2027} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">BSV, Beträge gültig ab dem 1. Januar 2027</a>.
        </p>
      </Abschnitt>

      <Textblock titel="Was zählt zum AHV-pflichtigen Lohn?">
        <p>
          Grundsätzlich alles, was der Arbeitgeber für die Arbeit zahlt: Monatslohn, 13. Monatslohn, Boni, Provisionen, Überstunden-
          und Ferienentschädigung, Naturallohn. Nicht beitragspflichtig sind unter anderem Familienzulagen, Spesenersatz und
          Leistungen der Pensionskasse. Den Pensionskassen-Abzug, der zusätzlich vom Lohn abgeht, zeigt der{" "}
          <Link href="/bvg-abzug-rechner" className={linkKlasse}>BVG-Abzug-Rechner</Link>; den 13. Monatslohn netto der{" "}
          <Link href="/13-monatslohn-rechner-schweiz" className={linkKlasse}>13.-Monatslohn-Rechner</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum AHV-Abzug" faqs={faqs} />
    </>
  );
}
