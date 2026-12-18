// npm run test:schenkung — Prüfung gegen § 19 ErbStG und handgerechnete Beispiele.
import { schenkungsteuer, tarifsteuer } from "../lib/schenkungsteuer.ts";

let fail = 0;
function eq(name: string, got: number, want: number) {
  const ok = Math.abs(got - want) < 0.5;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

// Tarif
eq("StK I 75.000 → 7 %", tarifsteuer(75_000, 1).steuer, 5_250);
eq("StK I 100.000 → 11 %", tarifsteuer(100_000, 1).steuer, 11_000);
// Härteausgleich: 75.100 × 11 % = 8.261 > 5.250 + 100/2 = 5.300
eq("StK I 75.100 Härteausgleich", tarifsteuer(75_100, 1).steuer, 5_300);
// StK II 320.000: 25 % = 80.000 > 300.000 × 20 % + 20.000/2 = 70.000
eq("StK II 320.000 Härteausgleich", tarifsteuer(320_000, 2).steuer, 70_000);
// StK III 6.100.000: 50 % = 3.050.000 > 6.000.000 × 30 % + 100.000 × 3/4 = 1.875.000
eq("StK III 6,1 Mio Härteausgleich ¾", tarifsteuer(6_100_000, 3).steuer, 1_875_000);
eq("StK III 80.000 → 30 %", tarifsteuer(80_000, 3).steuer, 24_000);

// Schenkungen
eq("Kind 400.000 → steuerfrei", schenkungsteuer({ wert: 400_000, verhaeltnis: "kind" }).steuer, 0);
eq("Kind 500.000 → 100.000 × 11 %", schenkungsteuer({ wert: 500_000, verhaeltnis: "kind" }).steuer, 11_000);
eq("Freund 100.000 → 80.000 × 30 %", schenkungsteuer({ wert: 100_000, verhaeltnis: "sonstige" }).steuer, 24_000);
eq("Eltern 50.000 → 30.000 × 15 %", schenkungsteuer({ wert: 50_000, verhaeltnis: "eltern" }).steuer, 4_500);
eq("Abrundung 100 €: Neffe 20.199 → 100 × 15 % = 15 ≤ 50 → 0", schenkungsteuer({ wert: 20_199, verhaeltnis: "nichteNeffe" }).steuer, 0);
eq("Neffe 25.050 → 5.000 × 15 %", schenkungsteuer({ wert: 25_050, verhaeltnis: "nichteNeffe" }).steuer, 750);
// § 14: 300.000 vor 5 Jahren + jetzt 200.000 an Kind → Gesamt 500.000 → 11.000, Vorerwerb 0
eq("§ 14 Kind 300k + 200k", schenkungsteuer({ wert: 200_000, verhaeltnis: "kind", vorschenkungen: 300_000 }).steuer, 11_000);
// Enkel 250.000 + Vorerwerb 250.000: gesamt 300.000 × 11 % = 33.000, vor 50.000 × 7 % = 3.500 → 29.500
eq("§ 14 Enkel 250k + 250k", schenkungsteuer({ wert: 250_000, verhaeltnis: "enkel", vorschenkungen: 250_000 }).steuer, 29_500);
eq("freiRest Ehegatte 100k", schenkungsteuer({ wert: 100_000, verhaeltnis: "ehegatte" }).freiRest, 400_000);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALL SCHENKUNGSTEUER CHECKS PASSED");
