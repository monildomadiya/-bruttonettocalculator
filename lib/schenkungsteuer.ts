/**
 * Schenkungsteuer nach dem ErbStG (Stand 18.12.2026, unverändert seit 2009;
 * keine Reform für 2027 beschlossen, BVerfG-Entscheidung erwartet 2027).
 *
 * - Steuerklassen: § 15 ErbStG (bei Schenkung sind Eltern/Großeltern Klasse II)
 * - Persönliche Freibeträge: § 16 Abs. 1 ErbStG
 * - Steuersätze: § 19 Abs. 1, Härteausgleich § 19 Abs. 3
 * - Abrundung des steuerpflichtigen Erwerbs auf volle 100 €: § 10 Abs. 1 S. 6
 * - Zusammenrechnung früherer Erwerbe binnen 10 Jahren: § 14 Abs. 1
 * - Kleinbetragsgrenze 50 €: § 22
 */

export type Steuerklasse = 1 | 2 | 3;

export type Verhaeltnis =
  | "ehegatte"
  | "kind"
  | "enkel"
  | "enkelElternteilVerstorben"
  | "urenkel"
  | "eltern"
  | "geschwister"
  | "nichteNeffe"
  | "schwieger"
  | "geschieden"
  | "lebensgefaehrte"
  | "sonstige";

export const VERHAELTNISSE: Record<Verhaeltnis, { label: string; klasse: Steuerklasse; freibetrag: number }> = {
  ehegatte: { label: "Ehegatte / eingetragener Lebenspartner", klasse: 1, freibetrag: 500_000 },
  kind: { label: "Kind, Stief- oder Adoptivkind", klasse: 1, freibetrag: 400_000 },
  enkel: { label: "Enkel", klasse: 1, freibetrag: 200_000 },
  enkelElternteilVerstorben: { label: "Enkel (Elternteil verstorben)", klasse: 1, freibetrag: 400_000 },
  urenkel: { label: "Urenkel", klasse: 1, freibetrag: 100_000 },
  eltern: { label: "Eltern / Großeltern", klasse: 2, freibetrag: 20_000 },
  geschwister: { label: "Geschwister", klasse: 2, freibetrag: 20_000 },
  nichteNeffe: { label: "Nichte / Neffe", klasse: 2, freibetrag: 20_000 },
  schwieger: { label: "Schwiegerkind, Schwiegereltern, Stiefeltern", klasse: 2, freibetrag: 20_000 },
  geschieden: { label: "Geschiedener Ehegatte", klasse: 2, freibetrag: 20_000 },
  lebensgefaehrte: { label: "Unverheirateter Partner", klasse: 3, freibetrag: 20_000 },
  sonstige: { label: "Freunde, sonstige Personen", klasse: 3, freibetrag: 20_000 },
};

/** § 19 Abs. 1 ErbStG: Wertgrenze → Sätze in Steuerklasse I / II / III. */
export const STUFEN: { bis: number; satz: [number, number, number] }[] = [
  { bis: 75_000, satz: [0.07, 0.15, 0.3] },
  { bis: 300_000, satz: [0.11, 0.2, 0.3] },
  { bis: 600_000, satz: [0.15, 0.25, 0.3] },
  { bis: 6_000_000, satz: [0.19, 0.3, 0.3] },
  { bis: 13_000_000, satz: [0.23, 0.35, 0.5] },
  { bis: 26_000_000, satz: [0.27, 0.4, 0.5] },
  { bis: Infinity, satz: [0.3, 0.43, 0.5] },
];

export function steuersatz(erwerb: number, klasse: Steuerklasse): number {
  return STUFEN.find((s) => erwerb <= s.bis)!.satz[klasse - 1];
}

/**
 * Tarifsteuer auf den (bereits abgerundeten) steuerpflichtigen Erwerb, mit
 * Härteausgleich nach § 19 Abs. 3: Die Mehrsteuer gegenüber der Steuer an der
 * letztvorhergehenden Wertgrenze darf die Hälfte (Satz bis 30 %) bzw. drei
 * Viertel (Satz über 30 %) des übersteigenden Betrags nicht überschreiten.
 */
