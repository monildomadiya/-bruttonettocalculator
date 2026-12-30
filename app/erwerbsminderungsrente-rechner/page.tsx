import type { Metadata } from "next";
import Link from "next/link";
import EmRenteRechner from "./EmRenteRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { emRenteRechnen, hinzuverdienstgrenze } from "@/lib/emRente";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/erwerbsminderungsrente-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Erwerbsminderungsrente-Rechner 2027: EM-Rente brutto & netto";
const DESCRIPTION =
  "EM-Rente 2027 berechnen: Zurechnungszeit bis 66 Jahre und 4 Monate, Abschlag bis 10,8 %, netto nach Abzügen. Mit Tabelle und Hinzuverdienstgrenzen 2027.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "erwerbsminderungsrente rechner", "erwerbsminderungsrente berechnen", "em rente rechner", "erwerbsminderungsrente brutto netto rechner",
    "erwerbsminderungsrente 2027 tabelle", "wie hoch ist die erwerbsminderungsrente", "erwerbsminderungsrente hinzuverdienst 2027", "em rente netto",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const GEHAELTER = [2000, 2500, 3000, 3500, 4000, 5000];
const ALTER = [35, 45, 55];

/** § 253a SGB VI, Alter in Jahren und Monaten. */
const ZURECHNUNG: [string, string][] = [
  ["2025", "66 Jahre und 2 Monate"],
  ["2026", "66 Jahre und 3 Monate"],
  ["2027", "66 Jahre und 4 Monate"],
  ["2028", "66 Jahre und 6 Monate"],
  ["2029", "66 Jahre und 8 Monate"],
  ["2030", "66 Jahre und 10 Monate"],
  ["ab 2031", "67 Jahre"],
];

