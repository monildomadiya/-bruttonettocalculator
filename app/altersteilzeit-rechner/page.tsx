import type { Metadata } from "next";
import Link from "next/link";
import AltersteilzeitRechner from "./AltersteilzeitRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { altersteilzeitRechnen } from "@/lib/altersteilzeit";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/altersteilzeit-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Altersteilzeit-Rechner 2026: Wie viel netto bleibt?";
const DESCRIPTION =
  "Altersteilzeit-Rechner: Netto aus halbem Gehalt plus steuerfreier Aufstockung (mind. 20 %), Rentenpunkte durch die Extra-Beiträge des Arbeitgebers und die Nachzahlung durch den Progressionsvorbehalt.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "altersteilzeit rechner", "altersteilzeit netto", "wie viel netto bei altersteilzeit", "altersteilzeit berechnen",
    "altersteilzeit aufstockung", "altersteilzeit progressionsvorbehalt", "altersteilzeit 2027", "altersteilzeit blockmodell",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const BRUTTOS = [3000, 3500, 4000, 4500, 5000, 6000, 7000];

export default function Page() {
  const rechne = (b: number, sk: 1 | 3, auf = 20) =>
    altersteilzeitRechnen({ vollzeitBrutto: b, aufstockungPct: auf, steuerklasse: sk, kirche: false, kinderlosUeber23: false });
  const bsp = rechne(4500, 1);

  const faqs = [
    {
      q: "Wie viel Netto habe ich in der Altersteilzeit?",
      a: `Mit der gesetzlichen Mindest-Aufstockung von 20 % meist rund 70 bis 75 % des bisherigen Vollzeit-Netto. Bei ${formatEUR(4500)} brutto (Klasse I): Vollzeit ${formatEUR(bsp.nettoVollzeit)} netto, Altersteilzeit ${formatEUR(bsp.nettoAltersteilzeit)} — ${pct(bsp.nettoQuotePct, 0)}. Zahlt der Arbeitgeber tariflich mehr Aufstockung, liegt der Wert entsprechend höher.`,
    },
    {
      q: "Ist die Aufstockung in der Altersteilzeit steuerfrei?",
      a: "Ja, nach § 3 Nr. 28 EStG — und sie ist frei von Sozialabgaben. Sie unterliegt aber dem Progressionsvorbehalt: Sie erhöht den Steuersatz auf Ihr übriges Einkommen. Weil die Lohnsteuer das nicht berücksichtigt, kommt mit der Steuererklärung meist eine Nachzahlung. Legen Sie dafür monatlich etwas zurück.",
    },
    {
      q: "Ist Altersteilzeit 2027 noch möglich?",
      a: "Ja. Die Förderung durch die Bundesagentur für Arbeit gibt es nur für Altersteilzeit, die bis Ende 2009 begann. Steuer- und Beitragsfreiheit der Aufstockung gelten aber unabhängig davon weiter (§ 1 Abs. 3 AltTZG). Voraussetzung ist eine Vereinbarung mit dem Arbeitgeber ab 55 Jahren — einen gesetzlichen Anspruch gibt es nur, wenn ein Tarifvertrag ihn vorsieht.",
    },
    {
      q: "Was ist der Unterschied zwischen Blockmodell und Teilzeitmodell?",
      a: "Im Teilzeitmodell arbeiten Sie die ganze Zeit halb. Im Blockmodell arbeiten Sie zuerst voll (Arbeitsphase) und sind dann ganz freigestellt (Freistellungsphase). Das Gehalt ist in beiden Phasen gleich — halbes Brutto plus Aufstockung. Das Blockmodell ist häufiger, weil es faktisch einen früheren Ausstieg ermöglicht.",
    },
    {
      q: "Wie wirkt sich Altersteilzeit auf die Rente aus?",
      a: `Der Arbeitgeber zahlt zusätzliche Rentenbeiträge, als hätten Sie mindestens 90 % verdient (50 % Lohn + 80 % von 50 %). Bei ${formatEUR(4500)} bringt ein Jahr Altersteilzeit ${formatEUR(bsp.renteJeJahrAltersteilzeit)} Monatsrente statt ${formatEUR(bsp.renteJeJahrVollzeit)} bei Vollzeit. Wer danach mit Abschlägen früher in Rente geht, verliert zusätzlich 0,3 % je Monat.`,
    },
    {
      q: "Bekomme ich nach der Altersteilzeit Arbeitslosengeld?",
      a: "Ja, und zwar nach dem Entgelt, das Sie ohne Altersteilzeit verdient hätten (§ 10 Abs. 1 AltTZG) — aber nur bis zu dem Tag, an dem Sie eine Altersrente beanspruchen könnten; ab dann zählt das niedrigere Teilzeit-Entgelt. In der Praxis folgt auf die Altersteilzeit deshalb meist direkt die Rente, oft die Altersrente für langjährig oder besonders langjährig Versicherte.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Altersteilzeit-Rechner"
        url={URL}
        breadcrumbLabel="Altersteilzeit-Rechner"
        description="Kostenloser Altersteilzeit-Rechner: Netto aus Teilzeitgehalt und steuerfreier Aufstockung, zusätzliche Rentenbeiträge nach § 3 AltTZG und Steuernachzahlung durch den Progressionsvorbehalt."
        faqs={faqs}
      />
      <AltersteilzeitRechner />

      <Abschnitt
        titel="Netto in Altersteilzeit nach Gehalt"
        intro="Gesetzliche Mindestwerte: 50 % Arbeitszeit, 20 % Aufstockung, Rentenbeiträge auf 80 % des Teilzeit-Brutto. Mit Kindern, ohne Kirchensteuer, Werte 2026."
      >
        <Tabelle
          minBreite={700}
          kopf={["Vollzeit-Brutto", "ATZ-Netto Kl. I", "in % Vollzeit", "ATZ-Netto Kl. III", "Nachzahlung/Jahr Kl. I"]}
          zeilen={BRUTTOS.map((b) => {
            const a = rechne(b, 1);
            const c = rechne(b, 3);
            return [formatEUR(b), formatEUR(a.nettoAltersteilzeit), pct(a.nettoQuotePct, 0), formatEUR(c.nettoAltersteilzeit), formatEUR(a.progressionNachzahlungJahr)];
          })}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Nachzahlung: geschätzte Einkommensteuer durch den Progressionsvorbehalt (§ 32b EStG) ohne Soli und Kirchensteuer, ohne
          weitere Einkünfte. Bei Ehepaaren hängt sie vom gemeinsamen Einkommen ab.
        </p>
      </Abschnitt>

      <Abschnitt titel="Mehr Aufstockung, mehr Netto" intro={`Netto in Altersteilzeit bei ${formatEUR(4500)} Vollzeit-Brutto, Steuerklasse I, je nach tariflicher Aufstockung.`}>
        <Tabelle
          kopf={["Aufstockung", "ATZ-Netto", "in % Vollzeit", "Nachzahlung/Jahr"]}
          zeilen={[20, 25, 30, 35, 40].map((auf) => {
            const a = rechne(4500, 1, auf);
            return [`${auf} %`, formatEUR(a.nettoAltersteilzeit), pct(a.nettoQuotePct, 0), formatEUR(a.progressionNachzahlungJahr)];
          })}
        />
      </Abschnitt>

      <Textblock titel="Altersteilzeit, Teilrente, Aktivrente">
        <p>
          Altersteilzeit ist eine von mehreren Wegen, die letzten Berufsjahre zu verkürzen. Wann Sie überhaupt in Rente gehen können,
          zeigt der <Link href="/renteneintrittsalter-rechner" className={linkKlasse}>Renteneintrittsalter-Rechner</Link>, was die Rente
          netto bringt der <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>. Wer über die
          Regelaltersgrenze hinaus arbeitet, verdient mit der{" "}
          <Link href="/aktivrente-rechner" className={linkKlasse}>Aktivrente</Link> bis 2.000 € im Monat steuerfrei. Eine normale
          Arbeitszeitverkürzung ohne Aufstockung rechnet der <Link href="/teilzeitrechner" className={linkKlasse}>Teilzeitrechner</Link>.
        </p>
        <p>
          Wie stark die steuerfreie Aufstockung Ihren Steuersatz erhöht, können Sie im{" "}
          <Link href="/grenzsteuersatz-rechner" className={linkKlasse}>Grenzsteuersatz-Rechner</Link> unter „Progressionsvorbehalt“
          nachrechnen. Zusätzliche Entgeltpunkte durch Extra-Beiträge zeigt der{" "}
          <Link href="/rentenpunkte-rechner" className={linkKlasse}>Rentenpunkte-Rechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlagen: §§ 1–3 Altersteilzeitgesetz (AltTZG), § 3 Nr. 28 und § 32b Abs. 1 Nr. 1 Buchst. g EStG, § 163 Abs. 5 SGB VI.
          Netto mit der Lohnsteuer-Engine 2026, Rentenwert 42,52 €, vorläufiges Durchschnittsentgelt 2026 51.944 €.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Altersteilzeit" faqs={faqs} />
    </>
  );
}
