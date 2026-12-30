/**
 * Prüfpunkte für TVöD Pflege (P-Tabelle) und die Seiten je Entgeltgruppe
 * (/tv-l/…, /tvoed-sue/…, /tvoed-pflege/…). Run: npm run test:tarif
 */
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = pathToFileURL(path.resolve(import.meta.dirname, "..") + "/").href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { if (s.startsWith("@/")) return n(${JSON.stringify(root)} + s.slice(2) + ".ts", c); return n(s, c); }`
    )
);
const { TVOED_P_2026, pflegeJszProzent } = await import("../data/tvoedPflege.ts");
const { TVL_2026, TVL_2027 } = await import("../data/tvl.ts");
const { jszProzent } = await import("../data/jahressonderzahlung.ts");
const { ALLE_TARIF_PFADE, tarifGruppe, tarifPfad, tarifSlugs } = await import("../lib/tarifGruppen.ts");

let failed = 0;
function ok(name: string, cond: boolean, extra = "") {
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}

// Tabelle vom 01.04.2025, Stufe 2–6: Die neue Tabelle ist jeder Wert × 1,028.
const P_2025: Record<string, number[]> = {
  p5: [3060.63, 3129.01, 3243.28, 3329.01, 3530.4],
  p6: [3100.59, 3271.86, 3636.14, 3729.0, 3904.1],
  p7: [3414.69, 3600.4, 3889.43, 4036.57, 4188.13],
  p8: [3600.4, 3757.59, 3964.57, 4132.22, 4366.71],
  p12: [4530.37, 4671.8, 5025.33, 5242.5, 5343.51],
  p14: [4876.97, 5029.76, 5411.69, 5930.62, 6025.31],
};
for (const [slug, alt] of Object.entries(P_2025)) {
  const neu = TVOED_P_2026.find((g: { slug: string }) => g.slug === slug)!.stufen.slice(1);
  const max = Math.max(...alt.map((v, i) => Math.abs(v * 1.028 - neu[i]!)));
  ok(`${slug}: Tabelle 2025 × 1,028`, max < 0.011, `größte Abweichung ${max.toFixed(3)} €`);
}

ok("P-Tabelle: 12 Gruppen mit je 6 Stufen", TVOED_P_2026.length === 12 && TVOED_P_2026.every((g: { stufen: unknown[] }) => g.stufen.length === 6));
ok("P-Tabelle: Stufe 1 nur in P 5 und P 6", TVOED_P_2026.every((g: { nr: number; stufen: unknown[] }) => (g.stufen[0] !== null) === g.nr <= 6));
ok(
  "P-Tabelle: jede Stufe höher als die vorige, jede Gruppe höher als die darunter",
  TVOED_P_2026.every((g: { stufen: (number | null)[] }, i: number) =>
    g.stufen.every((v, s) => (s === 0 || v === null || g.stufen[s - 1] === null || v > g.stufen[s - 1]!) && (i === 0 || v === null || v > (TVOED_P_2026[i - 1].stufen[s] ?? 0))),
  ),
);
ok("Jahressonderzahlung Pflege stimmt mit dem Jahressonderzahlung-Rechner überein", [5, 8, 9, 15].every((n) => pflegeJszProzent(n) === jszProzent("vka-kb", n)));

// Seiten je Gruppe
ok("24 Gruppenseiten, keine doppelt", ALLE_TARIF_PFADE.length === 24 && new Set(ALLE_TARIF_PFADE).size === 24);
for (const t of ["tvl", "sue", "pflege"] as const)
  for (const s of tarifSlugs(t)) {
    const g = tarifGruppe(t, s)!;
    const n = g.stufen.length;
    ok(`${g.pfad}: Stufen, Laufzeiten und Text vollständig`, n >= 5 && g.stufen[n - 1].stufe >= 5 && g.stufen.some((x) => x.stufe === 3) && g.wer.length > 30 && g.jsz > 30);
  }
ok("Gruppe ohne eigene Seite bekommt keinen Link", tarifPfad("tvl", "e1") === undefined && tarifGruppe("pflege", "p16") === undefined);

const e13 = tarifGruppe("tvl", "e13")!;
ok("TV-L E 13: ab März 2027 +2,0 %", e13.stufen.every((s) => Math.abs(s.bruttoBisher! * 1.02 - s.brutto) < 0.011));
ok("TV-L E 13: Werte aus den Tabellen", e13.stufen[0].brutto === TVL_2027.find((g: { slug: string }) => g.slug === "e13")!.stufen[0] && e13.stufen[0].bruttoBisher === TVL_2026.find((g: { slug: string }) => g.slug === "e13")!.stufen[0]);
ok("Sonderzahlung je Tarif", e13.jsz === 46.47 && tarifGruppe("sue", "s8a")!.jsz === 85 && tarifGruppe("pflege", "p8")!.jsz === 90 && tarifGruppe("pflege", "p9")!.jsz === 85);
ok("SuE-Zulage 130 / 180 €, S 15 ohne", tarifGruppe("sue", "s8a")!.zulage!.betrag === 130 && tarifGruppe("sue", "s12")!.zulage!.betrag === 180 && !tarifGruppe("sue", "s15")!.zulage);
ok("P 7 und P 8: drei Jahre in Stufe 2, P 9 zwei", tarifGruppe("pflege", "p7")!.laufzeit[1] === 3 && tarifGruppe("pflege", "p8")!.laufzeit[1] === 3 && tarifGruppe("pflege", "p9")!.laufzeit[1] === 2);

console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen` : "\nAlle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
