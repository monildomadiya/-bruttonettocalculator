import type { Metadata } from "next";
import Link from "next/link";
import KinderkrankengeldRechner from "./KinderkrankengeldRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { KKG_HOECHST_TAG, KKG_TAGE, kinderkrankengeldRechnen, kinderkrankentage } from "@/lib/kinderkrankengeld";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/kinderkrankengeld-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Kinderkrankengeld-Rechner 2026 & 2027: Höhe & Tage";
const DESCRIPTION =
  "Kinderkrankengeld berechnen: 90 % (mit Einmalzahlung 100 %) vom ausgefallenen Netto, höchstens 135,63 € am Tag, netto nach Abzügen. 2026 noch 15 Kinderkrankentage, ab 2027 wieder 10 je Kind.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "kinderkrankengeld rechner", "kinderkrankengeld berechnen", "kinderkrankengeld höhe", "kinderkrankentage 2027",
    "kinderkrankentage 2026", "kinderkrankengeld 2027", "wie viel kinderkrankengeld", "kinderkrankengeld netto",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const NETTOS = [1800, 2200, 2600, 3000, 3500, 4500];

export default function Page() {
  const bsp = kinderkrankengeldRechnen({ jahr: 2026, nettoMonat: 2600, fehltage: 1, einmalzahlung: false });
  const faqs = [
    {
      q: "Wie viele Kinderkrankentage gibt es 2027?",
      a: `Ab 1. Januar 2027 gilt wieder der Regelanspruch aus § 45 Abs. 2 SGB V: ${KKG_TAGE[2027].proKind} Arbeitstage je Kind und Elternteil, höchstens ${KKG_TAGE[2027].max} im Jahr; Alleinerziehende ${KKG_TAGE[2027].alleinProKind} je Kind, höchstens ${KKG_TAGE[2027].alleinMax}. Die höheren Werte von 2026 (${KKG_TAGE[2026].proKind} / ${KKG_TAGE[2026].max}) stehen in § 45 Abs. 2a und gelten ausdrücklich nur für das Kalenderjahr 2026. Wird bis zum Jahreswechsel keine Verlängerung beschlossen, sinkt der Anspruch also um ein Drittel.`,
    },
    {
      q: "Wie hoch ist das Kinderkrankengeld?",
      a: `90 % des ausgefallenen Nettoarbeitsentgelts, 100 %, wenn Sie in den zwölf Monaten davor Weihnachts- oder Urlaubsgeld bekommen haben. Höchstens ${formatEUR(KKG_HOECHST_TAG[2026])} am Tag (2026), ab 2027 ${formatEUR(KKG_HOECHST_TAG[2027])}. Bei ${formatEUR(2600)} netto und 5-Tage-Woche sind das ${formatEUR(bsp.bruttoTag)} brutto und ${formatEUR(bsp.nettoKkgTag)} netto am Tag.`,
    },
    {
      q: "Werden vom Kinderkrankengeld Abzüge einbehalten?",
      a: "Ja: Ihre Hälfte der Beiträge zur Renten-, Arbeitslosen- und Pflegeversicherung, zusammen rund 12,4 %. Krankenversicherungsbeiträge fallen nicht an, Lohnsteuer auch nicht. Das Kinderkrankengeld unterliegt aber dem Progressionsvorbehalt: Es erhöht den Steuersatz auf Ihr übriges Einkommen und muss in der Steuererklärung angegeben werden.",
    },
    {
      q: "Zählen Wochenenden als Kinderkrankentage?",
      a: "Nein, gezählt werden Arbeitstage, an denen Sie wegen des kranken Kindes nicht arbeiten. Ist das Kind von Freitag bis Montag krank und Sie arbeiten montags bis freitags, verbrauchen Sie zwei Tage.",
    },
    {
      q: "Zahlt der Arbeitgeber, wenn das Kind krank ist?",
      a: "Manchmal: Nach § 616 BGB muss der Arbeitgeber für eine kurze Verhinderung weiter Lohn zahlen, wenn der Arbeitsvertrag das nicht ausschließt. Viele Verträge schließen es aus — dann springt die Krankenkasse mit dem Kinderkrankengeld ein und der Arbeitgeber stellt Sie unbezahlt frei (§ 45 Abs. 3 SGB V).",
    },
    {
      q: "Bis zu welchem Alter des Kindes gibt es Kinderkrankengeld?",
      a: "Bis das Kind 12 Jahre alt ist; für behinderte Kinder, die auf Hilfe angewiesen sind, ohne Altersgrenze. Beide Elternteile und das Kind müssen gesetzlich versichert sein, und es darf niemand anderes im Haushalt das Kind betreuen können.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Kinderkrankengeld-Rechner 2026 & 2027"
        url={URL}
        breadcrumbLabel="Kinderkrankengeld-Rechner"
        description="Kostenloser Kinderkrankengeld-Rechner: Höhe pro Tag brutto und netto, Kinderkrankentage 2026 und 2027 nach § 45 SGB V."
        faqs={faqs}
      />
      <KinderkrankengeldRechner />

      <Abschnitt
        titel="Kinderkrankentage 2026 und 2027 im Vergleich"
        intro="Anspruch je Elternteil und Kalenderjahr, gezählt in Arbeitstagen."
      >
        <Tabelle
          kopf={["Kinder", "2026", "2027", "2026 alleinerziehend", "2027 alleinerziehend"]}
          zeilen={[1, 2, 3, 4].map((k) => [
            k,
            `${kinderkrankentage(2026, k, false)} Tage`,
            `${kinderkrankentage(2027, k, false)} Tage`,
            `${kinderkrankentage(2026, k, true)} Tage`,
            `${kinderkrankentage(2027, k, true)} Tage`,
          ])}
        />
      </Abschnitt>

      <Abschnitt
        titel="Kinderkrankengeld pro Tag: Tabelle"
        intro="5-Tage-Woche, 2026, netto nach Renten-, Arbeitslosen- und Pflegeversicherung."
      >
        <Tabelle
          kopf={["Netto / Monat", "Netto je Arbeitstag", "90 % netto / Tag", "100 % netto / Tag", "5 Tage (90 %)"]}
          zeilen={NETTOS.map((n) => {
            const a = kinderkrankengeldRechnen({ jahr: 2026, nettoMonat: n, fehltage: 5, einmalzahlung: false });
            const b = kinderkrankengeldRechnen({ jahr: 2026, nettoMonat: n, fehltage: 5, einmalzahlung: true });
            return [formatEUR(n), formatEUR(a.nettoTag), formatEUR(a.nettoKkgTag), formatEUR(b.nettoKkgTag), formatEUR(a.gesamtNetto)];
          })}
        />
      </Abschnitt>

      <Textblock titel="So wird das Kinderkrankengeld berechnet">
        <p>
          Grundlage ist das Netto, das Ihnen durch die unbezahlte Freistellung entgeht — Ihr Arbeitgeber meldet es der Krankenkasse.
          Davon zahlt die Kasse 90 % oder 100 %, begrenzt auf 70 % der Beitragsbemessungsgrenze je Tag. Ziehen Sie dann Ihren
          Anteil an Renten-, Arbeitslosen- und Pflegeversicherung ab, haben Sie den Auszahlungsbetrag. Bei eigener längerer
          Krankheit gilt stattdessen das normale Krankengeld — siehe{" "}
          <Link href="/krankengeld-rechner" className={linkKlasse}>Krankengeld-Rechner</Link>.
        </p>
        <p>
          Welches Netto Ihr Gehalt ergibt, rechnet der <Link href="/" className={linkKlasse}>Brutto-Netto-Rechner</Link>. Wie stark
          der Progressionsvorbehalt in der Steuererklärung zuschlägt, zeigt der{" "}
          <Link href="/grenzsteuersatz-rechner" className={linkKlasse}>Grenzsteuersatz-Rechner</Link>; rund um Geburt und Elternzeit
          helfen der <Link href="/elterngeld-rechner" className={linkKlasse}>Elterngeld-Rechner</Link> und der{" "}
          <Link href="/kindergeld-rechner" className={linkKlasse}>Kindergeld-Rechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlage: § 45 SGB V (Abs. 2a gelesen auf gesetze-im-internet.de, 09.12.2026); Höchstbetrag aus der
          Beitragsbemessungsgrenze 2026 (69.750 €) und 2027 (76.500 €, SV-Rechengrößenverordnung 2027). Die Abzüge sind
          vereinfacht auf das Kinderkrankengeld gerechnet.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum Kinderkrankengeld" faqs={faqs} />
    </>
  );
}
