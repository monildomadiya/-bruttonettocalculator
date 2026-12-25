/**
 * Zahlen für Texte und Tabellen (Ratgeber unter content/blog, FAQ, Beispiele) —
 * immer aus der Engine, nie von Hand eingetippt.
 *
 * 2027 heißt hier: so, wie ab Januar 2027 abgerechnet wird. Die Lohnsteuer läuft
 * nach dem Programmablaufplan 2026 weiter (BMF-Schreiben vom 4.12.2026), die
 * Sozialabgaben gelten schon mit den Werten 2027. Das ist die Voreinstellung der
 * Engine (STANDARD_SZENARIO_2027); wird sie nach der Reform umgestellt, ziehen
 * alle Texte mit.
 */
import {
  calculateNetto,
  solveBruttoForNetto,
  type CalculatorResult,
  type Steuerklasse,
} from "@/lib/taxCalculator";

export type WerteJahr = 2026 | 2027;

export interface WerteOptionen {
  steuerklasse?: Steuerklasse;
  /** Kinderlos ab 23 (Pflegezuschlag). Voreinstellung: ja. */
  kinderlos?: boolean;
  kirche?: boolean;
  kirchensteuerSatz?: number;
  kvZusatzbeitrag?: number;
}

const eingabe = (jahr: WerteJahr, o: WerteOptionen) => {
  const sk = o.steuerklasse ?? 1;
  return {
    jahr,
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    // Steuerklasse II setzt ein Kind voraus, dann entfällt der Kinderlosenzuschlag.
    kinderlosUeber23: o.kinderlos ?? sk !== 2,
    kirche: o.kirche ?? false,
    kirchensteuerSatz: o.kirchensteuerSatz,
    kvZusatzbeitrag: o.kvZusatzbeitrag,
  };
};

export function werteNetto(bruttoMonat: number, jahr: WerteJahr = 2027, o: WerteOptionen = {}): CalculatorResult {
  return calculateNetto({ bruttoMonat, ...eingabe(jahr, o) });
}

/** Bruttogehalt, das für ein Wunsch-Netto nötig ist. */
export function werteBrutto(nettoMonatZiel: number, jahr: WerteJahr = 2027, o: WerteOptionen = {}): number {
  return solveBruttoForNetto({ nettoMonatZiel, ...eingabe(jahr, o) }).bruttoMonat;
}

/** Was von einer Erhöhung um `plus` netto ankommt. */
export function wertePlus(bruttoMonat: number, plus: number, jahr: WerteJahr = 2027, o: WerteOptionen = {}): number {
  return werteNetto(bruttoMonat + plus, jahr, o).nettoMonat - werteNetto(bruttoMonat, jahr, o).nettoMonat;
}

/** Monatsbrutto (auf 10 € genau), ab dem die Bedingung zum ersten Mal erfüllt ist. */
export function werteAb(
  bedingung: (r: CalculatorResult) => boolean,
  jahr: WerteJahr = 2027,
  o: WerteOptionen = {},
  bis = 30_000,
): number {
  let lo = 0;
  let hi = Math.round(bis / 10);
  while (lo < hi) {
    const m = Math.floor((lo + hi) / 2);
    if (bedingung(werteNetto(m * 10, jahr, o))) hi = m;
    else lo = m + 1;
  }
  return lo * 10;
}

const zahl = (n: number, stellen: number) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

/** 2.054,42 € */
export const eur2 = (n: number) => `${zahl(n, 2)} €`;
/** 2.054 € */
export const eur0 = (n: number) => `${zahl(Math.round(n), 0)} €`;
/** +70,35 € / −9,91 € */
export const eurPlus = (n: number, stellen = 2) =>
  `${n >= 0 ? "+" : "−"}${zahl(Math.abs(n), stellen)} €`;
/** 0,735 → 73,5 % */
export const proz = (anteil: number, stellen = 1) => `${zahl(anteil * 100, stellen)} %`;
