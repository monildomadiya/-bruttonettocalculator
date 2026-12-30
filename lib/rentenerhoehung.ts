/**
 * Rentenerhöhung zum 1. Juli 2027: was von einem Plus in Prozent netto bleibt.
 *
 * - Brutto: Rente × (1 + Prozent). Der Rentenversicherungsträger rechnet mit
 *   Entgeltpunkten × neuem Rentenwert; Abweichung höchstens wenige Cent.
 * - Krankenkasse und Pflege steigen im selben Verhältnis (KVdR, renteNetto.ts).
 * - Steuer: Der Rentenfreibetrag ist ein fester Euro-Betrag aus dem ersten vollen
 *   Rentenjahr (§ 22 Nr. 1 Satz 3 Buchst. a Doppelbuchst. aa Satz 4 und 5 EStG),
 *   die Erhöhung ist also voll steuerpflichtig. Die damalige Rente schätzen wir
 *   aus der heutigen über den Rentenwert des Folgejahres (Jahresmittel aus altem
 *   und neuem Wert). Rentenbeginn 2026 und 2027: Das maßgebliche Jahr läuft oder
 *   kommt erst, der Freibetrag wächst dann mit; gerechnet wird mit dem Anteil.
 * - Vergleich zweier voller Jahre (alte Rente gegen neue Rente, Regeln 2027).
 *   Im Kalenderjahr 2027 zählt die Erhöhung nur für sechs Monate.
 */
import { AKTUELLER_RENTENWERT_2026, RENTENANPASSUNG_2027_PROGNOSE } from "@/lib/renteNetto";
import { rentenbesteuerungRechnen } from "@/lib/rentenbesteuerung";

/**
 * Rentenanpassungen seit 2016 (alte Bundesländer; seit 2024 bundeseinheitlich).
 * Prozentsätze gegengeprüft am 30.12.2026 (u. a. aktive-rentner.de, buerger-geld.org),
 * die Rentenwerte ergeben sich daraus auf den Cent (scripts/rente.test.mts).
 */
export const RENTENANPASSUNGEN = [
  { jahr: 2016, prozent: 4.25, rentenwert: 30.45 },
  { jahr: 2017, prozent: 1.9, rentenwert: 31.03 },
  { jahr: 2018, prozent: 3.22, rentenwert: 32.03 },
  { jahr: 2019, prozent: 3.18, rentenwert: 33.05 },
  { jahr: 2020, prozent: 3.45, rentenwert: 34.19 },
  { jahr: 2021, prozent: 0, rentenwert: 34.19 },
  { jahr: 2022, prozent: 5.35, rentenwert: 36.02 },
  { jahr: 2023, prozent: 4.39, rentenwert: 37.6 },
  { jahr: 2024, prozent: 4.57, rentenwert: 39.32 },
  { jahr: 2025, prozent: 3.74, rentenwert: 40.79 },
  { jahr: 2026, prozent: 4.24, rentenwert: AKTUELLER_RENTENWERT_2026 },
] as const;

/** Ältere Rentenwerte (West), nur für die Schätzung des Rentenfreibetrags. */
const RENTENWERT_FRUEHER: Record<number, number> = {
  2005: 26.13, 2006: 26.13, 2007: 26.27, 2008: 26.56, 2009: 27.2, 2010: 27.2, 2011: 27.47, 2012: 28.07, 2013: 28.14, 2014: 28.61, 2015: 29.21,
};

/** Rentenwert ab 1. Juli des Jahres. */
export function rentenwertAbJuli(jahr: number): number {
  const neu = RENTENANPASSUNGEN.find((r) => r.jahr === jahr);
  if (neu) return neu.rentenwert;
  return RENTENWERT_FRUEHER[Math.max(2005, jahr)] ?? AKTUELLER_RENTENWERT_2026;
}

/** Durchschnitt des Kalenderjahres: sechs Monate alter, sechs Monate neuer Wert. */
const jahresmittel = (jahr: number) => (rentenwertAbJuli(jahr - 1) + rentenwertAbJuli(jahr)) / 2;

/** Geschätzte Jahresrente im ersten vollen Rentenjahr; undefined, solange es noch nicht vorbei ist. */
export function ersteJahresrente(bruttoRenteMonat: number, rentenbeginn: number): number | undefined {
  if (rentenbeginn >= 2026) return undefined;
  const basisjahr = Math.max(2005, rentenbeginn <= 2004 ? 2005 : rentenbeginn + 1);
  return (bruttoRenteMonat * 12 * jahresmittel(basisjahr)) / AKTUELLER_RENTENWERT_2026;
}

export interface RentenerhoehungInput {
  bruttoRenteMonat: number;
  prozent: number;
  rentenbeginn: number;
  kinderlos: boolean;
  /** Anteil, Standard 2,9 %. */
  zusatzbeitrag?: number;
  kirchensteuer?: number;
}

export function rentenerhoehungRechnen(i: RentenerhoehungInput) {
  const alt = Math.max(0, i.bruttoRenteMonat);
  const neu = Math.round(alt * (1 + i.prozent / 100) * 100) / 100;
  const erste = ersteJahresrente(alt, i.rentenbeginn);
  const rechne = (brutto: number) => {
    const r = rentenbesteuerungRechnen({
      jahr: 2027,
      bruttoRenteMonat: brutto,
      rentenbeginn: i.rentenbeginn,
      ersteJahresrente: erste,
      kinderlos: i.kinderlos,
      zusatzbeitrag: i.zusatzbeitrag,
      kirchensteuer: i.kirchensteuer,
    });
    const kvPv = r.kvPvRenteJahr / 12;
    return { brutto, kvPv, steuer: r.steuerMonat, netto: brutto - kvPv - r.steuerMonat };
  };
  const vorher = rechne(alt);
  const nachher = rechne(neu);
  return {
    vorher,
    nachher,
    plusBrutto: neu - alt,
    plusNetto: nachher.netto - vorher.netto,
    plusKvPv: nachher.kvPv - vorher.kvPv,
    plusSteuer: nachher.steuer - vorher.steuer,
    /** Sechs Monate, Juli bis Dezember 2027. */
    plus2027Brutto: (neu - alt) * 6,
  };
}

export const PROGNOSE_PROZENT = RENTENANPASSUNG_2027_PROGNOSE.prozent;
