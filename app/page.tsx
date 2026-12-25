import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, FileText, TrendingUp, Building2, HeartPulse, PiggyBank, Car,
  MousePointerClick, SlidersHorizontal, Wallet,
  AlertTriangle, Sparkles, ArrowLeftRight, Scale,
} from "lucide-react";
import Calculator from "@/components/Calculator";
import AccordionFaq from "@/components/AccordionFaq";
import { ORG_ID } from "@/lib/seo";
import LatestPosts from "@/components/LatestPosts";
import TableOfContents from "@/components/TableOfContents";
import { LANGUAGE_CLUSTER } from "@/lib/expat/cluster";
import { calculateArbeitgeberkosten, calculateNetto, GRUNDFREIBETRAG, ARBEITNEHMER_PAUSCHBETRAG, KINDERGELD } from "@/lib/taxCalculator";
import { pageImageUrl } from "@/lib/pageImage";
import { WAGE_STATS_2026, grossAmountHref } from "@/data/wage-stats";
import { KASSENLISTE, guenstigsteKasse, istWaehlbar, satzImJahr } from "@/data/kassenliste";
import { istWeihnachtsgeldSaison } from "@/lib/steuerjahr2027";
import { LEGISLATION_STATUS, LOHNSTEUER_AB_JANUAR_2027, MINDESTLOHN } from "@/lib/config2027";
import { nettoFuerJahr, nettoJanuar2027, reformEntlastung } from "@/lib/vergleich2027";
import { PAP_PRUEFUNG } from "@/lib/papPruefung";
import { pageStand } from "@/lib/pageDates";
import { PFAENDUNG } from "@/lib/pfaendung";
import { MINDESTUNTERHALT } from "@/lib/unterhalt";
import Werte2027Tabelle from "@/components/Werte2027Tabelle";
import RechnerUmfang from "@/components/RechnerUmfang";

// Ein Datum pro Seite: lib/pageDates.ts ("/"). Speist die Zeile „Aktualisiert
// am“ unter der H1, dateModified und <lastmod> in der Sitemap. Byline und
// Hinweiskasten zeigen bewusst KEIN weiteres Datum.
const STARTSEITE_STAND = pageStand("/");

// Alle Top-Suchen der Startseite sind 2027-Suchen ("brutto netto rechner 2027",
// Ø-Pos. 2,3, zuvor 1,3); 2026 bringt kaum noch Verkehr. Deshalb 2027 zuerst.
const PAGE_TITLE = "Brutto Netto Rechner 2027 & 2026 — Gehaltsrechner kostenlos";
// Das Snippet verspricht, was der Rechner als Erstes zeigt: das Netto ab Januar 2027.
const PAGE_DESCRIPTION =
  "So viel Netto bleibt ab Januar 2027: Brutto Netto Rechner mit allen Steuerklassen und Krankenkassen, im Vergleich zu 2026 und zur Steuerreform. Kostenlos.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: "https://bruttonettocalculator.com/",
    languages: LANGUAGE_CLUSTER,
  },
  openGraph: {
    images: [pageImageUrl("/")],
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://bruttonettocalculator.com",
    locale: "de_DE",
    type: "website",
  },
};

/*
 * Kein eigenes `revalidate`: Das Root-Layout setzt bereits `revalidate = 3600`
 * (ISR, stündlich), so verschwindet der saisonale Weihnachtsgeld-Hinweis im
 * Januar von selbst. Siehe lib/steuerjahr2027.ts.
 */

const eur0 = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 0 });
const eur2 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const satz = (n: number) => `${eur2(n)} %`;

// Alle Beispiele der Seite: Steuerklasse I, kinderlos, ohne Kirchensteuer — direkt aus der Engine.
const LEDIG = { verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 } as const;
const netto2026 = (brutto: number, kirche = false) => calculateNetto({ ...LEDIG, kirche, bruttoMonat: brutto, jahr: 2026 }).nettoMonat;
/** So, wie Arbeitgeber ab Januar 2027 abrechnen: Lohnsteuer nach den Regeln 2026, Sozialabgaben 2027. */
const januar = (brutto: number, kirche = false) => nettoJanuar2027(brutto, { kirche }).netto;
/** Mit der Steuerreform laut Gesetzentwurf. */
const mitReform = (brutto: number) => nettoFuerJahr(brutto, 2027).nettoMonat;

const NETTO_ZEILEN = [2000, 2500, 3000, 3500, 4000, 4500, 5000, 6000, 7000].map((brutto) => ({
  brutto,
  n2026: netto2026(brutto),
  spalten: [januar(brutto), mitReform(brutto)].map((netto) => ({ netto, plus: netto - netto2026(brutto) })),
}));

// Ab welchem Brutto (50-€-Raster) kosten die Sozialabgaben 2027 mehr, als die Steuerreform bringt?
const reformKippt = (() => {
  for (let brutto = 3000; brutto <= 12000; brutto += 50) if (mitReform(brutto) < netto2026(brutto)) return brutto;
  return 12000;
})();

// 40 Stunden Mindestlohn: 14,60 € × 40 × 52 ÷ 12.
const mindestlohnMonat = (MINDESTLOHN[2027] * 40 * 52) / 12;

const KASSEN_BUNDESWEIT = KASSENLISTE.filter((k) => istWaehlbar(k));
const kasseMin = guenstigsteKasse(2027);
const kasseMax = KASSEN_BUNDESWEIT.reduce((a, b) => (satzImJahr(b, 2027) > satzImJahr(a, 2027) ? b : a));
const KASSEN_HOEHER = KASSENLISTE.filter((k) => k.z27 !== null && k.z27 > k.z26).length;
const KASSEN_NIEDRIGER = KASSENLISTE.filter((k) => k.z27 !== null && k.z27 < k.z26).length;

const durchschnitt = WAGE_STATS_2026.averageGrossMonthly;

interface Faq {
  q: string;
  a: string;
  href?: string;
  linkLabel?: string;
}

