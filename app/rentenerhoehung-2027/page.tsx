import type { Metadata } from "next";
import Link from "next/link";
import RentenerhoehungRechner from "./RentenerhoehungRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import ReviewerByline from "@/components/ReviewerByline";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { pageStand } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";
import { AKTUELLER_RENTENWERT_2026 as RW, RENTENANPASSUNG_2027_PROGNOSE as P } from "@/lib/renteNetto";
import { RENTENANPASSUNGEN, rentenerhoehungRechnen } from "@/lib/rentenerhoehung";
import { formatEUR } from "@/lib/taxCalculator";

const PATH = "/rentenerhoehung-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Rentenerhöhung 2027: Rechner, Tabelle und Prognose";
const beispiel = rentenerhoehungRechnen({ bruttoRenteMonat: 1500, prozent: P.prozent, rentenbeginn: 2018, kinderlos: false });
const DESCRIPTION = `Rentenerhöhung zum 1. Juli 2027: Die Prognose liegt bei +4,09 %. Aus 1.500 € Rente werden ${formatEUR(beispiel.nachher.brutto)}. Mit Netto-Rechner und Tabelle.`;
const STAND = pageStand(PATH);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "rentenerhöhung 2027", "rentenerhöhung 2027 prognose", "rentenerhöhung 2027 tabelle", "rentenerhöhung juli 2027",
    "rentenanpassung 2027", "rentenwert 2027", "rentenerhöhung rechner", "wie viel mehr rente 2027",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const RENTEN = [800, 1000, 1200, 1400, 1500, 1600, 1800, 2000, 2200, 2500, 3000];
const BEGINNE = [2005, 2010, 2015, 2020, 2025, 2027];
const SZENARIEN = [3, 3.5, P.prozent, 4.5, 5];
const plus = (n: number) => `+${formatEUR(n)}`;
const rw = (n: number) => `${n.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`;

/** Größen, die am Rentenwert hängen. */
const FOLGEN: [string, number][] = [
  ["1 Rentenpunkt", 1],
  ["Kindererziehung, 3 Jahre je Kind", 3],
  ["Standardrente (45 Punkte)", 45],
  ["Freibetrag Witwenrente (26,4-facher Rentenwert)", 26.4],
  ["Freibetrag je Kind bei Witwenrente (5,6-fach)", 5.6],
];

