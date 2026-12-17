import type { Metadata } from "next";
import WeihnachtsgeldRechner, { type WeihnachtsgeldFaq } from "./WeihnachtsgeldRechner";
import WeihnachtsgeldContent, { BEISPIEL_BRUTTO, BEISPIEL_WG, wgNetto } from "./WeihnachtsgeldContent";
import RelatedCalculators from "@/components/RelatedCalculators";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { pageStand } from "@/lib/pageDates";
import { WEIHNACHTSGELD_UNPFAENDBAR } from "@/lib/pfaendung";
import { JSZ_TARIFE } from "@/data/jahressonderzahlung";

const TITLE = "Weihnachtsgeld-Rechner 2026: Wie viel bleibt netto?";
const DESCRIPTION =
  "Weihnachtsgeld 2026 netto berechnen: Steuern und Sozialabgaben auf die Sonderzahlung für alle Steuerklassen – mit Rechner und Netto-Tabelle.";
const STAND = pageStand("/weihnachtsgeld-rechner");
const URL = "https://bruttonettocalculator.com/weihnachtsgeld-rechner";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "weihnachtsgeld rechner",
    "weihnachtsgeld netto rechner",
    "brutto netto rechner weihnachtsgeld",
    "weihnachtsgeld berechnen",
    "weihnachtsgeld steuerfrei",
    "minijob weihnachtsgeld",
    "weihnachtsgeld rechner tvöd",
    "weihnachtsgeld versteuern",
    "weihnachtsgeld 2026",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/weihnachtsgeld-rechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

// FAQ-Antworten mit Zahlen aus derselben Engine wie der Rechner.
const b1500 = wgNetto(BEISPIEL_WG, 1);
const b1500k3 = wgNetto(BEISPIEL_WG, 3);
const hoch = wgNetto(BEISPIEL_WG, 1, 7000);

// "wie viel weihnachtsgeld bekommt man", "tvöd sue weihnachtsgeld" (Trends DE, Okt. 2026).
const pctDe = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 2 }) + " %";
const tarifSpanne = (key: string) => {
  const satz = JSZ_TARIFE.find((t) => t.key === key)!.staffel.map((s) => s.prozent);
  const min = Math.min(...satz);
  const max = Math.max(...satz);
  return min === max ? pctDe(max) : `${pctDe(min)} bis ${pctDe(max)}`;
};

