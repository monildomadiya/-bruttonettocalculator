// npm run test:elternunterhalt — handgerechnete Fälle nach DT 2026 (2.650 € / 2.120 € / 70 %).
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
const { elternunterhalt, gesamteinkommenJahr } = await import("../lib/elternunterhalt.ts");

let fail = 0;
function eq(name: string, got: number, want: number, tol = 0.01) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

const basis = { bruttoJahr: 120_000, verheiratet: false, bedarfEltern: 2_000, sozialhilfe: true, warmmiete: 1_000 };

// Alleinstehend, netto 5.000: − 150 berufsbedingt = 4.850; (4.850 − 2.650) × 30 % = 660
eq("allein netto 5.000", elternunterhalt({ ...basis, nettoMonatOverride: 5_000 }).unterhalt, 660);
// Warmmiete 1.300 → Selbstbehalt 2.950 → (4.850 − 2.950) × 30 % = 570
eq("allein Miete 1.300", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, warmmiete: 1_300 }).unterhalt, 570);
// Altersvorsorge 600 → max 5 % von 10.000 = 500 → 4.350 → 1.700 × 30 % = 510
eq("Altersvorsorge gekappt auf 5 %", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, altersvorsorge: 600 }).unterhalt, 510);
// Bedarf der Eltern begrenzt
eq("Bedarf 400 begrenzt", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, bedarfEltern: 400 }).unterhalt, 400);
// Verheiratet, Ehegatte 1.000: Familie 5.850, Familienbedarf 4.770 + 70 % × 1.080 = 5.526;
// Anteil 4.850 / 5.850 → 4.581,38; leistungsfähig 268,62
eq("verheiratet, Ehegatte 1.000", elternunterhalt({ ...basis, verheiratet: true, nettoEhegatte: 1_000, nettoMonatOverride: 5_000 }).unterhalt, 268.62);
// Verheiratet, Ehegatte ohne Einkommen: (4.850 − 4.770) × 30 % = 24
eq("verheiratet, Ehegatte 0", elternunterhalt({ ...basis, verheiratet: true, nettoEhegatte: 0, nettoMonatOverride: 5_000 }).unterhalt, 24);
// 100.000-€-Grenze: Gesamteinkommen = Brutto − Pauschbetrag
eq("Gesamteinkommen 101.000 brutto", gesamteinkommenJahr({ bruttoJahr: 101_000 }), 99_770);
eq("unter Grenze + Sozialhilfe → 0", elternunterhalt({ ...basis, bruttoJahr: 101_000, nettoMonatOverride: 5_000 }).unterhalt, 0);
eq("unter Grenze, ohne Sozialhilfe → zahlt", elternunterhalt({ ...basis, bruttoJahr: 101_000, nettoMonatOverride: 5_000, sozialhilfe: false }).unterhalt, 660);
// Ohne Override: Netto aus der Engine, nur Plausibilität (> 0)
const auto = elternunterhalt(basis);
eq("Netto 120k > 5.000 (Engine)", auto.nettoMonat > 5_000 ? 1 : 0, 1);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log(`\nALL ELTERNUNTERHALT CHECKS PASSED (120k brutto → netto ${auto.nettoMonat}, Unterhalt ${auto.unterhalt})`);
