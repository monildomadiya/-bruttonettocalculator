/**
 * Schenkung in Österreich, Stand 18.12.2026: Schenkungssteuer gibt es seit
 * 1.8.2008 nicht mehr. Kosten entstehen bei Immobilien:
 * - Grunderwerbsteuer § 7 GrEStG (Fassung ab 1.1.2026, jusline/BMF geprüft):
 *   unentgeltlich (Gegenleistung ≤ 30 % des Grundstückswerts) Stufentarif
 *   0,5 % bis 250.000 €, 2 % für die nächsten 150.000 €, darüber 3,5 %;
 *   teilentgeltlich (30–70 %) der entgeltliche Teil mit 3,5 %, der Rest im
 *   Stufentarif; entgeltlich (> 70 %) 3,5 %. Im Familienkreis (§ 26a Abs. 1
 *   Z 1 GGG) gilt jeder Erwerb als unentgeltlich. Erwerbe von derselben
 *   Person in den letzten 5 Jahren werden zusammengerechnet.
 * - Eintragungsgebühr 1,1 % (GGG TP 9 lit. b Z 1); im Familienkreis vom
 *   dreifachen Einheitswert, höchstens 30 % des Werts (§ 26a GGG). Die
 *   befristete Befreiung (§ 25a GGG) ist am 30.6.2026 ausgelaufen.
 * - Schenkungsmeldung § 121a BAO (auch Fassung ab 1.1.2027 unverändert):
 *   Angehörige über 50.000 € in einem Jahr, andere über 15.000 € in fünf
 *   Jahren; binnen drei Monaten; Grundstücke ausgenommen.
 */

export const SCHENKUNG_AT = {
  stufen: [
    { bis: 250_000, satz: 0.005 },
    { bis: 400_000, satz: 0.02 },
    { bis: Infinity, satz: 0.035 },
  ],
  satzEntgeltlich: 0.035,
  grenzeUnentgeltlich: 0.3,
  grenzeEntgeltlich: 0.7,
  eintragung: 0.011,
  eintragungFamilieMaxQuote: 0.3,
  meldegrenzeAngehoerige: 50_000,
  meldegrenzeAndere: 15_000,
  gelegenheitsgeschenk: 1_000,
} as const;

export type Verhaeltnis = "familie" | "andere";
export type Art = "immobilie" | "geld";

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Stufentarif auf den (unentgeltlichen) Grundstückswert. */
export function stufentarif(wert: number): number {
  let steuer = 0;
  let unten = 0;
  for (const s of SCHENKUNG_AT.stufen) {
    if (wert <= unten) break;
    steuer += (Math.min(wert, s.bis) - unten) * s.satz;
    unten = s.bis;
  }
  return r2(steuer);
}

export interface ImmobilieEingabe {
  /** Grundstückswert nach der Grundstückswertverordnung (oft unter dem Verkehrswert). */
  grundstueckswert: number;
  /** Verkehrswert für die Eintragungsgebühr; ohne Angabe = Grundstückswert. */
  verkehrswert?: number;
  verhaeltnis: Verhaeltnis;
  /** Gegenleistung, z. B. übernommener Kredit; Wohnrecht hier nicht berücksichtigt. */
  gegenleistung?: number;
  /** Grundstückswerte früherer Schenkungen derselben Person in den letzten 5 Jahren. */
  vorerwerbe5J?: number;
  /** Einheitswert; ohne Angabe Obergrenze 30 % des Werts. */
  einheitswert?: number;
}

export interface ImmobilieErgebnis {
  art: "unentgeltlich" | "teilentgeltlich" | "entgeltlich";
  quoteGegenleistung: number;
  unentgeltlicherTeil: number;
  entgeltlicherTeil: number;
  grestStufen: number;
  grestEntgeltlich: number;
  grest: number;
  grestOhneZusammenrechnung: number;
  eintragungBasis: number;
  eintragungBasisIstObergrenze: boolean;
  eintragung: number;
  gesamt: number;
  /** Zum Vergleich: Kauf zum gleichen Wert (3,5 % + 1,1 %). */
  kaufVergleich: number;
}

