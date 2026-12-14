/**
 * Auszahlungstermine Kindergeld (und Kinderzuschlag) nach der letzten Ziffer
 * der Kindergeldnummer — abgeschrieben von der Familienkasse, nicht berechnet.
 *
 * Quelle: https://www.arbeitsagentur.de/familie-und-kinder/auszahlungstermine
 * (abgerufen 6.10.2026). Google Trends DE, 30 Tage: „kindergeld auszahlung
 * oktober 2026“ Breakout, „kindergeld oktober 2026“ +750 %.
 *
 * 2027: alle zehn Endziffern am 14.12.2026 von derselben Seite abgeschrieben
 * (Google Trends DE, 30 Tage: „kindergeld auszahlung 2027“ +170 %,
 * „kindergeld 2027 auszahlungstermine“ +130 %, „kindergeld dezember“ +1.300 %).
 *
 * Pflege: Im Herbst 2027 die Termine 2028 nachtragen, sobald die Familienkasse
 * sie listet.
 */
export const KG_AUSZAHLUNG_QUELLE = "https://www.arbeitsagentur.de/familie-und-kinder/auszahlungstermine";
export const KG_AUSZAHLUNG_STAND = "14. Dezember 2026";

export const KG_AUSZAHLUNG_MONATE_2027 = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
] as const;

/**
 * Tag des Monats je Endziffer 0–9 für Januar bis Dezember 2027, Reihenfolge
 * wie KG_AUSZAHLUNG_MONATE_2027. Abgeschrieben, nicht berechnet: Die
 * Familienkasse legt die Termine um Wochenenden und Feiertage herum (Januar
 * wegen des Jahreswechsels erst ab dem 8.).
 */
export const KG_AUSZAHLUNG_2027: { endziffer: number; tage: number[] }[] = [
  { endziffer: 0, tage: [8, 3, 3, 5, 5, 3, 5, 4, 3, 5, 4, 3] },
  { endziffer: 1, tage: [11, 5, 4, 8, 10, 8, 6, 6, 7, 6, 5, 6] },
  { endziffer: 2, tage: [12, 9, 5, 12, 11, 9, 7, 9, 8, 8, 8, 7] },
  { endziffer: 3, tage: [14, 11, 8, 13, 12, 10, 9, 10, 10, 11, 10, 8] },
  { endziffer: 4, tage: [15, 12, 9, 14, 13, 14, 12, 12, 13, 12, 11, 9] },
  { endziffer: 5, tage: [18, 15, 10, 15, 14, 15, 13, 16, 15, 13, 12, 10] },
  { endziffer: 6, tage: [19, 16, 11, 16, 19, 16, 15, 17, 16, 15, 15, 13] },
  { endziffer: 7, tage: [22, 17, 15, 20, 24, 17, 16, 18, 17, 18, 16, 14] },
  { endziffer: 8, tage: [25, 18, 16, 21, 25, 18, 19, 19, 20, 19, 19, 15] },
  { endziffer: 9, tage: [26, 19, 19, 22, 26, 22, 20, 20, 21, 20, 22, 16] },
];

export const KG_AUSZAHLUNG_MONATE = ["Oktober", "November", "Dezember"] as const;

/** Tag des Monats je Endziffer 0–9, Reihenfolge wie KG_AUSZAHLUNG_MONATE (2026). */
export const KG_AUSZAHLUNG_2026: { endziffer: number; tage: [number, number, number] }[] = [
  { endziffer: 0, tage: [5, 4, 3] },
  { endziffer: 1, tage: [6, 5, 4] },
  { endziffer: 2, tage: [8, 6, 7] },
  { endziffer: 3, tage: [9, 10, 8] },
  { endziffer: 4, tage: [12, 11, 9] },
  { endziffer: 5, tage: [13, 12, 10] },
  { endziffer: 6, tage: [15, 13, 11] },
  { endziffer: 7, tage: [16, 16, 14] },
  { endziffer: 8, tage: [19, 17, 15] },
  { endziffer: 9, tage: [20, 20, 16] },
];
