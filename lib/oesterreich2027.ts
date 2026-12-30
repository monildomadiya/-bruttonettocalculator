/**
 * Wer in Österreich 2027 mehr und wer weniger Netto hat als 2026 — aus der
 * Engine gerechnet, damit die Sätze auf den Seiten nicht neben den Tabellen
 * liegen. Angestellte, 14 Gehälter, ohne Absetzbeträge, außerhalb Wiens,
 * bestehendes Dienstverhältnis.
 *
 * Unten kostet die auslaufende AV-Ermäßigung mehr, als die Steuer bringt; oben
 * wächst die Beitragsgrundlage um 480 € im Monat.
 */
import { berechneBruttoNettoAT } from "@/lib/oesterreich";

const STANDARD = {
  bundesland: "niederoesterreich" as const,
  gehaelter: 14 as const,
  kinderUnter18: 0,
  kinderAb18: 0,
  familienbonusVoll: true,
  avab: false,
  pendler: "keine" as const,
  pendlerKm: 0,
};

/** Laufendes Monatsnetto 2027 minus 2026 bei gleichem Brutto. */
export function nettoDifferenz2027(brutto: number): number {
  const n = (jahr: 2026 | 2027) => berechneBruttoNettoAT({ ...STANDARD, bruttoMonat: brutto, jahr }).laufend.netto;
  return Math.round((n(2027) - n(2026)) * 100) / 100;
}

const auf100 = (n: number) => Math.round(n / 100) * 100;

/** Bis zu diesem Brutto (auf 100 € gerundet) sinkt das Netto 2027. */
export const WENIGER_NETTO_BIS = (() => {
  let b = 1500;
  while (nettoDifferenz2027(b) <= 0 && b < 4000) b += 10;
  return auf100(b);
})();

/** Ab diesem Brutto (auf 100 € gerundet) sinkt es wieder. */
export const WENIGER_NETTO_AB = (() => {
  let b = 5000;
  while (nettoDifferenz2027(b) >= 0 && b < 12_000) b += 10;
  return auf100(b);
})();