export default function Page() {
  const h26 = hinzuverdienstgrenze(2026);
  const h27 = hinzuverdienstgrenze(2027);
  const bsp = emRenteRechnen({ jahr: 2027, alter: 50, bruttoMonat: 3500, beitragsjahre: 30, art: "voll" });
  const zeile = (g: number, a: number) =>
    emRenteRechnen({ jahr: 2027, alter: a, bruttoMonat: g, beitragsjahre: Math.max(0, a - 20), art: "voll" });

  const faqs = [
    {
      q: "Wie hoch ist die Erwerbsminderungsrente?",
      a: `Bei Rentenbeginn 2027 entspricht sie ungefähr der Altersrente, die Sie mit 66 Jahren und 4 Monaten erreicht hätten, minus bis zu 10,8 % Abschlag. Beispiel: 50 Jahre alt, ${formatEUR(3500)} brutto, 30 Beitragsjahre. Das ergibt rund ${formatEUR(bsp.brutto)} volle EM-Rente brutto und ${formatEUR(bsp.netto)} netto. Eine teilweise EM-Rente ist halb so hoch.`,
    },
    {
      q: "Was ist die Zurechnungszeit?",
      a: "Die Rentenversicherung tut so, als hätten Sie bis zu einem bestimmten Alter mit dem Durchschnitt Ihrer bisherigen Beiträge weitergearbeitet. Bei Rentenbeginn 2027 reicht die Zurechnungszeit bis 66 Jahre und 4 Monate, 2026 bis 66 Jahre und 3 Monate. Bis 2031 steigt sie auf 67 Jahre. Lücken im Versicherungsverlauf senken den Durchschnitt.",
    },
    {
      q: "Wie hoch ist der Abschlag bei der EM-Rente?",
      a: "0,3 % für jeden Monat, den die Rente vor dem 65. Geburtstag beginnt, höchstens 10,8 %. Weil die meisten EM-Renten deutlich vor 62 beginnen, gilt fast immer der volle Abschlag von 10,8 %. Er bleibt lebenslang, auch für die spätere Altersrente.",
    },
    {
      q: "Wie viel darf ich zur Erwerbsminderungsrente hinzuverdienen?",
      a: `Bei voller EM-Rente ${formatEUR(h27.voll)} im Jahr 2027 (2026: ${formatEUR(h26.voll)}). Bei teilweiser EM-Rente mindestens ${formatEUR(h27.teilMindestens)} (2026: ${formatEUR(h26.teilMindestens)}), oft mehr, weil die Grenze individuell aus dem früheren Verdienst berechnet wird. Mehr Verdienst wird zu 40 % auf die Rente angerechnet.`,
    },
    {
      q: "Wie viele Stunden darf man bei voller Erwerbsminderungsrente arbeiten?",
      a: "Weniger als drei Stunden täglich, bei teilweiser EM-Rente weniger als sechs (§ 43 SGB VI). Wer regelmäßig länger arbeitet, riskiert den Rentenanspruch, auch wenn der Verdienst unter der Hinzuverdienstgrenze bleibt. Eine Ausnahme ist die Arbeitserprobung: Für in der Regel sechs Monate dürfen Sie testweise mehr arbeiten, ohne den Anspruch zu verlieren (§ 43 Abs. 7 SGB VI). Melden Sie die Arbeit vorher der Rentenversicherung.",
    },
    {
      q: "Wie viel EM-Rente bleibt netto?",
      a: "Abgezogen werden Kranken- und Pflegeversicherung, mit Kindern 12,35 %, kinderlos ab 2027 13,25 %. Dazu kommt Einkommensteuer, wenn die Rente hoch genug ist. Bei Rentenbeginn 2027 sind 84,5 % der Rente steuerpflichtig, 2026 waren es 84 %, wie bei einer Altersrente.",
    },
    {
      q: "Steigt die Erwerbsminderungsrente 2027?",
      a: "Ja, zum 1. Juli wie alle gesetzlichen Renten. Die Prognose im Rentenversicherungsbericht 2026 liegt bei 4,09 %, festgelegt wird der Satz im Frühjahr 2027. Die Beträge auf dieser Seite sind mit dem Rentenwert von 42,52 € gerechnet, der bis Ende Juni 2027 gilt.",
    },
    {
      q: "Wer bekommt eine Erwerbsminderungsrente?",
      a: "Wer aus gesundheitlichen Gründen weniger als drei Stunden täglich arbeiten kann (volle EM-Rente) oder drei bis unter sechs Stunden (teilweise), mindestens fünf Jahre versichert war und in den letzten fünf Jahren drei Jahre Pflichtbeiträge gezahlt hat. Die Rente ist meist auf drei Jahre befristet.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Erwerbsminderungsrente-Rechner 2027"
        url={URL}
        breadcrumbLabel="Erwerbsminderungsrente-Rechner"
        description="Kostenloser EM-Rente-Rechner: Erwerbsminderungsrente brutto und netto mit Zurechnungszeit, Abschlag und Hinzuverdienstgrenze 2027 und 2026."
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <EmRenteRechner />

      <Abschnitt
        titel="Erwerbsminderungsrente 2027: Tabelle"
        intro="Volle EM-Rente brutto und netto nach Gehalt und Alter bei Rentenbeginn 2027. Annahmen: Beiträge ab 20 ohne Lücken, gesetzlich versichert mit Kind, Rentenwert 42,52 €, Steuer nach dem Gesetzentwurf 2027."
      >
        <Tabelle
          kopf={["Brutto / Monat", ...ALTER.flatMap((a) => [`mit ${a}: brutto`, `mit ${a}: netto`])]}
          zeilen={GEHAELTER.map((g) => [
            formatEUR(g),
            ...ALTER.flatMap((a) => {
              const r = zeile(g, a);
              return [formatEUR(r.brutto), formatEUR(r.netto)];
            }),
          ])}
          minBreite={720}
        />
      </Abschnitt>

      <Abschnitt
        id="teilweise"
        titel="Teilweise Erwerbsminderungsrente: Tabelle 2027"
        intro="Halbe Rente bei drei bis unter sechs Stunden Arbeitsfähigkeit am Tag. Gleiche Annahmen wie oben, Beträge im Monat."
      >
        <Tabelle
          kopf={["Brutto / Monat", ...ALTER.flatMap((a) => [`mit ${a}: brutto`, `mit ${a}: netto`])]}
          zeilen={GEHAELTER.map((g) => [
            formatEUR(g),
            ...ALTER.flatMap((a) => {
              const r = emRenteRechnen({ jahr: 2027, alter: a, bruttoMonat: g, beitragsjahre: Math.max(0, a - 20), art: "teil" });
              return [formatEUR(r.brutto), formatEUR(r.netto)];
            }),
          ])}
          minBreite={720}
        />
        <p className="mt-3 text-sm text-black/65 max-w-4xl leading-relaxed">
          Finden Sie keine passende Teilzeitstelle, weil der Arbeitsmarkt für Sie verschlossen ist, zahlt die Rentenversicherung
          statt der halben die volle Rente (Arbeitsmarktrente). Sie ist dann immer befristet.
        </p>
      </Abschnitt>

      <Abschnitt
        id="zurechnungszeit"
        titel="Zurechnungszeit nach Rentenbeginn"
        intro="Bis zu diesem Alter rechnet die Rentenversicherung Ihre Beiträge weiter (§ 253a SGB VI). Es zählt das Jahr, in dem die Rente beginnt."
      >
        <Tabelle
          minBreite={420}
          kopf={["Rentenbeginn", "Zurechnungszeit bis"]}
          zeilen={ZURECHNUNG.map(([j, bis]) => [j, bis])}
        />
      </Abschnitt>

      <Abschnitt titel="Hinzuverdienstgrenzen 2027 und 2026" intro="Jahresgrenzen nach § 96a SGB VI.">
        <Tabelle
          kopf={["", "2027", "2026"]}
          zeilen={[
            ["volle EM-Rente", formatEUR(h27.voll), formatEUR(h26.voll)],
            ["teilweise EM-Rente (mindestens)", formatEUR(h27.teilMindestens), formatEUR(h26.teilMindestens)],
            ["Bezugsgröße / Monat", formatEUR(4130), formatEUR(3955)],
          ]}
          minBreite={420}
        />
      </Abschnitt>

      <Textblock titel="So rechnet die Rentenversicherung">
        <p>
          Ihre Entgeltpunkte (einer pro Jahr mit Durchschnittsverdienst) werden um die Punkte aus der Zurechnungszeit ergänzt, mit
          dem Zugangsfaktor (1 minus Abschlag) und dem Rentenartfaktor (1,0 voll, 0,5 teilweise) multipliziert und mit dem
          aktuellen Rentenwert in Euro umgerechnet. Wie viele Punkte ein Jahr bringt, zeigt der{" "}
          <Link href="/rentenpunkte-rechner" className={linkKlasse}>Rentenpunkte-Rechner</Link>.
        </p>
        <p>
          Vorher zahlt die Krankenkasse oft bis zu 78 Wochen Krankengeld, siehe{" "}
          <Link href="/krankengeld-rechner" className={linkKlasse}>Krankengeld-Rechner</Link>. Wie die Rente besteuert wird, erklärt der{" "}
          <Link href="/rentenbesteuerung-rechner" className={linkKlasse}>Rentenbesteuerung-Rechner</Link>; reicht die Rente nicht,
          prüft der <Link href="/grundsicherung-rechner" className={linkKlasse}>Grundsicherung-Rechner</Link> den Anspruch auf
          Aufstockung. Was die Erhöhung im Juli bringt, zeigt{" "}
          <Link href="/rentenerhoehung-2027" className={linkKlasse}>Rentenerhöhung 2027</Link>. Für die reguläre Altersrente gibt es den{" "}
          <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlagen: §§ 43, 59, 77, 96a, 253a SGB VI. Vereinfachungen: Gesamtleistungsbewertung als Durchschnitt ab dem 17.
          Lebensjahr, keine Anrechnungs- oder Berücksichtigungszeiten, kein abschlagsfreier Beginn mit 63 nach 40 Jahren, kein
          Zuschlag für Bestandsrenten. Keine Rentenberatung.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Erwerbsminderungsrente" faqs={faqs} />
    </>
  );
}
