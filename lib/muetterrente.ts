/**
 * Mütterrente III — zusätzlicher halber Entgeltpunkt je Kind, das vor 1992
 * geboren wurde, ab 1. Januar 2027.
 *
 * Rechtslage:
 * - Kindererziehungszeiten für Geburten ab 1992: 3 Jahre = 3 Entgeltpunkte
 *   (§ 56, § 70 Abs. 2 SGB VI).
 * - Geburten vor 1992: seit der Mütterrente II (1.1.2019) 2,5 Entgeltpunkte.
 * - Mütterrente III (Rentenpaket 2025, Bundesrat am 19.12.2025): ab 1.1.2027
 *   ebenfalls 3 Entgeltpunkte — also +0,5 je Kind. Die Rentenversicherung zahlt
 *   den Zuschlag wegen des Umstellungsaufwands erst 2028 aus, rückwirkend ab
 *   Januar 2027. Bestandsrentner müssen keinen Antrag stellen.
 *
 * Betrag = 0,5 × aktueller Rentenwert. Seit 1.7.2026: 42,52 € (bundeseinheitlich).
 * Der Rentenwert ab 1.7.2027 steht erst im Frühjahr 2027 fest; die Nachzahlung
 * für Juli–Dezember 2027 fällt deshalb um die Rentenanpassung höher aus als hier.
 *
 * Netto: Der Zuschlag ist Teil der gesetzlichen Rente — KVdR-Beitrag
 * (halber allgemeiner Satz + halber Zusatzbeitrag) und voller PV-Beitrag fallen
 * an. Steuerlich ist er keine regelmäßige Rentenanpassung; der Rentenfreibetrag
 * wird neu berechnet (§ 22 Nr. 1 Satz 3 Buchst. a Doppelbuchst. aa Satz 7 EStG),
 * der Zuschlag also nur mit dem Besteuerungsanteil des Rentenbeginns besteuert —
 * genau so rechnet `calculateRentenNetto`, das hier als Differenz benutzt wird.
 */
import { AKTUELLER_RENTENWERT_2026, calculateRentenNetto } from "@/lib/renteNetto";

export const MUETTERRENTE = {
  epJeKindVor1992Bisher: 2.5,
  epJeKindVor1992Ab2027: 3,
  epJeKindAb1992: 3,
  plusEpJeKind: 0.5,
  rentenwert: AKTUELLER_RENTENWERT_2026,
  rentenwertGueltig: "1.7.2026 bis 30.6.2027",
  anspruchAb: "1. Januar 2027",
  auszahlung: "voraussichtlich 2028, rückwirkend ab Januar 2027",
} as const;

/** Monatlicher Brutto-Zuschlag der Mütterrente III für `kinder` vor 1992 geborene Kinder. */
export function muetterrenteZuschlagBrutto(kinder: number, rentenwert: number = MUETTERRENTE.rentenwert): number {
  return Math.max(0, Math.round(kinder)) * MUETTERRENTE.plusEpJeKind * rentenwert;
}

/** Entgeltpunkte aus Kindererziehungszeiten insgesamt (vor bzw. ab 2027). */
export function kindererziehungsPunkte(kinderVor1992: number, kinderAb1992: number, ab2027: boolean): number {
  const vor = Math.max(0, Math.round(kinderVor1992));
  const nach = Math.max(0, Math.round(kinderAb1992));
  const satzVor = ab2027 ? MUETTERRENTE.epJeKindVor1992Ab2027 : MUETTERRENTE.epJeKindVor1992Bisher;
  return vor * satzVor + nach * MUETTERRENTE.epJeKindAb1992;
}

export interface MuetterrenteInput {
  kinderVor1992: number;
  /** Aktuelle Bruttorente pro Monat (0 = noch keine Rente). */
  bruttoRente: number;
  /** Jahr des Rentenbeginns — bestimmt den Besteuerungsanteil. */
  rentenbeginn: number;
  /** Kassenindividueller Zusatzbeitrag als Anteil, Standard 2,9 %. */
  zusatzbeitrag?: number;
  /** 0, 0,08 oder 0,09. */
  kirchensteuer?: number;
}

export interface MuetterrenteResult {
  plusEp: number;
  plusBrutto: number;
  /** Netto-Zuschlag pro Monat nach KVdR/PV und Steuer 2027. */
  plusNetto: number;
  abzuegeKvPv: number;
  abzuegeSteuer: number;
  nachzahlung2027Brutto: number;
  nachzahlung2027Netto: number;
  bruttoRenteNeu: number;
  nettoRenteAlt: number;
  nettoRenteNeu: number;
}

export function muetterrenteRechnen(input: MuetterrenteInput): MuetterrenteResult {
  const kinder = Math.max(0, Math.round(input.kinderVor1992));
  const plusEp = kinder * MUETTERRENTE.plusEpJeKind;
  const plusBrutto = muetterrenteZuschlagBrutto(kinder);
  const basis = Math.max(0, input.bruttoRente);
  const gemeinsam = {
    rentenbeginn: input.rentenbeginn,
    jahr: 2027 as const,
    kinderlos: false, // Wer Kindererziehungszeiten hat, ist nicht kinderlos.
    zusatzbeitrag: input.zusatzbeitrag,
    kirchensteuer: input.kirchensteuer ?? 0,
  };
  const alt = calculateRentenNetto({ ...gemeinsam, bruttoRenteMonat: basis });
  const neu = calculateRentenNetto({ ...gemeinsam, bruttoRenteMonat: basis + plusBrutto });
  const plusNetto = neu.nettoRenteMonat - alt.nettoRenteMonat;
  const abzuegeKvPv = neu.kvMonat + neu.pvMonat - (alt.kvMonat + alt.pvMonat);
  const abzuegeSteuer = neu.steuerMonat - alt.steuerMonat;
  return {
    plusEp,
    plusBrutto,
    plusNetto,
    abzuegeKvPv,
    abzuegeSteuer,
    nachzahlung2027Brutto: plusBrutto * 12,
    nachzahlung2027Netto: plusNetto * 12,
    bruttoRenteNeu: basis + plusBrutto,
    nettoRenteAlt: alt.nettoRenteMonat,
    nettoRenteNeu: neu.nettoRenteMonat,
  };
}
