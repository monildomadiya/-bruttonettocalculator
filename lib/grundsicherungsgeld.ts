/**
 * Grundsicherungsgeld (bis 30.06.2026: Bürgergeld), SGB II — FAQ-Quelle für
 * den Rechner (Client) und das FAQ-Schema der Seite (Server).
 *
 * Geprüft am 25.10.2026 im Gesetzestext (gesetze-im-internet.de):
 *  - § 19 Abs. 1: "Erwerbsfähige Leistungsberechtigte erhalten
 *    Grundsicherungsgeld." 13. SGB-II-ÄndG, BGBl. 2026 I Nr. 107 (verkündet
 *    22.04.2026), Kern ab 1.7.2026.
 *  - § 11b Abs. 2, 3: Freibeträge auf Erwerbseinkommen unverändert (100 €,
 *    20 % bis 520 €, 30 % bis 1.000 €, 10 % bis 1.200/1.500 €), bemessen am
 *    Bruttolohn. Rechnung: lib/grundsicherungsgeldRechner.ts.
 *  - § 12 Abs. 2: Vermögensfreibetrag je Person nach Alter 5.000 / 10.000 /
 *    12.500 / 20.000 € (bis zur Vollendung des 30. Lebensjahres / ab dem 31. / 41. / 51. Lebensjahr, d. h. ab dem 30. / 40. / 50. Geburtstag).
 *  - § 22 Abs. 1 Sätze 2–4: Karenzzeit Unterkunft ein Jahr, tatsächliche
 *    Kosten, aber nicht über dem 1,5-Fachen der Angemessenheitsgrenze.
 * Regelsatz 2027 (geprüft 17.12.2026 in BR-Drs. 688/26, Haushaltsbegleitgesetz
 * 2027, vom Bundestag am 27.11.2026 beschlossen): § 134 SGB XII neu — die am
 * 31.12.2026 geltenden Beträge gelten weiter bis 30.06.2028, nächste
 * Fortschreibung zum 1.7.2028. Bundesrat hat das Gesetz am 18.12.2026 passieren
 * lassen (1071. Sitzung, TOP 1b). Nächster Schritt: Verkündung im BGBl.
 * Danach nur REGELSATZ_2027_STATUS anpassen.
 */

export const GRUNDSICHERUNGSGELD = {
  umbenanntAb: "1. Juli 2026",
  bgbl: "BGBl. 2026 I Nr. 107",
  bgblUrl: "https://www.recht.bund.de/bgbl/1/2026/107/VO.html",
  regelsatz: { single: 563, partner: 506, adult18plus: 451, child14_17: 471, child6_13: 390, child0_5: 357 },
  vermoegen: [
    { label: "unter 30 Jahren", betrag: 5000 },
    { label: "30 bis 39 Jahre", betrag: 10000 },
    { label: "40 bis 49 Jahre", betrag: 12500 },
    { label: "ab 50 Jahren", betrag: 20000 },
  ],
} as const;

/** Verfahrensstand der Regelsätze 2027 — eine Stelle für alle Seiten. */
export const REGELSATZ_2027_STATUS =
  "Das ist beschlossen: Der Bundestag hat das Haushaltsbegleitgesetz 2027 am 27. November 2026 verabschiedet, der Bundesrat hat es am 18. Dezember 2026 passieren lassen";

const eur = (n: number) => n.toLocaleString("de-DE") + " €";
const R = GRUNDSICHERUNGSGELD.regelsatz;
const vermoegenText = GRUNDSICHERUNGSGELD.vermoegen.map((v) => `${eur(v.betrag)} (${v.label})`).join(", ");