export default function Page() {
  const rechne = (b: number, beginn = 2018, prozent: number = P.prozent, kinderlos = false) =>
    rentenerhoehungRechnen({ bruttoRenteMonat: b, prozent, rentenbeginn: beginn, kinderlos });
  const r1000 = rechne(1000);

  const faqs = [
    {
      q: "Wie hoch ist die Rentenerhöhung 2027?",
      a: `Nach der Prognose im Rentenversicherungsbericht 2026 steigen die Renten zum 1. Juli 2027 um ${pct(P.prozent, 2)}. Der Rentenwert würde damit von ${rw(RW)} auf ${rw(P.rentenwert)} klettern. Beschlossen ist das noch nicht: Den endgültigen Satz legt die Bundesregierung im Frühjahr 2027 fest, wenn die Lohndaten für 2026 vorliegen.`,
    },
    {
      q: "Wie viel mehr Rente bekomme ich 2027 bei 1.000 € oder 1.500 €?",
      a: `Bei ${pct(P.prozent, 2)} wären es ${formatEUR(r1000.plusBrutto)} mehr bei 1.000 € Bruttorente und ${formatEUR(beispiel.plusBrutto)} mehr bei 1.500 €. Netto kommen bei Rentenbeginn 2018 mit Kindern ${formatEUR(r1000.plusNetto)} und ${formatEUR(beispiel.plusNetto)} an, der Rest geht an Krankenkasse, Pflegeversicherung und Finanzamt.`,
    },
    {
      q: "Wann wird die Rentenerhöhung 2027 ausgezahlt?",
      a: "Die Erhöhung gilt ab 1. Juli 2027. Wer seit April 2004 oder später Rente bezieht, bekommt das Geld am Monatsende und sieht den höheren Betrag erstmals Ende Juli. Bei einem Rentenbeginn bis März 2004 wird im Voraus gezahlt, also schon Ende Juni. Einen Antrag brauchen Sie nicht, die Rentenanpassungsmitteilung kommt per Post.",
    },
    {
      q: "Ist die Rentenerhöhung steuerpflichtig?",
      a: "Ja, zu 100 %. Der steuerfreie Teil Ihrer Rente ist ein fester Euro-Betrag, der seit dem ersten vollen Rentenjahr nicht mehr wächst. Jede spätere Erhöhung zählt deshalb voll zum Einkommen. Steuer zahlen Sie trotzdem nur, wenn Ihr zu versteuerndes Einkommen über dem Grundfreibetrag liegt.",
    },
    {
      q: "Muss ich 2027 wegen der Rentenerhöhung eine Steuererklärung abgeben?",
      a: "Nur wenn Ihre Einkünfte über den Grundfreibetrag steigen. Für 2027 zählt die Erhöhung erst ab Juli, also mit sechs von zwölf Monaten. Wer knapp unter der Grenze liegt, rechnet am besten mit dem Rentenbesteuerung-Rechner nach, auch Betriebsrente und Mieteinnahmen zählen mit.",
    },
    {
      q: "Wie sicher ist die Prognose?",
      a: "Sie ist eine Modellrechnung. Für Juli 2026 hatte der Bericht aus dem Herbst davor 3,73 % genannt, geworden sind es 4,24 %. Für 2027 lag die Schätzung ein Jahr früher noch bei 4,75 %. Eine Abweichung um einen halben Prozentpunkt ist also normal; eine Rentenkürzung ist gesetzlich ausgeschlossen.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Rentenerhöhung 2027: Rechner und Tabelle"
        url={URL}
        breadcrumbLabel="Rentenerhöhung 2027"
        description="Rechner zur Rentenanpassung am 1. Juli 2027: mehr Rente brutto und netto nach Kranken- und Pflegeversicherung und Steuer, mit Tabelle, Prognose und Rentenwert."
        faqs={faqs}
        dateModified={STAND.iso}
      />
      <RentenerhoehungRechner />
      <div className="max-w-6xl mx-auto px-5 pb-2 flex justify-center">
        <ReviewerByline updatedDisplay={STAND.display} />
      </div>

      <Abschnitt
        id="tabelle"
        titel="Rentenerhöhung 2027: Tabelle brutto und netto"
        intro={`Mit der Prognose von ${pct(P.prozent, 2)}. Netto: Rentenbeginn 2018, gesetzlich versichert mit Kindern, keine weiteren Einkünfte, volle zwölf Monate gerechnet.`}
      >
        <Tabelle
          minBreite={640}
          kopf={["Rente bisher", "Ab Juli 2027", "Mehr brutto", "Mehr netto", "Netto neu"]}
          zeilen={RENTEN.map((b) => {
            const r = rechne(b);
            return [formatEUR(b), formatEUR(r.nachher.brutto), plus(r.plusBrutto), plus(r.plusNetto), formatEUR(r.nachher.netto)];
          })}
        />
      </Abschnitt>

      <Abschnitt
        id="prognose"
        titel="Was, wenn es mehr oder weniger als 4,09 % werden?"
        intro="So wirkt sich ein anderer Satz bei drei Bruttorenten aus. Der Rentenwert wird auf den Cent gerundet."
      >
        <Tabelle
          kopf={["Erhöhung", "Rentenwert", "1.000 €", "1.500 €", "2.000 €"]}
          zeilen={SZENARIEN.map((s) => [
            `${pct(s, 2)}${s === P.prozent ? " (Prognose)" : ""}`,
            s === P.prozent ? rw(P.rentenwert) : rw(Math.round(RW * (100 + s)) / 100),
            ...[1000, 1500, 2000].map((b) => plus(rechne(b, 2018, s).plusBrutto)),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quelle der Prognose:{" "}
          <a href={P.quelleUrl} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{P.quelle}</a>, Modellrechnung
          mittlere Variante, ausgewertet bei{" "}
          <a href={P.quelle2Url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">buerger-geld.org</a>.
        </p>
      </Abschnitt>

      <Abschnitt
        id="steuer"
        titel="Wer schon lange Rente bezieht, behält mehr"
        intro="Mehr netto im Monat bei 1.500 € und 2.000 € Bruttorente, je nach Rentenbeginn. Ein früher Beginn bedeutet einen höheren steuerfreien Teil, deshalb liegt weniger Einkommen über dem Grundfreibetrag."
      >
        <Tabelle
          kopf={["Rentenbeginn", "1.500 € mit Kind", "1.500 € kinderlos", "2.000 € mit Kind", "2.000 € kinderlos"]}
          minBreite={660}
          zeilen={BEGINNE.map((j) => [
            j === 2005 ? "2005 oder früher" : j,
            plus(rechne(1500, j).plusNetto),
            plus(rechne(1500, j, P.prozent, true).plusNetto),
            plus(rechne(2000, j).plusNetto),
            plus(rechne(2000, j, P.prozent, true).plusNetto),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Steuer mit dem Tarif aus dem Gesetzentwurf 2027 (BT-Drs. 21/8235, noch nicht beschlossen). Der Rentenfreibetrag ist aus
          früheren Rentenwerten geschätzt; der genaue Betrag steht in Ihrem Steuerbescheid. Bei Rentenbeginn 2020 und 2025 ist er
          in Euro fast gleich hoch: Der Anteil ist gesunken, die Renten sind gestiegen.
        </p>
      </Abschnitt>

      <Abschnitt
        id="verlauf"
        titel="Rentenerhöhungen seit 2016"
        intro="Anpassung jeweils zum 1. Juli. Bis 2023 gelten die Werte für die alten Bundesländer, seit 2024 für ganz Deutschland. Im Osten fielen die Erhöhungen bis 2023 höher aus, weil der Rentenwert angeglichen wurde."
      >
        <Tabelle
          kopf={["Jahr", "Erhöhung", "Rentenwert", "Aus 1.000 € im Jahr 2015 wurden"]}
          zeilen={[...RENTENANPASSUNGEN].reverse().map((r) => [r.jahr, pct(r.prozent, 2), rw(r.rentenwert), formatEUR((1000 * r.rentenwert) / 29.21)])}
        />
      </Abschnitt>

      <Abschnitt
        id="rentenwert"
        titel="Was mit dem Rentenwert 2027 noch steigt"
        intro="Viele Beträge der Rentenversicherung hängen am Rentenwert und steigen automatisch mit, wenn die Prognose eintrifft."
      >
        <Tabelle
          kopf={["", "Bis Juni 2027", "Ab Juli 2027 (Prognose)", "Plus"]}
          minBreite={620}
          zeilen={FOLGEN.map(([name, f]) => [name, formatEUR(f * RW), formatEUR(f * P.rentenwert), plus(f * (P.rentenwert - RW))])}
        />
      </Abschnitt>

      <Textblock titel="So kommt die Rentenerhöhung zustande">
        <p>
          Die Renten folgen den Löhnen. Maßgeblich ist, wie stark die beitragspflichtigen Entgelte im Jahr davor gestiegen sind;
          die Zahlen dafür liegen im Frühjahr vor. Dann schlägt das Bundesarbeitsministerium den neuen Rentenwert vor, Kabinett
          und Bundesrat stimmen zu. Bis 2031 sichert das Rentenpaket 2025 außerdem ein Rentenniveau von 48 % ab.
        </p>
        <p>
          Kinderlose merken schon ab Januar 2027 eine Kürzung: Ihr Pflegebeitrag steigt von 4,2 auf 4,5 %. Bei 1.500 € Rente
          sind das {formatEUR(1500 * 0.003)} weniger im Monat, bis die Erhöhung im Juli kommt. Ihre heutige Nettorente
          rechnet der <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>, die Steuer
          im Detail der <Link href="/rentenbesteuerung-rechner" className={linkKlasse}>Rentenbesteuerung-Rechner</Link>.
        </p>
        <p>
          Die <Link href="/muetterrente-rechner" className={linkKlasse}>Mütterrente III</Link> kommt zusätzlich: Sie gilt ab Januar 2027
          für Kinder, die vor 1992 geboren wurden, wird aber voraussichtlich erst 2028 nachgezahlt. Beziehen Sie Witwenrente, zeigt
          der <Link href="/witwenrente-rechner" className={linkKlasse}>Witwenrente-Rechner</Link>, wie viel eigenes Einkommen
          angerechnet wird.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Rentenerhöhung 2027" faqs={faqs} />
    </>
  );
}
