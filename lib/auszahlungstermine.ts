/**
 * Auszahlungstermine 2027 für Rente und Grundsicherungsgeld.
 *
 * Rente: § 118 Abs. 1 SGB VI — am letzten Bankarbeitstag des Monats, für den die
 * Rente gezahlt wird. Rentenbeginn vor dem 1.4.2004: § 272a SGB VI — am letzten
 * Bankarbeitstag des Vormonats. Der 31. Dezember zählt nicht als Zahltag; der
 * Renten Service zahlt dann am 30. Dezember.
 *
 * Grundsicherungsgeld (bis 30.6.2026 Bürgergeld): § 42 Abs. 1 SGB II — monatlich
 * im Voraus, ohne festen Tag. Üblich ist der letzte Bankarbeitstag des Vormonats.
 * Die Bundesagentur veröffentlicht keine Termine: nur als Orientierung zeigen.
 *
 * Kindergeld steht in data/kindergeldAuszahlung.ts (abgeschrieben, nicht berechnet).
 *
 * Pflege: im Dezember AUSZAHLUNG_JAHR weiterdrehen und den Test anpassen.
 */
import { datum, ostersonntag, tag, wochentag, WT } from "@/lib/feiertage";

export const AUSZAHLUNG_JAHR = 2027;

export const MONATSNAMEN = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
] as const;

/** Bundesweite Feiertage, an denen Banken nicht buchen. */
function bankfrei(jahr: number): Set<number> {
  const o = ostersonntag(jahr);
  return new Set([
    tag(jahr, 1, 1), o - 2, o + 1, tag(jahr, 5, 1), o + 39, o + 50, tag(jahr, 10, 3), tag(jahr, 12, 25), tag(jahr, 12, 26), tag(jahr, 12, 31),
  ]);
}

/** Letzter Bankarbeitstag eines Monats als Tageszahl; `monat` 1–12, 0 = Dezember des Vorjahrs. */
export function letzterBankarbeitstag(jahr: number, monat: number): number {
  if (monat === 0) return letzterBankarbeitstag(jahr - 1, 12);
  const frei = bankfrei(jahr);
  let t = tag(jahr, monat + 1, 1) - 1;
  while (wochentag(t) === 0 || wochentag(t) === 6 || frei.has(t)) t--;
  return t;
}

/** "Fr, 29.01.2027" */
export const mitWochentag = (t: number) => `${WT[wochentag(t)]}, ${kurz(t)}`;

/** "29.01.2027" */
export function kurz(t: number): string {
  const d = datum(t);
  return `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`;
}

/** "29. Januar 2027" */
export function lang(t: number): string {
  const d = datum(t);
  return `${d.getUTCDate()}. ${MONATSNAMEN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const TERMINE_2027 = MONATSNAMEN.map((name, i) => ({
  name,
  /** Rentenbeginn ab April 2004: Zahlung am Monatsende. */
  rente: letzterBankarbeitstag(AUSZAHLUNG_JAHR, i + 1),
  /** Rentenbeginn bis März 2004 und Grundsicherungsgeld: Ende des Vormonats. */
  imVoraus: letzterBankarbeitstag(AUSZAHLUNG_JAHR, i),
}));
