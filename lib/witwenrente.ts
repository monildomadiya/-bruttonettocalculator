/**
 * Witwen- und Witwerrente der gesetzlichen Rentenversicherung.
 *
 * Gesetzestext gelesen am 25.12.2026 (gesetze-im-internet.de):
 * - § 46, § 67 SGB VI: große Witwenrente 55 %, kleine 25 % (24 Monate). Im
 *   Sterbevierteljahr volle Rente, ohne Einkommensanrechnung (§ 97 Abs. 1).
 * - § 255 SGB VI: 60 % nach altem Recht (Tod vor 2002, oder Ehe vor 2002 und
 *   ein Partner vor dem 2.1.1962 geboren).
 * - § 78a SGB VI: Zuschlag für erzogene Kinder, je Monat bis zum 3. Geburtstag
 *   0,1010 Entgeltpunkte in den ersten 36 Monaten, danach 0,0505. Nicht nach
 *   altem Recht (§ 264c).
 * - § 97 SGB VI: Freibetrag 26,4 × Rentenwert, je Kind mit Waisenrenten-
 *   anspruch 5,6 × Rentenwert; vom Rest werden 40 % angerechnet.
 * - § 242a Abs. 5 SGB VI: Altersgrenze der großen Witwenrente nach Todesjahr.
 *
 * Der Rentenwert gilt bis 30.6.2027. Test: npm run test:rente
 */
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";

const r2 = (n: number) => Math.round(n * 100) / 100;

export const WITWEN_RENTENWERT = AKTUELLER_RENTENWERT_2026;
/** Freibetrag für eigenes Einkommen im Monat, § 97 Abs. 2 SGB VI. */
export const WITWEN_FREIBETRAG = r2(26.4 * WITWEN_RENTENWERT);
/** Mehr Freibetrag je Kind mit Waisenrentenanspruch. */
export const WITWEN_FREIBETRAG_KIND = r2(5.6 * WITWEN_RENTENWERT);
export const WITWEN_ANRECHNUNG = 0.4;

export type WitwenrenteArt = "gross" | "grossAlt" | "klein";
export const WITWEN_FAKTOR: Record<WitwenrenteArt, number> = { gross: 0.55, grossAlt: 0.6, klein: 0.25 };

/** Alter, ab dem es die große Witwenrente auch ohne Kind oder Erwerbsminderung gibt. */
export function witwenAltersgrenze(todesjahr: number): { jahre: number; monate: number } {
  const plus =
    todesjahr < 2012 ? 0 : todesjahr <= 2023 ? todesjahr - 2011 : todesjahr >= 2029 ? 24 : 12 + 2 * (todesjahr - 2023);
  return { jahre: 45 + Math.floor(plus / 12), monate: plus % 12 };
}

/** Zuschlag für Kinder, die bis zum 3. Geburtstag erzogen wurden (Euro im Monat). */
export function witwenKinderzuschlag(art: WitwenrenteArt, kinder: number): number {
  if (art === "grossAlt") return 0;
  const monate = Math.max(0, Math.floor(kinder)) * 36;
  const ep = Math.min(monate, 36) * 0.101 + Math.max(0, monate - 36) * 0.0505;
  return r2(ep * WITWEN_FAKTOR[art] * WITWEN_RENTENWERT);
}

export interface WitwenrenteEingabe {
  /** Bruttorente des verstorbenen Partners im Monat. */
  renteVerstorben: number;
  art: WitwenrenteArt;
  /** Eigenes Einkommen im Monat nach den Pauschalabzügen des § 18b SGB IV. */
  einkommen: number;
  /** Kinder mit Anspruch auf Waisenrente, erhöhen den Freibetrag. */
  waisen: number;
  /** Kinder, die bis zum 3. Geburtstag erzogen wurden (Zuschlag § 78a). */
  erzogen: number;
}

export function witwenrenteRechnen(e: WitwenrenteEingabe) {
  const faktor = WITWEN_FAKTOR[e.art];
  const anteil = r2(Math.max(0, e.renteVerstorben) * faktor);
  const zuschlag = witwenKinderzuschlag(e.art, e.erzogen);
  const brutto = r2(anteil + zuschlag);
  const freibetrag = r2(WITWEN_FREIBETRAG + Math.max(0, e.waisen) * WITWEN_FREIBETRAG_KIND);
  const anrechnung = Math.min(brutto, r2(Math.max(0, e.einkommen - freibetrag) * WITWEN_ANRECHNUNG));
  return {
    faktor,
    sterbevierteljahr: Math.max(0, e.renteVerstorben),
    anteil,
    zuschlag,
    brutto,
    freibetrag,
    anrechnung,
    auszahlung: r2(brutto - anrechnung),
  };
}
