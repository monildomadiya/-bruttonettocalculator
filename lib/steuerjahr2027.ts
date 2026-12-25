/**
 * Seit 25.12.2026 rechnen alle Rechner standardmäßig mit 2027 (`SEITENJAHR` in
 * lib/seitenjahr.ts). Der saisonale Weihnachtsgeld-Hinweis
 * (`istWeihnachtsgeldSaison`) wechselt von selbst: Das Root-Layout revalidiert
 * stündlich (`revalidate = 3600`, ISR). Was 2027 fest und was noch offen ist,
 * steht in lib/config2027.ts und components/Werte2027Tabelle.tsx.
 */
import type { Steuerjahr } from "@/lib/taxCalculator";
import { SEITENJAHR } from "@/lib/seitenjahr";

export function standardSteuerjahr(): Steuerjahr {
  return SEITENJAHR;
}

/**
 * Weihnachtsgeld-Saison: Oktober bis Dezember. Suchinteresse „Weihnachtsgeld“
 * erreicht jedes Jahr im November das 8- bis 10-Fache des Normalniveaus.
 */
export function istWeihnachtsgeldSaison(jetzt: Date = new Date()): boolean {
  const monat = Number(
    new Intl.DateTimeFormat("de-DE", { month: "numeric", timeZone: "Europe/Berlin" }).format(jetzt),
  );
  return monat >= 10;
}

