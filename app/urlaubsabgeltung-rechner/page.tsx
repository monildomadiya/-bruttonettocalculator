import type { Metadata } from "next";
import Link from "next/link";
import UrlaubsabgeltungRechner from "./UrlaubsabgeltungRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse, pct } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { tagesentgelt, urlaubImAustrittsjahr, urlaubsabgeltungRechnen } from "@/lib/urlaubsabgeltung";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/urlaubsabgeltung-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Urlaubsabgeltung-Rechner 2027: Resturlaub brutto & netto";
const DESCRIPTION =
  "Urlaubsabgeltung berechnen: Was offener Urlaub bei Kündigung brutto und netto bringt. Mit Tagessatz, Teilurlaub im Austrittsjahr, Steuer und Sozialabgaben.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "urlaubsabgeltung rechner", "urlaubsabgeltung berechnen", "urlaubsabgeltung netto", "resturlaub auszahlen lassen",
    "wie viel steuern auf urlaubsabgeltung", "urlaubsentgelt berechnen", "urlaubsabgeltung bei kündigung", "urlaubsabgeltung höhe",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const BRUTTOS = [2000, 2500, 3000, 3500, 4000, 5000, 6000];

export default function Page() {
  const zeile = (b: number) =>
    urlaubsabgeltungRechnen({ bruttoMonat: b, tageWoche: 5, offeneTage: 10, austrittsMonat: 6, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
  const bsp = zeile(3500);
  const bspDez = urlaubsabgeltungRechnen({ bruttoMonat: 3500, tageWoche: 5, offeneTage: 10, austrittsMonat: 12, steuerklasse: 1, kirche: false, kinderlosUeber23: true });

  const faqs = [
    {
      q: "Wie wird die Urlaubsabgeltung berechnet?",
      a: `Pro offenem Urlaubstag gibt es das Urlaubsentgelt nach § 11 BUrlG: den Durchschnittsverdienst der letzten 13 Wochen ohne Überstundenvergütung. Bei festem Gehalt rechnet man 3 Monatsgehälter ÷ 13 Wochen ÷ Arbeitstage pro Woche. Bei ${formatEUR(3500)} brutto und einer 5-Tage-Woche sind das ${formatEUR(tagesentgelt(3500, 5))} je Tag.`,
    },
    {
      q: "Wie viel Steuern zahle ich auf die Urlaubsabgeltung?",
      a: `Sie ist ein sonstiger Bezug: Die Lohnsteuer ist die Differenz der Jahreslohnsteuer mit und ohne Abgeltung. Weil beim Austritt nur der Lohn bis zum Austrittsmonat zählt, ist sie oft niedriger als bei einer Sonderzahlung im Dezember. Beispiel: 10 Tage bei ${formatEUR(3500)} (Klasse I): Austritt Ende Juni ${formatEUR(bsp.steuerSumme)} Steuern, Austritt Ende Dezember ${formatEUR(bspDez.steuerSumme)}.`,
    },
    {
      q: "Wird Urlaubsabgeltung höher versteuert als normales Gehalt?",
      a: "Nein, es gilt derselbe Tarif. Die Lohnsteuer wird mit der Jahrestabelle berechnet, nicht mit der Monatstabelle. Die Abgeltung wird also nicht wie ein doppeltes Monatsgehalt besteuert. Zu viel einbehaltene Steuer kommt mit der Steuererklärung zurück.",
    },
    {
      q: "Fallen auf die Urlaubsabgeltung Sozialabgaben an?",
      a: "Ja, sie ist einmalig gezahltes Arbeitsentgelt und wird dem letzten Abrechnungsmonat zugeordnet. Beitragspflichtig ist sie bis zur anteiligen Beitragsbemessungsgrenze der Monate bis zum Austritt; bei hohen Gehältern bleibt ein Teil beitragsfrei.",
    },
    {
      q: "Wie viel Urlaub steht mir im Austrittsjahr zu?",
      a: `Wer in der ersten Jahreshälfte ausscheidet, bekommt ein Zwölftel des Jahresurlaubs je vollem Monat (§ 5 BUrlG); ab einem halben Tag wird aufgerundet. Bei 30 Tagen und Austritt Ende März sind das ${urlaubImAustrittsjahr(30, 5, 3).anspruch} Tage. Wer nach erfüllter Wartezeit in der zweiten Jahreshälfte geht, behält den vollen gesetzlichen Urlaub; den vertraglichen Mehrurlaub darf der Vertrag anteilig kürzen.`,
    },
    {
      q: "Verfällt mein Resturlaub zum Jahresende?",
      a: "Nicht automatisch. Urlaub muss zwar im laufenden Jahr genommen werden und lässt sich nur aus dringenden betrieblichen oder persönlichen Gründen bis zum 31. März mitnehmen (§ 7 Abs. 3 BUrlG). Der gesetzliche Urlaub verfällt aber nur, wenn der Arbeitgeber Sie vorher konkret auf die offenen Tage und den drohenden Verfall hingewiesen hat (Bundesarbeitsgericht, 19.02.2019, 9 AZR 423/16). Ohne Hinweis bleibt er bestehen und wird beim Austritt mit abgegolten.",
    },
    {
      q: "Kann ich mir Urlaub im laufenden Job auszahlen lassen?",
      a: "Den gesetzlichen Mindesturlaub nicht. Er dient der Erholung und muss in Freizeit genommen werden. Abgegolten wird er nur, wenn das Arbeitsverhältnis endet. Für vertraglichen Mehrurlaub kann der Vertrag etwas anderes regeln. Achten Sie auf Ausschlussfristen im Arbeits- oder Tarifvertrag, oft drei Monate.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Urlaubsabgeltung-Rechner"
        url={URL}
        breadcrumbLabel="Urlaubsabgeltung-Rechner"
        description="Kostenloser Urlaubsabgeltung-Rechner: Tagessatz nach § 11 BUrlG, Teilurlaub im Austrittsjahr und Netto der Auszahlung nach Lohnsteuer und Sozialabgaben 2027."
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <UrlaubsabgeltungRechner />

      <Abschnitt
        titel="Urlaubsabgeltung 2027 für 10 Tage: brutto und netto"
        intro="5-Tage-Woche, Austritt Ende Juni 2027, Steuerklasse I, kinderlos, ohne Kirchensteuer. Lohnsteuer nach dem amtlichen Rechenweg, Sozialabgaben 2027."
      >
        <Tabelle
          kopf={["Monatsbrutto", "Netto", "Brutto", "Tagessatz", "Netto-Quote"]}
          zeilen={BRUTTOS.map((b) => {
            const r = zeile(b);
            return [formatEUR(b), formatEUR(r.netto), formatEUR(r.brutto), formatEUR(r.tagesentgelt), pct(r.nettoQuotePct)];
          })}
        />
      </Abschnitt>

      <Abschnitt titel="Urlaubsentgelt je Tag nach Arbeitstagen" intro="3 Monatsgehälter ÷ 13 Wochen ÷ Arbeitstage pro Woche (§ 11 BUrlG). Gilt genauso für das Urlaubsentgelt im laufenden Job.">
        <Tabelle
          kopf={["Monatsbrutto", "5-Tage-Woche", "4 Tage", "3 Tage", "6 Tage"]}
          zeilen={BRUTTOS.map((b) => [formatEUR(b), formatEUR(tagesentgelt(b, 5)), formatEUR(tagesentgelt(b, 4)), formatEUR(tagesentgelt(b, 3)), formatEUR(tagesentgelt(b, 6))])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Teilzeit mit weniger Tagen pro Woche: Der Tagessatz ist höher, dafür gibt es weniger Urlaubstage. Die Abgeltung pro
          Urlaubswoche bleibt gleich. Provisionen und regelmäßige Zulagen zählen zum Durchschnitt, Überstundenvergütung nicht.
        </p>
      </Abschnitt>

      <Textblock titel="Urlaubsabgeltung, Urlaubsgeld, Abfindung">
        <p>
          Die Urlaubsabgeltung ersetzt Urlaub, der wegen des Austritts nicht mehr genommen werden kann. Sie ist etwas anderes als das{" "}
          <Link href="/urlaubsgeld-rechner" className={linkKlasse}>Urlaubsgeld</Link>, eine freiwillige oder tarifliche Sonderzahlung,
          und als eine <Link href="/abfindungsrechner" className={linkKlasse}>Abfindung</Link>. Die kann nach der Fünftelregelung besteuert
          werden, die Urlaubsabgeltung nicht. Wie viele Tage Ihnen insgesamt zustehen, rechnet der{" "}
          <Link href="/urlaubsanspruch-rechner" className={linkKlasse}>Urlaubsanspruch-Rechner</Link>, Ihren letzten Arbeitstag der{" "}
          <Link href="/kuendigungsfrist-rechner" className={linkKlasse}>Kündigungsfrist-Rechner</Link>.
        </p>
        <p>
          Nach dem Austritt zählt das Arbeitslosengeld: Eine Urlaubsabgeltung lässt den Anspruch für die abgegoltenen Tage ruhen
          (§ 157 Abs. 2 SGB III), er verschiebt sich nach hinten. Was danach monatlich kommt, zeigt der{" "}
          <Link href="/arbeitslosengeld-rechner" className={linkKlasse}>Arbeitslosengeld-Rechner</Link>.
        </p>
        <p className="text-xs text-black/55">
          Rechtsgrundlagen: §§ 3, 5, 7 Abs. 4, 11 BUrlG; § 39b Abs. 3 EStG (sonstige Bezüge); § 23a SGB IV (einmalig gezahltes
          Arbeitsentgelt). Keine Rechtsberatung, maßgeblich sind Arbeits- und Tarifvertrag. Stand: 25. Dezember 2026.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Urlaubsabgeltung" faqs={faqs} />
    </>
  );
}