const faqs: Faq[] = [
  {
    q: "Wie viel Netto bekomme ich im Januar 2027?",
    a: `Von 3.000 € brutto bleiben in Steuerklasse I ${eur2(januar(3000))} € netto, von 5.000 € ${eur2(januar(5000))} € (kinderlos, ohne Kirchensteuer). Das sind ${eur0(netto2026(3000) - januar(3000))} € und ${eur0(netto2026(5000) - januar(5000))} € weniger als im Dezember 2026, weil der Pflegezuschlag für Kinderlose von 0,6 auf 0,9 Punkte steigt. Mit Kind bleibt das Netto bis 5.812,50 € brutto gleich, solange Ihre Krankenkasse den Zusatzbeitrag nicht ändert. Die Lohnsteuer berechnen Arbeitgeber ab Januar vorerst weiter nach den Regeln 2026 (BMF-Schreiben vom ${LOHNSTEUER_AB_JANUAR_2027.datum}).`,
  },
  {
    q: "Welche Werte gelten 2027, und was ist noch offen?",
    a: `Die Sozialabgaben stehen fest: Beitragsbemessungsgrenzen von 6.375 € (Kranken- und Pflegeversicherung) und 8.850 € (Renten- und Arbeitslosenversicherung) im Monat, 18,6 % Rentenbeitrag, im Durchschnitt 2,9 % Zusatzbeitrag und 0,9 % Pflegezuschlag für Kinderlose. Auch der Mindestlohn von 14,60 € und die Minijob-Grenze von 633 € gelten ab dem 1. Januar. Offen ist die Steuerreform 2027 (BT-Drucksache 21/8235). Bis sie beschlossen ist, bleiben der Grundfreibetrag bei ${eur0(GRUNDFREIBETRAG.amtlich2026)} €, der Arbeitnehmer-Pauschbetrag bei ${eur0(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} € und das Kindergeld bei ${KINDERGELD.amtlich2026} €.`,
  },
  {
    q: "Wie viel mehr Netto bringt die Steuerreform 2027?",
    a: `Nach dem Gesetzentwurf rund ${eur0(reformEntlastung(3000))} € im Monat bei 3.000 € brutto und ${eur0(reformEntlastung(5000))} € bei 5.000 € (Steuerklasse I, ohne Kirchensteuer). Bei Kinderlosen bleibt davon gegenüber 2026 kaum etwas übrig, weil zugleich der Pflegezuschlag steigt: ${eur2(mitReform(3000) - netto2026(3000))} € und ${eur2(mitReform(5000) - netto2026(5000))} €. Ab rund ${eur0(reformKippt)} € brutto haben sie auch mit der Reform weniger netto als 2026. Das Gesetz ist noch nicht beschlossen. Es kann rückwirkend zum 1. Januar 2027 gelten, dann korrigiert der Arbeitgeber die Lohnsteuer.`,
    href: "/brutto-netto-rechner-2027",
    linkLabel: "Steuerreform 2027 für Ihr Gehalt berechnen",
  },
  {
    q: "Wie berechnet man Netto aus Brutto?",
    a: `Vom Bruttogehalt gehen zwei Blöcke ab: die Sozialabgaben (Renten-, Kranken-, Pflege- und Arbeitslosenversicherung) und die Lohnsteuer, je nach Fall mit Solidaritätszuschlag und Kirchensteuer. Die Lohnsteuer fällt nicht auf das ganze Brutto an: Vorher werden der Arbeitnehmer-Pauschbetrag (${eur0(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} €), der Sonderausgaben-Pauschbetrag (36 €) und eine Vorsorgepauschale abgezogen, und bis zum Grundfreibetrag von ${eur0(GRUNDFREIBETRAG.amtlich2026)} € bleibt das Einkommen steuerfrei.`,
  },
  {
    q: "Welche Abzüge hat man vom Brutto zum Netto?",
    a: "Arbeitnehmer zahlen 9,3 % Rentenversicherung, 1,3 % Arbeitslosenversicherung, 7,3 % Krankenversicherung plus die Hälfte des Zusatzbeitrags (im Durchschnitt zusammen 8,75 %) und 1,8 % Pflegeversicherung. Kinderlose ab 23 Jahren zahlen 2027 bei der Pflege 2,7 % (2026: 2,4 %), ab dem zweiten Kind wird es weniger, in Sachsen ist der Anteil 0,5 Punkte höher. Dazu kommen die Lohnsteuer, bei höheren Gehältern der Solidaritätszuschlag und für Kirchenmitglieder die Kirchensteuer.",
    href: "/sozialabgaben-rechner-2027",
    linkLabel: "Sozialabgaben 2027 berechnen",
  },
  {
    q: "Wie hoch ist der Grundfreibetrag 2027?",
    a: `Ab Januar 2027 gilt zunächst weiter der Grundfreibetrag von ${eur0(GRUNDFREIBETRAG.amtlich2026)} €, für Ehepaare ${eur0(GRUNDFREIBETRAG.amtlich2026 * 2)} €. Mit der Steuerreform soll er auf ${eur0(GRUNDFREIBETRAG.entwurf2027)} € steigen, für Ehepaare auf ${eur0(GRUNDFREIBETRAG.entwurf2027 * 2)} €. Bis zu diesem Betrag im Jahr zahlen Sie keine Einkommensteuer.`,
    href: "/einkommensteuer-rechner-2027",
    linkLabel: "Einkommensteuer 2027 berechnen",
  },
  {
    q: "Ab wann zahlt man den Spitzensteuersatz?",
    a: "Ab einem zu versteuernden Einkommen von 69.879 € im Jahr gelten 42 %, ab 277.826 € sind es 45 %. Das ist der Stand 2026 und vorerst auch 2027. Der höhere Satz trifft immer nur den Teil über der Grenze. Der Gesetzentwurf zur Steuerreform sieht 42 % ab 70.601 €, 45 % ab 250.000 € und neu 47 % ab 280.000 € vor.",
    href: "/grenzsteuersatz-rechner",
    linkLabel: "Eigenen Grenzsteuersatz berechnen",
  },
  {
    q: "Was ist der Unterschied zwischen den Steuerklassen?",
    a: "Klasse I gilt für Ledige, Geschiedene und Verwitwete, Klasse II für Alleinerziehende. Ehepaare haben beide Klasse IV oder die Kombination III und V, die sich bei sehr unterschiedlichen Gehältern im Monat lohnt. Klasse VI gilt für den zweiten Job. In Klasse III wird am wenigsten Lohnsteuer abgezogen, in Klasse VI am meisten. Die Klasse bestimmt nur die Vorauszahlung, die endgültige Steuer steht erst nach der Steuererklärung fest.",
    href: "/steuerklassen",
    linkLabel: "Alle Steuerklassen im Vergleich",
  },
  {
    q: "Wie wirkt sich die Krankenkasse 2027 auf mein Netto aus?",
    a: `Über den Zusatzbeitrag, den Sie zur Hälfte selbst zahlen. Ab Januar 2027 reicht er bei den bundesweit wählbaren Kassen von ${satz(satzImJahr(kasseMin, 2027))} (${kasseMin.name}) bis ${satz(satzImJahr(kasseMax, 2027))} (${kasseMax.name}). ${KASSEN_HOEHER} Kassen erhöhen zum Jahreswechsel, ${KASSEN_NIEDRIGER} senken. Bei 4.000 € brutto macht ein Prozentpunkt 20 € Beitrag im Monat aus, nach Steuern rund 14 €. Im Rechner können Sie Ihre Kasse auswählen, voreingestellt ist der amtliche Durchschnitt von 2,9 %.`,
    href: "/zusatzbeitrag-2027",
    linkLabel: "Zusatzbeitrag 2027 aller Krankenkassen",
  },
  {
    q: "Wie hoch ist der Mindestlohn 2027 netto?",
    a: `Der Mindestlohn steigt zum 1. Januar 2027 von 13,90 € auf 14,60 € brutto pro Stunde. Bei 40 Stunden pro Woche sind das rund ${eur0(mindestlohnMonat)} € brutto im Monat, davon bleiben in Steuerklasse I rund ${eur0(januar(mindestlohnMonat))} € netto (kinderlos, ohne Kirchensteuer).`,
    href: "/mindestlohn",
    linkLabel: "Mindestlohn 2027 für Ihre Stunden berechnen",
  },
  {
    q: "Wie hoch ist das Durchschnittsgehalt in Deutschland?",
    a: `Vollzeitbeschäftigte verdienten im April 2025 im Durchschnitt ${eur0(durchschnitt)} € brutto im Monat, ohne Sonderzahlungen. Das mittlere Gehalt (Median) lag laut Statistischem Bundesamt bei ${eur0(WAGE_STATS_2026.medianGrossMonthly)} €. Vom Durchschnittsgehalt bleiben ab Januar 2027 in Steuerklasse I rund ${eur0(januar(durchschnitt))} € netto (kinderlos, ohne Kirchensteuer).`,
    href: "/durchschnittsgehalt-deutschland",
    linkLabel: "Eigenes Gehalt mit dem Durchschnitt vergleichen",
  },
  {
    // „brutto netto rechner 2027“ liest Google teils als Betrag („Wie viel Netto bleibt von 2027 Brutto?“).
    q: "Wie viel netto sind 2.027 € brutto?",
    a: `Ab Januar 2027 bleiben von 2.027 € brutto in Steuerklasse I ${eur2(januar(2027))} € netto, 2026 sind es ${eur2(netto2026(2027))} € (kinderlos, ohne Kirchensteuer, Zusatzbeitrag 2,9 %). Mit 9 % Kirchensteuer sind es ab Januar ${eur2(januar(2027, true))} €.`,
  },
  {
    q: "Welches Netto zählt für die Düsseldorfer Tabelle 2027?",
    a: `Das bereinigte Nettoeinkommen: Ihr Nettogehalt abzüglich etwa berufsbedingter Kosten und bestimmter Schulden. Die Düsseldorfer Tabelle 2027 gilt ab dem 1. Januar, der Mindestunterhalt steigt je nach Alter des Kindes auf ${MINDESTUNTERHALT[2027][0]}, ${MINDESTUNTERHALT[2027][1]} und ${MINDESTUNTERHALT[2027][2]} € im Monat.`,
    href: "/unterhaltsrechner",
    linkLabel: "Unterhalt 2027 berechnen",
  },
  {
    q: "Wie viel vom Gehalt ist pfändungsfrei?",
    a: `Ohne Unterhaltspflicht sind bis zum ${PFAENDUNG.gueltigBis} monatlich ${eur2(PFAENDUNG.grundfreibetrag)} € netto geschützt (§ 850c ZPO). Vom Betrag darüber ist ein Teil pfändbar. Mit jeder Person, für die Sie Unterhalt zahlen, steigt der geschützte Betrag.`,
    href: "/pfaendungstabelle",
    linkLabel: "Zur Pfändungstabelle",
  },
];

