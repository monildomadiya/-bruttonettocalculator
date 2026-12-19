/*
 * Pflegegeld, Pflegesachleistung, Kombinationsleistung (§§ 36–38 SGB XI)
 * und Entlastungsbetrag (§ 45b SGB XI), 2026 bis 2028.
 *
 * 2026: geltendes Recht (gesetze-im-internet.de, geprüft am 19.12.2026).
 * 2027/2028: Pflegeneuordnungsgesetz (PNOG) in der Fassung der Beschlussempfehlung
 * des Gesundheitsausschusses, BT-Drs. 21/9687 vom 9.12.2026 — Bundestag 11.12.2026,
 * Bundesrat 18.12.2026. Der Ausschuss hat das „Entlastungsbudget“ des Regierungs-
 * entwurfs (21/8869: 380/630/890/1.080 €) gestrichen: Pflegegeld und Sachleistung
 * bleiben 2027 auf dem Stand 2026, das Pflegegeld steigt zum 1.1.2028 um je 9 €
 * (Art. 2 Nr. 6a, Art. 11 Abs. 2). Neue Schwellenwerte § 15 Abs. 3 ab 1.1.2027,
 * Besitzstand nach § 142b. Entlastungsbetrag ab 2027 nur PG 2–5, 393 € je Quartal;
 * PG 1 mit Einstufung am 31.12.2026: Besitzstand bis 30.6.2028 (§ 144 Abs. 8).
 * Test: npm run test:pflegegeld
 */

export type PflegeJahr = 2026 | 2027 | 2028;
export type Pflegegrad = 1 | 2 | 3 | 4 | 5;
type Grad2bis5 = 2 | 3 | 4 | 5;

export const PFLEGE_JAHRE: PflegeJahr[] = [2026, 2027, 2028];

/** § 37 Abs. 1 SGB XI — Pflegegeld je Kalendermonat. */
export const PFLEGEGELD: Record<PflegeJahr, Record<Grad2bis5, number>> = {
  2026: { 2: 347, 3: 599, 4: 800, 5: 990 },
  2027: { 2: 347, 3: 599, 4: 800, 5: 990 },
  2028: { 2: 356, 3: 608, 4: 809, 5: 999 },
};

/** § 36 Abs. 3 SGB XI — ambulante Pflegesachleistung je Kalendermonat (PNOG ändert sie nicht). */
export const SACHLEISTUNG: Record<PflegeJahr, Record<Grad2bis5, number>> = {
  2026: { 2: 796, 3: 1497, 4: 1859, 5: 2299 },
  2027: { 2: 796, 3: 1497, 4: 1859, 5: 2299 },
  2028: { 2: 796, 3: 1497, 4: 1859, 5: 2299 },
};

/** § 45b: bis 2026 131 € monatlich (PG 1–5); ab 2027 393 € je Kalendervierteljahr (PG 2–5). */
export const ENTLASTUNG_MONAT_2026 = 131;
export const ENTLASTUNG_QUARTAL_AB_2027 = 393;

/** § 45a Abs. 4: bis zu 40 % der Sachleistung für Angebote zur Unterstützung im Alltag (Umwandlung). */
export const UMWANDLUNG_ANTEIL = 0.4;

/** § 42a (2026) bzw. § 39 Abs. 1 PNOG (2027): Jahresbetrag Verhinderungs- + Kurzzeitpflege. */
export const JAHRESBETRAG_VERHINDERUNG_KURZZEIT = 3539;
/** § 39 Abs. 1 Satz 5 PNOG: davon für Verhinderungspflege höchstens (ab 2027). */
export const VERHINDERUNG_MAX_AB_2027: Record<Grad2bis5, number> = { 2: 1100, 3: 1650, 4: 2375, 5: 3000 };

/** § 15 Abs. 3 Satz 4 — Untergrenzen der Gesamtpunkte für PG 1 bis 5. */
export const SCHWELLEN = {
  bis2026: [12.5, 27, 47.5, 70, 90],
  ab2027: [15, 30, 50, 70, 90],
} as const;

/** § 33b Abs. 6 EStG — Pflege-Pauschbetrag der Pflegeperson je Jahr. */
export const PFLEGE_PAUSCHBETRAG: Record<Pflegegrad, number> = { 1: 0, 2: 600, 3: 1100, 4: 1800, 5: 1800 };

