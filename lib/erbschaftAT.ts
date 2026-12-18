/**
 * Erbschaft in Österreich, Stand 18.12.2026 (Normtexte über jusline geprüft):
 * - Keine Erbschaftssteuer seit 1.8.2008.
 * - Gesetzliche Erbfolge ABGB: Ehegatte/eingetragener Partner neben Kindern
 *   1/3, neben Eltern 2/3 (Anteil eines vorverstorbenen Elternteils fällt dem
 *   Ehegatten zu), sonst alles (§ 744). Kinder zu gleichen Teilen (§ 732).
 *   Zweite Linie: Eltern je 1/2, für einen vorverstorbenen Elternteil dessen
 *   Nachkommen (§ 735, hier: gemeinsame Geschwister). Lebensgefährte nur,
 *   wenn kein gesetzlicher Erbe da ist (§ 748).
 * - Pflichtteil: Nachkommen und Ehegatte, die Hälfte des gesetzlichen
 *   Erbteils (§§ 757, 759). Eltern seit 2017 nicht mehr.
 * - Grunderwerbsteuer: Erwerb von Todes wegen ist unentgeltlich → Stufentarif
 *   je Erwerber auf seinen Anteil am Grundstückswert (§ 7 GrEStG); befreit
 *   der Erwerb des Hauptwohnsitzes durch Ehegatten/Partner, soweit die
 *   Wohnnutzfläche 150 m² nicht übersteigt (§ 3 Abs. 1 Z 7a; darüber anteilig).
 * - Eintragungsgebühr 1,1 %; Familienkreis vom dreifachen Einheitswert,
 *   höchstens 30 % des Werts (§ 26a GGG).
 */
import { stufentarif, SCHENKUNG_AT } from "@/lib/schenkungAT";

export interface Familie {
  ehegatte: boolean;
  kinder: number;
  /** Lebende Elternteile (0–2); nur relevant ohne Kinder. */
  eltern: 0 | 1 | 2;
  /** Gemeinsame Geschwister; nur relevant ohne Kinder. */
  geschwister: number;
  lebensgefaehrte?: boolean;
}

export type Rolle = "ehegatte" | "kind" | "elternteil" | "geschwister" | "lebensgefaehrte";

export interface Erbe {
  rolle: Rolle;
  label: string;
  anteil: number;
  pflichtteil: number;
  familienkreis: boolean;
}

export function gesetzlicheErbfolge(f: Familie): { erben: Erbe[]; hinweis: string | null } {
  const erben: Erbe[] = [];
  const kinder = Math.max(0, Math.floor(f.kinder));
  const geschw = Math.max(0, Math.floor(f.geschwister));
  const add = (rolle: Rolle, label: string, anteil: number, pflicht: boolean, familienkreis = true) =>
    anteil > 0 && erben.push({ rolle, label, anteil, pflichtteil: pflicht ? anteil / 2 : 0, familienkreis });

  if (kinder > 0) {
    const rest = f.ehegatte ? 2 / 3 : 1;
    if (f.ehegatte) add("ehegatte", "Ehegatte/Partner", 1 / 3, true);
    for (let i = 1; i <= kinder; i++) add("kind", kinder > 1 ? `Kind ${i}` : "Kind", rest / kinder, true);
    return { erben, hinweis: null };
  }
  if (f.eltern > 0) {
    if (f.ehegatte) {
      // 2/3 + Anteil eines vorverstorbenen Elternteils (je 1/6)
      add("ehegatte", "Ehegatte/Partner", f.eltern === 2 ? 2 / 3 : 5 / 6, true);
      for (let i = 1; i <= f.eltern; i++) add("elternteil", f.eltern > 1 ? `Elternteil ${i}` : "Elternteil", 1 / 6, false);
      return { erben, hinweis: null };
    }
    if (f.eltern === 2) {
      add("elternteil", "Elternteil 1", 1 / 2, false);
      add("elternteil", "Elternteil 2", 1 / 2, false);
      return { erben, hinweis: null };
    }
    // ein Elternteil lebt: die andere Hälfte erben dessen Nachkommen, sonst der lebende Elternteil
    if (geschw > 0) {
      add("elternteil", "Elternteil", 1 / 2, false);
      for (let i = 1; i <= geschw; i++) add("geschwister", geschw > 1 ? `Geschwister ${i}` : "Geschwister", 1 / 2 / geschw, false);
    } else add("elternteil", "Elternteil", 1, false);
    return { erben, hinweis: null };
  }
  if (f.ehegatte) {
    add("ehegatte", "Ehegatte/Partner", 1, true);
    return { erben, hinweis: null };
  }
  if (geschw > 0) {
    for (let i = 1; i <= geschw; i++) add("geschwister", geschw > 1 ? `Geschwister ${i}` : "Geschwister", 1 / geschw, false);
    return { erben, hinweis: null };
  }
  if (f.lebensgefaehrte) {
    add("lebensgefaehrte", "Lebensgefährte/in", 1, false, true);
    return { erben, hinweis: "Nur wenn es keine gesetzlichen Erben gibt (auch keine Großeltern, Onkel, Tanten) und Sie mindestens drei Jahre zusammengelebt haben." };
  }
  return { erben, hinweis: "Ohne Ehegatten, Kinder, Eltern und Geschwister erben Großeltern und deren Nachkommen (Onkel, Tanten, Cousins). Das bildet dieser Rechner nicht ab." };
}

export interface ImmobilieErbe {
  grundstueckswert: number;
  verkehrswert?: number;
  einheitswert?: number;
  /** Hauptwohnsitz des überlebenden Ehegatten/Partners beim Tod. */
  hauptwohnsitzEhegatte?: boolean;
  wohnflaeche?: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function immobilienkostenErbe(anteil: number, e: ImmobilieErbe, erbe: Pick<Erbe, "rolle" | "familienkreis">) {
  const gw = Math.max(0, e.grundstueckswert) * anteil;
  const vw = Math.max(0, e.verkehrswert ?? e.grundstueckswert) * anteil;
  let befreitQuote = 0;
  if (erbe.rolle === "ehegatte" && e.hauptwohnsitzEhegatte) {
    const fl = e.wohnflaeche ?? 0;
    befreitQuote = fl > 150 ? 150 / fl : 1;
  }
  const steuerpflichtig = gw * (1 - befreitQuote);
  const grest = stufentarif(steuerpflichtig);
  let basis = vw;
  let obergrenze = false;
  if (erbe.familienkreis) {
    const cap = vw * SCHENKUNG_AT.eintragungFamilieMaxQuote;
    if (e.einheitswert && e.einheitswert > 0) basis = Math.min(3 * e.einheitswert * anteil, cap);
    else {
      basis = cap;
      obergrenze = true;
    }
  }
  const eintragung = r2(basis * SCHENKUNG_AT.eintragung);
  return { wertAnteil: r2(gw), befreitQuote, steuerpflichtig: r2(steuerpflichtig), grest, eintragungBasis: r2(basis), obergrenze, eintragung, gesamt: r2(grest + eintragung) };
}

/** Bruch als Text (1/3, 5/6 …) für Anteile mit Nenner bis 120. */
export function bruch(x: number): string {
  if (x >= 0.99999) return "1/1";
  for (let n = 2; n <= 120; n++) {
    const z = Math.round(x * n);
    if (Math.abs(z / n - x) < 1e-9) {
      const g = ggt(z, n);
      return `${z / g}/${n / g}`;
    }
  }
  return `${Math.round(x * 1000) / 10} %`;
}
function ggt(a: number, b: number): number {
  return b ? ggt(b, a % b) : a;
}
