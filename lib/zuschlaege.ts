/**
 * Steuer- und beitragsfreie Zuschläge für Sonntags-, Feiertags- und
 * Nachtarbeit (§ 3b EStG, § 1 Abs. 1 Satz 1 Nr. 1 SvEV).
 *
 * Quellen, gelesen am 19.12.2026:
 *  - § 3b EStG (gesetze-im-internet.de/estg/__3b.html): Sätze 25/40/50/125/150 %,
 *    Grundlohn höchstens 50 €/Std., Nacht 20–6 Uhr, 0–4-Uhr-Regel bei Beginn vor 0 Uhr.
 *  - R 3b LStR: Grundlohn = laufender Lohn ÷ (4,35 × Wochenstunden) bei
 *    Monatslohn (Abs. 2 Nr. 3); Nacht- und Sonntags-/Feiertagszuschlag werden
 *    zusammengerechnet (Abs. 3); Sonntag, der zugleich Feiertag ist → nur der
 *    Feiertagssatz (Abs. 4).
 *  - § 1 Abs. 1 Satz 1 Nr. 1 SvEV: beitragsfrei nur, soweit das Entgelt, auf
 *    dem der Zuschlag berechnet wird, höchstens 25 €/Std. beträgt.
 *  - Regierungsentwurf EStRefG 2027, BT-Drs. 21/8235, Art. 1 Nr. 1 und Art. 6:
 *    ab 2027 Grundlohngrenze für Sonntags-/Feiertagsarbeit 75 € (Nacht bleibt
 *    50 €); tarifvertraglich geregelte Sonntags-/Feiertagszuschläge auch in
 *    der SV bis dorthin beitragsfrei, sonst und für Nacht weiter 25 €.
 *    NICHT beschlossen (keine Abstimmung 2026) — nur als Szenario.
 */
import { calculateNetto, type Steuerklasse, type Szenario } from "@/lib/taxCalculator";

export type ZuschlagArt = "nacht" | "nacht04" | "sonntag" | "feiertag" | "hochfeiertag";
export type ZuschlagRecht = "geltend" | "2027entwurf";

export const ZUSCHLAG_ARTEN: {
  key: ZuschlagArt;
  label: string;
  hinweis: string;
  maxSatz: number;
  typ: "nacht" | "sonnFeiertag";
}[] = [
  { key: "nacht", label: "Nachtarbeit 20–6 Uhr", hinweis: "alle Nachtstunden außer denen der 40-%-Zeile", maxSatz: 0.25, typ: "nacht" },
  { key: "nacht04", label: "Nachtarbeit 0–4 Uhr, Schicht vor 0 Uhr begonnen", hinweis: "diese Stunden nicht zusätzlich in der 25-%-Zeile", maxSatz: 0.4, typ: "nacht" },
  { key: "sonntag", label: "Sonntagsarbeit", hinweis: "0–24 Uhr; bei Schichtbeginn vor 0 Uhr auch 0–4 Uhr am Montag", maxSatz: 0.5, typ: "sonnFeiertag" },
  { key: "feiertag", label: "Gesetzlicher Feiertag, 31.12. ab 14 Uhr", hinweis: "auch Oster- und Pfingstsonntag; Feiertag am Sonntag nur hier eintragen", maxSatz: 1.25, typ: "sonnFeiertag" },
  { key: "hochfeiertag", label: "24.12. ab 14 Uhr, 25./26.12., 1. Mai", hinweis: "", maxSatz: 1.5, typ: "sonnFeiertag" },
];

/** R 3b Abs. 2 Nr. 3 LStR: Monatsstunden = 4,35 × Wochenstunden. */
export const WOCHEN_FAKTOR = 4.35;

export function grenzen(art: ZuschlagArt, recht: ZuschlagRecht, tarifvertrag: boolean): { steuer: number; sv: number } {
  const typ = ZUSCHLAG_ARTEN.find((a) => a.key === art)!.typ;
  if (recht === "2027entwurf" && typ === "sonnFeiertag") {
    return { steuer: 75, sv: tarifvertrag ? 75 : 25 };
  }
  return { steuer: 50, sv: 25 };
}

export function grundlohnJeStunde(monatsGrundlohn: number, wochenstunden: number): number {
  return wochenstunden > 0 ? monatsGrundlohn / (WOCHEN_FAKTOR * wochenstunden) : 0;
}

export interface ZuschlagZeile {
  art: ZuschlagArt;
  stunden: number;
  /** Gezahlter Zuschlagssatz als Dezimalwert, z. B. 0.25. */
  satz: number;
}

export interface ZeilenErgebnis extends ZuschlagZeile {
  maxSatz: number;
  gezahlt: number;
  steuerfrei: number;
  beitragsfrei: number;
  steuerpflichtig: number;
  beitragspflichtig: number;
}

