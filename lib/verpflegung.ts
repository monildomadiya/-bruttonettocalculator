/**
 * Verpflegungsmehraufwand (§ 9 Abs. 4a EStG) und Sachbezugswerte für
 * Verpflegung und Unterkunft (§ 2 SvEV).
 *
 * Quellen, gelesen am 19.12.2026:
 *  - § 9 Abs. 4a EStG (gesetze-im-internet.de/estg/__9.html): 28 € für 24 h,
 *    14 € für An-/Abreisetag und für > 8 h ohne Übernachtung; Kürzung bei
 *    gestellter Mahlzeit um 20 % (Frühstück) bzw. 40 % (Mittag/Abend) von 28 €,
 *    höchstens bis 0; Zuzahlung mindert die Kürzung; Dreimonatsfrist,
 *    Neubeginn nach mindestens 4 Wochen Unterbrechung. Für 2027 keine
 *    Änderung (auch nicht im Regierungsentwurf EStRefG, BT-Drs. 21/8235).
 *  - § 2 SvEV, Fassung 2026: Verpflegung 345 € (71/137/137), Unterkunft 285 €,
 *    Wohnung 5,01 / 4,10 €/m²; Abschläge Unterkunft Abs. 3.
 *  - 17. Verordnung zur Änderung der SvEV, BR-Drs. 503/26 (Bundesrat
 *    zugestimmt 16.10.2026, BGBl. 2026 I Nr. 324): ab 1.1.2027 Verpflegung
 *    355 € (73/141/141), Unterkunft 289 €, Wohnung 5,08 / 4,15 €/m².
 *  - Mahlzeit-Tageswert = Monatswert ÷ 30 (§ 2 Abs. 6 SvEV), 2026 also
 *    2,37 / 4,57 €, 2027 2,43 / 4,70 €.
 */

export type Jahr = 2026 | 2027;

export const VERPFLEGUNGSPAUSCHALE = { voll: 28, teil: 14 } as const;
/** Kürzungssätze, bezogen auf die Pauschale für einen vollen Kalendertag. */
export const KUERZUNG = { fruehstueck: 0.2, mittag: 0.4, abend: 0.4 } as const;

export const SACHBEZUG: Record<Jahr, {
  fruehstueck: number;
  mittag: number;
  abend: number;
  unterkunft: number;
  wohnungQm: number;
  wohnungQmEinfach: number;
}> = {
  2026: { fruehstueck: 71, mittag: 137, abend: 137, unterkunft: 285, wohnungQm: 5.01, wohnungQmEinfach: 4.1 },
  2027: { fruehstueck: 73, mittag: 141, abend: 141, unterkunft: 289, wohnungQm: 5.08, wohnungQmEinfach: 4.15 },
};

/** R 8.1 Abs. 7 LStR: Essenmarke bis Sachbezugswert + 3,10 € mit dem Sachbezugswert bewertet. */
export const ESSENMARKE_AUFSCHLAG = 3.1;

const r2 = (n: number) => Math.round(n * 100) / 100;

export function verpflegungMonat(jahr: Jahr): number {
  const s = SACHBEZUG[jahr];
  return s.fruehstueck + s.mittag + s.abend;
}

/** Kalendertäglicher Sachbezugswert einer Mahlzeit (1/30 des Monatswerts). */
export function mahlzeitTag(jahr: Jahr, art: "fruehstueck" | "mittag" | "abend"): number {
  return r2(SACHBEZUG[jahr][art] / 30);
}

export function essenmarkeHoechstwert(jahr: Jahr): number {
  return r2(mahlzeitTag(jahr, "mittag") + ESSENMARKE_AUFSCHLAG);
}

/** Unterkunft nach § 2 Abs. 3 SvEV. */
export function unterkunftWert(input: {
  jahr: Jahr;
  haushaltOderGemeinschaft?: boolean;
  jugendlichOderAzubi?: boolean;
  belegung?: 1 | 2 | 3 | 4;
}): number {
  let abschlag = 0;
  if (input.haushaltOderGemeinschaft) abschlag += 0.15;
  if (input.jugendlichOderAzubi) abschlag += 0.15;
  const b = input.belegung ?? 1;
  abschlag += b === 2 ? 0.4 : b === 3 ? 0.5 : b >= 4 ? 0.6 : 0;
  return r2(SACHBEZUG[input.jahr].unterkunft * Math.max(0, 1 - abschlag));
}

export type Tagesart = "unter8" | "ueber8" | "anreise" | "abreise" | "voll";

