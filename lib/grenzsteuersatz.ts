/**
 * Grenzsteuersatz, Durchschnittssteuersatz und Progressionsvorbehalt —
 * auf denselben Tarifformeln wie der Brutto-Netto-Rechner:
 *   2026: § 32a EStG (amtlich, `estFormel2026`), gilt 2027 weiter, bis die Reform beschlossen ist
 *   2027: Regierungsentwurf EStRefG 2027 (`TARIF_2027_ENTWURF`, BT-Drs. 21/8235)
 *
 * Splitting (Zusammenveranlagung): ESt = 2 × ESt(zvE / 2), § 32a Abs. 5 EStG;
 * der Grenzsteuersatz ist dann der Grenzsteuersatz des halben zvE.
 *
 * Grenzbelastung inkl. Soli: In der Milderungszone des Solidaritätszuschlags
 * (§ 4 SolZG) kommen auf jeden zusätzlichen Euro ESt 11,9 Cent Soli, die
 * Grenzbelastung liegt dort rund 5 Prozentpunkte (11,9 % von 42 %) über dem Tarifsatz.
 * Deshalb wird sie numerisch über 100 € Mehr-Einkommen gerechnet.
 *
 * Progressionsvorbehalt (§ 32b EStG): steuerfreie Lohnersatzleistungen
 * (Arbeitslosengeld I, Elterngeld, Krankengeld, Kurzarbeitergeld,
 * Altersteilzeit-Aufstockung …) erhöhen den Steuersatz, nicht das zvE.
 * Besonderer Steuersatz = ESt(zvE + Leistungen) ÷ (zvE + Leistungen);
 * Steuer = zvE × besonderer Steuersatz. Nach § 32b Abs. 2 Satz 1 Nr. 1 Buchst. a
 * werden die Leistungen um den Arbeitnehmer-Pauschbetrag gekürzt, soweit er
 * nicht schon beim Arbeitslohn abgezogen wurde — das berücksichtigt der Rechner
 * über `pauschbetragFrei`.
 */
import {
  ARBEITNEHMER_PAUSCHBETRAG,
  TARIF_2027_ENTWURF,
  estFormel2026,
  estFuerTarif,
  soliBerechnen,
} from "@/lib/taxCalculator";

export type TarifJahr = 2026 | 2027;

export function estTarif(jahr: TarifJahr, zvE: number, splitting: boolean): number {
  const f = jahr === 2026 ? estFormel2026 : (x: number) => estFuerTarif(TARIF_2027_ENTWURF, x);
  const z = Math.max(0, zvE);
  return splitting ? 2 * f(z / 2) : f(z);
}

/** ESt + Soli (Kirchensteuer optional als Satz auf die ESt). */
export function steuerGesamt(jahr: TarifJahr, zvE: number, splitting: boolean, kirchensteuerSatz = 0): number {
  const est = Math.floor(estTarif(jahr, zvE, splitting));
  return est + soliBerechnen(est, splitting) + est * kirchensteuerSatz;
}

export interface GrenzsteuerResult {
  est: number;
  soli: number;
  /** Tarif-Grenzsteuersatz in Prozent (ohne Soli). */
  grenzPct: number;
  /** Grenzbelastung inkl. Soli (und ggf. KiSt) in Prozent, über die nächsten 100 €. */
  grenzbelastungPct: number;
  durchschnittPct: number;
  /** Was von 100 € zusätzlichem zu versteuernden Einkommen bleibt. */
  bleibtVon100: number;
  zone: string;
}

