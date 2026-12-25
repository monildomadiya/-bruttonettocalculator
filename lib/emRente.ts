/**
 * Erwerbsminderungsrente (§§ 43, 59, 77, 96a SGB VI) — vereinfachte
 * Gesamtleistungsbewertung, Rentenbeginn 2026 oder 2027.
 *
 * Monatsrente = (Entgeltpunkte bisher + Punkte aus der Zurechnungszeit)
 *               × Zugangsfaktor × Rentenartfaktor × aktueller Rentenwert
 *
 * • Zurechnungszeit (§ 253a SGB VI): Rentenbeginn 2026 bis 66 Jahre 3 Monate,
 *   2027 bis 66 Jahre 4 Monate. Bewertet mit dem Durchschnitt je Monat des
 *   belegungsfähigen Zeitraums (hier vereinfacht: ab dem 17. Geburtstag, Lücken
 *   senken den Durchschnitt).
 * • Abschlag (§ 77 SGB VI): 0,3 % je Monat vor Vollendung des 65. Lebensjahrs,
 *   höchstens 10,8 % (36 Monate). Wer mit 40 Jahren Pflichtbeiträgen abschlagsfrei
 *   mit 63 gehen kann, ist hier nicht abgebildet.
 * • Rentenartfaktor: volle EM-Rente 1,0, teilweise 0,5.
 * • Rentenwert 42,52 € seit 1.7.2026 (gilt bis zur Anpassung am 1.7.2027).
 * • Hinzuverdienst (§ 96a): volle EM 3/8 × 14 × Bezugsgröße, teilweise mindestens
 *   6/8 × 14 × Bezugsgröße. Bezugsgröße 2026: 3.955 €, 2027: 4.130 €
 *   (SV-Rechengrößenverordnung 2027, Bundesrat 20.11.2026).
 */
import { AKTUELLER_RENTENWERT_2026, calculateRentenNetto } from "@/lib/renteNetto";
import { DURCHSCHNITTSENTGELT_2026, DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { SV_RECHENGROESSEN_2027_ENTWURF, type Steuerjahr } from "@/lib/taxCalculator";

export const EM = {
  rentenwert: AKTUELLER_RENTENWERT_2026,
  zurechnungBis: { 2026: 66 + 3 / 12, 2027: 66 + 4 / 12 } as Record<Steuerjahr, number>,
  abschlagJeMonat: 0.003,
  maxAbschlag: 0.108,
  abschlagsfreiAb: 65,
  /** Vorläufiges Durchschnittsentgelt des Jahres, für die Schätzung der Punkte aus dem Gehalt. */
  durchschnittsentgelt: { 2026: DURCHSCHNITTSENTGELT_2026, 2027: DURCHSCHNITTSENTGELT_2027 } as Record<Steuerjahr, number>,
  bezugsgroesseMonat: { 2026: 3955, 2027: SV_RECHENGROESSEN_2027_ENTWURF.bezugsgroesseMonat } as Record<Steuerjahr, number>,
} as const;

export function hinzuverdienstgrenze(jahr: Steuerjahr) {
  const b = EM.bezugsgroesseMonat[jahr] * 14;
  return { voll: (b * 3) / 8, teilMindestens: (b * 6) / 8 };
}

/** Abschlag in Prozent bei Rentenbeginn mit `alter` Jahren (angefangene Monate zählen). */
export function emAbschlag(alter: number): number {
  const monate = Math.max(0, Math.ceil((EM.abschlagsfreiAb - alter) * 12 - 1e-9));
  return Math.min(EM.maxAbschlag, monate * EM.abschlagJeMonat);
}

export interface EmInput {
  jahr: Steuerjahr;
  /** Alter bei Rentenbeginn in Jahren (z. B. 52,5). */
  alter: number;
  /** Entgeltpunkte laut Renteninformation; leer = aus Gehalt × Beitragsjahren geschätzt. */
  bisherigeEp?: number;
  bruttoMonat: number;
  beitragsjahre: number;
  art: "voll" | "teil";
  kinderlos?: boolean;
  zusatzbeitrag?: number;
  kirchensteuer?: number;
}

export function emRenteRechnen(input: EmInput) {
  const alter = Math.min(66, Math.max(18, input.alter));
  const epBisher =
    input.bisherigeEp !== undefined && input.bisherigeEp > 0
      ? input.bisherigeEp
      : ((Math.max(0, input.bruttoMonat) * 12) / EM.durchschnittsentgelt[input.jahr]) * Math.max(0, input.beitragsjahre);
  const belegungMonate = Math.max(12, (alter - 17) * 12);
  const epJeMonat = epBisher / belegungMonate;
  const zurechnungMonate = Math.max(0, (EM.zurechnungBis[input.jahr] - alter) * 12);
  const epZurechnung = epJeMonat * zurechnungMonate;
  const abschlag = emAbschlag(alter);
  const zugangsfaktor = 1 - abschlag;
  const rentenartfaktor = input.art === "voll" ? 1 : 0.5;
  const epGesamt = epBisher + epZurechnung;
  const brutto = epGesamt * zugangsfaktor * rentenartfaktor * EM.rentenwert;
  const netto = calculateRentenNetto({
    bruttoRenteMonat: brutto,
    rentenbeginn: input.jahr,
    jahr: input.jahr,
    kinderlos: !!input.kinderlos,
    zusatzbeitrag: input.zusatzbeitrag,
    kirchensteuer: input.kirchensteuer,
  });
  return {
    epBisher,
    epZurechnung,
    epGesamt,
    zurechnungMonate,
    abschlag,
    zugangsfaktor,
    rentenartfaktor,
    brutto,
    ohneAbschlag: epGesamt * rentenartfaktor * EM.rentenwert,
    netto: netto.nettoRenteMonat,
    kvPv: netto.kvMonat + netto.pvMonat,
    steuer: netto.steuerMonat,
    hinzuverdienst: hinzuverdienstgrenze(input.jahr),
  };
}
