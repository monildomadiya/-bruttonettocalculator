/**
 * Führt den amtlichen Pseudocode des BMF-Programmablaufplans (PAP) direkt aus.
 *
 * Das BMF veröffentlicht den PAP für den maschinellen Lohnsteuerabzug auch als
 * XML-Pseudocode (https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml).
 * Dieses Modul übersetzt die XML-Anweisungen eins zu eins nach JavaScript und
 * rechnet mit Dezimalzahlen wie Javas BigDecimal. Damit ist der Vergleich mit
 * der Engine der Site unabhängig von unserer eigenen Nachbildung.
 *
 * Neuer PAP (z. B. 2027): XML unter scripts/pap/ ablegen, sonst nichts ändern.
 */
import { readFileSync } from "node:fs";

/* ── BigDecimal: so viel davon, wie der Pseudocode benutzt ───────────────── */
const zehn = (n: number) => 10n ** BigInt(n);

export class BigDecimal {
  static ROUND_UP = 0;
  static ROUND_DOWN = 1;
  static ZERO = new BigDecimal(0n, 0);
  static ONE = new BigDecimal(1n, 0);
  readonly wert: bigint;
  readonly scale: number;
  constructor(wert: bigint, scale: number) {
    this.wert = wert;
    this.scale = scale;
  }
  static valueOf(n: number | string): BigDecimal {
    const s = String(n);
    if (/e/i.test(s)) throw new Error("Exponentialschreibweise nicht unterstützt: " + s);
    const [ganz, nach = ""] = s.split(".");
    return new BigDecimal(BigInt(ganz + nach), nach.length);
  }
  private gleich(o: BigDecimal): [bigint, bigint, number] {
    const s = Math.max(this.scale, o.scale);
    return [this.wert * zehn(s - this.scale), o.wert * zehn(s - o.scale), s];
  }
  add(o: BigDecimal) { const [a, b, s] = this.gleich(o); return new BigDecimal(a + b, s); }
  subtract(o: BigDecimal) { const [a, b, s] = this.gleich(o); return new BigDecimal(a - b, s); }
  multiply(o: BigDecimal) { return new BigDecimal(this.wert * o.wert, this.scale + o.scale); }
  compareTo(o: BigDecimal) { const [a, b] = this.gleich(o); return a < b ? -1 : a > b ? 1 : 0; }
  /** Ganzzahlige Division mit Java-Rundung ROUND_UP (vom Nullpunkt weg) oder ROUND_DOWN. */
  private static teilen(z: bigint, n: bigint, modus: number): bigint {
    const q = z / n;
    if (modus === BigDecimal.ROUND_DOWN || z % n === 0n) return q;
    return q + (z < 0n !== n < 0n ? -1n : 1n);
  }
  setScale(scale: number, modus: number) {
    if (scale >= this.scale) return new BigDecimal(this.wert * zehn(scale - this.scale), scale);
    return new BigDecimal(BigDecimal.teilen(this.wert, zehn(this.scale - scale), modus), scale);
  }
  divide(o: BigDecimal, scale?: number, modus?: number): BigDecimal {
    if (scale !== undefined) {
      const e = scale + o.scale - this.scale;
      const z = e >= 0 ? this.wert * zehn(e) : this.wert;
      const n = e >= 0 ? o.wert : o.wert * zehn(-e);
      return new BigDecimal(BigDecimal.teilen(z, n, modus!), scale);
    }
    // Ohne Stellenangabe verlangt Java einen endlichen Quotienten.
    for (let s = Math.max(0, this.scale - o.scale); s <= 40; s++) {
      const z = this.wert * zehn(s + o.scale - this.scale);
      if (z % o.wert === 0n) return new BigDecimal(z / o.wert, s);
    }
    throw new Error("Nicht endlicher Quotient");
  }
  longValue() { return Number(this.wert / zehn(this.scale)); }
  toNumber() { return Number(this.wert) / 10 ** this.scale; }
}

/* ── XML → JavaScript ────────────────────────────────────────────────────── */
const entities = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

function attribut(tag: string, name: string): string | undefined {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`));
  return m ? entities(m[1]) : undefined;
}

function uebersetze(xml: string): string {
  let js = "";
  for (const [tag, schliessend, name] of xml.matchAll(/<(\/?)([A-Z]+)\b[^>]*>/g)) {
    const zu = schliessend === "/";
    if (name === "MAIN" || name === "METHOD") {
      const id = name === "MAIN" ? "MAIN" : attribut(tag, "name");
      js += zu ? "};\n" : `M.${id} = function () {\n`;
    } else if (name === "EXECUTE") js += `M.${attribut(tag, "method")}();\n`;
    else if (name === "EVAL") js += `${attribut(tag, "exec")};\n`;
    else if (name === "IF") js += zu ? "" : `if (${attribut(tag, "expr")})\n`;
    else if (name === "THEN") js += zu ? "}\n" : "{\n";
    else if (name === "ELSE") js += zu ? "}\n" : "else {\n";
    else if (name !== "METHODS") throw new Error("Unbekannte Anweisung im PAP: " + tag);
  }
  return js;
}

export type PapEingabe = Record<string, number | BigDecimal>;
export type PapErgebnis = Record<string, BigDecimal>;

/** Lädt einen PAP und gibt eine Funktion zurück, die ihn mit Eingabewerten ausführt. */
export function ladePap(datei: string): (eingabe: PapEingabe) => PapErgebnis {
  const xml = readFileSync(datei, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const start: Record<string, unknown> = {};
  for (const [tag, art] of xml.matchAll(/<(INPUT|OUTPUT|INTERNAL)\s[^>]*>/g)) {
    const typ = attribut(tag, "type");
    const vorgabe = attribut(tag, "default");
    start[attribut(tag, "name")!] =
      typ === "BigDecimal" ? BigDecimal.ZERO : typ === "int" || typ === "double" ? Number(vorgabe ?? 0) : undefined;
    if (!typ) throw new Error(`${art} ohne Typ: ${tag}`);
  }
  for (const [tag] of xml.matchAll(/<CONSTANT\s[^>]*>/g)) {
    const wert = attribut(tag, "value")!.replace(/^\{/, "[").replace(/\}$/, "]");
    start[attribut(tag, "name")!] = new Function("BigDecimal", `return ${wert};`)(BigDecimal);
  }
  const methoden = xml.slice(xml.indexOf("<METHODS>"), xml.indexOf("</METHODS>"));
  const v: Record<string, unknown> = { ...start };
  // `with` bindet die PAP-Variablen an das Objekt v (new Function ist nicht strict).
  const main = new Function("v", "BigDecimal", `const M = {};\nwith (v) {\n${uebersetze(methoden)}}\nreturn M.MAIN;`)(v, BigDecimal);
  return (eingabe) => {
    for (const k of Object.keys(eingabe)) if (!(k in start)) throw new Error("Unbekannte PAP-Eingabe: " + k);
    Object.assign(v, start, eingabe);
    main();
    return { ...v } as PapErgebnis;
  };
}
