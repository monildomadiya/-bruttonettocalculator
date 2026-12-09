import type { Metadata } from "next";
import Link from "next/link";
import MuetterrenteRechner from "./MuetterrenteRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { MUETTERRENTE, muetterrenteRechnen, muetterrenteZuschlagBrutto } from "@/lib/muetterrente";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/muetterrente-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Mütterrente-Rechner 2027: Wie viel mehr pro Kind?";
const DESCRIPTION =
  "Mütterrente III ab 2027: +0,5 Rentenpunkte je vor 1992 geborenem Kind = 21,26 € brutto im Monat. Zuschlag brutto & netto, Tabelle für 1–6 Kinder und Nachzahlung 2028 berechnen.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "mütterrente rechner", "mütterrente 2027", "mütterrente iii", "mütterrente 2027 wie hoch",
    "wie viel mütterrente pro kind", "mütterrente 3 kinder", "mütterrente nachzahlung", "mütterrente netto",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const KINDER = [1, 2, 3, 4, 5, 6];
const RENTEN = [800, 1000, 1200, 1500, 1800, 2200];

export default function Page() {
  const z1 = muetterrenteZuschlagBrutto(1);
  const netto2 = (b: number) => muetterrenteRechnen({ kinderVor1992: 2, bruttoRente: b, rentenbeginn: 2015 });

  const faqs = [
    {
      q: "Wie viel Mütterrente gibt es ab 2027 pro Kind?",
      a: `Für jedes vor 1992 geborene Kind werden ab 1. Januar 2027 drei statt zweieinhalb Jahre Kindererziehungszeit angerechnet. Das ist ein halber Entgeltpunkt mehr, beim Rentenwert von ${formatEUR(MUETTERRENTE.rentenwert)} also ${formatEUR(z1)} brutto im Monat je Kind — ${formatEUR(z1 * 12)} im Jahr.`,
    },
    {
      q: "Wie viel Mütterrente bekomme ich bei 2, 3 oder 4 Kindern?",
      a: `Zusätzlich zur bisherigen Mütterrente: bei 2 Kindern ${formatEUR(muetterrenteZuschlagBrutto(2))}, bei 3 Kindern ${formatEUR(muetterrenteZuschlagBrutto(3))}, bei 4 Kindern ${formatEUR(muetterrenteZuschlagBrutto(4))} brutto im Monat. Insgesamt bringen drei Erziehungsjahre je Kind 3 Entgeltpunkte, also ${formatEUR(3 * MUETTERRENTE.rentenwert)} Monatsrente pro Kind.`,
    },
    {
      q: "Wann wird die Mütterrente III ausgezahlt?",
      a: "Der Anspruch besteht ab Januar 2027. Weil die Rentenversicherung Millionen Renten neu berechnen muss, zahlt sie den Zuschlag nach eigenen Angaben voraussichtlich erst 2028 aus — dann rückwirkend für alle Monate seit Januar 2027 als Nachzahlung.",
    },
    {
      q: "Muss ich die Mütterrente III beantragen?",
      a: "Nein. Wer bereits Rente bezieht und dem die Kindererziehungszeiten zugeordnet sind, bekommt den Zuschlag automatisch. Einen Antrag brauchen nur Eltern, deren Erziehungszeiten noch nie im Versicherungskonto erfasst wurden — dann über den Antrag auf Kontenklärung.",
    },
    {
      q: "Wie viel bleibt von der Mütterrente netto?",
      a: `Auf den Zuschlag fallen Kranken- und Pflegeversicherung an (zusammen rund 12 %) und, wenn Ihre Rente über dem Grundfreibetrag liegt, Einkommensteuer. Bei ${formatEUR(1200)} Rente und zwei Kindern bleiben von ${formatEUR(muetterrenteZuschlagBrutto(2))} brutto etwa ${formatEUR(netto2(1200).plusNetto)} netto.`,
    },
    {
      q: "Bekommen auch Väter die Mütterrente?",
      a: "Ja, wenn ihnen die Kindererziehungszeit zugeordnet ist. Die Zeit bekommt der Elternteil, der das Kind überwiegend erzogen hat — ohne gemeinsame Erklärung in der Regel die Mutter. Für ein Kind gibt es die Punkte nur einmal.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Mütterrente-Rechner 2027"
        url={URL}
        breadcrumbLabel="Mütterrente-Rechner"
        description="Kostenloser Mütterrente-Rechner: zusätzlicher Rentenpunkt-Anteil der Mütterrente III ab 2027 je vor 1992 geborenem Kind, brutto und netto, mit Nachzahlung und Tabelle."
        faqs={faqs}
      />
      <MuetterrenteRechner />

      <Abschnitt
        titel="Mütterrente III: Tabelle für 1 bis 6 Kinder"
        intro={<>Zuschlag ab 2027 für vor 1992 geborene Kinder, Rentenwert {formatEUR(MUETTERRENTE.rentenwert)} ({MUETTERRENTE.rentenwertGueltig}).</>}
      >
        <Tabelle
          kopf={["Kinder vor 1992", "Plus brutto / Monat", "Plus / Jahr", "Punkte plus", "Erziehungs-Punkte gesamt"]}
          zeilen={KINDER.map((k) => [
            k,
            formatEUR(muetterrenteZuschlagBrutto(k)),
            formatEUR(muetterrenteZuschlagBrutto(k) * 12),
            (k * 0.5).toLocaleString("de-DE"),
            `${(k * 2.5).toLocaleString("de-DE")} → ${k * 3}`,
          ])}
        />
      </Abschnitt>

      <Abschnitt
        titel="Was netto übrig bleibt (2 Kinder)"
        intro={<>Zuschlag von {formatEUR(muetterrenteZuschlagBrutto(2))} brutto bei unterschiedlicher Rentenhöhe, Rentenbeginn 2015, ohne Kirchensteuer, Steuertarif 2027 nach Regierungsentwurf.</>}
      >
        <Tabelle
          kopf={["Bruttorente", "Plus netto", "KV/PV", "Steuer"]}
          zeilen={RENTEN.map((b) => {
            const r = netto2(b);
            return [formatEUR(b), formatEUR(r.plusNetto), formatEUR(r.abzuegeKvPv), formatEUR(r.abzuegeSteuer)];
          })}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Kranken- und Pflegeversicherung mit den Sätzen 2026 (7,3 % + halber Zusatzbeitrag 2,9 %, Pflege 3,6 %). Der Zuschlag
          ist keine reguläre Rentenanpassung; der steuerfreie Rententeil wird neu berechnet, der Zuschlag also nur mit dem
          Besteuerungsanteil Ihres Rentenbeginns besteuert. Weitere Einkünfte (Betriebsrente, Mieten) erhöhen die Steuer.
        </p>
      </Abschnitt>

      <Textblock titel="So funktioniert die Mütterrente">
        <p>
          Mütterrente ist der umgangssprachliche Name für die rentenrechtlichen Kindererziehungszeiten. Für Kinder ab 1992 gibt es
          seit jeher drei Jahre — drei Entgeltpunkte, so als hätte der Elternteil drei Jahre lang das Durchschnittsentgelt verdient.
          Für ältere Kinder war es zunächst nur ein Jahr; die Mütterrente I (2014) hob das auf zwei, die Mütterrente II (2019) auf
          zweieinhalb Jahre. Mit der Mütterrente III ist die Lücke ab 2027 geschlossen.
        </p>
        <p>
          Ihre gesamte Rente aus Entgeltpunkten rechnet der{" "}
          <Link href="/rentenpunkte-rechner" className={linkKlasse}>Rentenpunkte-Rechner</Link>, was von der Rente nach Abzügen
          bleibt, der <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>. Wer neben der
          Rente arbeitet, findet im <Link href="/aktivrente-rechner" className={linkKlasse}>Aktivrente-Rechner</Link> den steuerfreien
          Hinzuverdienst ab der Regelaltersgrenze, und für Hinterbliebene gibt es den{" "}
          <Link href="/witwenrente-rechner" className={linkKlasse}>Witwenrente-Rechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Quellen: § 56, § 249 SGB VI; Rentenpaket 2025 mit Mütterrente III (Zustimmung des Bundesrats am 19.12.2025); Deutsche
          Rentenversicherung zur Auszahlung ab 2028. Rentenwert nach der Rentenwertbestimmungsverordnung 2026.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Mütterrente" faqs={faqs} />
    </>
  );
}
