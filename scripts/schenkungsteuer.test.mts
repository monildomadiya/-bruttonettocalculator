// npm run test:schenkung — Prüfung gegen § 19 ErbStG und handgerechnete Beispiele.
import { schenkungsteuer, tarifsteuer, erbschaftsteuer } from "../lib/schenkungsteuer.ts";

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

// Erbschaft
// Kind (30) erbt 600.000: − 15.000 Pauschale − 400.000 = 185.000 × 11 % = 20.350
eq("Erbe Kind 600k", erbschaftsteuer({ wert: 600_000, verhaeltnis: "kind" }).steuer, 20_350);
// Kind (8) erbt 600.000: zusätzlich 41.000 Versorgungsfreibetrag → 144.000 × 11 % = 15.840
eq("Erbe Kind 8 J. 600k", erbschaftsteuer({ wert: 600_000, verhaeltnis: "kind", kindAlter: 8 }).steuer, 15_840);
// Ehegatte erbt 1 Mio: − 15.000 − 500.000 − 256.000 = 229.000 × 11 % = 25.190
eq("Erbe Ehegatte 1 Mio", erbschaftsteuer({ wert: 1_000_000, verhaeltnis: "ehegatte" }).steuer, 25_190);
// Ehegatte mit 100.000 € Kapitalwert Witwenrente: VF 156.000 → 329.000 × 15 % = 49.350; Härte: 300.000 × 11 % + 14.500 = 47.500
eq("Erbe Ehegatte VF gekürzt (Härteausgleich)", erbschaftsteuer({ wert: 1_000_000, verhaeltnis: "ehegatte", versorgungKapitalwert: 100_000 }).steuer, 47_500);
// Eltern erben 200.000: Klasse I, 100.000 FB → 85.000 × 11 % = 9.350; Härte 5.250 + 5.000 = 10.250 > 9.350
eq("Erbe Eltern 200k Klasse I", erbschaftsteuer({ wert: 200_000, verhaeltnis: "eltern" }).steuer, 9_350);
// Neffe erbt 100.000 zur Hälfte des Nachlasses: Pauschale 7.500 → 92.500 − 20.000 = 72.500 × 15 % = 10.875
eq("Erbe Neffe 50 % Anteil", erbschaftsteuer({ wert: 100_000, verhaeltnis: "nichteNeffe", anteil: 0.5 }).steuer, 10_875);
eq("Erbe Kind 400k steuerfrei", erbschaftsteuer({ wert: 400_000, verhaeltnis: "kind" }).steuer, 0);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALL SCHENKUNGSTEUER CHECKS PASSED");