const infoCards = [
  {
    Icon:  FileText,
    title: "Was ist der Grundfreibetrag?",
    text:  `Bis ${eur0(GRUNDFREIBETRAG.amtlich2026)} € im Jahr zahlen Sie keine Einkommensteuer, Ehepaare bis ${eur0(GRUNDFREIBETRAG.amtlich2026 * 2)} €. Der Wert gilt vorerst auch 2027, mit der Steuerreform sollen es ${eur0(GRUNDFREIBETRAG.entwurf2027)} € werden.`,
    href: "/steuerfreibetrag-2026",
    linkLabel: "Alle Freibeträge",
  },
  {
    Icon:  TrendingUp,
    title: "Wann gilt der Spitzensteuersatz?",
    text:  "42 % zahlen Sie ab 69.879 € zu versteuerndem Einkommen, aber nur auf den Teil darüber. Ab 277.826 € sind es 45 %.",
    href: "/grenzsteuersatz-rechner",
    linkLabel: "Grenzsteuersatz berechnen",
  },
  {
    Icon:  Building2,
    title: "Was zahlt der Arbeitgeber?",
    text:  `Er trägt die andere Hälfte der Sozialabgaben: Bei 4.000 € brutto kommen 2027 rund ${eur0(calculateArbeitgeberkosten(4000, false).ag.summeMonat)} € im Monat dazu, außerdem Umlagen und die Unfallversicherung.`,
    href: "/arbeitgeber-brutto-netto-rechner",
    linkLabel: "Arbeitgeberkosten berechnen",
  },
  {
    Icon:  HeartPulse,
    title: "Was kostet Ihre Krankenkasse?",
    text:  `Der Zusatzbeitrag entscheidet: 2027 liegt er im Durchschnitt bei 2,9 %, ${KASSEN_HOEHER} Kassen erhöhen und ${KASSEN_NIEDRIGER} senken zum Jahreswechsel.`,
    href: "/zusatzbeitrag-2027",
    linkLabel: "Alle Kassen vergleichen",
  },
  {
    Icon:  Car,
    title: "Was kostet ein Dienstwagen netto?",
    text:  "Die private Nutzung zählt als Gehalt: im Monat 1 % des Listenpreises, bei E-Autos 0,25 oder 0,5 %. Dazu kommt der Arbeitsweg.",
    href: "/firmenwagenrechner",
    linkLabel: "Firmenwagen berechnen",
  },
  {
    Icon:  PiggyBank,
    title: "Was bleibt von der Rente?",
    text:  "Von der gesetzlichen Rente gehen Kranken- und Pflegeversicherung ab, je nach Rentenbeginn und Höhe auch Steuern.",
    href: "/rente-brutto-netto-rechner",
    linkLabel: "Nettorente berechnen",
  },
];

const steps = [
  {
    Icon:  MousePointerClick,
    step:  "01",
    title: "Gehalt eingeben",
    desc:  "Tragen Sie Ihr Bruttogehalt pro Monat ein. Der Rechner startet mit 2027 und lässt sich auf 2026 umstellen.",
  },
  {
    Icon:  SlidersHorizontal,
    step:  "02",
    title: "Angaben anpassen",
    desc:  "Wählen Sie Steuerklasse, Bundesland, Krankenkasse und Kinder. Kirchensteuer, private Krankenversicherung und Freibeträge sind möglich.",
  },
  {
    Icon:  Wallet,
    step:  "03",
    title: "Netto ablesen",
    desc:  "Sie sehen Ihr Nettogehalt, jede einzelne Abgabe und den Unterschied zu 2026.",
  },
];

