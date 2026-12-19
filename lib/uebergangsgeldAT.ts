/**
 * Übergangsgeld der Pensionsversicherung (Österreich), § 306 ASVG —
 * Gesetzestext gelesen am 19.12.2026 (jusline, Stand 19.12.2026).
 *
 * Abs. 1: für die Dauer medizinischer Rehabilitation (ab der 27. Woche der
 *   Arbeitsunfähigkeit) oder einer Ausbildung nach § 198 Abs. 2 Z 1 — nur wenn
 *   KEIN Anspruch auf Rehabilitationsgeld (§ 143a) oder Umschulungsgeld
 *   (§ 39b AlVG) besteht.
 * Abs. 2: monatlich im Ausmaß der Berechnungsgrundlage = Pension aus dem
 *   Versicherungsfall der geminderten Arbeitsfähigkeit, die zu diesem
 *   Zeitpunkt gebührt hätte; +10 % für Ehegatten/eingetragene PartnerIn,
 *   +5 % für jeden sonstigen Angehörigen (§ 123).
 * Abs. 3: mindestens der in Betracht kommende Ausgleichszulagen-Richtsatz
 *   (§ 293: allein / Ehepaar im gemeinsamen Haushalt, + je Kind); ist das sonst
 *   gebührende Krankengeld höher, mindestens dieses.
 * Abs. 4: Erwerbseinkommen, Wiedereingliederungsgeld, AlVG-Leistungen und
 *   AMS-Beihilfe zur Deckung des Lebensunterhalts werden angerechnet.
 *
 * Richtsätze 2026: 1.308,39 € / 2.064,12 € (lib/oesterreich.ts), Erhöhung je
 * Kind 201,88 € (§ 293 Abs. 1 Anm. 6 in RIS, PVÖ „Wichtige Zahlen 2026“).
 * Die 2027-Kindererhöhung ist noch nicht veröffentlicht → nur 2026 gerechnet.
 */
import { AUSGLEICHSZULAGE } from "@/lib/oesterreich";

export const UEBERGANGSGELD_AT = {
  zuschlagPartner: 0.1,
  zuschlagAngehoeriger: 0.05,
  richtsatzAllein: AUSGLEICHSZULAGE[2026].allein,
  richtsatzPaar: AUSGLEICHSZULAGE[2026].paar,
  richtsatzKind: 201.88,
} as const;

export interface EingabeUeGAT {
  /** Invaliditäts- bzw. Berufsunfähigkeitspension, die jetzt gebühren würde (brutto/Monat). */
  pension: number;
  /** Ehegatte/eingetragene PartnerIn als Angehöriger (§ 123) und im gemeinsamen Haushalt. */
  partner?: boolean;
  /** Sonstige Angehörige, in der Regel Kinder. */
  kinder?: number;
  /** Krankengeld, das sonst gebühren würde (monatlich, optional). */
  krankengeldMonat?: number;
  /** Anzurechnendes Einkommen pro Monat (Abs. 4). */
  anrechnungMonat?: number;
}

export interface ErgebnisUeGAT {
  pension: number;
  zuschlagProzent: number;
  zuschlag: number;
  berechnungsgrundlage: number;
  richtsatz: number;
  mindestbetrag: number;
  mindestGrund: "richtsatz" | "krankengeld";
  /** Wird auf den Mindestbetrag aufgestockt? */
  aufgestockt: boolean;
  vorAnrechnung: number;
  anrechnung: number;
  uebergangsgeld: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function richtsatzAT(partner: boolean, kinder: number): number {
  const U = UEBERGANGSGELD_AT;
  return r2((partner ? U.richtsatzPaar : U.richtsatzAllein) + Math.max(0, Math.floor(kinder)) * U.richtsatzKind);
}

export function berechneUebergangsgeldAT(e: EingabeUeGAT): ErgebnisUeGAT {
  const U = UEBERGANGSGELD_AT;
  const p = Math.max(0, e.pension);
  const partner = !!e.partner;
  const kinder = Math.max(0, Math.floor(e.kinder ?? 0));

  const zuschlagProzent = Math.round(((partner ? U.zuschlagPartner : 0) + kinder * U.zuschlagAngehoeriger) * 1000) / 10;
  const zuschlag = r2((p * zuschlagProzent) / 100);
  const berechnungsgrundlage = r2(p + zuschlag);

  const richtsatz = richtsatzAT(partner, kinder);
  const kg = Math.max(0, e.krankengeldMonat ?? 0);
  const mindestbetrag = Math.max(richtsatz, kg);
  const mindestGrund = kg > richtsatz ? "krankengeld" : "richtsatz";
  const aufgestockt = mindestbetrag > berechnungsgrundlage;
  const vorAnrechnung = r2(Math.max(berechnungsgrundlage, mindestbetrag));
  const anrechnung = r2(Math.min(vorAnrechnung, Math.max(0, e.anrechnungMonat ?? 0)));

  return {
    pension: p,
    zuschlagProzent,
    zuschlag,
    berechnungsgrundlage,
    richtsatz,
    mindestbetrag: r2(mindestbetrag),
    mindestGrund,
    aufgestockt,
    vorAnrechnung,
    anrechnung,
    uebergangsgeld: r2(vorAnrechnung - anrechnung),
  };
}
