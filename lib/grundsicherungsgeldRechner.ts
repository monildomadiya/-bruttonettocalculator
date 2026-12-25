/**
 * Grundsicherungsgeld (früher Bürgergeld): voraussichtlicher Anspruch einer
 * Bedarfsgemeinschaft. Geprüft am 25.12.2026 im Gesetzestext
 * (https://www.gesetze-im-internet.de/sgb_2/):
 *  - § 11b Abs. 2, 3: Vom monatlichen Einkommen aus Erwerbstätigkeit bleiben
 *    100 €, dazu 20 % von 100 bis 520 €, 30 % bis 1.000 € und 10 % bis 1.200 €
 *    (1.500 € mit minderjährigem Kind). Bemessen wird das am BRUTTOLOHN,
 *    abgezogen wird der Betrag vom Netto. Bis 25.12.2026 rechnete der Rechner
 *    den Freibetrag vom Netto und kam damit auf zu wenig.
 *  - § 11 Abs. 1 Satz 4, 5: Kindergeld zählt als Einkommen des Kindes.
 *  - § 21 Abs. 3: Mehrbedarf für Alleinerziehende (36 % bzw. 12 % je Kind,
 *    höchstens 60 % des Regelbedarfs).
 *  - § 72: Sofortzuschlag 25 € im Monat je Kind (Regelbedarfsstufen 3 bis 6).
 * Nicht enthalten: weitere Mehrbedarfe, Vermögen, Unterhalt, örtliche
 * Mietgrenzen, höhere Absetzbeträge bei nachgewiesenen Kosten ab 400 € Lohn.
 * Tests: npm run test:gsg
 */
import { calculateNetto } from "@/lib/taxCalculator";
import { MINIJOB_GRENZE } from "@/lib/config2027";
import { GRUNDSICHERUNGSGELD } from "@/lib/grundsicherungsgeld";
import { KIZ, mehrbedarfAlleinQuote } from "@/lib/kinderzuschlag";

const RBS = GRUNDSICHERUNGSGELD.regelsatz;

export const SOFORTZUSCHLAG = 25;

/** Freibetrag auf Erwerbseinkommen nach § 11b Abs. 2, 3 SGB II, bemessen am Bruttolohn. */
export function erwerbsFreibetrag(brutto: number, mitKind: boolean): number {
  const b = Math.max(0, brutto);
  if (b <= 100) return b;
  const ende = mitKind ? 1500 : 1200;
  return (
    100 +
    0.2 * (Math.min(b, 520) - 100) +
    0.3 * Math.max(0, Math.min(b, 1000) - 520) +
    0.1 * Math.max(0, Math.min(b, ende) - 1000)
  );
}

/**
 * Netto ab Januar 2027 als Vorschlag für das Netto-Feld: Minijob ohne Abzüge,
 * sonst Steuerklasse I, mit Kind II, bei Paaren IV.
 */
export function nettoVorschlag(brutto: number, paar: boolean, mitKind: boolean): number {
  const b = Math.max(0, brutto);
  if (b <= MINIJOB_GRENZE[2027]) return b;
  return calculateNetto({
    bruttoMonat: b,
    jahr: 2027,
    steuerklasse: paar ? 4 : mitKind ? 2 : 1,
    verheiratet: paar,
    kinderlosUeber23: !mitKind,
    kirche: false,
  }).nettoMonat;
}

export interface GsgInput {
  paar: boolean;
  kinder0_5: number;
  kinder6_13: number;
  kinder14_17: number;
  /** Kinder von 18 bis 24 Jahren im Haushalt der Eltern (Regelbedarfsstufe 3). */
  kinder18_24: number;
  warmmiete: number;
  brutto: number;
  /** Netto laut Abrechnung; ohne Angabe gilt nettoVorschlag(). */
  netto?: number | null;
}

export interface GsgErgebnis {
  personen: number;
  regelbedarf: number;
  mehrbedarf: number;
  gesamtbedarf: number;
  netto: number;
  freibetrag: number;
  erwerbAngerechnet: number;
  kindergeld: number;
  sofortzuschlag: number;
  /** Zahlung des Jobcenters ohne Sofortzuschlag. */
  anspruch: number;
  /** Was der Haushalt im Monat hat: Lohn, Kindergeld, Grundsicherungsgeld, Sofortzuschlag. */
  verfuegbar: number;
}

export function grundsicherungsgeldBerechnen(i: GsgInput): GsgErgebnis {
  const minderjaehrig = i.kinder0_5 + i.kinder6_13 + i.kinder14_17;
  const mitKind = minderjaehrig > 0;
  const regelbedarf =
    (i.paar ? RBS.partner * 2 : RBS.single) +
    i.kinder0_5 * RBS.child0_5 +
    i.kinder6_13 * RBS.child6_13 +
    i.kinder14_17 * RBS.child14_17 +
    i.kinder18_24 * RBS.adult18plus;

  // Die Altersgruppen sind gröber als § 21 Abs. 3 (Grenzen 7 und 16 Jahre):
  // 6–13 zählt hier als "7 oder älter", 14–17 als "16 oder älter".
  const alter: number[] = [
    ...Array<number>(i.kinder0_5).fill(3),
    ...Array<number>(i.kinder6_13).fill(10),
    ...Array<number>(i.kinder14_17).fill(16),
  ];
  const mehrbedarf = i.paar ? 0 : Math.round(mehrbedarfAlleinQuote(alter) * RBS.single * 100) / 100;

  const gesamtbedarf = regelbedarf + mehrbedarf + Math.max(0, i.warmmiete);
  const brutto = Math.max(0, i.brutto);
  const netto = brutto > 0 ? (i.netto ?? nettoVorschlag(brutto, i.paar, mitKind)) : 0;
  const freibetrag = Math.min(netto, erwerbsFreibetrag(brutto, mitKind));
  const erwerbAngerechnet = Math.max(0, netto - freibetrag);
  const kindergeld = minderjaehrig * KIZ.kindergeld;

  const anspruch = Math.max(0, gesamtbedarf - erwerbAngerechnet - kindergeld);
  const sofortzuschlag = anspruch > 0 ? (minderjaehrig + i.kinder18_24) * SOFORTZUSCHLAG : 0;

  return {
    personen: (i.paar ? 2 : 1) + minderjaehrig + i.kinder18_24,
    regelbedarf,
    mehrbedarf,
    gesamtbedarf,
    netto,
    freibetrag,
    erwerbAngerechnet,
    kindergeld,
    sofortzuschlag,
    anspruch,
    verfuegbar: anspruch + sofortzuschlag + netto + kindergeld,
  };
}
