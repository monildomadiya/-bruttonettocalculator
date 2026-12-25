/**
 * Mindestausbildungsvergütung nach § 17 BBiG, je nach Jahr des Ausbildungsbeginns.
 * Wer 2026 angefangen hat, behält für die ganze Ausbildung die Sätze von 2026.
 *
 * Quellen: 2027 — BBiMindVergFBek 2027 vom 30.9.2026 (BGBl. 2026 I Nr. 287),
 * https://www.gesetze-im-internet.de/bbimindvergfbek_2027/BJNR11F0A0026.html und
 * BIBB vom 7.10.2026, https://www.bibb.de/de/pressemitteilung_229684.php
 * (gelesen am 25.12.2026). 2026 — https://www.bibb.de/de/pressemitteilung_212952.php
 *
 * Jahreswechsel: Die neuen Sätze stehen Anfang Oktober im Bundesgesetzblatt.
 */
export const MINDESTAUSBILDUNG = {
  2027: [764, 902, 1031, 1070],
  2026: [724, 854, 977, 1014],
} as const;

export const MINDESTAUSBILDUNG_QUELLE = {
  2027: "https://www.bibb.de/de/pressemitteilung_229684.php",
  2026: "https://www.bibb.de/de/pressemitteilung_212952.php",
} as const;
