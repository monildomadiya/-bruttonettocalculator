// npm run test:elternunterhalt — handgerechnete Fälle nach DT 2027 (2.750 € / 2.200 € / 70 %).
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

const basis = { bruttoJahr: 120_000, verheiratet: false, bedarfEltern: 2_000, sozialhilfe: true, warmmiete: 1_100 };

// Alleinstehend, netto 5.000: − 150 berufsbedingt = 4.850; (4.850 − 2.750) × 30 % = 630
eq("allein netto 5.000", elternunterhalt({ ...basis, nettoMonatOverride: 5_000 }).unterhalt, 630);
// Warmmiete 1.300 → 200 mehr als enthalten → Selbstbehalt 2.950 → (4.850 − 2.950) × 30 % = 570
eq("allein Miete 1.300", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, warmmiete: 1_300 }).unterhalt, 570);
// Altersvorsorge 600 → max 5 % von 10.000 = 500 → 4.350 → 1.600 × 30 % = 480
eq("Altersvorsorge gekappt auf 5 %", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, altersvorsorge: 600 }).unterhalt, 480);
// Bedarf der Eltern begrenzt
eq("Bedarf 400 begrenzt", elternunterhalt({ ...basis, nettoMonatOverride: 5_000, bedarfEltern: 400 }).unterhalt, 400);
// Verheiratet, Ehegatte 1.000: Familie 5.850, Familienbedarf 4.950 + 70 % × 900 = 5.580;
// Anteil 4.850 / 5.850 → 4.626,15; leistungsfähig 223,85
eq("verheiratet, Ehegatte 1.000", elternunterhalt({ ...basis, verheiratet: true, nettoEhegatte: 1_000, nettoMonatOverride: 5_000 }).unterhalt, 223.85);
// Verheiratet, Ehegatte ohne Einkommen, netto 5.200: 5.050 − 4.950 = 100 × 30 % = 30; bei netto 5.000 liegt man unter 4.950 → 0
eq("verheiratet, Ehegatte 0", elternunterhalt({ ...basis, verheiratet: true, nettoEhegatte: 0, nettoMonatOverride: 5_200 }).unterhalt, 30);
eq("verheiratet unter dem Familienselbstbehalt", elternunterhalt({ ...basis, verheiratet: true, nettoEhegatte: 0, nettoMonatOverride: 5_000 }).unterhalt, 0);
// 100.000-€-Grenze: Gesamteinkommen = Brutto − Pauschbetrag
eq("Gesamteinkommen 101.000 brutto", gesamteinkommenJahr({ bruttoJahr: 101_000 }), 99_770);
eq("unter Grenze + Sozialhilfe → 0", elternunterhalt({ ...basis, bruttoJahr: 101_000, nettoMonatOverride: 5_000 }).unterhalt, 0);
eq("unter Grenze, ohne Sozialhilfe → zahlt", elternunterhalt({ ...basis, bruttoJahr: 101_000, nettoMonatOverride: 5_000, sozialhilfe: false }).unterhalt, 630);
// Ohne Override: Netto aus der Engine, nur Plausibilität (> 0)
const auto = elternunterhalt(basis);
eq("Netto 120k > 5.000 (Engine)", auto.nettoMonat > 5_000 ? 1 : 0, 1);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log(`\nALL ELTERNUNTERHALT CHECKS PASSED (120k brutto → netto ${auto.nettoMonat}, Unterhalt ${auto.unterhalt})`);
