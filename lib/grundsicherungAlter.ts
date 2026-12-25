/**
 * Grundsicherung im Alter und bei Erwerbsminderung (SGB XII): Regelbedarfe und
 * Freibetrag für Grundrentenzeiten. Regelbedarfe: lib/grundsicherungsgeld.ts
 * (gelten bis 30.06.2028). § 82a SGB XII, gelesen am 25.12.2026
 * (https://www.gesetze-im-internet.de/sgb_12/__82a.html): Mit mindestens
 * 33 Jahren Grundrentenzeiten bleiben von der gesetzlichen Rente 100 € plus
 * 30 % des Rests frei, höchstens 50 % der Regelbedarfsstufe 1.
 * Tests: npm run test:gsg
 */
import { GRUNDSICHERUNGSGELD } from "@/lib/grundsicherungsgeld";

export const REGELBEDARF_ALTER = {
  allein: GRUNDSICHERUNGSGELD.regelsatz.single,
  partner: GRUNDSICHERUNGSGELD.regelsatz.partner,
} as const;

export const GRUNDRENTEN_FREIBETRAG_MAX = REGELBEDARF_ALTER.allein * 0.5;

export function grundrentenFreibetrag(rente: number): number {
  const r = Math.max(0, rente);
  return Math.min(r <= 100 ? r : 100 + 0.3 * (r - 100), GRUNDRENTEN_FREIBETRAG_MAX);
}
