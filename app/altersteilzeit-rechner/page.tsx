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
const TITLE = "Altersteilzeit-Rechner 2027: Wie viel netto bleibt?";
const DESCRIPTION =
  "Altersteilzeit netto berechnen: halbes Gehalt plus steuerfreie Aufstockung (mind. 20 %), Rentenpunkte und Steuernachzahlung. Mit Tabelle für 2027.";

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
        intro="Gesetzliche Mindestwerte: 50 % Arbeitszeit, 20 % Aufstockung, Rentenbeiträge auf 80 % des Teilzeit-Brutto. Mit Kindern, ohne Kirchensteuer, Netto ab Januar 2027."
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

      <Abschnitt
        titel="Was Altersteilzeit bei der Rente kostet"
        intro={`Monatsrente aus den Jahren in Altersteilzeit gegenüber Vollzeit, bei ${formatEUR(4500)} Vollzeit-Brutto und den gesetzlichen Mindestbeiträgen. Rentenwert 42,52 €.`}
      >
        <Tabelle
          kopf={["Dauer", "Rente bei Vollzeit", "Rente mit ATZ", "Weniger im Monat"]}
          zeilen={[2, 3, 4, 5, 6].map((j) => [
            `${j} Jahre`,
            formatEUR(bsp.renteJeJahrVollzeit * j),
            formatEUR(bsp.renteJeJahrAltersteilzeit * j),
            formatEUR((bsp.renteJeJahrVollzeit - bsp.renteJeJahrAltersteilzeit) * j),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Nicht enthalten ist ein Abschlag, wenn Sie nach der Altersteilzeit vorzeitig in Rente gehen. Er wiegt meist schwerer:
          Zwei Jahre früher kosten 7,2 % der ganzen Rente, siehe{" "}
          <Link href="/rentenabschlag-rechner" className="underline hover:text-[#E60A1C]">Rentenabschlag-Rechner</Link>.
        </p>
      </Abschnitt>

      <Abschnitt titel="Blockmodell: So verläuft das Geld" intro={`Beispiel mit vier Jahren Altersteilzeit, ${formatEUR(4500)} Vollzeit-Brutto, Steuerklasse I und 20 % Aufstockung.`}>
        <Tabelle
          kopf={["Phase", "Arbeitszeit", "Netto im Monat", "Gegenüber Vollzeit"]}
          zeilen={[
            ["Vorher", "100 %", formatEUR(bsp.nettoVollzeit), "–"],
            ["Jahr 1 und 2 (Arbeitsphase)", "100 %", formatEUR(bsp.nettoAltersteilzeit), `−${formatEUR(bsp.nettoVollzeit - bsp.nettoAltersteilzeit)}`],
            ["Jahr 3 und 4 (Freistellung)", "0 %", formatEUR(bsp.nettoAltersteilzeit), `−${formatEUR(bsp.nettoVollzeit - bsp.nettoAltersteilzeit)}`],
          ]}
        />
        <p className="mt-3 text-sm text-black/65 max-w-4xl leading-relaxed">
          In der Arbeitsphase arbeiten Sie voll und sparen die Hälfte des Lohns an. Dieses Guthaben muss der Arbeitgeber gegen
          Insolvenz absichern, sobald es mehr als das Dreifache des Regelarbeitsentgelts beträgt (§ 8a AltTZG). Lassen Sie sich den
          Nachweis alle sechs Monate geben. Wer in der Arbeitsphase länger als sechs Wochen krank ist, bekommt Krankengeld nur aus
          dem halben Gehalt und muss die fehlende Zeit je nach Vertrag zur Hälfte nacharbeiten. In der Freistellung sinkt der
          Krankenkassenbeitrag leicht, weil kein Anspruch auf Krankengeld mehr besteht; diese wenigen Euro sind hier nicht gerechnet.
        </p>
      </Abschnitt>

      <Textblock titel="Altersteilzeit, Teilrente, Aktivrente">
        <p>
          Altersteilzeit ist einer von mehreren Wegen, die letzten Berufsjahre zu verkürzen. Wann Sie überhaupt in Rente gehen können,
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
          Netto ab Januar 2027 (Lohnsteuer wie 2026, Sozialabgaben 2027), Rentenwert 42,52 €, vorläufiges Durchschnittsentgelt
          2027 53.452 €.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Altersteilzeit" faqs={faqs} />
    </>
  );
}