export function immobilieSchenken(e: ImmobilieEingabe): ImmobilieErgebnis {
  const gw = Math.max(0, e.grundstueckswert);
  const vw = Math.max(0, e.verkehrswert ?? gw);
  const gl = Math.min(Math.max(0, e.gegenleistung ?? 0), Math.max(gw, vw));
  const quote = gw > 0 ? gl / gw : 0;
  const familie = e.verhaeltnis === "familie";

  let art: ImmobilieErgebnis["art"];
  if (familie || quote <= SCHENKUNG_AT.grenzeUnentgeltlich) art = "unentgeltlich";
  else if (quote <= SCHENKUNG_AT.grenzeEntgeltlich) art = "teilentgeltlich";
  else art = "entgeltlich";

  const entgeltlicherTeil = art === "unentgeltlich" ? 0 : art === "entgeltlich" ? Math.max(gl, gw) : gl;
  const unentgeltlicherTeil = art === "entgeltlich" ? 0 : Math.max(0, gw - entgeltlicherTeil);
  const vor = Math.max(0, e.vorerwerbe5J ?? 0);
  const grestStufen = unentgeltlicherTeil > 0 ? r2(stufentarif(vor + unentgeltlicherTeil) - stufentarif(vor)) : 0;
  const grestEntgeltlich = r2(entgeltlicherTeil * SCHENKUNG_AT.satzEntgeltlich);
  const grest = r2(grestStufen + grestEntgeltlich);
  const grestOhneZusammenrechnung = r2(stufentarif(unentgeltlicherTeil) + grestEntgeltlich);

  let eintragungBasis = vw;
  let obergrenze = false;
  if (familie) {
    const cap = vw * SCHENKUNG_AT.eintragungFamilieMaxQuote;
    if (e.einheitswert && e.einheitswert > 0) eintragungBasis = Math.min(3 * e.einheitswert, cap);
    else {
      eintragungBasis = cap;
      obergrenze = true;
    }
  }
  const eintragung = r2(eintragungBasis * SCHENKUNG_AT.eintragung);

  return {
    art,
    quoteGegenleistung: quote,
    unentgeltlicherTeil: r2(unentgeltlicherTeil),
    entgeltlicherTeil: r2(entgeltlicherTeil),
    grestStufen,
    grestEntgeltlich,
    grest,
    grestOhneZusammenrechnung,
    eintragungBasis: r2(eintragungBasis),
    eintragungBasisIstObergrenze: obergrenze,
    eintragung,
    gesamt: r2(grest + eintragung),
    kaufVergleich: r2(Math.max(gw, vw) * SCHENKUNG_AT.satzEntgeltlich + vw * SCHENKUNG_AT.eintragung),
  };
}

export interface MeldungEingabe {
  wert: number;
  /** Angehörige im Sinne des § 25 BAO. */
  angehoerige: boolean;
  /** Frühere Schenkungen derselben Person: Angehörige im letzten Jahr, sonst in den letzten 5 Jahren. */
  vorschenkungen?: number;
  gelegenheitsgeschenk?: boolean;
}

export function schenkungsmeldung(e: MeldungEingabe) {
  const grenze = e.angehoerige ? SCHENKUNG_AT.meldegrenzeAngehoerige : SCHENKUNG_AT.meldegrenzeAndere;
  const summe = Math.max(0, e.wert) + Math.max(0, e.vorschenkungen ?? 0);
  const gelegenheit = !!e.gelegenheitsgeschenk && e.wert <= SCHENKUNG_AT.gelegenheitsgeschenk;
  return {
    grenze,
    zeitraum: e.angehoerige ? "einem Jahr" : "fünf Jahren",
    summe,
    meldepflichtig: !gelegenheit && summe > grenze,
    rest: Math.max(0, grenze - summe),
  };
}