/** Alle Rechner nach Thema: interne Links auf die wichtigsten Seiten. */
const RECHNER_GRUPPEN: { titel: string; links: { label: string; href: string }[] }[] = [
  {
    titel: "Gehalt und Steuern",
    links: [
      { label: "Gehaltsrechner", href: "/gehaltsrechner" },
      { label: "Netto-Brutto-Rechner", href: "/rechner/netto-zu-brutto" },
      { label: "Brutto in Netto umrechnen", href: "/rechner/brutto-zu-netto" },
      { label: "Brutto-Netto-Tabelle 2027", href: "/brutto-netto-gehaltstabelle" },
      { label: "Jahresgehalt-Rechner", href: "/jahresgehalt-rechner" },
      { label: "Gehaltserhöhung-Rechner", href: "/gehaltserhoehung-rechner" },
      { label: "Lohnsteuerrechner", href: "/lohnsteuerrechner" },
      { label: "Einkommensteuer-Rechner 2027", href: "/einkommensteuer-rechner-2027" },
      { label: "Einkommensteuer-Rechner 2026", href: "/einkommensteuer-rechner" },
      { label: "Steuerreform-Rechner 2027", href: "/brutto-netto-rechner-2027" },
      { label: "Brutto Netto Rechner 2026", href: "/brutto-netto-rechner-2026" },
      { label: "Steuerklassen", href: "/steuerklassen" },
      { label: "Steuerklassenwechsel", href: "/steuerklassenwechsel-rechner" },
      { label: "Steuerrückerstattung", href: "/steuerrueckerstattung-rechner" },
      { label: "Pendlerpauschale", href: "/pendlerpauschale-rechner" },
      { label: "Arbeitgeberkosten", href: "/arbeitgeber-brutto-netto-rechner" },
      { label: "Lohnabrechnung prüfen", href: "/lohnabrechnung-rechner" },
    ],
  },
  {
    titel: "Krankenkasse und Sozialabgaben",
    links: [
      { label: "Zusatzbeitrag 2027 aller Kassen", href: "/zusatzbeitrag-2027" },
      { label: "Netto je Krankenkasse", href: "/brutto-netto-rechner-krankenkasse" },
      { label: "Sozialabgaben-Rechner 2027", href: "/sozialabgaben-rechner-2027" },
      { label: "Beitragsbemessungsgrenze 2027", href: "/beitragsbemessungsgrenze-2027" },
      { label: "Privat oder gesetzlich versichert", href: "/private-krankenversicherung-vs-gesetzlich" },
      { label: "Minijob-Rechner", href: "/minijob-rechner" },
      { label: "Midijob-Rechner", href: "/midijob-rechner" },
      { label: "Krankengeld-Rechner", href: "/krankengeld-rechner" },
    ],
  },
  {
    titel: "Arbeit und Sonderzahlungen",
    links: [
      { label: "Mindestlohn 2027", href: "/mindestlohn" },
      { label: "Stundenlohn-Rechner", href: "/stundenlohn-rechner" },
      { label: "Teilzeitrechner", href: "/teilzeitrechner" },
      { label: "Überstunden-Rechner", href: "/ueberstunden-rechner" },
      { label: "Zuschläge für Nacht und Sonntag", href: "/zuschlaege-rechner" },
      { label: "Firmenwagenrechner", href: "/firmenwagenrechner" },
      { label: "Dienstrad-Rechner", href: "/dienstrad-rechner" },
      { label: "Weihnachtsgeld-Rechner", href: "/weihnachtsgeld-rechner" },
      { label: "Bonus-Steuerrechner", href: "/bonus-steuerrechner" },
      { label: "Abfindungsrechner", href: "/abfindungsrechner" },
      { label: "TVöD-Rechner", href: "/tvoed-rechner" },
      { label: "TV-L-Rechner", href: "/tv-l-rechner" },
      { label: "Beamten-Rechner", href: "/brutto-netto-rechner-beamte" },
      { label: "Azubi-Rechner", href: "/ausbildung-brutto-netto-rechner" },
      { label: "Werkstudent-Rechner", href: "/werkstudent-rechner" },
    ],
  },
  {
    titel: "Familie und Sozialleistungen",
    links: [
      { label: "Elterngeld-Rechner", href: "/elterngeld-rechner" },
      { label: "Kindergeld-Rechner", href: "/kindergeld-rechner" },
      { label: "Kinderzuschlag-Rechner", href: "/kinderzuschlag-rechner" },
      { label: "Unterhaltsrechner", href: "/unterhaltsrechner" },
      { label: "Wohngeld-Rechner", href: "/wohngeld-rechner" },
      { label: "Arbeitslosengeld-Rechner", href: "/arbeitslosengeld-rechner" },
      { label: "Kurzarbeitergeld-Rechner", href: "/kurzarbeitergeld-rechner" },
      { label: "Bürgergeld-Rechner", href: "/buergergeld-rechner" },
      { label: "Schonvermögen-Rechner", href: "/schonvermoegen-rechner" },
      { label: "BAföG-Rechner", href: "/bafoeg-rechner" },
      { label: "BAföG-Rückzahlung", href: "/bafoeg-rueckzahlung-rechner" },
      { label: "Pfändungstabelle", href: "/pfaendungstabelle" },
    ],
  },
  {
    titel: "Rente und Vorsorge",
    links: [
      { label: "Rente brutto in netto", href: "/rente-brutto-netto-rechner" },
      { label: "Rentenpunkte-Rechner", href: "/rentenpunkte-rechner" },
      { label: "Rentenrechner", href: "/rentenrechner" },
      { label: "Renteneintrittsalter", href: "/renteneintrittsalter-rechner" },
      { label: "Rentenabschlag-Rechner", href: "/rentenabschlag-rechner" },
      { label: "Aktivrente-Rechner", href: "/aktivrente-rechner" },
      { label: "Betriebliche Altersvorsorge", href: "/bav-rechner" },
      { label: "Altersvorsorgedepot 2027", href: "/altersvorsorgedepot-rechner" },
      { label: "Riester-Rechner", href: "/riester-rechner" },
      { label: "Witwenrente-Rechner", href: "/witwenrente-rechner" },
      { label: "Grundsicherung im Alter", href: "/grundsicherung-rechner" },
    ],
  },
];

/** Beträge, die nicht schon in der Tabelle „Netto 2027“ verlinkt sind. */
/** Nur Beträge aus INDEXABLE_BRUTTO (data/wage-stats.ts), sonst zeigt die Startseite auf noindex-Seiten. */
const BELIEBTE_GEHAELTER = [1200, 2100, 2400, 2800, 3200, 3300, 3600, 3800, 4400, 5200, 6500, 6900];

/* ── Structured Data (JSON-LD) ───────────────────────────────────────── */
/**
 * Der Rechner selbst als eigener Knoten.
 *
 * Vorher stand hier ein `HowTo` ("In 3 Schritten zum Nettogehalt"). Google hat
 * die HowTo-Rich-Results abgeschafft — der Knoten brachte nichts mehr und hat
 * den Graphen nur verlängert. Der sichtbare 3-Schritte-Abschnitt bleibt, er ist
 * für Leser da, nicht für ein Snippet.
 *
 * Stattdessen sagt der Graph jetzt, dass es überhaupt ein Werkzeug gibt: das ist
 * das Unterscheidungsmerkmal der Seite gegenüber reinen Ratgeber-Texten.
 * `featureList` nennt nur, was der Rechner auf DIESER Seite wirklich kann
 * (geprüft an components/Calculator.tsx) — keine Funktionen aus Unterseiten.
 */
const CALCULATOR_ID = "https://bruttonettocalculator.com/#calculator";

const webApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "@id": CALCULATOR_ID,
  name: "Brutto-Netto-Rechner 2027 & 2026",
  url: "https://bruttonettocalculator.com",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  browserRequirements: "Benötigt JavaScript",
  inLanguage: "de-DE",
  isAccessibleForFree: true,
  publisher: { "@id": ORG_ID },
  offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  featureList: [
    "Netto ab Januar 2027 im Vergleich zu 2026",
    "Steuerreform 2027 laut Gesetzentwurf zum Umschalten",
    "Alle sechs Steuerklassen (I–VI)",
    `Zusatzbeitrag 2026 und 2027 für ${KASSENLISTE.length} gesetzliche Krankenkassen`,
    "Kirchensteuer und Pflegeversicherung je Bundesland",
    "Kinderfreibeträge und Pflegezuschlag für Kinderlose",
    "Private Krankenversicherung mit Arbeitgeberzuschuss",
    "Steuerfreibetrag nach § 39a EStG",
  ],
};

const webPageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  "name": "Brutto Netto Rechner 2027 & 2026 für Deutschland",
  "url": "https://bruttonettocalculator.com",
  "description": PAGE_DESCRIPTION,
  // Honest authorship/review signals: content is produced and reviewed by the
  // site's editorial team (Organization node in the global @graph), not a named
  // individual. See lib/authors.ts for why no personal reviewer is claimed.
  dateModified: STARTSEITE_STAND.iso,
  lastReviewed: STARTSEITE_STAND.iso,
  reviewedBy: { "@id": ORG_ID },
  author: { "@id": ORG_ID },
  publisher: { "@id": ORG_ID },
  // Verbindet die Seite mit dem Rechner-Knoten, damit der Graph zusammenhängt
  // und nicht aus vier Inseln besteht.
  mainEntity: { "@id": CALCULATOR_ID },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: f.a,
    },
  })),
};

// Kein BreadcrumbList auf der Startseite: eine Brotkrümelspur mit einem
// einzigen Element ("Startseite") beschreibt keinen Pfad und ist für die
// Wurzel-URL sinnlos. Die Unterseiten behalten ihren Breadcrumb.

const link = "text-[#E60A1C] font-semibold hover:underline";