export function grenzsteuersatzRechnen(
  jahr: TarifJahr,
  zvE: number,
  splitting: boolean,
  kirchensteuerSatz = 0
): GrenzsteuerResult {
  const z = Math.max(0, Math.round(zvE));
  const est = Math.floor(estTarif(jahr, z, splitting));
  const soli = soliBerechnen(est, splitting);
  // Tarif-Grenzsteuersatz: Differenz über 1 € auf Basis der ungerundeten Formel.
  const grenz = (estTarif(jahr, z + 100, splitting) - estTarif(jahr, z, splitting)) / 100;
  const belastung = (steuerGesamt(jahr, z + 100, splitting, kirchensteuerSatz) - steuerGesamt(jahr, z, splitting, kirchensteuerSatz)) / 100;
  const gesamt = est + soli + est * kirchensteuerSatz;
  return {
    est,
    soli,
    grenzPct: grenz * 100,
    grenzbelastungPct: belastung * 100,
    durchschnittPct: z > 0 ? (gesamt / z) * 100 : 0,
    bleibtVon100: 100 - belastung * 100,
    zone: tarifzone(jahr, splitting ? z / 2 : z),
  };
}

export function tarifzone(jahr: TarifJahr, zvEEinzel: number): string {
  const t =
    jahr === 2026
      ? { gfb: 12348, e1: 17799, e2: 69878, top: 277825, top2: Infinity }
      : { gfb: TARIF_2027_ENTWURF.gfb, e1: TARIF_2027_ENTWURF.e1, e2: TARIF_2027_ENTWURF.e2, top: TARIF_2027_ENTWURF.topStart, top2: TARIF_2027_ENTWURF.top2Start ?? Infinity };
  if (zvEEinzel <= t.gfb) return "Grundfreibetrag (0 %)";
  if (zvEEinzel <= t.e1) return "Progressionszone 1 (14 % bis 23,97 %)";
  if (zvEEinzel <= t.e2) return "Progressionszone 2 (23,97 % bis 42 %)";
  if (zvEEinzel <= t.top) return "Proportionalzone (42 %)";
  if (zvEEinzel <= t.top2) return "Reichensteuer (45 %)";
  return "Reichensteuer-Stufe 2 (47 %)";
}

/** Tarif-Eckwerte für die Anzeige. */
export const TARIF_ECKWERTE = {
  2026: { gfb: 12348, e1: 17799, e2: 69878, top: 277826, top2: null as number | null },
  2027: { gfb: 12564, e1: 17799, e2: 70600, top: 250000, top2: 280000 },
} as const;

export interface ProgressionsvorbehaltResult {
  ohne: number;
  mit: number;
  mehrsteuer: number;
  satzOhnePct: number;
  besondererSatzPct: number;
  leistungenAnzusetzen: number;
}

/**
 * @param pauschbetragFrei Teil des Arbeitnehmer-Pauschbetrags, der beim
 *   Arbeitslohn nicht verbraucht wurde (z. B. ganzjährig Elterngeld, kein Lohn).
 */
export function progressionsvorbehalt(
  jahr: TarifJahr,
  zvE: number,
  leistungen: number,
  splitting: boolean,
  pauschbetragFrei = 0
): ProgressionsvorbehaltResult {
  const z = Math.max(0, Math.round(zvE));
  const l = Math.max(0, leistungen - Math.max(0, pauschbetragFrei));
  const ohne = Math.floor(estTarif(jahr, z, splitting));
  const basis = z + l;
  const satz = basis > 0 ? estTarif(jahr, basis, splitting) / basis : 0;
  // Besonderer Steuersatz mit vier Nachkommastellen in Prozent (z. B. 23,4567 %), wie im Steuerbescheid.
  const satzGerundet = Math.floor(satz * 1e6) / 1e6;
  const mit = Math.floor(z * satzGerundet);
  return {
    ohne,
    mit,
    mehrsteuer: Math.max(0, mit - ohne),
    satzOhnePct: z > 0 ? (ohne / z) * 100 : 0,
    besondererSatzPct: satzGerundet * 100,
    leistungenAnzusetzen: l,
  };
}

export const AN_PAUSCHBETRAG = { 2026: ARBEITNEHMER_PAUSCHBETRAG.amtlich2026, 2027: ARBEITNEHMER_PAUSCHBETRAG.reform } as const;
