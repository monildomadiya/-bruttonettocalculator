/*
 * Teilrente wegen Alters (§ 42 SGB VI), Stand 19.12.2026.
 *
 * - Teilrente frei wählbar ab 10 % der Vollrente (seit 2023), keine Hinzuverdienstgrenze.
 * - Zugangsfaktor (§ 77 Abs. 2): −0,3 % je Monat vorzeitig, +0,5 % je Monat nach der
 *   Regelaltersgrenze. Für den NICHT bezogenen Teil sinkt der Abschlag um 0,3 % je Monat,
 *   den er nicht vorzeitig bezogen wurde, nach der Regelaltersgrenze steigt er um 0,5 %
 *   je Monat (§ 77 Abs. 3 Satz 3 Nr. 1 und 3). Der bezogene Teil behält seinen Zugangsfaktor.
 * - Krankengeld: ab 1.1.2027 schließt eine Teilrente von MEHR als zwei Dritteln der
 *   Vollrente das Krankengeld aus (§ 50 Abs. 1 Nr. 1 SGB V i. d. F. BGBl. 2026 I Nr. 228,
 *   Art. 1 Nr. 20, in Kraft 1.1.2027). Bis zwei Drittel: Anspruch bleibt.
 * - Entgeltpunkte aus der Weiterarbeit entstehen in beiden Varianten gleich und werden
 *   hier nicht verglichen (sie kommen mit Erreichen der Regelaltersgrenze, § 66 Abs. 3a).
 * Netto: lib/rentenbesteuerung.ts (Rente + Lohn, Steuer auf die Rente nach Differenzmethode)
 * und lib/renteNetto.ts (Rente allein). Test: npm run test:teilrente
 */
import { calculateRentenNetto } from "@/lib/renteNetto";
import { rentenbesteuerungRechnen } from "@/lib/rentenbesteuerung";
import type { Steuerjahr } from "@/lib/taxCalculator";

export const TEILRENTE_MIN = 0.1;
export const ABSCHLAG_MONAT = 0.003;
export const ZUSCHLAG_MONAT = 0.005;
/** Ab 2027: über dieser Teilrente kein Krankengeld mehr. */
export const KRANKENGELD_TEILRENTE_GRENZE = 2 / 3;

export interface TeilrenteEingabe {
  /** Vollrente ohne Abschlag (brutto/Monat), z. B. aus der Renteninformation. */
  renteOhneAbschlag: number;
  /** Monate vor der abschlagsfreien Altersgrenze (0 = ab Regelaltersgrenze). */
  monateVorzeitig: number;
  /** Teilrente als Anteil der Vollrente, 0,1–1. */
  anteil: number;
  /** Monate mit Teilrente, danach Vollrente. */
  monateTeilrente: number;
  /** Bruttolohn im Monat während der Teilrente (0 = keine Arbeit). */
  lohnBruttoMonat?: number;
  rentenbeginnJahr?: number;
  jahr?: Steuerjahr;
  kinderlos?: boolean;
  kirchensteuer?: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function zugangsfaktor(monateVorzeitig: number, monateSpaeter = 0): number {
  return 1 - ABSCHLAG_MONAT * Math.max(0, monateVorzeitig) + ZUSCHLAG_MONAT * Math.max(0, monateSpaeter);
}

/** Netto-Anteil der Rente neben Arbeitslohn: Rente − KV/PV − zusätzliche Steuer durch die Rente. */
function renteNettoNebenLohn(rente: number, lohnJahr: number, e: TeilrenteEingabe, jahr: Steuerjahr, beginn: number) {
  if (lohnJahr <= 0) return calculateRentenNetto({ bruttoRenteMonat: rente, rentenbeginn: beginn, jahr, kinderlos: !!e.kinderlos, kirchensteuer: e.kirchensteuer }).nettoRenteMonat;
  const r = rentenbesteuerungRechnen({ jahr, bruttoRenteMonat: rente, rentenbeginn: beginn, arbeitslohnJahr: lohnJahr, kinderlos: e.kinderlos, kirchensteuer: e.kirchensteuer });
  return rente - r.kvPvRenteJahr / 12 - r.steuerAufRenteJahr / 12;
}

export function berechneTeilrente(e: TeilrenteEingabe) {
  const R = Math.max(0, e.renteOhneAbschlag);
  const m = Math.max(0, Math.round(e.monateVorzeitig));
  const k = Math.max(0, Math.round(e.monateTeilrente));
  const p = Math.min(1, Math.max(TEILRENTE_MIN, e.anteil));
  const jahr: Steuerjahr = e.jahr ?? 2027;
  const beginn = e.rentenbeginnJahr ?? jahr;
  const lohnJahr = Math.max(0, e.lohnBruttoMonat ?? 0) * 12;

  const zfStart = zugangsfaktor(m);
  const zfRest = zugangsfaktor(Math.max(0, m - k), Math.max(0, k - m));
  const vollrenteJetzt = r2(R * zfStart);
  const teilrente = r2(R * zfStart * p);
  const vollrenteSpaeter = r2(R * (p * zfStart + (1 - p) * zfRest));
  const mehrBrutto = r2(vollrenteSpaeter - vollrenteJetzt);

  // Netto während der Teilrente (mit Lohn) und danach (Rente allein).
  const nettoTeil = renteNettoNebenLohn(teilrente, lohnJahr, e, jahr, beginn);
  const nettoVoll = renteNettoNebenLohn(vollrenteJetzt, lohnJahr, e, jahr, beginn);
  const nettoSpaeterTeil = calculateRentenNetto({ bruttoRenteMonat: vollrenteSpaeter, rentenbeginn: beginn, jahr, kinderlos: !!e.kinderlos, kirchensteuer: e.kirchensteuer }).nettoRenteMonat;
  const nettoSpaeterVoll = calculateRentenNetto({ bruttoRenteMonat: vollrenteJetzt, rentenbeginn: beginn, jahr, kinderlos: !!e.kinderlos, kirchensteuer: e.kirchensteuer }).nettoRenteMonat;

  const verzichtBrutto = r2((vollrenteJetzt - teilrente) * k);
  const verzichtNetto = r2((nettoVoll - nettoTeil) * k);
  const mehrNetto = r2(nettoSpaeterTeil - nettoSpaeterVoll);
  return {
    anteil: p,
    zfStart,
    zfRest,
    abschlagProzent: r2((1 - zfStart) * 100),
    vollrenteJetzt,
    teilrente,
    vollrenteSpaeter,
    mehrBrutto,
    nettoTeil: r2(nettoTeil),
    nettoVoll: r2(nettoVoll),
    nettoSpaeterTeil: r2(nettoSpaeterTeil),
    nettoSpaeterVoll: r2(nettoSpaeterVoll),
    mehrNetto,
    verzichtBrutto,
    verzichtNetto,
    /** Monate nach dem Wechsel, bis die höhere Rente den Verzicht ausgleicht. */
    breakEvenMonateBrutto: mehrBrutto > 0 ? verzichtBrutto / mehrBrutto : Infinity,
    breakEvenMonateNetto: mehrNetto > 0 ? verzichtNetto / mehrNetto : Infinity,
    krankengeldAb2027: p <= KRANKENGELD_TEILRENTE_GRENZE + 1e-9,
  };
}
