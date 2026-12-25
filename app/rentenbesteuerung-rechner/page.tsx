import type { Metadata } from "next";
import Link from "next/link";
import RentenbesteuerungRechner from "./RentenbesteuerungRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { besteuerungsanteilProzent } from "@/lib/renteNetto";
import { erklaerungspflichtAbRente, rentenbesteuerungRechnen, steuerfreieRenteBis } from "@/lib/rentenbesteuerung";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/rentenbesteuerung-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Rentenbesteuerung-Rechner 2027/2026: Rente versteuern";
const DESCRIPTION =
  "Wie viel Rente ist steuerfrei? Besteuerungsanteil, Rentenfreibetrag und Steuer für 2027 und 2026 berechnen, auch mit Gehalt. Mit Tabelle nach Rentenbeginn.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "rentenbesteuerung rechner", "rente versteuern rechner", "wie viel rente ist steuerfrei", "rentenbesteuerung tabelle",
    "rentenfreibetrag", "muss ich als rentner steuern zahlen", "teilrente und gehalt steuerrechner", "steuerfreie rente 2027",
    "steuererklärung für rentner", "rentner steuererklärung ab welcher rente",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const BEGINN = [2005, 2010, 2015, 2020, 2022, 2023, 2024, 2025, 2026, 2027];

