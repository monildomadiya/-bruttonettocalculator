// npm run test:teilrente — § 42, § 77 SGB VI (Stand 19.12.2026).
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
const t = await import("../lib/teilrente.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.011) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// 24 Monate vorzeitig, 50 % Teilrente bis zur Regelaltersgrenze.
const a = t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 24, anteil: 0.5, monateTeilrente: 24 });
eq("Zugangsfaktor Start", a.zfStart, 0.928, 1e-9);
eq("Abschlag %", a.abschlagProzent, 7.2);
eq("Vollrente sofort", a.vollrenteJetzt, 1392);
eq("Teilrente 50 %", a.teilrente, 696);
eq("Rest-ZF nach 24 Monaten", a.zfRest, 1, 1e-9);
eq("Vollrente danach", a.vollrenteSpaeter, 1446);
eq("mehr pro Monat", a.mehrBrutto, 54);
eq("Verzicht brutto", a.verzichtBrutto, 16704);
eq("Break-even brutto (Monate)", a.breakEvenMonateBrutto, 309.33);
eq("Krankengeld bleibt bei 50 %", a.krankengeldAb2027, true);

// Teilwechsel nach 12 Monaten: Rest-Abschlag 3,6 %.
const b = t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 24, anteil: 0.5, monateTeilrente: 12 });
eq("Rest-ZF nach 12 Monaten", b.zfRest, 0.964, 1e-9);
eq("Vollrente danach (12 Mon.)", b.vollrenteSpaeter, 1419);

// Teilrente ab Regelaltersgrenze, 12 Monate: Zuschlag 6 % auf die Hälfte.
const c = t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 0, anteil: 0.5, monateTeilrente: 12 });
eq("ZF Rest nach RAG", c.zfRest, 1.06, 1e-9);
eq("Rente danach", c.vollrenteSpaeter, 1545);
eq("Break-even (200 Monate)", c.breakEvenMonateBrutto, 200);

// Krankengeld-Grenze 2/3.
eq("2/3 genau → Krankengeld", t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 12, anteil: 2 / 3, monateTeilrente: 12 }).krankengeldAb2027, true);
eq("70 % → kein Krankengeld", t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 12, anteil: 0.7, monateTeilrente: 12 }).krankengeldAb2027, false);
eq("Mindestens 10 %", t.berechneTeilrente({ renteOhneAbschlag: 1000, monateVorzeitig: 0, anteil: 0.05, monateTeilrente: 0 }).teilrente, 100);

// Netto neben Lohn: Teilrente kostet netto weniger als brutto (Steuer auf die Rente).
const d = t.berechneTeilrente({ renteOhneAbschlag: 1500, monateVorzeitig: 24, anteil: 0.5, monateTeilrente: 24, lohnBruttoMonat: 3000, kinderlos: false });
eq("Netto-Verzicht < Brutto-Verzicht", d.verzichtNetto < d.verzichtBrutto, true);
eq("Break-even netto kürzer als brutto", d.breakEvenMonateNetto < d.breakEvenMonateBrutto, true);
console.log("  netto Teil", d.nettoTeil, "netto Voll", d.nettoVoll, "mehrNetto", d.mehrNetto, "BE netto", d.breakEvenMonateNetto.toFixed(1));

console.log(fail ? `\n${fail} FEHLER` : "\nalle Tests ok");
if (fail) process.exit(1);
