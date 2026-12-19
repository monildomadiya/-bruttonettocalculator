/**
 * Witwen-/Witwerpension Österreich (§ 264 ASVG), Stand 19.12.2026.
 *
 * Gesetzestext gelesen am 19.12.2026 (jusline.at, § 264 ASVG idgF):
 * - Abs. 2: Anteil = Berechnungsgrundlage der Witwe in % der Berechnungs-
 *   grundlage des Verstorbenen. Bei 100 % beträgt der Hundertsatz 40; je
 *   Prozentpunkt unter/über 100 plus/minus 0,3; begrenzt auf 0 bis 60.
 *   Teile von Prozentpunkten verhältnismäßig.
 * - Abs. 3/4: Berechnungsgrundlage = Einkommen (Abs. 5) der letzten zwei
 *   Kalenderjahre vor dem Tod / 24 (Verstorbener: wahlweise vier Jahre / 48,
 *   wenn das Einkommen wegen Krankheit/Arbeitslosigkeit gesunken ist und das
 *   günstiger ist — nicht modelliert, Hinweis auf der Seite).
 * - Abs. 6: Liegt eigenes Einkommen + Witwenpension unter dem Grenzbetrag,
 *   wird der Hundertsatz so weit erhöht, dass die Summe den Grenzbetrag
 *   erreicht — höchstens bis 60. Ist die 60-%-Pension höher als der
 *   Grenzbetrag, tritt sie an dessen Stelle (Satz 3).
 * - Abs. 6a: Übersteigt eigenes Einkommen + Witwenpension im Monat das
 *   60-fache der Höchstbeitragsgrundlage 2012, wird die Witwenpension um den
 *   Überhang gekürzt (bis 0).
 *
 * Beträge laut PVA-Seite „Witwen- und Witwerpension“ (Stand 15.10.2026):
 * Grenzbetrag Abs. 6 = 2.616,70 € (2026), Leistungsobergrenze Abs. 6a =
 * 8.460,00 € monatlich. Den Grenzbetrag 2027 (2.616,70 € × Anpassungsfaktor)
 * hatte am 19.12.2026 weder die PVA noch das RIS veröffentlicht — bewusst
 * NICHT abgeleitet, weil der Faktor 2027 durch § 823 ASVG überlagert wird.
 * WARTUNG: Sobald die PVA den Wert 2027 nennt, `grenzbetrag2027` setzen.
 *
 * Befristung (§ 258 Abs. 2/3 ASVG, Darstellung der PVA): siehe `befristung`.
 */

export const WITWENPENSION_AT = {
  grenzbetrag2026: 2616.7,
  /** Noch nicht veröffentlicht — null, bis die PVA ihn nennt. */
  grenzbetrag2027: null as number | null,
  obergrenze: 8460,
  befristetMonate: 30,
  quellePva: "https://www.pv.at/cdscontent/?contentid=10007.707735&portal=pvaportal",
  quelleGesetz: "https://www.jusline.at/gesetz/asvg/paragraf/264",
} as const;

const r2 = (n: number) => Math.round(n * 100) / 100;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Hundertsatz nach § 264 Abs. 2 aus dem Anteil (in Prozent). */
export function basisProzentsatz(anteilProzent: number): number {
  return clamp(40 + 0.3 * (100 - anteilProzent), 0, 60);
}

export interface EingabeWitwenpensionAT {
  /** Pension des/der Verstorbenen brutto im Monat (laufende Pension, 14×). */
  pensionVerstorben: number;
  /** Einkommen des/der Verstorbenen in den zwei Kalenderjahren vor dem Tod, gesamt. */
  einkommenVerstorben2J: number;
  /** Einkommen des/der Hinterbliebenen in denselben zwei Kalenderjahren, gesamt. */
  einkommenWitwe2J: number;
  /** Aktuelles eigenes Bruttoeinkommen der Witwe im Monat (Lohn, eigene Pension …). */
  eigenesEinkommenMonat: number;
  /** Grenzbetrag für die Erhöhung; Standard: Wert 2026. */
  grenzbetrag?: number;
}

export interface ErgebnisWitwenpensionAT {
  bgVerstorben: number;
  bgWitwe: number;
  /** Anteil der Witwe an der Berechnungsgrundlage des Verstorbenen, in %. */
  anteil: number;
  basisProzent: number;
  basisPension: number;
  /** Nach Erhöhung (Abs. 6) und ggf. Kürzung (Abs. 6a). */
  endProzent: number;
  pension: number;
  erhoehung: number;
  kuerzung: number;
  /** Erhöhung greift, weil eigenes Einkommen + Pension unter dem Grenzbetrag lag. */
  erhoeht: boolean;
  gekuerzt: boolean;
  gesamtMonat: number;
}