export default function HomePage() {
  return (
    <>
      {/* ── Hero (Inspired by Dark Tech Reference) ──────────────────── */}
      <section className="hero-bg pb-8 sm:pb-28 px-4 sm:px-5 relative">
        <div className="w-full max-w-6xl mx-auto relative z-10 text-center flex flex-col items-center">

          {/* Headline */}
          <h1
            className="font-display font-extrabold text-display-xl mb-4 sm:mb-6 w-full max-w-6xl tracking-tight animate-fade-up leading-tight px-2"
            style={{ animationDelay: "80ms" }}
          >
            {/* H1 trägt die Jahre: Die Startseite ist die Ziel-URL für
                "brutto netto rechner 2027" (siehe Kommentar am Antwortblock #netto-2027). */}
            <span className="text-gradient-accent">Brutto Netto Rechner</span>
            <span className="text-[#16181D]"> 2027 &amp; 2026 für Deutschland</span>
          </h1>

          {/* Kurz halten: Der Rechner soll auf dem Handy möglichst ohne Scrollen
              sichtbar sein. Inhaltsverzeichnis und Knöpfe stehen deshalb darunter
              bzw. sind entfallen. */}
          <p
            className="text-base sm:text-lg md:text-xl text-black/80 w-full max-w-3xl leading-relaxed mb-3 sm:mb-4 animate-fade-up font-normal px-2"
            style={{ animationDelay: "160ms" }}
          >
            Ihr Nettogehalt, wie es Arbeitgeber ab Januar 2027 abrechnen, im Vergleich zu 2026 und zur
            geplanten Steuerreform.
          </p>

          <p className="mb-5 sm:mb-8 text-xs sm:text-sm text-black/60 font-medium animate-fade-up px-2">
            Aktualisiert am <time dateTime={STARTSEITE_STAND.iso}>{STARTSEITE_STAND.display}</time> · Lohnsteuer mit{" "}
            {eur0(PAP_PRUEFUNG.faelle)} Fällen gegen den{" "}
            <a href={PAP_PRUEFUNG.quelle} target="_blank" rel="noopener noreferrer" className="underline decoration-black/30 underline-offset-2 hover:text-[#16181D]">
              amtlichen Programmablaufplan
            </a>{" "}
            geprüft
          </p>

        </div>
      </section>

      {/* ── Calculator Section ───────────────────────────────────────── */}
      <section id="rechner" className="max-w-6xl mx-auto px-2.5 sm:px-5 mt-4 sm:-mt-16 pb-20 relative z-20 scroll-mt-24">
        {/* jahresvergleich: Netto 2026, ab Januar 2027 und mit Steuerreform immer untereinander.
            standDisplay={null}: das einzige Datum der Seite steht unter der H1. */}
        <Calculator jahresvergleich standDisplay={null} />

        {/* Quick-intent links: surface adjacent tools at the moment of intent (SXO) */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {/* Ankertext bewusst NICHT "Brutto Netto Rechner 2027": Für diese Suche
              rankt die Startseite selbst (GSC 23.–29.9.2026: Pos. 1,9). Der
              Exact-Match-Chip vom 30.9. ließ Google stattdessen die Fachseite
              wählen (4.10.: Fachseite #3, Startseite #13). Die Fachseite bedient
              die Reform-Frage — siehe app/brutto-netto-rechner-2027/page.tsx. */}
          <Link
            href="/brutto-netto-rechner-2027"
            className="group inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-[#E60A1C]/40 hover:border-[#E60A1C]/70 rounded-full px-5 py-2.5 text-sm font-bold text-[#16181D] shadow-sm transition-all"
          >
            <Sparkles size={16} className="text-[#E60A1C]" /> Steuerreform 2027: wie viel mehr Netto?
          </Link>
          <Link
            href="/zusatzbeitrag-2027"
            className="group inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.12] hover:border-[#E60A1C]/50 rounded-full px-5 py-2.5 text-sm font-bold text-[#16181D] shadow-sm transition-all"
          >
            <HeartPulse size={16} className="text-[#E60A1C]" /> Zusatzbeitrag 2027 aller Kassen
          </Link>
          <Link
            href="/rechner/netto-zu-brutto"
            className="group inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.12] hover:border-[#E60A1C]/50 rounded-full px-5 py-2.5 text-sm font-bold text-[#16181D] shadow-sm transition-all"
          >
            <ArrowLeftRight size={16} className="text-[#E60A1C]" /> Netto → Brutto berechnen
          </Link>
          <Link
            href="/arbeitgeber-brutto-netto-rechner"
            className="group inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.12] hover:border-[#E60A1C]/50 rounded-full px-5 py-2.5 text-sm font-bold text-[#16181D] shadow-sm transition-all"
          >
            <Building2 size={16} className="text-[#E60A1C]" /> Arbeitgeberkosten berechnen
          </Link>
          <Link
            href="/steuerklassenwechsel-rechner"
            className="group inline-flex items-center gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.12] hover:border-[#E60A1C]/50 rounded-full px-5 py-2.5 text-sm font-bold text-[#16181D] shadow-sm transition-all"
          >
            <SlidersHorizontal size={16} className="text-[#E60A1C]" /> Steuerklassen vergleichen
          </Link>
        </div>

        {/* Saisonaler Hinweis Okt.–Dez. (lib/steuerjahr2027.ts): Weihnachtsgeld hat im
            November das 8- bis 10-fache Suchvolumen. Fester Platz unter den Chips,
            keine Layoutverschiebung — die Seite wird serverseitig gerendert. */}
        {istWeihnachtsgeldSaison() && (
          <Link
            href="/weihnachtsgeld-rechner"
            className="group mt-5 mx-auto max-w-2xl flex items-center justify-between gap-3 bg-[#FFF8E6] hover:bg-[#FFF1CC] border border-amber-500/40 rounded-2xl px-5 py-3.5 text-sm sm:text-base text-[#16181D] transition-colors"
          >
            <span>
              <strong>Weihnachtsgeld 2026:</strong> Wie viel bleibt netto? Zum Weihnachtsgeld-Rechner
            </span>
            <ArrowRight size={18} className="text-[#E60A1C] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
          </Link>
        )}

        <TableOfContents
          centered
          className="mt-8"
          items={[
            { id: "netto-2027", label: "Netto 2027" },
            { id: "wissen", label: "Gut zu wissen" },
            { id: "gehaelter", label: "Beliebte Gehälter" },
            { id: "steuerklassen-kombi", label: "III/V oder IV/IV?" },
            { id: "faq", label: "Häufige Fragen" },
            { id: "alle-rechner", label: "Alle Rechner" },
          ]}
        />
      </section>

      {/* ── Netto 2027 — Antwort auf "brutto netto rechner 2027" ──────────
          Die Startseite rankt selbst für die 2027-Suche (nicht die Fachseite).
          Dieser Block beantwortet sie direkt: ein zitierfähiger Satz plus eine
          Engine-Tabelle 2026 / ab Januar 2027 / mit Steuerreform. */}
      <section data-section="" id="netto-2027" className="max-w-6xl mx-auto px-5 pt-4 pb-12 sm:pb-16">
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-4 sm:p-10 shadow-sm">
          <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E60A1C] font-semibold bg-[#E60A1C]/10 border border-[#E60A1C]/20 px-3 py-1 rounded-full mb-3">
            <TrendingUp size={13} aria-hidden="true" /> Steuerjahr 2027
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] leading-tight">
            Brutto Netto Rechner 2027: So viel Netto bleibt 2027
          </h2>
          <p className="mt-3 text-sm sm:text-base text-black/75 leading-relaxed max-w-3xl">
            Von 3.000 € brutto bleiben ab Januar 2027 in Steuerklasse I{" "}
            <strong className="text-[#16181D]">{eur2(januar(3000))} €</strong> netto, von 4.000 €{" "}
            <strong className="text-[#16181D]">{eur2(januar(4000))} €</strong> und von 5.000 €{" "}
            <strong className="text-[#16181D]">{eur2(januar(5000))} €</strong> (kinderlos, ohne Kirchensteuer). Das ist etwas
            weniger als 2026, weil der Pflegezuschlag für Kinderlose von 0,6 auf 0,9 Punkte steigt. Mit Kind bleibt das Netto
            bis 5.812,50 € brutto gleich, solange Ihre Krankenkasse den Zusatzbeitrag nicht ändert. Wer mehr verdient, zahlt
            durch die höheren Beitragsbemessungsgrenzen drauf: bei 7.000 € brutto rund {eur0(netto2026(7000) - januar(7000))} € im Monat.
          </p>
          <p className="mt-3 text-sm sm:text-base text-black/75 leading-relaxed max-w-3xl">
            Die Lohnsteuer ändert sich im Januar noch nicht. Die Steuerreform 2027 ist nicht beschlossen, Arbeitgeber rechnen
            deshalb vorerst nach den Regeln 2026 weiter (
            <a href={LOHNSTEUER_AB_JANUAR_2027.quelle} target="_blank" rel="noopener noreferrer" className={link}>
              BMF-Schreiben vom {LOHNSTEUER_AB_JANUAR_2027.datum}
            </a>
            ). Was die Reform bringen würde, zeigt die letzte Spalte.
          </p>
          <div className="mt-5 bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-base">
              <caption className="sr-only">Netto pro Monat 2026, ab Januar 2027 und mit Steuerreform nach Bruttogehalt</caption>
              <thead>
                <tr className="border-b border-black/[0.10] text-xs text-black/70 align-bottom">
                  <th scope="col" className="py-3 px-2 sm:px-4 font-semibold">Brutto</th>
                  <th scope="col" className="py-3 px-2 sm:px-4 text-right font-semibold">2026</th>
                  <th scope="col" className="py-3 px-2 sm:px-4 text-right font-bold text-[#16181D]">Ab Januar 2027</th>
                  <th scope="col" className="py-3 px-2 sm:px-4 text-right font-semibold">Mit Reform (Entwurf)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {NETTO_ZEILEN.map((z) => (
                  <tr key={z.brutto}>
                    <th scope="row" className="py-3 px-2 sm:px-4 font-mono font-bold whitespace-nowrap">
                      {grossAmountHref(z.brutto) ? (
                        <Link href={grossAmountHref(z.brutto)!} className="text-[#16181D] underline decoration-black/25 underline-offset-4 hover:text-[#E60A1C]">
                          {eur0(z.brutto)} €
                        </Link>
                      ) : (
                        <>{eur0(z.brutto)} €</>
                      )}
                    </th>
                    <td className="py-3 px-2 sm:px-4 text-right font-mono whitespace-nowrap">{eur2(z.n2026)}</td>
                    {z.spalten.map(({ netto, plus }, i) => (
                      <td key={i} className="py-3 px-2 sm:px-4 text-right font-mono whitespace-nowrap">
                        <span className={i === 0 ? "font-bold text-[#16181D]" : ""}>{eur2(netto)}</span>
                        <span className={`block text-[11px] sm:text-xs ${plus >= 0 ? "text-emerald-700" : "text-[#C40818]"}`}>
                          {Math.abs(plus) < 0.005 ? "±" : plus > 0 ? "+" : "−"}
                          {eur2(Math.abs(plus))}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/60 mt-3 leading-relaxed">
            Netto in Euro pro Monat, Steuerklasse I, kinderlos, ohne Kirchensteuer, Zusatzbeitrag 2,9 %. Kleine Zahl:
            Unterschied zu 2026. Steuerreform laut Gesetzentwurf ({LEGISLATION_STATUS.drucksache}). Alle Steuerklassen stehen in der{" "}
            <Link href="/brutto-netto-gehaltstabelle" className={link}>Brutto-Netto-Tabelle 2027</Link>.
          </p>

          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D] mt-8 mb-3">
            Was ändert sich 2027 beim Nettogehalt?
          </h3>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed max-w-3xl mb-4">
            Sozialabgaben, Mindestlohn und Minijob-Grenze stehen fest. Offen ist nur die Steuerreform: {LEGISLATION_STATUS.schritt}.
          </p>
          <Werte2027Tabelle />
          <p className="text-sm text-black/70 leading-relaxed mt-4">
            Mehr dazu:{" "}
            <Link href="/brutto-netto-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">Steuerreform 2027</Link>
            {" · "}
            <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">Beitragsbemessungsgrenze 2027</Link>
            {" · "}
            <Link href="/zusatzbeitrag-2027" className="text-[#E60A1C] font-semibold hover:underline">Zusatzbeitrag 2027 aller Kassen</Link>
            {" · "}
            <Link href="/mindestlohn" className="text-[#E60A1C] font-semibold hover:underline">Mindestlohn 2027</Link>
            {" · "}
            <Link href="/blog/minijob-2027" className="text-[#E60A1C] font-semibold hover:underline">Minijob 2027</Link>
          </p>

          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D] mt-8 mb-3">
            Gehaltsrechner und Lohnrechner 2027
          </h3>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed max-w-3xl">
            Gehaltsrechner, Lohnrechner oder Nettolohnrechner meinen dieselbe Rechnung, ob Sie ein Monatsgehalt oder einen
            Stundenlohn bekommen. Wer nach Stunden bezahlt wird, nimmt den{" "}
            <Link href="/stundenlohn-rechner" className={link}>Stundenlohn-Rechner</Link>. Mit 13. oder 14. Gehalt passt der{" "}
            <Link href="/jahresgehalt-rechner" className={link}>Jahresgehalt-Rechner</Link>, und für ein Wunschnetto
            liefert der <Link href="/rechner/netto-zu-brutto" className={link}>Netto-Brutto-Rechner</Link> das nötige
            Bruttogehalt.
          </p>
        </div>
      </section>

      {/* ── Umfang: eingerechnet / nicht eingerechnet ────────────────── */}
      <RechnerUmfang
        intro={
          <>Welche Abgaben und Sonderfälle dieser Rechner kennt und wofür es hier einen eigenen Rechner gibt.</>
        }
        eingerechnet={[
          { text: "Lohnsteuer in allen sechs Steuerklassen nach dem amtlichen Programmablaufplan, mit Arbeitnehmer-Pauschbetrag, Vorsorgepauschale und Entlastungsbetrag für Alleinerziehende" },
          { text: "Solidaritätszuschlag mit Freigrenze und Milderungszone, Kirchensteuer mit 8 oder 9 % je Bundesland, beides gemindert um Kinderfreibeträge" },
          { text: `Sozialabgaben bis zu den Beitragsbemessungsgrenzen, mit dem Zusatzbeitrag von ${KASSENLISTE.length} Krankenkassen:`, href: "/brutto-netto-rechner-krankenkasse", linkLabel: "Netto je Krankenkasse" },
          { text: "Pflegezuschlag für Kinderlose, Abschläge ab dem zweiten Kind und die Sonderregel in Sachsen" },
          { text: "Ermäßigte Sozialabgaben im Übergangsbereich (Midijob) bis 2.000 €:", href: "/midijob-rechner", linkLabel: "Midijob-Rechner" },
          { text: "Private Krankenversicherung mit Arbeitgeberzuschuss und ein Freibetrag aus dem Lohnsteuerabzug (§ 39a EStG)" },
          { text: "Für 2027 auf Wunsch die geplante Steuerreform mit beiden Stufen:", href: "/brutto-netto-rechner-2027", linkLabel: "Steuerreform-Rechner" },
        ]}
        nicht={[
          { text: "Minijob bis 633 € mit seinen eigenen Abgaben:", href: "/minijob-rechner", linkLabel: "Minijob-Rechner" },
          { text: "Steuerklasse IV mit Faktor:", href: "/steuerklasse-4-mit-faktor", linkLabel: "Faktor berechnen" },
          { text: "Weihnachtsgeld, Urlaubsgeld und andere Einmalzahlungen:", href: "/weihnachtsgeld-rechner", linkLabel: "Weihnachtsgeld-Rechner" },
          { text: "Dienstwagen als geldwerter Vorteil:", href: "/firmenwagenrechner", linkLabel: "Firmenwagenrechner" },
          { text: "Entgeltumwandlung in die betriebliche Altersvorsorge:", href: "/bav-rechner", linkLabel: "bAV-Rechner" },
          { text: "Werbungskosten über der Pauschale, sie wirken erst in der Steuererklärung:", href: "/pendlerpauschale-rechner", linkLabel: "Pendlerpauschale berechnen" },
          { text: "Kindergeld und die Günstigerprüfung gegen den Kinderfreibetrag:", href: "/kindergeld-rechner", linkLabel: "Kindergeld-Rechner" },
          { text: "Beamte und Pensionen, die keine Sozialabgaben zahlen:", href: "/brutto-netto-rechner-beamte", linkLabel: "Beamten-Rechner" },
          { text: "Renten:", href: "/rente-brutto-netto-rechner", linkLabel: "Rente brutto in netto" },
        ]}
        grundlage="§ 32a und § 39b EStG, Programmablaufplan 2026 des BMF (gilt nach dem BMF-Schreiben vom 4. Dezember 2026 vorerst auch ab Januar 2027), SGB V, VI und XI, Rechengrößen der Sozialversicherung 2026 und 2027."
      />

      {/* ── Info Cards (Dark Tech Grid) ─────────────────────────────── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-20 border-t border-black/[0.10]">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <Sparkles size={14} /> Wichtige Fakten
          </div>
          <h2 id="wissen" className="font-display text-display-md font-extrabold text-[#16181D]">Gut zu wissen</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {infoCards.map((card) => (
            <InfoCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* ── Beliebte Gehälter (exact-salary internal links) ──────────── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pt-4 pb-16 sm:pb-20">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <Wallet size={14} /> Beliebte Gehälter
          </div>
          <h2 id="gehaelter" className="font-display text-display-md font-extrabold text-[#16181D]">Beliebte Gehälter berechnen</h2>
          <p className="text-black/70 text-base sm:text-lg mt-3 max-w-2xl mx-auto">
            Das fertige Ergebnis für ein bestimmtes Bruttogehalt, in allen sechs Steuerklassen für 2027 und 2026.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {BELIEBTE_GEHAELTER.map((amount) => (
            <Link
              key={amount}
              href={`/rechner/${amount}-euro-brutto-netto`}
              className="group flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.10] hover:border-[#E60A1C]/50 rounded-2xl px-4 py-3.5 text-sm font-semibold text-[#16181D] shadow-sm transition-all"
            >
              <span>{amount.toLocaleString("de-DE")} € Brutto in Netto</span>
              <ArrowRight size={14} className="hidden sm:block text-[#E60A1C] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
        <p className="text-center mt-6">
          <Link href="/brutto-netto-gehaltstabelle" className="text-sm font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1.5">
            Alle Beträge in der Brutto-Netto-Gehaltstabelle <ArrowRight size={14} />
          </Link>
        </p>
      </section>

      {/* ── Neueste Infografiken (renders nothing until the first post) ── */}
      <LatestPosts />

      {/* ── How it works (3 Steps Dark Tech) ─────────────────────────── */}
      <section data-section="" className="py-24 bg-[#F4F5F7] border-y border-black/[0.10] relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#E60A1C]/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-6xl mx-auto px-5 relative z-10">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
              Anleitung
            </div>
            <h2 id="schritte" className="font-display text-display-md font-extrabold text-[#16181D]">In 3 Schritten zum Nettogehalt</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {steps.map(({ Icon, step, title, desc }) => (
              <div key={step} className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-8 hover:border-[#E60A1C]/50 hover:bg-[#F1F3F5] transition-all duration-300 relative group shadow-lg">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-[#E60A1C]/15 border border-[#E60A1C]/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Icon size={26} className="text-[#E60A1C]" />
                  </div>
                  <span className="font-mono text-4xl font-black text-black/20 group-hover:text-black/40 transition-colors">{step}</span>
                </div>
                <h3 className="font-display text-2xl text-[#16181D] font-extrabold mb-3">{title}</h3>
                <p className="text-base sm:text-lg text-black/80 leading-relaxed font-normal">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Steuerklassen-Kombination (comparison table for married couples) ── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pt-24 pb-8 sm:pb-10">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <Scale size={14} /> Für Ehepaare
          </div>
          <h2 id="steuerklassen-kombi" className="font-display text-display-md font-extrabold text-[#16181D]">Steuerklassen-Kombination: III/V oder IV/IV?</h2>
          <p className="text-black/70 text-base sm:text-lg mt-3 max-w-2xl mx-auto">
            Verheiratete können zwischen drei Kombinationen wählen. Sie ändert nur die{" "}
            <strong className="text-[#16181D]">monatliche Verteilung</strong> — nicht die endgültige Jahressteuer.
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-black/[0.10] shadow-lg">
          <table className="w-full text-left text-sm sm:text-base border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-black/[0.10]">
                <th className="px-5 py-4 font-display font-extrabold text-[#16181D]">Kombination</th>
                <th className="px-5 py-4 font-display font-extrabold text-[#16181D]">Passt für</th>
                <th className="px-5 py-4 font-display font-extrabold text-[#16181D]">Monatliches Netto</th>
                <th className="px-5 py-4 font-display font-extrabold text-[#16181D]">Steuererklärung</th>
              </tr>
            </thead>
            <tbody className="[&>tr]:border-b [&>tr]:border-black/[0.08] [&>tr:last-child]:border-0">
              <tr className="bg-[#FFFFFF]">
                <td className="px-5 py-4 font-bold text-[#16181D] whitespace-nowrap">III / V</td>
                <td className="px-5 py-4 text-black/80">Sehr <strong className="text-[#16181D]">ungleiche</strong> Gehälter (ca. 60/40 oder mehr)</td>
                <td className="px-5 py-4 text-black/80">Höchstes gemeinsames Netto <strong className="text-[#16181D]">jetzt</strong>: Partner in III zahlt am wenigsten, Partner in V am meisten Lohnsteuer.</td>
                <td className="px-5 py-4 text-black/80"><strong className="text-[#E60A1C]">Pflicht</strong>, oft mit Nachzahlung</td>
              </tr>
              <tr className="bg-[#FFFFFF]">
                <td className="px-5 py-4 font-bold text-[#16181D] whitespace-nowrap">IV / IV</td>
                <td className="px-5 py-4 text-black/80">Etwa <strong className="text-[#16181D]">gleich hohe</strong> Gehälter</td>
                <td className="px-5 py-4 text-black/80">Ausgewogen: jeder Partner wird wie ledig besteuert, nah an der späteren Jahressteuer.</td>
                <td className="px-5 py-4 text-black/80">Freiwillig, selten hohe Nachzahlung</td>
              </tr>
              <tr className="bg-[#FFFFFF]">
                <td className="px-5 py-4 font-bold text-[#16181D] whitespace-nowrap">IV / IV mit Faktor</td>
                <td className="px-5 py-4 text-black/80">Gehaltsunterschied, aber <strong className="text-[#16181D]">faire</strong> Aufteilung gewünscht</td>
                <td className="px-5 py-4 text-black/80">Am genauesten pro Person: der Splittingvorteil wird schon monatlich berücksichtigt.</td>
                <td className="px-5 py-4 text-black/80"><strong className="text-[#E60A1C]">Pflicht</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex items-start gap-3 bg-[#F4F5F7] rounded-2xl p-5 border border-black/[0.10] text-sm sm:text-base text-black/80 leading-relaxed">
          <Scale size={20} className="flex-shrink-0 mt-0.5 text-[#E60A1C]" />
          <p>
            <strong className="text-[#16181D]">Wichtig:</strong> Die{" "}
            <strong className="text-[#16181D]">Jahressteuer ist in allen Kombinationen gleich</strong>. Die Steuerklasse steuert nur,{" "}
            <em>wann</em> Sie zahlen: monatlich mehr Netto (III/V) bedeutet meist eine Nachzahlung, monatlich weniger (IV/IV) eher eine Erstattung. Der endgültige Ausgleich erfolgt über die Zusammenveranlagung in der Steuererklärung.
          </p>
        </div>

        <p className="text-center mt-6">
          <Link href="/steuerklassenwechsel-rechner" className="text-sm font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1.5">
            Ihre Kombination exakt berechnen im Steuerklassenwechsel-Rechner <ArrowRight size={14} />
          </Link>
        </p>
      </section>

      {/* ── FAQ Section ──────────────────────────────────────────────── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pt-24 pb-12 sm:pb-16">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            Häufige Fragen
          </div>
          <h2 id="faq" className="font-display text-display-md font-extrabold text-[#16181D]">Alles über Brutto & Netto</h2>
        </div>
        <AccordionFaq
          faqs={faqs.map((f) => ({
            q: f.q,
            a: f.href ? <>{f.a} <Link href={f.href} className={link}>{f.linkLabel}</Link></> : f.a,
          }))}
        />
      </section>

      {/* ── Alle Rechner (internal-link hub / HTML-sitemap for crawlers) ─ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pt-8 pb-16 sm:pb-20 border-t border-black/[0.10]">
        <div className="text-center mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <Sparkles size={14} /> Alle Rechner
          </div>
          <h2 id="alle-rechner" className="font-display text-display-md font-extrabold text-[#16181D]">Alle Rechner im Überblick</h2>
          <p className="text-black/70 text-base sm:text-lg mt-3 max-w-2xl mx-auto">
            Kostenlose Rechner für Gehalt, Steuern, Sozialleistungen und Rente mit den Werten für 2027 und 2026.
          </p>
        </div>
        <div className="space-y-8">
          {RECHNER_GRUPPEN.map((g) => (
            <div key={g.titel}>
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D] mb-3">{g.titel}</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {g.links.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group flex items-center justify-between gap-2 bg-[#FFFFFF] hover:bg-[#F1F3F5] border border-black/[0.10] hover:border-[#E60A1C]/50 rounded-2xl px-3.5 sm:px-4 py-3 text-sm font-semibold text-[#16181D] shadow-sm transition-all"
                  >
                    <span className="min-w-0 [hyphens:auto] [overflow-wrap:anywhere]">{label}</span>
                    <ArrowRight size={14} aria-hidden="true" className="hidden sm:block text-[#E60A1C] flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-black/70">
          Begriffe nachschlagen:{" "}
          <Link href="/lexikon" className={link}>Steuer-Lexikon</Link>
          {" · "}
          <Link href="/faq" className={link}>Häufige Fragen zu allen Rechnern</Link>
          {" · "}
          <Link href="/blog" className={link}>Ratgeber</Link>
        </p>
      </section>

      {/* ── Ready CTA Banner ──────────────────────────────────────────── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pb-8 sm:pb-10">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#FFFFFF] via-[#F1F3F5] to-[#FFFFFF] p-8 sm:p-14 border border-black/[0.12] overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-8 shadow-sm">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#E60A1C]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 text-center sm:text-left max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/20 px-4 py-1.5 rounded-full mb-4">
              <Sparkles size={14} /> Kostenloser Rechner
            </div>
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold text-[#16181D] mb-3 tracking-tight">
              Bereit für Ihre Gehaltsberechnung?
            </h3>
            <p className="text-black/85 text-base sm:text-lg leading-relaxed font-normal">
              Ohne Anmeldung, mit den amtlichen Werten für 2027 und 2026. Die Rechnung läuft direkt in Ihrem Browser.
            </p>
          </div>
          <a
            href="#rechner"
            className="relative z-10 btn-primary flex-shrink-0 text-base sm:text-lg font-bold px-8 sm:px-9 py-4 rounded-full transition-all flex items-center justify-center gap-3 w-full sm:w-auto"
          >
            Jetzt berechnen <ArrowRight size={20} className="flex-shrink-0" />
          </a>
        </div>
      </section>

      {/* ── Disclaimer ───────────────────────────────────────────────── */}
      <section data-section="" className="max-w-6xl mx-auto px-5 pb-8 sm:pb-10">
        <div className="flex items-start gap-4 bg-[#F4F5F7] rounded-3xl p-6 sm:p-8 border border-black/[0.10] text-sm sm:text-base text-black/80 leading-relaxed shadow-lg">
          <AlertTriangle size={22} className="flex-shrink-0 mt-0.5 text-[#E60A1C]" />
          <p>
            <strong className="text-[#16181D] font-bold">Alle Berechnungen ohne Gewähr.</strong>{" "}
            Dieser Rechner ersetzt keine Steuerberatung. Grundlage sind der amtliche Programmablaufplan 2026 für die Lohnsteuer,
            der vorerst auch ab Januar 2027 gilt, und die Rechengrößen der Sozialversicherung 2026 und 2027. Die Steuerreform
            2027 rechnet er nach dem Gesetzentwurf.
          </p>
        </div>
      </section>

      {/* ── JSON-LD ──────────────────────────────────────────────────── */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplicationSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
    </>
  );
}

/* ── InfoCard (Dark Tech Luxury Style) ─────────────────────────────── */
function InfoCard({
  Icon, title, text, href, linkLabel,
}: {
  Icon: React.ElementType;
  title: string; text: string; href: string; linkLabel: string;
}) {
  return (
    <div className="bg-[#FFFFFF] hover:bg-[#F1F3F5] relative rounded-3xl border border-black/[0.10] p-6 sm:p-8 overflow-hidden transition-all duration-300 hover:border-[#E60A1C]/50 hover:-translate-y-1 shadow-lg group">
      {/* Top accent glow */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#E60A1C] to-transparent opacity-50 group-hover:opacity-100 transition-opacity" />

      {/* Icon */}
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 bg-[#E60A1C]/15 border border-[#E60A1C]/30 group-hover:scale-110 transition-transform"
      >
        <Icon size={26} className="text-[#E60A1C]" />
      </div>
      <h3 className="font-display font-extrabold text-[#16181D] mb-3 text-xl">{title}</h3>
      <p className="text-base text-black/80 leading-relaxed font-normal">{text}</p>
      <Link
        href={href}
        className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline"
      >
        {linkLabel} <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}