export const GRUNDSICHERUNGSGELD_FAQS = [
  {
    q: "Heißt das Bürgergeld jetzt Grundsicherungsgeld?",
    a: `Ja. Seit dem ${GRUNDSICHERUNGSGELD.umbenanntAb} heißt die Leistung nach dem SGB II Grundsicherungsgeld (13. Gesetz zur Änderung des SGB II, ${GRUNDSICHERUNGSGELD.bgbl}). Wer schon Bürgergeld bezog, muss deshalb keinen neuen Antrag stellen. Regelsätze und Freibeträge auf Erwerbseinkommen sind gleich geblieben; geändert haben sich vor allem die Regeln für Vermögen und Pflichtverletzungen.`,
  },
  {
    q: "Wie hoch ist der Regelsatz 2027?",
    a: `${eur(R.single)} im Monat für Alleinstehende, je ${eur(R.partner)} für Partner in einer Bedarfsgemeinschaft und für Kinder je nach Alter ${eur(R.child0_5)} (0–5 Jahre), ${eur(R.child6_13)} (6–13) bzw. ${eur(R.child14_17)} (14–17). Hinzu kommen die angemessenen Kosten für Unterkunft und Heizung. Die Beträge gelten unverändert seit 2024 und bleiben bis zum 30. Juni 2028.`,
  },
  {
    q: "Steigt der Regelsatz 2027?",
    a: `Nein. Für Alleinstehende bleibt es bei ${eur(R.single)} im Monat, für Partner bei je ${eur(R.partner)}. Die Beträge von 2026 gelten bis zum 30. Juni 2028 weiter, die nächste Anpassung ist zum 1. Juli 2028 vorgesehen (§ 134 SGB XII neu). ${REGELSATZ_2027_STATUS}.`,
  },
  // Google Trends DE (7 Tage bis 17.12.2026): „wann kommt bürgergeld“, „bürgergeld
  // auszahlung dezember 2026“ +50–110 %, „wie hoch ist das bürgergeld für eine person“ +130 %.
  {
    q: "Wann wird das Geld für Januar 2027 ausgezahlt?",
    a: "Ende Dezember 2026. Das Jobcenter zahlt monatlich im Voraus (§ 42 SGB II), das Geld für Januar ist deshalb in der Regel am letzten Werktag des Dezembers auf dem Konto. Für dieses Jahr werden der 30. oder der 31. Dezember genannt; wann genau es gutgeschrieben wird, hängt auch von Ihrer Bank ab. Ist bis zum ersten Bankarbeitstag im Januar nichts da, fragen Sie beim Jobcenter nach.",
  },
  {
    q: "Wie hoch ist das Bürgergeld für eine Person?",
    a: `${eur(R.single)} im Monat plus die angemessene Warmmiete. Bei 500 € Warmmiete sind das ${eur(R.single + 500)} im Monat, wenn kein Einkommen angerechnet wird. Strom müssen Sie aus dem Regelsatz zahlen. Die Krankenversicherung übernimmt das Jobcenter zusätzlich.`,
  },
  {
    q: "Wird mein Einkommen angerechnet?",
    a: "Ja, aber mit Freibeträgen (§ 11b SGB II). Sie richten sich nach dem Bruttolohn: Die ersten 100 € bleiben frei, vom Teil bis 520 € 20 %, bis 1.000 € 30 % und darüber bis 1.200 € (mit minderjährigem Kind 1.500 €) 10 %. Bei 1.000 € brutto sind das 328 €, höchstens bleiben 348 € frei, mit Kind 378 €. Der Freibetrag wird vom Netto abgezogen, nur der Rest mindert den Anspruch.",
  },
  {
    q: "Wird Kindergeld auf das Bürgergeld angerechnet?",
    a: "Ja. Kindergeld zählt als Einkommen des Kindes (§ 11 Abs. 1 SGB II) und mindert den Anspruch um 259 € je Kind im Monat. Dazu zahlt das Jobcenter für jedes Kind 25 € Sofortzuschlag (§ 72 SGB II), der nicht angerechnet wird.",
  },
  {
    q: "Wie viel Vermögen darf ich haben?",
    a: `Für Anträge seit dem ${GRUNDSICHERUNGSGELD.umbenanntAb} gilt je Person ein Freibetrag nach Alter: ${vermoegenText} (§ 12 SGB II). Die frühere Karenzzeit mit 40.000 € Schonvermögen gibt es für neue Anträge nicht mehr. Ein angemessenes selbstgenutztes Eigenheim bleibt geschützt.`,
  },
  {
    q: "Welche Wohnkosten übernimmt das Jobcenter?",
    a: "Die tatsächlichen Kosten für Unterkunft und Heizung, soweit sie angemessen sind; die Grenzen legt jede Kommune nach Haushaltsgröße und Wohnort fest. Im ersten Jahr des Bezugs (Karenzzeit) werden die tatsächlichen Wohnkosten anerkannt, aber nicht über dem Eineinhalbfachen der Angemessenheitsgrenze (§ 22 Abs. 1 SGB II).",
  },
  {
    q: "Ist dieser Rechner verbindlich?",
    a: "Nein. Er liefert eine Orientierung aus Regelsätzen, Warmmiete, Lohnfreibeträgen, Kindergeld und dem Mehrbedarf für Alleinerziehende. Den tatsächlichen Anspruch stellt das Jobcenter fest. Vermögen, Unterhalt, weitere Mehrbedarfe (etwa in der Schwangerschaft) und örtliche Wohnkostengrenzen können ihn verändern.",
  },
];