export function berechneWitwenpensionAT(e: EingabeWitwenpensionAT): ErgebnisWitwenpensionAT {
  const P = Math.max(0, e.pensionVerstorben);
  const bgV = Math.max(0, e.einkommenVerstorben2J) / 24;
  const bgW = Math.max(0, e.einkommenWitwe2J) / 24;
  // Hatte der Verstorbene kein Einkommen, ist der Anteil rechnerisch unendlich (→ 0 %),
  // außer beide hatten keines: dann gleiches Einkommen (Anteil 100 %).
  const anteil = bgV > 0 ? (bgW / bgV) * 100 : bgW > 0 ? Infinity : 100;
  const basisProzent = basisProzentsatz(anteil);
  const basisPension = r2((P * basisProzent) / 100);

  const eigen = Math.max(0, e.eigenesEinkommenMonat);
  const grenz = e.grenzbetrag ?? WITWENPENSION_AT.grenzbetrag2026;
  const max60 = r2(P * 0.6);

  // Abs. 6 Satz 3: Übersteigt die 60-%-Pension den Grenzbetrag, tritt sie an dessen Stelle.
  const schwelle = Math.max(grenz, max60);
  let pension = basisPension;
  let erhoeht = false;
  if (eigen + basisPension < schwelle && basisPension < max60) {
    pension = Math.min(max60, Math.max(basisPension, r2(schwelle - eigen)));
    erhoeht = pension > basisPension;
  }
  const erhoehung = r2(pension - basisPension);

  let kuerzung = 0;
  const ueber = eigen + pension - WITWENPENSION_AT.obergrenze;
  if (ueber > 0) {
    kuerzung = r2(Math.min(pension, ueber));
    pension = r2(pension - kuerzung);
  }

  return {
    bgVerstorben: r2(bgV),
    bgWitwe: r2(bgW),
    anteil: Number.isFinite(anteil) ? r2(anteil) : Infinity,
    basisProzent: r2(basisProzent),
    basisPension,
    endProzent: P > 0 ? r2((pension / P) * 100) : 0,
    pension,
    erhoehung,
    kuerzung,
    erhoeht,
    gekuerzt: kuerzung > 0,
    gesamtMonat: r2(eigen + pension),
  };
}

/* ── Befristet oder unbefristet (§ 258 ASVG, Fallgruppen der PVA) ─────────── */

export type StatusBeiHeirat = "aktiv" | "inPension" | "ueberRegelalter";

export interface EingabeBefristungAT {
  /** Alter der Witwe/des Witwers beim Tod. */
  alterWitwe: number;
  /** Ehedauer in Jahren. */
  ehedauer: number;
  /** Status des/der Verstorbenen bei der Eheschließung. */
  statusBeiHeirat: StatusBeiHeirat;
  /** Altersunterschied der Ehepartner in Jahren. */
  altersunterschied: number;
  /** Kind aus der Ehe, Schwangerschaft, waisenpensionsberechtigtes Kind im Haushalt oder Wiederverheiratung. */
  ausnahme: boolean;
}

export interface ErgebnisBefristungAT {
  befristet: boolean;
  /** Mindestehedauer, ab der die Pension unbefristet wäre (null = keine). */
  mindestEhedauer: number | null;
  grund: string;
}

export function befristung(e: EingabeBefristungAT): ErgebnisBefristungAT {
  if (e.ausnahme) {
    return { befristet: false, mindestEhedauer: null, grund: "Ausnahme (Kind aus der Ehe, Schwangerschaft, waisenpensionsberechtigtes Kind im Haushalt oder Wiederverheiratung) — die Befristung gilt nicht." };
  }
  let mindest: number | null = null;
  let fall = "";
  if (e.alterWitwe < 35) {
    mindest = 10;
    fall = "Sie waren beim Tod jünger als 35";
  } else if (e.statusBeiHeirat === "inPension") {
    mindest = e.altersunterschied > 25 ? 10 : e.altersunterschied > 20 ? 5 : 3;
    fall = `Ihr Ehepartner war bei der Heirat schon in Pension (Altersunterschied ${e.altersunterschied} Jahre)`;
  } else if (e.statusBeiHeirat === "ueberRegelalter") {
    mindest = 2;
    fall = "Ihr Ehepartner hatte bei der Heirat das Regelpensionsalter schon überschritten";
  }
  if (mindest === null) {
    return { befristet: false, mindestEhedauer: null, grund: "Keine der Fallgruppen für eine Befristung trifft zu." };
  }
  const befristet = e.ehedauer < mindest;
  return {
    befristet,
    mindestEhedauer: mindest,
    grund: `${fall}: Unbefristet ab ${mindest} Jahren Ehe — bei Ihnen ${e.ehedauer} Jahre.`,
  };
}
