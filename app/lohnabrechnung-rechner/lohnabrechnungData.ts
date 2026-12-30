/**
 * Lohnabrechnung-Rechner — FAQ und Positionsliste. Eine Quelle für Anzeige
 * (auch im "use client"-Rechner) und FAQ-Schema.
 */

export const LOHNABRECHNUNG_FAQS = [
  {
    q: "Warum ist mein Netto im Januar 2027 niedriger?",
    a: "Meist aus drei Gründen: Die Krankenkasse hat ihren Zusatzbeitrag erhöht, der Pflegezuschlag für Kinderlose ab 23 steigt von 0,6 auf 0,9 %, und wer mehr als 5.812,50 € brutto verdient, zahlt durch die höheren Beitragsbemessungsgrenzen auf einen größeren Teil des Gehalts Beiträge. Die Lohnsteuer rechnen Arbeitgeber im Januar vorerst weiter nach den Regeln 2026.",
  },
  {
    q: "Wie lange muss ich Lohnabrechnungen aufbewahren?",
    a: "Für Arbeitnehmer gibt es keine gesetzliche Pflicht. Sinnvoll ist es, sie mindestens bis zum Steuerbescheid und zur Prüfung des Rentenkontos aufzuheben: Fehlen im Versicherungsverlauf Zeiten, sind Abrechnungen und Meldebescheinigungen der beste Nachweis. Die Lohnsteuerbescheinigung fürs Vorjahr kommt spätestens Ende Februar.",
  },
  {
    q: "Wie lese ich meine Lohnabrechnung?",
    a: "Von oben nach unten: Zuerst stehen die Bezüge (Gehalt, Zulagen, Sachbezüge) und daraus das Gesamtbrutto. Darunter folgen Steuerbrutto und SV-Brutto als Bemessungsgrundlagen, dann die gesetzlichen Abzüge — Lohnsteuer, Solidaritätszuschlag, Kirchensteuer sowie die Arbeitnehmeranteile zur Kranken-, Pflege-, Renten- und Arbeitslosenversicherung. Übrig bleibt das Nettoentgelt; nach weiteren Abzügen wie vermögenswirksamen Leistungen folgt der Auszahlungsbetrag.",
  },
  {
    q: "Was ist der Unterschied zwischen Gesamtbrutto, Steuerbrutto und SV-Brutto?",
    a: "Das Gesamtbrutto umfasst alle Bezüge des Monats. Das Steuerbrutto ist der Teil, auf den Lohnsteuer anfällt — steuerfreie Bezüge wie bestimmte Zuschläge fehlen darin. Das SV-Brutto ist die Grundlage der Sozialversicherungsbeiträge; es ist durch die Beitragsbemessungsgrenzen gedeckelt und im Midijob-Übergangsbereich reduziert. Bei einem einfachen Gehalt ohne Besonderheiten sind alle drei gleich.",
  },
  {
    q: "Was bedeutet der Beitragsgruppenschlüssel 1111?",
    a: "Die vier Ziffern stehen für Kranken-, Renten-, Arbeitslosen- und Pflegeversicherung. 1111 heißt: in allen vier Zweigen pflichtversichert zum vollen bzw. allgemeinen Beitrag — der Normalfall für Angestellte. Minijobber haben zum Beispiel einen anderen Schlüssel, weil der Arbeitgeber Pauschalbeiträge zahlt.",
  },
  {
    q: "Muss der Arbeitgeber jeden Monat eine Lohnabrechnung ausstellen?",
    a: "Nach § 108 Gewerbeordnung erhalten Beschäftigte bei Zahlung des Arbeitsentgelts eine Abrechnung in Textform. Die Pflicht entfällt, wenn sich die Angaben gegenüber der letzten Abrechnung nicht geändert haben. In der Praxis erstellen die meisten Arbeitgeber trotzdem jeden Monat eine Abrechnung.",
  },
  {
    q: "Warum weicht meine echte Lohnabrechnung leicht vom Rechner ab?",
    a: "Der Rechner folgt demselben amtlichen Programmablaufplan wie die Lohnprogramme der Arbeitgeber, einschließlich Vorsorgepauschale und Rundung. Unterschiede entstehen durch Angaben, die hier fehlen: ein eingetragener Freibetrag, das Faktorverfahren, Kinderfreibeträge bei Soli und Kirchensteuer, Zuschläge, Sachbezüge, Einmalzahlungen oder ein angefangener Monat. Prüfen Sie zuerst Steuerklasse und Zusatzbeitrag Ihrer Krankenkasse.",
  },
];

