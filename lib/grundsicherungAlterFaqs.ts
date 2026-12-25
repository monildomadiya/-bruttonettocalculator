/**
 * FAQ der Seite /grundsicherung-rechner — eine Quelle für den sichtbaren Text
 * (Client) und das FAQ-Schema (Server), damit beide nicht auseinanderlaufen.
 * Google Trends DE (7 Tage bis 17.12.2026): „wie hoch ist die grundsicherung
 * für rentner“ +190 %.
 */
import { REGELSATZ_2027_STATUS } from "@/lib/grundsicherungsgeld";

export const GRUNDSICHERUNG_ALTER_FAQS = [
  { q: "Wie hoch ist die Grundsicherung 2027?", a: "Der Regelbedarf für Alleinstehende (Regelbedarfsstufe 1) liegt 2027 bei 563 € im Monat, so viel wie seit 2024. Für Paare gelten je Partner 506 € (Stufe 2). Hinzu kommen die angemessenen Kosten für Unterkunft und Heizung." },
  { q: "Wie hoch ist die Grundsicherung für Rentner?", a: "So hoch, dass Regelbedarf und angemessene Warmmiete gedeckt sind. Beispiel: 563 € Regelbedarf plus 500 € Warmmiete ergeben 1.063 € Bedarf. Bei 800 € Nettorente zahlt das Sozialamt 263 € dazu. Wer mindestens 33 Jahre Grundrentenzeiten hat, bekommt einen Freibetrag von bis zu 281,50 € auf die Rente (§ 82a SGB XII). Im Beispiel zahlt das Sozialamt dann 544,50 €." },
  { q: "Steigt die Grundsicherung 2027?", a: `Nein. Der Regelbedarf bleibt bis zum 30. Juni 2028 bei 563 € für Alleinstehende und 506 € je Partner (§ 134 SGB XII neu). ${REGELSATZ_2027_STATUS}. Steigt Ihre Rente im Juli 2027, sinkt die Grundsicherung entsprechend, weil die Rente angerechnet wird.` },
  { q: "Was zählt zum Bedarf?", a: "Der Gesamtbedarf setzt sich zusammen aus dem Regelbedarf (pauschal für Ernährung, Kleidung, Strom etc.) plus den tatsächlichen, angemessenen Kosten der Unterkunft und Heizung (Warmmiete). Bei besonderen Lebenslagen können Mehrbedarfe hinzukommen." },
  { q: "Wie wird mein Einkommen angerechnet?", a: "Einkommen wie die gesetzliche Rente wird auf den Bedarf angerechnet und mindert den Anspruch. Mit mindestens 33 Jahren Grundrentenzeiten bleiben davon 100 € plus 30 % des Rests frei, höchstens 281,50 € im Monat; das rechnet dieser Rechner mit. Auch für Betriebsrente, Riester-Rente und einen Nebenjob gibt es Freibeträge, die hier nicht enthalten sind." },
  { q: "Wer hat Anspruch auf Grundsicherung im Alter?", a: "Anspruch haben Personen ab der Regelaltersgrenze sowie dauerhaft voll Erwerbsgeminderte ab 18 Jahren, deren Einkommen und Vermögen nicht zur Deckung des Lebensunterhalts ausreichen. Erwerbsfähige Personen erhalten stattdessen Grundsicherungsgeld (früher Bürgergeld)." },
];
