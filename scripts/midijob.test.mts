/**
 * Midijob / Übergangsbereich 2026 checkpoints against the production engine.
 * Run: node scripts/midijob.test.mts   (Node 23.6+ strips the TS types)
 *
 * Verifies the official Deutsche-Rentenversicherung values so the €1,200 page
 * (and the existing 1.500–2.000 € pages) never ship wrong payroll figures.
 */
import {
  midijobArbeitnehmerBemessungMonat,
  midijobGesamtBemessungMonat,
  isMidijob2026,
  isMidijob,
  calculateNetto,
} from "../lib/taxCalculator.ts";

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got.toFixed(4)}, want ${want} (±${eps})`);
  if (!ok) failed++;
}
function assert(name: string, cond: boolean) {
  console.log(`${cond ? "✓" : "✗"} ${name}`);
  if (!cond) failed++;
}

// --- Official DRV checkpoint at €1,200 ---
approx("AN-Bemessung @1200 = 854,69 €", midijobArbeitnehmerBemessungMonat(1200), 854.69);
approx("Gesamt-Bemessung @1200 = 1.083,25 €", midijobGesamtBemessungMonat(1200), 1083.25);

// --- €1,000 page (whitelisted 2026-09-30): same closed form, § 20 Abs. 2a SGB IV ---
approx("AN-Bemessung @1000 = 568,36 €", midijobArbeitnehmerBemessungMonat(1000), 568.36);
assert("1.000 € IS Midijob (2026 and 2027)", isMidijob2026(1000) && isMidijob(1000, 2027));

// --- Range boundaries: at €2,000 both bases collapse to the actual pay ---
approx("AN-Bemessung @2000 = 2000 €", midijobArbeitnehmerBemessungMonat(2000), 2000);
approx("Gesamt-Bemessung @2000 = 2000 €", midijobGesamtBemessungMonat(2000), 2000);

// --- isMidijob range gate (603,01 … 2.000) ---
assert("603,00 € is NOT Midijob (Minijob)", isMidijob2026(603) === false);
assert("603,01 € IS Midijob", isMidijob2026(603.01) === true);
assert("1.200 € IS Midijob", isMidijob2026(1200) === true);
assert("2.000 € IS Midijob (upper incl.)", isMidijob2026(2000) === true);
assert("2.000,01 € is NOT Midijob", isMidijob2026(2000.01) === false);

// --- Engine wiring: employee SV in the range is computed on the reduced base ---
const at1200 = calculateNetto({ bruttoMonat: 1200, jahr: 2026, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });
// Employee SV should be well below the naive 1200 × ~21.8% ≈ 261 €/mo full-rate figure.
assert("€1200 employee SV < full-rate (Midijob relief applies)", at1200.sv.summeMonat < 220);
assert("€1200 net is below gross and positive", at1200.nettoMonat > 900 && at1200.nettoMonat < 1200);

// The reduced employee base (854.69) times the total AN SV rate should match the SV sum.
const anRate = (0.146 + 0.029) / 2 + (0.036 + 0.006 - 0.018) + 0.186 / 2 + 0.026 / 2; // KV/2 + PV(AN,kinderlos) + RV/2 + ALV/2
approx("€1200 SV sum = 854,69 × AN-Satz", at1200.sv.summeMonat, 854.6886185 * anRate, 0.02);

// --- Continuity at the top boundary: €2,000 equals the normal (non-reduced) calc ---
const at2000 = calculateNetto({ bruttoMonat: 2000, jahr: 2026, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });
const naive2000Sv = 2000 * anRate;
approx("€2000 SV sum equals full-rate (base = pay)", at2000.sv.summeMonat, naive2000Sv, 0.05);

// --- 2027: Untergrenze = Minijob-Grenze 633 € (Mindestlohn 14,60 × 130 ÷ 3, aufgerundet) ---
approx("Minijob-Grenze 2027 = ceil(14,60 × 130 / 3)", Math.ceil((14.6 * 130) / 3), 633, 0);
approx("2027 AN-Bemessung @1200 = 829,55 €", midijobArbeitnehmerBemessungMonat(1200, 2027), 829.55);
approx("2027 AN-Bemessung @2000 = 2000 €", midijobArbeitnehmerBemessungMonat(2000, 2027), 2000);
approx("2027 AN-Bemessung @633 = 0 €", midijobArbeitnehmerBemessungMonat(633, 2027), 0);
// Faktor F 2027 = 0,7683 (BMAS 21.12.2026); amtliche Kurzformel 1,10729049 × AE − 214,5809802.
for (const ae of [633.01, 800, 1200, 1600, 2000]) {
  approx(`2027 Gesamt-Bemessung @${ae} = Kurzformel`, midijobGesamtBemessungMonat(ae, 2027), 1.10729049 * ae - 214.5809802);
  if (ae > 700) approx(`2026 Gesamt-Bemessung @${ae} = Kurzformel`, midijobGesamtBemessungMonat(ae, 2026), 1.1459372226 * ae - 291.8744452399);
}
assert("2027: 620 € is NOT Midijob (Minijob)", isMidijob(620, 2027) === false);
assert("2027: 633,00 € is NOT Midijob", isMidijob(633, 2027) === false);
assert("2027: 633,01 € IS Midijob", isMidijob(633.01, 2027) === true);
assert("2026 still: 620 € IS Midijob", isMidijob(620, 2026) === true);
const at1200in2027 = calculateNetto({ bruttoMonat: 1200, jahr: 2027, sv2027: "beschlossen", verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });
approx(
  "2027 €1200 SV sum = 829,55 × AN-Satz (sv2027 'beschlossen' = Sätze 2026)",
  at1200in2027.sv.summeMonat,
  midijobArbeitnehmerBemessungMonat(1200, 2027) * anRate,
  0.02
);
// Default 2027 (PAP-2027-Entwurf): Pflegezuschlag für Kinderlose 0,9 statt 0,6 Punkte
// auf dieselbe reduzierte AN-Bemessung.
const at1200in2027Pap = calculateNetto({ bruttoMonat: 1200, jahr: 2027, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });
approx(
  "2027 €1200 Default: + 0,3 % Pflegezuschlag auf 829,55 €",
  at1200in2027Pap.sv.summeMonat - at1200in2027.sv.summeMonat,
  midijobArbeitnehmerBemessungMonat(1200, 2027) * 0.003,
  0.01
);

console.log(failed === 0 ? "\nALL MIDIJOB CHECKS PASSED" : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