export interface ReiseTag {
  art: Tagesart;
  fruehstueck?: boolean;
  mittag?: boolean;
  abend?: boolean;
  /** Eigene Zuzahlung des Arbeitnehmers für gestellte Mahlzeiten an diesem Tag. */
  zuzahlung?: number;
}

export function pauschaleFuer(art: Tagesart): number {
  if (art === "voll") return VERPFLEGUNGSPAUSCHALE.voll;
  if (art === "unter8") return 0;
  return VERPFLEGUNGSPAUSCHALE.teil;
}

export interface TagErgebnis extends ReiseTag {
  pauschale: number;
  kuerzung: number;
  betrag: number;
}

export interface VerpflegungErgebnis {
  tage: TagErgebnis[];
  pauschalen: number;
  kuerzungen: number;
  /** Abziehbarer bzw. steuerfrei erstattbarer Verpflegungsmehraufwand. */
  summe: number;
  /** Dreimonatsfrist überschritten → kein Anspruch. */
  dreimonatsfrist: boolean;
  /** Steuerfreie Erstattung durch den Arbeitgeber (§ 3 Nr. 16 EStG). */
  erstattungSteuerfrei: number;
  /** Mit 25 % pauschal versteuerbar bis zum Doppelten der ungekürzten Pauschalen (§ 40 Abs. 2 Satz 1 Nr. 4 EStG). */
  erstattungPauschal: number;
  /** Rest: normaler steuerpflichtiger Arbeitslohn. */
  erstattungSteuerpflichtig: number;
  /** Was als Werbungskosten in die Steuererklärung kann. */
  werbungskosten: number;
}

export function berechneVerpflegung(input: {
  tage: ReiseTag[];
  dreimonatsfristUeberschritten?: boolean;
  erstattungArbeitgeber?: number;
}): VerpflegungErgebnis {
  const frist = !!input.dreimonatsfristUeberschritten;
  const voll = VERPFLEGUNGSPAUSCHALE.voll;
  const tage = input.tage.map((t) => {
    const pauschale = frist ? 0 : pauschaleFuer(t.art);
    const roh =
      (t.fruehstueck ? KUERZUNG.fruehstueck * voll : 0) +
      (t.mittag ? KUERZUNG.mittag * voll : 0) +
      (t.abend ? KUERZUNG.abend * voll : 0);
    // § 9 Abs. 4a Satz 10: Zuzahlung mindert den Kürzungsbetrag; Satz 8: höchstens bis zur Pauschale.
    const kuerzung = r2(Math.min(pauschale, Math.max(0, roh - Math.max(0, t.zuzahlung ?? 0))));
    return { ...t, pauschale, kuerzung, betrag: r2(pauschale - kuerzung) };
  });
  const pauschalen = r2(tage.reduce((s, t) => s + t.pauschale, 0));
  const kuerzungen = r2(tage.reduce((s, t) => s + t.kuerzung, 0));
  const summe = r2(pauschalen - kuerzungen);
  const erst = Math.max(0, input.erstattungArbeitgeber ?? 0);
  const erstattungSteuerfrei = r2(Math.min(erst, summe));
  // § 40 Abs. 2 Satz 1 Nr. 4: pauschal 25 %, soweit die Vergütung die UNGEKÜRZTEN Pauschalen um höchstens
  // 100 % übersteigt; auch der nicht vorgenommene Kürzungsbetrag ist pauschalierbar (BMF 25.11.2020, Rz. 58).
  const erstattungPauschal = r2(Math.max(0, Math.min(erst, 2 * pauschalen) - erstattungSteuerfrei));
  const erstattungSteuerpflichtig = r2(erst - erstattungSteuerfrei - erstattungPauschal);
  return {
    tage,
    pauschalen,
    kuerzungen,
    summe,
    dreimonatsfrist: frist,
    erstattungSteuerfrei,
    erstattungPauschal,
    erstattungSteuerpflichtig,
    werbungskosten: r2(summe - erstattungSteuerfrei),
  };
}

/** Typische Reise: n Übernachtungen → Anreise, n−1 volle Tage, Abreise; Frühstück im Hotel optional. */
export function reiseTage(uebernachtungen: number, hotelFruehstueck: boolean): ReiseTag[] {
  const n = Math.max(0, Math.floor(uebernachtungen));
  if (n === 0) return [{ art: "ueber8" }];
  const tage: ReiseTag[] = [{ art: "anreise" }];
  for (let i = 1; i < n; i++) tage.push({ art: "voll", fruehstueck: hotelFruehstueck });
  tage.push({ art: "abreise", fruehstueck: hotelFruehstueck });
  return tage;
}
