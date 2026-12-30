import type { Metadata } from "next";
import Link from "next/link";
import RechnerSchweiz from "./RechnerSchweiz";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { CH_JAHR, CH_QUELLEN, CH_WERTE, formatCHF, lohnSchweiz } from "@/lib/schweiz";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/brutto-netto-rechner-schweiz";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Brutto Netto Rechner Schweiz 2027 & 2026 — Lohnrechner";
const DESCRIPTION =
  "Lohnrechner Schweiz: Nettolohn aus dem Bruttolohn mit AHV/IV/EO, ALV, BVG nach Alter, NBU und Krankentaggeld. Mit 13. Monatslohn und BVG-Werten 2027.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "brutto netto rechner schweiz", "lohnrechner schweiz", "lohnrechner schweiz 2027", "brutto netto rechner schweiz 2027",
    "nettolohn berechnen schweiz", "bruttolohn nettolohn schweiz", "nettolohn schweiz ohne quellensteuer", "lohnabzüge schweiz 2027",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_CH", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const LOEHNE = [4000, 5000, 6000, 7000, 8000, 10000, 12000];
const basis = { anzahlLoehne: 13 as const, alter: 40, nbuPct: 1, ktgPct: 0.5 };

export default function Page() {
  const w26 = CH_WERTE[2026];
  const w27 = CH_WERTE[2027];
  const bsp = lohnSchweiz({ jahr: CH_JAHR, monatslohn: 6000, ...basis });

  const faqs = [
    {
      q: "Wie viel Abzüge hat man in der Schweiz vom Bruttolohn?",
      a: `Meist 12 bis 15 %. Fix sind AHV/IV/EO mit 5,3 % und ALV mit 1,1 % (bis ${formatCHF(w27.alvHoechstlohnJahr)} Jahreslohn). Dazu kommen Pensionskasse (BVG, je nach Alter und Kasse 3,5 bis 9 % des koordinierten Lohns), Nichtberufsunfall und oft Krankentaggeld. Beispiel ${CH_JAHR}: Von ${formatCHF(6000)} brutto bleiben mit 40 Jahren ${formatCHF(bsp.monat.netto)} netto im Monat.`,
    },
    {
      q: "Wird in der Schweiz die Steuer vom Lohn abgezogen?",
      a: "Nur bei quellensteuerpflichtigen Personen — das sind ausländische Arbeitnehmende ohne Niederlassungsbewilligung C (z. B. B- oder L-Bewilligung) und Grenzgänger. Schweizer und C-Bewilligte erhalten den Nettolohn ohne Steuerabzug und zahlen die Einkommenssteuer später aufgrund der Steuererklärung. Legen Sie dafür monatlich etwa 8 bis 15 % des Lohns zurück — je nach Kanton und Gemeinde.",
    },
    {
      q: "Was ändert sich bei den Lohnabzügen 2027?",
      a: `AHV/IV/EO (5,3 %) und ALV (1,1 %) bleiben gleich. In der beruflichen Vorsorge steigen die Grenzbeträge: Eintrittsschwelle ${formatCHF(w27.bvg.eintritt)} statt ${formatCHF(w26.bvg.eintritt)}, Koordinationsabzug ${formatCHF(w27.bvg.koordination)} statt ${formatCHF(w26.bvg.koordination)}. Der koordinierte Lohn sinkt dadurch leicht — der BVG-Mindestabzug ebenfalls. Die Mehrwertsteuer-Erhöhung für die 13. AHV-Rente wurde am 29. November 2026 abgelehnt; höhere Lohnprozente sind für 2027 nicht beschlossen.`,
    },
    {
      q: "Wie hoch ist der BVG-Abzug?",
      a: `Im Obligatorium: Altersgutschrift auf den koordinierten Lohn (2027: Jahreslohn bis ${formatCHF(w27.bvg.obereLimite)} minus ${formatCHF(w27.bvg.koordination)}): 7 % ab 25, 10 % ab 35, 15 % ab 45, 18 % ab 55 Jahren, mindestens zur Hälfte vom Arbeitgeber bezahlt. Viele Pensionskassen versichern mehr (überobligatorisch); dann ist der Abzug höher. Details im BVG-Abzug-Rechner.`,
    },
    {
      q: "Wie wird der Stundenlohn in der Schweiz berechnet?",
      a: "Im Stundenlohn wird die Ferienentschädigung meist als Zuschlag ausgewiesen: 8,33 % bei 4 Wochen Ferien, 10,64 % bei 5 und 13,04 % bei 6 Wochen. Der Rechner rechnet Stundenlohn × Wochenstunden × 52 ÷ 12 auf den Monat hoch. Ein 13. Monatslohn im Stundenlohn kommt als weitere 8,33 % dazu, wenn er vereinbart ist.",
    },
    {
      q: "Gilt der Rechner auch für Grenzgänger?",
      a: "Für die Sozialabzüge ja — Grenzgänger zahlen AHV/IV/EO, ALV, BVG und NBU wie alle Arbeitnehmenden in der Schweiz. Bei der Steuer gelten Sonderregeln: Grenzgänger aus Deutschland zahlen in der Schweiz höchstens 4,5 % Quellensteuer und versteuern den Lohn in Deutschland, wo die Schweizer Steuer angerechnet wird.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Brutto Netto Rechner Schweiz 2027 & 2026"
        url={URL}
        breadcrumbLabel="Brutto Netto Rechner Schweiz"
        description="Kostenloser Lohnrechner für die Schweiz: Nettolohn nach AHV/IV/EO, ALV, BVG, NBU und Krankentaggeld, mit 13. Monatslohn und Stundenlohn, Werte 2027 und 2026."
        faqs={faqs}
      />
      <RechnerSchweiz />

      <Abschnitt
        titel="Nettolohn Schweiz: Tabelle 2027 und 2026"
        intro="Monatlicher Nettolohn (12 Auszahlungen + 13. Monatslohn), 40 Jahre, BVG-Minimum, NBU 1,0 %, Krankentaggeld 0,5 %, ohne Quellensteuer."
      >
        <Tabelle
          minBreite={680}
          kopf={["Bruttolohn / Monat", "Netto 2027", "Netto 2026", "BVG 2027", "Abzüge 2027"]}
          zeilen={LOEHNE.map((l) => {
            const a = lohnSchweiz({ jahr: 2027, monatslohn: l, ...basis });
            const b = lohnSchweiz({ jahr: 2026, monatslohn: l, ...basis });
            return [formatCHF(l), formatCHF(a.monat.netto), formatCHF(b.monat.netto), formatCHF(a.monat.bvg), pct(a.abzugQuotePct)];
          })}
        />
      </Abschnitt>

      <Abschnitt titel="Lohnabzüge Schweiz im Überblick" intro="Arbeitnehmeranteile; der Arbeitgeber zahlt bei AHV/IV/EO und ALV gleich viel dazu, beim BVG mindestens gleich viel.">
        <Tabelle
          minBreite={640}
          kopf={["Abzug", "Satz", "Grenze 2027", "Grenze 2026"]}
          zeilen={[
            ["AHV / IV / EO", "5,3 %", "keine", "keine"],
            ["ALV", "1,1 %", `bis ${formatCHF(w27.alvHoechstlohnJahr)}`, `bis ${formatCHF(w26.alvHoechstlohnJahr)}`],
            ["BVG-Eintrittsschwelle", "—", formatCHF(w27.bvg.eintritt), formatCHF(w26.bvg.eintritt)],
            ["BVG-Koordinationsabzug", "—", formatCHF(w27.bvg.koordination), formatCHF(w26.bvg.koordination)],
            ["BVG obere Limite", "—", formatCHF(w27.bvg.obereLimite), formatCHF(w26.bvg.obereLimite)],
            ["Säule 3a (mit PK)", "—", formatCHF(w27.saeule3a), formatCHF(w26.saeule3a)],
            ["NBU", "je Versicherer", `bis ${formatCHF(w27.alvHoechstlohnJahr)}`, `bis ${formatCHF(w26.alvHoechstlohnJahr)}`],
          ]}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quellen: AHVG, IVG, EOG, AVIG, BVG; Werte 2027 aus dem BSV-Merkblatt{" "}
          <a href={CH_QUELLEN.betraege2027} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">„Beträge gültig ab dem 1. Januar 2027“</a>.
        </p>
      </Abschnitt>

      <Textblock titel="Weitere Rechner für die Schweiz">
        <p>
          Wie sich der Pensionskassen-Abzug nach Alter zusammensetzt, zeigt der{" "}
          <Link href="/bvg-abzug-rechner" className={linkKlasse}>BVG-Abzug-Rechner</Link>; alle AHV-Sätze und den Abzug nach Lohn finden
          Sie unter <Link href="/ahv-abzug-schweiz" className={linkKlasse}>AHV-Abzug 2027 &amp; 2026</Link>. Den anteiligen 13. Monatslohn
          bei Ein- oder Austritt rechnet der{" "}
          <Link href="/13-monatslohn-rechner-schweiz" className={linkKlasse}>13.-Monatslohn-Rechner</Link>.
        </p>
        <p>
          Sie vergleichen eine Stelle in der Schweiz mit Deutschland oder Österreich? Den deutschen Nettolohn rechnet der{" "}
          <Link href="/" className={linkKlasse}>Brutto-Netto-Rechner</Link>, den österreichischen der{" "}
          <Link href="/brutto-netto-rechner-oesterreich" className={linkKlasse}>Brutto-Netto-Rechner Österreich</Link>.
        </p>
        <p className="text-xs text-black/55">
          Alle Angaben ohne Gewähr. Massgebend sind Lohnausweis, Reglement Ihrer Pensionskasse und die Prämien Ihres
          Unfall- und Taggeldversicherers.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum Lohn in der Schweiz" faqs={faqs} />
    </>
  );
}
