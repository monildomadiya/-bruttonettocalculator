// npm run test:schenkung-at — GrESt-Stufentarif (§ 7 GrEStG), Eintragungsgebühr, § 121a BAO.
import { stufentarif, immobilieSchenken, schenkungsmeldung } from "../lib/schenkungAT.ts";

let fail = 0;
function eq(name: string, got: number | boolean | string, want: number | boolean | string, tol = 0.01) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

eq("Stufen 250.000", stufentarif(250_000), 1250);
eq("Stufen 400.000", stufentarif(400_000), 4250);
eq("Stufen 500.000", stufentarif(500_000), 7750);
eq("Stufen 100.000", stufentarif(100_000), 500);
// BMF-Beispiel: 2022 250.000 €, 2023 600.000 € an dieselbe Tochter → 150.000 × 2 % + 450.000 × 3,5 % = 18.750 €
const bmf = immobilieSchenken({ grundstueckswert: 600_000, verhaeltnis: "familie", vorerwerbe5J: 250_000 });
eq("BMF Zusammenrechnung", bmf.grest, 18_750);
eq("ohne Zusammenrechnung", bmf.grestOhneZusammenrechnung, 1250 + 3000 + 200_000 * 0.035);
// Familie mit Kreditübernahme 80 % bleibt unentgeltlich
const fam = immobilieSchenken({ grundstueckswert: 300_000, verhaeltnis: "familie", gegenleistung: 240_000 });
eq("Familie immer unentgeltlich", fam.art, "unentgeltlich");
eq("Familie GrESt 300.000", fam.grest, 1250 + 1000);
// Eintragung Familie: 3 × EW 20.000 = 60.000 < 30 % von 300.000 = 90.000 → 660 €
eq("Eintragung Familie 3×EW", immobilieSchenken({ grundstueckswert: 300_000, verhaeltnis: "familie", einheitswert: 20_000 }).eintragung, 660);
eq("Eintragung Familie Obergrenze 30 %", immobilieSchenken({ grundstueckswert: 300_000, verhaeltnis: "familie" }).eintragung, 990);
// Fremde: Gegenleistung 20 % unentgeltlich, 50 % teilentgeltlich, 80 % entgeltlich
const u = immobilieSchenken({ grundstueckswert: 200_000, verhaeltnis: "andere", gegenleistung: 40_000 });
eq("Fremd 20 % unentgeltlich", u.art, "unentgeltlich");
eq("Fremd 20 % GrESt", u.grest, 1000);
eq("Fremd 20 % Eintragung 1,1 % voll", u.eintragung, 2200);
const t = immobilieSchenken({ grundstueckswert: 200_000, verhaeltnis: "andere", gegenleistung: 100_000 });
eq("Fremd 50 % teilentgeltlich", t.art, "teilentgeltlich");
eq("teilentgeltlich: 100.000 × 3,5 % + 100.000 × 0,5 %", t.grest, 3500 + 500);
const g = immobilieSchenken({ grundstueckswert: 200_000, verhaeltnis: "andere", gegenleistung: 150_000 });
eq("Fremd 75 % entgeltlich, mind. Grundstückswert", g.grest, 7000);
eq("Kauf-Vergleich 200.000", u.kaufVergleich, 7000 + 2200);
// § 121a BAO
eq("Angehörige 50.000 nicht meldepflichtig", schenkungsmeldung({ wert: 50_000, angehoerige: true }).meldepflichtig, false);
eq("Angehörige 30.000 + 30.000 im Jahr meldepflichtig", schenkungsmeldung({ wert: 30_000, angehoerige: true, vorschenkungen: 30_000 }).meldepflichtig, true);
eq("Andere 15.001 meldepflichtig", schenkungsmeldung({ wert: 15_001, angehoerige: false }).meldepflichtig, true);
eq("Gelegenheitsgeschenk 800", schenkungsmeldung({ wert: 800, angehoerige: false, vorschenkungen: 20_000, gelegenheitsgeschenk: true }).meldepflichtig, false);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALL SCHENKUNG-AT CHECKS PASSED");