const faqs: WeihnachtsgeldFaq[] = [
  {
    q: "Wie viel Weihnachtsgeld bleibt netto?",
    a: `Meist gut die Hälfte. Bei ${formatEUR(BEISPIEL_BRUTTO)} Monatsbrutto bleiben von ${formatEUR(BEISPIEL_WG)} Weihnachtsgeld in Steuerklasse I rund ${formatEUR(b1500.netto)} netto (${Math.round(b1500.nettoQuotePct)} %), in Steuerklasse III rund ${formatEUR(b1500k3.netto)} (kinderlos, ohne Kirchensteuer, 2026). Wie viel es bei Ihnen ist, hängt vor allem vom laufenden Gehalt und der Steuerklasse ab.`,
  },
  {
    q: "Warum wird Weihnachtsgeld so hoch versteuert?",
    a: "Weihnachtsgeld ist ein sonstiger Bezug. Die Lohnsteuer darauf ist die Differenz zwischen der Jahreslohnsteuer mit und ohne Weihnachtsgeld. Weil es oben auf das Jahreseinkommen kommt, greift Ihr Grenzsteuersatz und nicht der niedrigere Durchschnittssteuersatz Ihres Gehalts. Dazu kommen Sozialabgaben, solange die anteilige Beitragsbemessungsgrenze nicht erreicht ist.",
  },
  {
    q: "Ist Weihnachtsgeld steuerfrei?",
    a: "Nein. Weihnachtsgeld in Geld ist voll lohnsteuerpflichtig und in der Regel auch sozialversicherungspflichtig. Steuerfrei sein können nur Sachgeschenke bis zur Sachbezugsfreigrenze von 50 € im Monat und die Weihnachtsfeier bis 110 € je Beschäftigten.",
  },
  {
    q: "Zählt Weihnachtsgeld beim Minijob mit?",
    a: "Ja, wenn es vertraglich zugesichert ist oder regelmäßig gezahlt wird. Dann zählt es zur Jahresverdienstgrenze von 7.236 € (2026). Wer jeden Monat 603 € verdient und zusätzlich Weihnachtsgeld bekommt, liegt über der Grenze. Dann ist die Beschäftigung von Beginn an ein Midijob. Ein freiwilliges, nicht vorhersehbares Weihnachtsgeld zählt bei der Prüfung nicht mit.",
  },
  {
    q: "Wann wird Weihnachtsgeld ausgezahlt?",
    a: "Einen gesetzlichen Termin gibt es nicht. Meist kommt das Weihnachtsgeld mit dem November- oder Dezembergehalt, je nach Arbeitsvertrag, Tarifvertrag oder Betriebsvereinbarung. Im TVöD und TV-L wird die Jahressonderzahlung mit dem Novemberentgelt gezahlt, in der Metall- und Elektroindustrie in der Regel Ende November.",
  },
  {
    q: "Wie viel Weihnachtsgeld bekommt man?",
    a: `Eine gesetzliche Höhe gibt es nicht; sie steht im Arbeits- oder Tarifvertrag. Im öffentlichen Dienst bemisst sie sich am Monatsentgelt: TVöD VKA ${tarifSpanne("vka")} (auch Sozial- und Erziehungsdienst, S-Tabelle), TVöD Bund ${tarifSpanne("bund")}, TV-L ${tarifSpanne("tvl")}, jeweils nach Entgeltgruppe. In der Metall- und Elektroindustrie sind es laut IG Metall bis zu 55 % eines Monatsentgelts, gestaffelt nach Betriebszugehörigkeit. Was davon netto bleibt, zeigt der Rechner oben.`,
  },
  {
    q: "Ist Weihnachtsgeld pfändbar?",
    a: `Nur zum Teil. Bis ${formatEUR(WEIHNACHTSGELD_UNPFAENDBAR)} ist Weihnachtsgeld unpfändbar: die Hälfte des auf volle 10 € aufgerundeten Pfändungsfreibetrags, der seit Juli 2026 gilt (§ 850a Nr. 4 ZPO). Der Rest wird dem Novemberlohn zugeschlagen und nach der Pfändungstabelle gepfändet.`,
  },
  {
    q: "Bekomme ich Weihnachtsgeld, wenn ich Krankengeld beziehe?",
    a: "Das hängt von der Regelung ab, die Ihr Weihnachtsgeld begründet. Ohne Kürzungsklausel bleibt der Anspruch auch bei langer Krankheit bestehen. Ist eine Kürzung vereinbart, darf der Arbeitgeber höchstens ein Viertel des Tagesverdienstes je Krankheitstag abziehen (§ 4a EntgFG). Im TVöD sinkt die Jahressonderzahlung um ein Zwölftel für jeden Monat ohne Entgelt; Monate, in denen Ihnen Krankengeldzuschuss zusteht, zählen dabei nicht als Kürzungsmonate (§ 20 Abs. 4 TVöD).",
  },
  // Google Trends DE (30 Tage bis 26.10.2026): "bekommt man weihnachtsgeld wenn man in
  // elternzeit ist" +3.000 %, "kriegen beamte weihnachtsgeld" Breakout.
  {
    q: "Bekommt man Weihnachtsgeld in der Elternzeit?",
    a: "Das regelt der Vertrag, der das Weihnachtsgeld begründet. Belohnt es die Betriebstreue, besteht der Anspruch meist auch in der Elternzeit. Ist es an die tatsächliche Arbeitsleistung geknüpft, darf es für Monate ohne Arbeit gekürzt werden, weil das Arbeitsverhältnis in der Elternzeit ruht. Im TVöD sinkt die Jahressonderzahlung zwar um ein Zwölftel je Monat ohne Entgelt, Elternzeit bis zum Ende des Kalenderjahres der Geburt zählt aber nicht als Kürzungsmonat, wenn vor Beginn der Elternzeit Entgeltanspruch bestand (§ 20 Abs. 4 TVöD).",
  },
  {
    q: "Bekommen Beamte Weihnachtsgeld?",
    a: "Das hängt vom Dienstherrn ab. Beim Bund ist die frühere Sonderzahlung in die monatlichen Bezüge eingerechnet, ein separates Weihnachtsgeld gibt es dort nicht. Die Länder regeln das in ihrem eigenen Besoldungsrecht unterschiedlich: Einige zahlen noch eine jährliche Sonderzahlung, andere haben sie ebenfalls in die Monatsbezüge integriert. Beamte zahlen auf eine Sonderzahlung keine Sozialabgaben, nur Lohnsteuer und gegebenenfalls Soli und Kirchensteuer.",
  },
  // Google Trends DE (7 Tage bis 17.12.2026): „weihnachtsgeld zeitarbeit“ +180 %,
  // „weihnachtsgeld für bürgergeld empfänger“ +150 %. Quelle Zeitarbeit: Manteltarifvertrag
  // GVP/DGB § 11, Stand Januar 2026 (personaldienstleister.de, 251112_GVP-Basistarifwerk.pdf).
  {
    q: "Wie viel Weihnachtsgeld gibt es in der Zeitarbeit?",
    a: "Nach dem Tarifwerk von GVP und DGB-Gewerkschaften 2026 in Vollzeit 235,22 € nach dem sechsten Monat der Betriebszugehörigkeit, 352,83 € im zweiten und dritten Jahr und 470,42 € ab dem vierten Jahr. Gewerkschaftsmitglieder bekommen zusammen mit dem Mitgliedervorteil 529,24 €, 764,46 € oder 1.058,46 €. Gezahlt wird mit der Novemberabrechnung, wenn das Arbeitsverhältnis am 30. November ungekündigt besteht; Teilzeitkräfte erhalten den Anteil. Wer bis zum 31. März ausscheidet, muss zurückzahlen, außer bei betriebsbedingter Kündigung.",
  },
  {
    q: "Bekommen Bürgergeld-Empfänger Weihnachtsgeld?",
    a: "Ein Weihnachtsgeld vom Jobcenter gibt es nicht, auch nicht beim Grundsicherungsgeld, wie das Bürgergeld seit Juli 2026 heißt. Wer aufstockt und vom Arbeitgeber Weihnachtsgeld bekommt, muss es dem Jobcenter melden: Es zählt als Einkommen in dem Monat, in dem es auf dem Konto eingeht (§ 11 SGB II). Die Freibeträge für Erwerbseinkommen werden vorher abgezogen.",
  },
  {
    q: "Fallen auf Weihnachtsgeld Sozialabgaben an?",
    a: `Ja, soweit Ihr Entgelt im Jahr bis zum Auszahlungsmonat die anteilige Beitragsbemessungsgrenze noch nicht erreicht hat. Bei 7.000 € Monatsbrutto ist die Grenze für Kranken- und Pflegeversicherung im November schon ausgeschöpft: Auf ${formatEUR(BEISPIEL_WG)} Weihnachtsgeld fallen dann nur noch ${formatEUR(hoch.svSumme)} Renten- und Arbeitslosenbeiträge an.`,
  },
  {
    q: "Was ist die Märzklausel?",
    a: "Wird eine Einmalzahlung von Januar bis März ausgezahlt und übersteigt sie die anteilige Beitragsbemessungsgrenze des neuen Jahres, wird sie für die Sozialversicherung dem Vorjahr zugeordnet (§ 23a Abs. 4 SGB IV). Für Weihnachtsgeld im November oder Dezember spielt sie keine Rolle; sie betrifft vor allem Boni, die im Frühjahr gezahlt werden.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Weihnachtsgeld-Rechner", item: URL },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Weihnachtsgeld-Rechner 2026",
  url: URL,
  description: DESCRIPTION,
  dateModified: STAND.iso,
};

export default function WeihnachtsgeldRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <WeihnachtsgeldRechner faqs={faqs} content={<WeihnachtsgeldContent />} stand={STAND} />
      <RelatedCalculators
        links={[
          { href: "/", label: "Brutto-Netto-Rechner", desc: "Reguläres Nettogehalt 2026/2027 berechnen" },
          { href: "/jahressonderzahlung-rechner", label: "Jahressonderzahlung-Rechner", desc: "Weihnachtsgeld im TVöD und TV-L" },
          { href: "/bonus-steuerrechner", label: "Bonus-Steuerrechner", desc: "Urlaubsgeld, Bonus & Einmalzahlungen" },
          { href: "/minijob-rechner", label: "Minijob-Rechner", desc: "Verdienstgrenze 603 € / 633 € prüfen" },
        ]}
      />
    </>
  );
}