export function tarifsteuer(erwerb: number, klasse: Steuerklasse): { steuer: number; satz: number; haerteausgleich: boolean } {
  if (erwerb <= 0) return { steuer: 0, satz: 0, haerteausgleich: false };
  const i = STUFEN.findIndex((s) => erwerb <= s.bis);
  const satz = STUFEN[i].satz[klasse - 1];
  const normal = erwerb * satz;
  if (i === 0) return { steuer: Math.floor(normal), satz, haerteausgleich: false };
  const grenze = STUFEN[i - 1].bis;
  const steuerAnGrenze = grenze * STUFEN[i - 1].satz[klasse - 1];
  const deckung = (erwerb - grenze) * (satz <= 0.3 ? 0.5 : 0.75);
  const gekappt = steuerAnGrenze + deckung;
  return gekappt < normal
    ? { steuer: Math.floor(gekappt), satz, haerteausgleich: true }
    : { steuer: Math.floor(normal), satz, haerteausgleich: false };
}

export const abrunden100 = (x: number) => Math.max(0, Math.floor(x / 100) * 100);

export interface SchenkungEingabe {
  wert: number;
  verhaeltnis: Verhaeltnis;
  /** Schenkungen derselben Person an denselben Empfänger in den letzten 10 Jahren (Wert). */
  vorschenkungen?: number;
}

export interface SchenkungErgebnis {
  klasse: Steuerklasse;
  freibetrag: number;
  /** Rest des Freibetrags nach Vorschenkungen, der auf diese Schenkung entfällt. */
  freibetragGenutzt: number;
  steuerpflichtig: number;
  /** Steuerpflichtiger Erwerb inkl. Vorschenkungen (Summe 10 Jahre minus Freibetrag, abgerundet). */
  steuerpflichtigGesamt: number;
  satz: number;
  haerteausgleich: boolean;
  steuer: number;
  /** Fiktive Steuer auf die Vorschenkungen nach heutigem Recht (§ 14), abgezogen. */
  steuerVorerwerb: number;
  netto: number;
  /** Wie viel diese Person noch steuerfrei schenken könnte. */
  freiRest: number;
}

/**
 * Schenkungsteuer für eine Schenkung. Mit Vorschenkungen: Steuer auf die Summe
 * aller Erwerbe binnen 10 Jahren minus fiktive Steuer auf die Vorerwerbe
 * (vereinfachter § 14; die tatsächlich gezahlte, höhere Steuer bleibt außer Acht).
 */
export function schenkungsteuer(e: SchenkungEingabe): SchenkungErgebnis {
  const v = VERHAELTNISSE[e.verhaeltnis];
  const wert = Math.max(0, e.wert);
  const vor = Math.max(0, e.vorschenkungen ?? 0);

  const gesamtPflichtig = abrunden100(wert + vor - v.freibetrag);
  const vorPflichtig = abrunden100(vor - v.freibetrag);
  const tGesamt = tarifsteuer(gesamtPflichtig, v.klasse);
  const tVor = tarifsteuer(vorPflichtig, v.klasse);
  let steuer = Math.max(0, tGesamt.steuer - tVor.steuer);
  if (steuer <= 50) steuer = 0;

  return {
    klasse: v.klasse,
    freibetrag: v.freibetrag,
    freibetragGenutzt: Math.min(wert, Math.max(0, v.freibetrag - vor)),
    steuerpflichtig: Math.max(0, gesamtPflichtig - vorPflichtig),
    steuerpflichtigGesamt: gesamtPflichtig,
    satz: tGesamt.satz,
    haerteausgleich: tGesamt.haerteausgleich,
    steuer,
    steuerVorerwerb: tVor.steuer,
    netto: wert - steuer,
    freiRest: Math.max(0, v.freibetrag - vor - wert),
  };
}

// ─── Erbschaftsteuer ────────────────────────────────────────────────────────

/** Erbfallkostenpauschale § 10 Abs. 5 Nr. 3 ErbStG (seit 6.12.2024; einmal je Erbfall). */
export const ERBFALLKOSTEN_PAUSCHALE = 15_000;
/** Besonderer Versorgungsfreibetrag Ehegatte / Lebenspartner, § 17 Abs. 1 ErbStG. */
export const VERSORGUNG_EHEGATTE = 256_000;
/** § 17 Abs. 2 ErbStG: Kinder nach Alter (bis einschließlich … Jahre). */
export const VERSORGUNG_KIND: { bisAlter: number; betrag: number }[] = [
  { bisAlter: 5, betrag: 52_000 },
  { bisAlter: 10, betrag: 41_000 },
  { bisAlter: 15, betrag: 30_700 },
  { bisAlter: 20, betrag: 20_500 },
  { bisAlter: 26, betrag: 10_300 }, // bis zur Vollendung des 27. Lebensjahres
];

