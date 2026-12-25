import type { Steuerjahr } from "@/lib/taxCalculator";

/**
 * Das Jahr, das die Website zeigt: Voreinstellung der Rechner, Titel, Tabellen
 * und Beispiele. Seit 25.12.2026 steht es auf 2027 — die Suchen nach 2027
 * überwiegen seit Dezember, die Dezember-Abrechnung 2026 ist für fast alle durch.
 *
 * Jahreswechsel 2028: erst die Engine um das Steuerjahr erweitern
 * (`Steuerjahr` in lib/taxCalculator.ts), dann hier umstellen und die Suche
 * `grep -rn "SEITENJAHR\|VORJAHR"` durchgehen.
 *
 * Eigene Datei ohne weitere Importe, damit Client-Komponenten nur diese zwei
 * Zahlen in ihr Bundle ziehen.
 */
export const SEITENJAHR: Steuerjahr = 2027;
export const VORJAHR: Steuerjahr = 2026;
