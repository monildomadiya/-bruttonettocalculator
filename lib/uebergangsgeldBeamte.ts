/**
 * Übergangsgeld für entlassene Beamte (Bund), § 47 BeamtVG — Gesetzestext
 * gelesen am 19.12.2026 auf gesetze-im-internet.de/beamtvg/__47.html.
 *
 * Abs. 1: Beamter MIT Dienstbezügen, nicht auf eigenen Antrag entlassen:
 *   nach vollendeter einjähriger Beschäftigungszeit das Einfache, für jedes
 *   weitere volle Jahr die Hälfte, höchstens das Sechsfache der Dienstbezüge
 *   (§ 1 Abs. 2 Nr. 1–4 BBesG) des letzten Monats. § 5 Abs. 1 Satz 2 gilt
 *   entsprechend → bei Teilzeit/Beurlaubung zählen die vollen Bezüge.
 * Abs. 2: Teilzeit wird nur anteilig als Beschäftigungszeit angerechnet.
 * Abs. 3: kein Übergangsgeld bei Entlassung wegen Dienstvergehen u. Ä.,
 *   Unterhaltsbeitrag nach § 15, Anrechnung als ruhegehaltfähige Dienstzeit,
 *   Wechsel ins Richterverhältnis / Beamtenverhältnis auf Zeit.
 * Abs. 4: Zahlung in Monatsbeträgen, längstens bis zur Altersgrenze.
 * Abs. 5: Erwerbs- und Erwerbsersatzeinkommen wird abgezogen.
 *
 * Landesbeamte: jeweiliges Landesrecht — hier nicht modelliert.
 */

export type GrundBeamte =
  | "probezeit" // Entlassung auf Probe wegen mangelnder Bewährung / Dienstunfähigkeit
  | "sonstig" // andere Entlassung durch den Dienstherrn ohne Ausschlussgrund
  | "eigenerAntrag"
  | "ausschluss"; // § 47 Abs. 3 (Dienstvergehen, Unterhaltsbeitrag, Richter/Zeitbeamter …)

export interface EingabeUeGBeamte {
  /** Beschäftigungszeit in Vollzeit, Monate. */
  vollzeitMonate: number;
  /** Beschäftigungszeit in Teilzeit, Monate. */
  teilzeitMonate?: number;
  /** Teilzeitquote 0–1 (0,5 = halbe Stelle). */
  teilzeitQuote?: number;
  /** Volle Dienstbezüge des letzten Monats (Grundgehalt, Familienzuschlag, Zulagen). */
  dienstbezuege: number;
  /** Ist der Beamte Anwärter (Beamter auf Widerruf mit Anwärterbezügen)? Dann keine Dienstbezüge. */
  anwaerter?: boolean;
  grund?: GrundBeamte;
}

export interface ErgebnisUeGBeamte {
  /** Angerechnete Beschäftigungszeit in Jahren (Dezimal). */
  beschaeftigungsJahre: number;
  volleJahre: number;
  faktor: number;
  betrag: number;
  /** Volle Monatsbeträge und Restbetrag im letzten Monat. */
  volleMonate: number;
  restbetrag: number;
  /** Grund, warum kein Übergangsgeld zusteht (null = Anspruch). */
  kein: null | "eigenerAntrag" | "ausschluss" | "anwaerter" | "unterEinemJahr";
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Faktor nach § 47 Abs. 1 aus vollen Jahren Beschäftigungszeit. */
export function faktorBeamte(volleJahre: number): number {
  if (volleJahre < 1) return 0;
  return Math.min(6, 1 + 0.5 * (Math.floor(volleJahre) - 1));
}

export function berechneUebergangsgeldBeamte(e: EingabeUeGBeamte): ErgebnisUeGBeamte {
  const voll = Math.max(0, e.vollzeitMonate);
  const teil = Math.max(0, e.teilzeitMonate ?? 0) * Math.min(1, Math.max(0, e.teilzeitQuote ?? 0.5));
  const monate = voll + teil;
  const beschaeftigungsJahre = Math.round((monate / 12) * 100) / 100;
  // Rundungsschutz: 11,9999 Monate durch Teilzeitquoten nicht zu einem vollen Jahr aufrunden.
  const volleJahre = Math.floor(monate / 12 + 1e-9);
  const db = Math.max(0, e.dienstbezuege);
  const grund = e.grund ?? "probezeit";

  let kein: ErgebnisUeGBeamte["kein"] = null;
  if (e.anwaerter) kein = "anwaerter";
  else if (grund === "eigenerAntrag") kein = "eigenerAntrag";
  else if (grund === "ausschluss") kein = "ausschluss";
  else if (volleJahre < 1) kein = "unterEinemJahr";

  const faktor = kein ? 0 : faktorBeamte(volleJahre);
  const betrag = r2(faktor * db);
  const volleMonate = Math.floor(faktor);
  const restbetrag = r2(betrag - volleMonate * db);

  return {
    beschaeftigungsJahre,
    volleJahre,
    faktor,
    betrag,
    volleMonate,
    restbetrag,
    kein,
  };
}