/** Positionen einer typischen Lohnabrechnung — für den Erklärabschnitt. */
export const POSITIONEN: [string, string][] = [
  ["Steuer-ID, Steuerklasse, Kinderfreibeträge", "Die Lohnsteuermerkmale (ELStAM), die das Finanzamt dem Arbeitgeber übermittelt. Stimmen sie nicht, stimmt die Lohnsteuer nicht."],
  ["Personengruppenschlüssel 101", "Sozialversicherungspflichtig Beschäftigte ohne besondere Merkmale — der Normalfall."],
  ["Beitragsgruppenschlüssel 1111", "Pflichtversichert in Kranken-, Renten-, Arbeitslosen- und Pflegeversicherung."],
  ["SV-Tage", "Beitragspflichtige Tage im Monat; ein voller Monat zählt 30 Tage."],
  ["Gesamtbrutto", "Alle Bezüge des Monats: Gehalt, Zulagen, Zuschläge, geldwerte Vorteile."],
  ["Steuerbrutto / SV-Brutto", "Bemessungsgrundlagen für Lohnsteuer und Sozialbeiträge — ohne steuer- bzw. beitragsfreie Bezüge, SV-Brutto bis zur Beitragsbemessungsgrenze."],
  ["Gesetzliche Abzüge", "Lohnsteuer, Solidaritätszuschlag, Kirchensteuer und die Arbeitnehmeranteile zu KV, PV, RV und ALV."],
  ["Nettoentgelt / Auszahlungsbetrag", "Netto nach gesetzlichen Abzügen; nach Nettoabzügen (z. B. vermögenswirksame Leistungen, Dienstwagen) der Betrag auf dem Konto."],
];

export const ABKUERZUNGEN: [string, string][] = [
  ["LSt", "Lohnsteuer"],
  ["SolZ", "Solidaritätszuschlag, fällt nur bei höheren Einkommen an"],
  ["KiSt", "Kirchensteuer: 8 % der Lohnsteuer in Bayern und Baden-Württemberg, sonst 9 %"],
  ["KV / PV / RV / AV", "Kranken-, Pflege-, Renten- und Arbeitslosenversicherung"],
  ["AN / AG", "Arbeitnehmer- und Arbeitgeberanteil"],
  ["StKl", "Steuerklasse I bis VI"],
  ["KFB", "Zahl der Kinderfreibeträge; sie senkt nur Soli und Kirchensteuer"],
  ["VWL", "Vermögenswirksame Leistungen, vom Netto an den Anbieter überwiesen"],
  ["bAV", "Betriebliche Altersversorgung, meist Entgeltumwandlung vom Brutto"],
  ["GwV", "Geldwerter Vorteil, zum Beispiel Firmenwagen oder Jobticket"],
  ["Lfd. / EGA", "Laufender Bezug und Einmalzahlung (einmalig gezahltes Arbeitsentgelt)"],
];

/** Personengruppen nach dem Meldeverfahren der Sozialversicherung (DEÜV, Anlage 2). */
export const SCHLUESSEL: [string, string, string][] = [
  ["101", "1111", "Angestellte ohne Besonderheiten"],
  ["102", "1111", "Auszubildende"],
  ["106", "0100", "Werkstudenten"],
  ["109", "6100", "Minijob mit Rentenversicherung"],
  ["109", "6500", "Minijob, von der Rentenversicherung befreit"],
  ["110", "0000", "Kurzfristig Beschäftigte"],
];