export default function Page() {
  const sf26 = steuerfreieRenteBis(2026, 2026);
  const sf27 = steuerfreieRenteBis(2027, 2027);
  const pflicht26 = erklaerungspflichtAbRente(2026, 2026);
  const bsp = rentenbesteuerungRechnen({ jahr: 2026, bruttoRenteMonat: 1800, rentenbeginn: 2020 });
  const teil = rentenbesteuerungRechnen({ jahr: 2027, bruttoRenteMonat: 1000, rentenbeginn: 2027, arbeitslohnJahr: 24000 });

  const faqs = [
    {
      q: "Wie viel Rente ist 2027 steuerfrei?",
      a: `Nach dem Regierungsentwurf zur Steuerreform steigt der Grundfreibetrag auf 12.564 €. Bei Rentenbeginn 2027 bliebe damit eine Bruttorente bis etwa ${formatEUR(sf27)} im Monat steuerfrei, obwohl der Besteuerungsanteil auf 84,5 % steigt. Beschlossen ist die Reform noch nicht.`,
    },
    {
      q: "Wie viel Rente ist 2026 steuerfrei?",
      a: `Bei Rentenbeginn 2026 bleibt eine gesetzliche Bruttorente bis etwa ${formatEUR(sf26)} im Monat steuerfrei, wenn Sie alleinstehend und gesetzlich versichert sind und keine weiteren Einkünfte haben. 84 % der Rente sind steuerpflichtig; nach Abzug der Kranken- und Pflegeversicherung und der Pauschbeträge bleibt das zu versteuernde Einkommen dann unter dem Grundfreibetrag von 12.348 €. Wer früher in Rente ging, hat einen höheren steuerfreien Anteil.`,
    },
    {
      q: "Was ist der Rentenfreibetrag?",
      a: "Der Teil der Rente, der nicht besteuert wird. Er wird im Jahr nach dem Rentenbeginn aus der ersten vollen Jahresrente berechnet und dann als fester Euro-Betrag für immer festgeschrieben. Alle späteren Rentenerhöhungen sind deshalb voll steuerpflichtig. Darum müssen viele Rentner erst nach einigen Rentenanpassungen Steuern zahlen.",
    },
    {
      q: "Wie hoch ist der Besteuerungsanteil der Rente?",
      a: "Das hängt vom Jahr des Rentenbeginns ab: bis 2005 50 %, danach je Jahrgang 2 Prozentpunkte mehr bis 2020 (80 %), dann 1 Punkt bis 2022 (82 %) und seit 2023 nur noch 0,5 Punkte: 2026 84 %, 2027 84,5 %. 100 % erreicht erst, wer 2058 in Rente geht.",
    },
    {
      q: "Wie wird eine Teilrente mit Gehalt versteuert?",
      a: `Lohn und Rente werden zusammengerechnet; die Lohnsteuer behält der Arbeitgeber ein, die Steuer auf die Rente wird über die Steuererklärung nachgefordert. Beispiel 2027: ${formatEUR(1000)} Teilrente (Beginn 2027) neben ${formatEUR(24000)} Jahresgehalt kostet rund ${formatEUR(teil.steuerAufRenteJahr)} Steuer im Jahr zusätzlich. Auf die Rente fällt dann Ihr persönlicher Grenzsteuersatz an, nicht der Eingangssteuersatz.`,
    },
    {
      q: "Muss ich als Rentner eine Steuererklärung abgeben?",
      a: `Ja, wenn Ihre Einkünfte über dem Grundfreibetrag liegen: 12.348 € im Jahr 2026, bei Ehepaaren 24.696 € (§ 56 EStDV). Bei Rentenbeginn 2026 ist das ab etwa ${formatEUR(pflicht26)} Bruttorente im Monat der Fall, also früher, als tatsächlich Steuer anfällt. Die Rentenversicherung meldet Ihre Rente automatisch ans Finanzamt. Wer zusätzlich Arbeitslohn hat, muss abgeben, sobald die Rente und andere Einkünfte ohne Steuerabzug zusammen mehr als 410 € im Jahr betragen.`,
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Rentenbesteuerung-Rechner 2027 & 2026"
        url={URL}
        breadcrumbLabel="Rentenbesteuerung-Rechner"
        description="Kostenloser Rechner für die Steuer auf die gesetzliche Rente: Besteuerungsanteil, Rentenfreibetrag, Teilrente mit Gehalt, Splitting, Steuerjahr 2027 und 2026."
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <RentenbesteuerungRechner />

      <Abschnitt
        titel="Steuerfreie Rente nach Rentenbeginn: Tabelle"
        intro="Höchste gesetzliche Bruttorente pro Monat ohne Einkommensteuer: alleinstehend, keine weiteren Einkünfte, gesetzlich versichert mit Kind, erstes volles Rentenjahr. 2027 nach dem Regierungsentwurf."
      >
        <Tabelle
          kopf={["Rentenbeginn", "Besteuerungsanteil", "Rentenfreibetrag", "steuerfrei bis (2027)", "steuerfrei bis (2026)"]}
          zeilen={BEGINN.map((b) => [
            b,
            pct(besteuerungsanteilProzent(b)),
            pct(100 - besteuerungsanteilProzent(b)),
            formatEUR(steuerfreieRenteBis(b, 2027)),
            b <= 2026 ? formatEUR(steuerfreieRenteBis(b, 2026)) : "—",
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Bei älteren Renten ist der Freibetrag aus der damaligen, niedrigeren Rente festgeschrieben; die tatsächliche Grenze liegt
          deshalb etwas tiefer. Mit Betriebsrente, Mieteinnahmen oder Partner-Einkommen tragen Sie die Werte oben in den Rechner ein.
        </p>
      </Abschnitt>

      <Abschnitt
        id="steuererklaerung-rentner"
        titel="Steuererklärung für Rentner: Ab welcher Rente ist sie Pflicht?"
        intro="Die Pflicht zur Steuererklärung beginnt früher als die Steuer selbst. Maßgeblich sind die Einkünfte vor Abzug der Kranken- und Pflegebeiträge. Bruttorente im Monat, Steuerjahr 2026, alleinstehend, nur gesetzliche Rente."
      >
        <Tabelle
          minBreite={320}
          kopf={["Beginn", "Erklärung ab", "Steuer ab etwa"]}
          zeilen={BEGINN.filter((b) => b <= 2026).map((b) => [
            b,
            formatEUR(erklaerungspflichtAbRente(b, 2026)),
            formatEUR(steuerfreieRenteBis(b, 2026)),
          ])}
        />
        <p className="mt-3 text-sm sm:text-base text-black/65 leading-relaxed">
          Liegt Ihre Rente zwischen den beiden Werten, müssen Sie abgeben, zahlen aber in der Regel nichts. Wer schon länger Rente bezieht, erreicht beide Grenzen etwas früher, weil der Rentenfreibetrag
          als fester Betrag aus der ersten Jahresrente gilt. Bei Ehepaaren gilt der
          doppelte Grundfreibetrag für beide Renten zusammen. Fordert das Finanzamt Sie auf, müssen Sie in jedem Fall abgeben. Die
          Erklärung für 2026 ist bis zum 2. August 2027 fällig; alle Termine stehen unter{" "}
          <Link href="/blog/steuererklaerung-pflicht-fristen" className={linkKlasse}>Steuererklärung: Pflicht und Fristen</Link>.
        </p>
      </Abschnitt>

      <Abschnitt titel="Beispiel: 1.800 € Rente, Rentenbeginn 2020" intro="Steuerjahr 2026, alleinstehend, keine weiteren Einkünfte.">
        <Tabelle
          kopf={["Posten", "Betrag im Jahr"]}
          zeilen={[
            ["Jahresrente brutto", formatEUR(bsp.jahresrente)],
            ["− Rentenfreibetrag (20 %)", formatEUR(bsp.rentenfreibetrag)],
            ["= steuerpflichtiger Teil", formatEUR(bsp.steuerpflichtigeRente)],
            ["− Werbungskosten-Pauschbetrag", formatEUR(102)],
            ["− Kranken- und Pflegeversicherung", formatEUR(bsp.kvPvRenteJahr)],
            ["− Sonderausgaben-Pauschbetrag", formatEUR(36)],
            ["= zu versteuerndes Einkommen", formatEUR(bsp.zvE)],
            ["Einkommensteuer", formatEUR(bsp.est)],
          ]}
          minBreite={420}
        />
      </Abschnitt>

      <Textblock titel="Rente, Steuer und was netto bleibt">
        <p>
          Dieser Rechner beantwortet die Steuerfrage. Was nach Kranken-, Pflegeversicherung und Steuer von der Monatsrente übrig
          bleibt, zeigt der <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>. Wer nach
          der Regelaltersgrenze weiterarbeitet, kann bis zu 2.000 € im Monat steuerfrei verdienen, siehe{" "}
          <Link href="/aktivrente-rechner" className={linkKlasse}>Aktivrente-Rechner</Link>. Den eigenen Grenzsteuersatz zeigt der{" "}
          <Link href="/grenzsteuersatz-rechner" className={linkKlasse}>Grenzsteuersatz-Rechner</Link>, und wie hoch die spätere Rente
          überhaupt ausfällt, der <Link href="/rentenrechner" className={linkKlasse}>Rentenrechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlagen: § 22 Nr. 1 Satz 3 Buchst. a Doppelbuchst. aa EStG (Besteuerungsanteil, Wachstumschancengesetz), § 9a, § 10,
          § 10c, § 32a, § 46 EStG, § 56 EStDV. Tarif 2027 nach Regierungsentwurf (BT-Drs. 21/8235), Kranken- und Pflegeversicherung mit
          Kindern 12,35 %. Betriebsrenten (Versorgungsfreibetrag) sind nicht gesondert abgebildet. Keine Steuerberatung.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Rentenbesteuerung" faqs={faqs} />
    </>
  );
}