const r2 = (x: number) => Math.round(x * 100) / 100;

export function pflegegeld(pg: Pflegegrad, jahr: PflegeJahr): number {
  return pg === 1 ? 0 : PFLEGEGELD[jahr][pg];
}

export function sachleistung(pg: Pflegegrad, jahr: PflegeJahr): number {
  return pg === 1 ? 0 : SACHLEISTUNG[jahr][pg];
}

/** Pflegegrad aus den Gesamtpunkten (0 = kein Pflegegrad). Kinder bis 18 Monate: Sonderregel § 15 Abs. 7, hier nicht abgebildet. */
export function pflegegradAusPunkten(punkte: number, regel: keyof typeof SCHWELLEN): 0 | Pflegegrad {
  const s = SCHWELLEN[regel];
  let pg: 0 | Pflegegrad = 0;
  for (let i = 0; i < s.length; i++) if (punkte >= s[i]) pg = (i + 1) as Pflegegrad;
  return pg;
}

export interface Entlastung {
  /** Betrag pro Monat (2026) bzw. umgerechnet pro Monat (ab 2027). */
  monat: number;
  /** Betrag je Quartal. */
  quartal: number;
  jahr: number;
  besitzstand: boolean;
}

/**
 * Entlastungsbetrag nach § 45b. Ab 2027 PG 2–5. PG 1 nur mit Einstufung am 31.12.2026
 * (Besitzstand bis 30.6.2028 — für 2028 also nur zwei Quartale).
 */
export function entlastungsbetrag(pg: Pflegegrad, jahr: PflegeJahr, pg1SchonVor2027 = false): Entlastung {
  if (jahr === 2026) {
    return { monat: ENTLASTUNG_MONAT_2026, quartal: 3 * ENTLASTUNG_MONAT_2026, jahr: 12 * ENTLASTUNG_MONAT_2026, besitzstand: false };
  }
  const q = ENTLASTUNG_QUARTAL_AB_2027;
  if (pg >= 2) return { monat: q / 3, quartal: q, jahr: 4 * q, besitzstand: false };
  if (!pg1SchonVor2027) return { monat: 0, quartal: 0, jahr: 0, besitzstand: false };
  return { monat: q / 3, quartal: q, jahr: (jahr === 2028 ? 2 : 4) * q, besitzstand: true };
}

export interface KombiErgebnis {
  pflegegeldVoll: number;
  sachleistungMax: number;
  sachGenutzt: number;
  /** Anteil der genutzten Sachleistung, 0–1. */
  sachAnteil: number;
  /** anteiliges Pflegegeld nach § 38. */
  pflegegeld: number;
  /** Sachleistung + anteiliges Pflegegeld. */
  gesamtWert: number;
  /** höchstens umwandelbar für Angebote zur Unterstützung im Alltag. */
  umwandlungMax: number;
}

/** Kombinationsleistung § 38: Pflegegeld sinkt um den Prozentsatz der genutzten Sachleistung. */
export function kombinationsleistung(pg: Pflegegrad, jahr: PflegeJahr, sachEuro: number): KombiErgebnis {
  const voll = pflegegeld(pg, jahr);
  const max = sachleistung(pg, jahr);
  const genutzt = Math.min(Math.max(0, sachEuro), max);
  const anteil = max > 0 ? genutzt / max : 0;
  const pg$ = r2(voll * (1 - anteil));
  return {
    pflegegeldVoll: voll,
    sachleistungMax: max,
    sachGenutzt: genutzt,
    sachAnteil: anteil,
    pflegegeld: pg$,
    gesamtWert: r2(genutzt + pg$),
    umwandlungMax: r2(max * UMWANDLUNG_ANTEIL),
  };
}

/** Teilmonat § 37 Abs. 2: Monat mit 30 Tagen. */
export function pflegegeldTeilmonat(pg: Pflegegrad, jahr: PflegeJahr, tage: number): number {
  return r2((pflegegeld(pg, jahr) / 30) * Math.min(30, Math.max(0, tage)));
}

/** Höchstbetrag Verhinderungspflege durch nahe Angehörige (nicht erwerbsmäßig): 2 × Pflegegeld. */
export function verhinderungAngehoerigeMax(pg: Pflegegrad, jahr: PflegeJahr): number {
  return 2 * pflegegeld(pg, jahr);
}