/** Steuerklasse und Freibetrag beim Erbe: Eltern/Großeltern Klasse I mit 100.000 € (§ 15, § 16 Abs. 1 Nr. 4). */
export function erbVerhaeltnis(v: Verhaeltnis): { klasse: Steuerklasse; freibetrag: number } {
  if (v === "eltern") return { klasse: 1, freibetrag: 100_000 };
  return { klasse: VERHAELTNISSE[v].klasse, freibetrag: VERHAELTNISSE[v].freibetrag };
}

export function versorgungsfreibetrag(v: Verhaeltnis, kindAlter: number, versorgungKapitalwert = 0): number {
  let basis = 0;
  if (v === "ehegatte") basis = VERSORGUNG_EHEGATTE;
  else if (v === "kind") basis = VERSORGUNG_KIND.find((s) => kindAlter <= s.bisAlter)?.betrag ?? 0;
  return Math.max(0, basis - Math.max(0, versorgungKapitalwert));
}

export interface ErbschaftEingabe {
  /** Wert des eigenen Erwerbs (Erbanteil oder Vermächtnis), vor Abzügen. */
  wert: number;
  verhaeltnis: Verhaeltnis;
  /** Anteil am Nachlass (0–1) für die anteilige Erbfallkostenpauschale. */
  anteil?: number;
  /** Tatsächliche Nachlassverbindlichkeiten (Schulden des Erblassers) auf den eigenen Anteil. */
  schulden?: number;
  /** Alter des Kindes beim Erbfall (für den Versorgungsfreibetrag). */
  kindAlter?: number;
  /** Kapitalwert nicht erbschaftsteuerpflichtiger Versorgungsbezüge (z. B. Witwen-/Waisenrente). */
  versorgungKapitalwert?: number;
  /** Schenkungen des Erblassers an den Erben in den letzten 10 Jahren (§ 14). */
  vorschenkungen?: number;
}

export interface ErbschaftErgebnis {
  klasse: Steuerklasse;
  freibetrag: number;
  versorgungsfreibetrag: number;
  pauschale: number;
  bereicherung: number;
  steuerpflichtigGesamt: number;
  satz: number;
  haerteausgleich: boolean;
  steuerVorerwerb: number;
  steuer: number;
  netto: number;
}

/**
 * Erbschaftsteuer für einen Erwerber. Abzüge: Nachlassverbindlichkeiten bzw.
 * die (anteilige) Erbfallkostenpauschale, persönlicher Freibetrag und
 * Versorgungsfreibetrag. Vorschenkungen binnen 10 Jahren nach § 14 wie bei der
 * Schenkung (fiktive Steuer nach heutigem Recht abgezogen; der Versorgungs-
 * freibetrag gilt nur für den Erwerb von Todes wegen).
 */
export function erbschaftsteuer(e: ErbschaftEingabe): ErbschaftErgebnis {
  const { klasse, freibetrag } = erbVerhaeltnis(e.verhaeltnis);
  const wert = Math.max(0, e.wert);
  const anteil = Math.min(1, Math.max(0, e.anteil ?? 1));
  const pauschale = Math.round(ERBFALLKOSTEN_PAUSCHALE * anteil);
  const bereicherung = Math.max(0, wert - Math.max(0, e.schulden ?? 0) - pauschale);
  const vor = Math.max(0, e.vorschenkungen ?? 0);
  const vf = versorgungsfreibetrag(e.verhaeltnis, e.kindAlter ?? 30, e.versorgungKapitalwert ?? 0);

  const gesamtPflichtig = abrunden100(bereicherung + vor - freibetrag - vf);
  const vorPflichtig = abrunden100(vor - freibetrag);
  const tGesamt = tarifsteuer(gesamtPflichtig, klasse);
  const tVor = tarifsteuer(vorPflichtig, klasse);
  let steuer = Math.max(0, tGesamt.steuer - tVor.steuer);
  if (steuer <= 50) steuer = 0;

  return {
    klasse,
    freibetrag,
    versorgungsfreibetrag: vf,
    pauschale,
    bereicherung,
    steuerpflichtigGesamt: gesamtPflichtig,
    satz: tGesamt.satz,
    haerteausgleich: tGesamt.haerteausgleich,
    steuerVorerwerb: tVor.steuer,
    steuer,
    netto: wert - steuer,
  };
}
