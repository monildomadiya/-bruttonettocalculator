/**
 * FAQ der Seite /grundsicherung-rechner — eine Quelle für den sichtbaren Text
 * (Client) und das FAQ-Schema (Server), damit beide nicht auseinanderlaufen.
 * Google Trends DE (7 Tage bis 17.12.2026): „wie hoch ist die grundsicherung
 * für rentner“ +190 %.
 */
import { REGELSATZ_2027_STATUS } from "@/lib/grundsicherungsgeld";

export const GRUNDSICHERUNG_ALTER_FAQS = [
  { q: "Wie hoch ist die Grundsicherung 2026?", a: "Der Regelbedarf für Alleinstehende (Regelbedarfsstufe 1) liegt 2026 bei 563 € im Monat — unverändert gegenüber 2025, weil es eine gesetzliche Nullrunde gibt. Für Paare gelten je Partner 506 € (Stufe 2). Hinzu kommen die angemessenen Kosten für Unterkunft und Heizung." },
  { q: "Wie hoch ist die Grundsicherung für Rentner?", a: "So hoch, dass Regelbedarf und angemessene Warmmiete gedeckt sind. Beispiel: 563 € Regelbedarf plus 500 € Warmmiete ergeben 1.063 € Bedarf. Bei 800 € Nettorente zahlt das Sozialamt 263 € dazu. Wer mindestens 33 Jahre Grundrentenzeiten hat, bekommt zusätzlich einen Freibetrag auf die Rente (§ 82a SGB XII); der Anspruch ist dann höher." },
  { q: "Steigt die Grundsicherung 2027?", a: `Nein. Der Regelbedarf soll bis zum 30. Juni 2028 bei 563 € für Alleinstehende und 506 € je Partner bleiben (§ 134 SGB XII neu). ${REGELSATZ_2027_STATUS}. Steigt Ihre Rente im Juli 2027, sinkt die Grundsicherung entsprechend, weil die Rente angerechnet wird.` },
  { q: "Was zählt zum Bedarf?", a: "Der Gesamtbedarf setzt sich zusammen aus dem Regelbedarf (pauschal für Ernährung, Kleidung, Strom etc.) plus den tatsächlichen, angemessenen Kosten der Unterkunft und Heizung (Warmmiete). Bei besonderen Lebenslagen können Mehrbedarfe hinzukommen." },
  { q: "Wie wird mein Einkommen angerechnet?", a: "Eigenes Einkommen — etwa eine gesetzliche Rente — wird grundsätzlich auf den Bedarf angerechnet und mindert den Anspruch. Für bestimmte Einkünfte (z. B. aus zusätzlicher Altersvorsorge oder Erwerbstätigkeit) gibt es Freibeträge. Dieser Rechner rechnet vereinfacht das volle angegebene Nettoeinkommen an." },
  { q: "Wer hat Anspruch auf Grundsicherung im Alter?", a: "Anspruch haben Personen ab der Regelaltersgrenze sowie dauerhaft voll Erwerbsgeminderte ab 18 Jahren, deren Einkommen und Vermögen nicht zur Deckung des Lebensunterhalts ausreichen. Erwerbsfähige Personen erhalten stattdessen Grundsicherungsgeld (früher Bürgergeld)." },
];
