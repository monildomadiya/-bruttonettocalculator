import { nettoEinmalzahlung } from "@/lib/einmalzahlung";
import type { Steuerklasse } from "@/lib/taxCalculator";

/** Netto vom Bonus für Tabelle und FAQ: Auszahlung Dezember 2027, kinderlos, ohne Kirchensteuer. */
export const bonusNetto = (bruttoMonat: number, einmal: number, steuerklasse: Steuerklasse = 1) =>
  nettoEinmalzahlung({
    jahr: 2027, bruttoMonat, einmal, steuerklasse, kirche: false, kinderlosUeber23: true, auszahlungsMonat: 12,
  }).netto;