export interface ZuschlagErgebnis {
  grundlohn: number;
  zeilen: ZeilenErgebnis[];
  gezahlt: number;
  steuerfrei: number;
  beitragsfrei: number;
  steuerpflichtig: number;
  beitragspflichtig: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function berechneZuschlaege(input: {
  grundlohn: number;
  zeilen: ZuschlagZeile[];
  recht?: ZuschlagRecht;
  tarifvertrag?: boolean;
}): ZuschlagErgebnis {
  const recht = input.recht ?? "geltend";
  const gl = Math.max(0, input.grundlohn);
  const zeilen = input.zeilen.map((z) => {
    const art = ZUSCHLAG_ARTEN.find((a) => a.key === z.art)!;
    const g = grenzen(z.art, recht, !!input.tarifvertrag);
    const h = Math.max(0, z.stunden);
    const satz = Math.max(0, z.satz);
    const begSatz = Math.min(satz, art.maxSatz);
    const gezahlt = r2(h * gl * satz);
    const steuerfrei = r2(h * Math.min(gl, g.steuer) * begSatz);
    // Beitragsfrei ist nur, was auch lohnsteuerfrei ist (§ 1 SvEV).
    const beitragsfrei = Math.min(steuerfrei, r2(h * Math.min(gl, g.sv) * begSatz));
    return {
      ...z,
      stunden: h,
      satz,
      maxSatz: art.maxSatz,
      gezahlt,
      steuerfrei,
      beitragsfrei,
      steuerpflichtig: r2(gezahlt - steuerfrei),
      beitragspflichtig: r2(gezahlt - beitragsfrei),
    };
  });
  const sum = (k: "gezahlt" | "steuerfrei" | "beitragsfrei" | "steuerpflichtig" | "beitragspflichtig") =>
    r2(zeilen.reduce((s, z) => s + z[k], 0));
  return {
    grundlohn: gl,
    zeilen,
    gezahlt: sum("gezahlt"),
    steuerfrei: sum("steuerfrei"),
    beitragsfrei: sum("beitragsfrei"),
    steuerpflichtig: sum("steuerpflichtig"),
    beitragspflichtig: sum("beitragspflichtig"),
  };
}

export interface NettoVergleich {
  /** Netto ohne Zuschläge. */
  nettoOhne: number;
  /** Netto mit Zuschlägen nach § 3b / SvEV. */
  nettoMit: number;
  /** Netto, wenn die Zuschläge voll steuer- und beitragspflichtig wären. */
  nettoVollVersteuert: number;
  /** Was von den Zuschlägen netto ankommt. */
  zuschlagNetto: number;
  /** Vorteil durch § 3b und SvEV gegenüber voller Versteuerung. */
  vorteil: number;
}

/**
 * Netto mit der Engine. Lohnsteuer und Beiträge haben verschiedene Grundlagen:
 * Steuer auf Grundgehalt + steuerpflichtigen Zuschlag (auch die
 * Vorsorgepauschale rechnet im PAP nur mit dem steuerpflichtigen Lohn),
 * Beiträge auf Grundgehalt + beitragspflichtigen Zuschlag.
 */
export function nettoMitZuschlaegen(input: {
  monatsbrutto: number;
  ergebnis: ZuschlagErgebnis;
  steuerklasse: Steuerklasse;
  kirche: boolean;
  kinderlosUeber23: boolean;
  jahr: 2026 | 2027;
  szenario?: Szenario;
}): NettoVergleich {
  const basis = {
    jahr: input.jahr,
    szenario: input.szenario,
    verheiratet: input.steuerklasse === 3 || input.steuerklasse === 4 || input.steuerklasse === 5,
    kinderlosUeber23: input.kinderlosUeber23,
    kirche: input.kirche,
    steuerklasse: input.steuerklasse,
  } as const;
  const e = input.ergebnis;
  const ohne = calculateNetto({ ...basis, bruttoMonat: input.monatsbrutto }).nettoMonat;
  const steuer = calculateNetto({ ...basis, bruttoMonat: input.monatsbrutto + e.steuerpflichtig }).steuer.summeMonat;
  const sv = calculateNetto({ ...basis, bruttoMonat: input.monatsbrutto + e.beitragspflichtig }).sv.summeMonat;
  const nettoMit = input.monatsbrutto + e.gezahlt - steuer - sv;
  const voll = calculateNetto({ ...basis, bruttoMonat: input.monatsbrutto + e.gezahlt }).nettoMonat;
  return {
    nettoOhne: r2(ohne),
    nettoMit: r2(nettoMit),
    nettoVollVersteuert: r2(voll),
    zuschlagNetto: r2(nettoMit - ohne),
    vorteil: r2(nettoMit - voll),
  };
}
