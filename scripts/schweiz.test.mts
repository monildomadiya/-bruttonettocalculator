/**
 * Lohnabzüge Schweiz (lib/schweiz.ts). Run: npm run test:schweiz
 */
const { lohnSchweiz, koordinierterLohn, altersgutschriftPct, ferienzuschlagPct, CH_WERTE } = await import("../lib/schweiz.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const good = Math.abs(got - want) <= eps;
  console.log(`${good ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!good) failed++;
}

approx("Koordinierter Lohn 2026 bei 78.000", koordinierterLohn(78000, 2026), 78000 - 26460);
approx("Koordinierter Lohn 2027 bei 78.000", koordinierterLohn(78000, 2027), 78000 - 26880);
approx("Maximum 2026", koordinierterLohn(200000, 2026), 64260);
approx("Maximum 2027", koordinierterLohn(200000, 2027), 65280);
approx("Minimum 2027 knapp über Schwelle", koordinierterLohn(24000, 2027), 3840);
approx("unter Schwelle 2026", koordinierterLohn(22000, 2026), 0);
approx("Altersgutschrift 40 J.", altersgutschriftPct(40), 10);
approx("Altersgutschrift 60 J.", altersgutschriftPct(60), 18);
approx("Ferienzuschlag 4 Wochen", ferienzuschlagPct(4), 8.33);
approx("Ferienzuschlag 5 Wochen", ferienzuschlagPct(5), 10.64);

const r = lohnSchweiz({ jahr: 2026, monatslohn: 6000, anzahlLoehne: 13, alter: 40, nbuPct: 1, ktgPct: 0.5 });
approx("AHV/IV/EO 5,3 %", r.monat.ahvIvEo, 318);
approx("ALV 1,1 %", r.monat.alv, 66);
approx("BVG: (78.000 − 26.460) × 10 % ÷ 2 ÷ 12", r.monat.bvg, ((78000 - 26460) * 0.1) / 2 / 12);
approx("Netto Monat", r.monat.netto, 6000 - 318 - 66 - 60 - 30 - r.monat.bvg);
approx("13. Lohn netto ohne BVG", r.netto13, 6000 - 318 - 66 - 60 - 30);
const hoch = lohnSchweiz({ jahr: 2026, monatslohn: 15000, anzahlLoehne: 12, alter: 50, nbuPct: 0, ktgPct: 0 });
approx("ALV gedeckelt bei 148.200/12", hoch.monat.alv, (148200 / 12) * 0.011);
approx("2027 AHV-Satz unverändert", CH_WERTE[2027].ahvIvEo * 100, 5.3);

console.log(failed ? `\n✗ ${failed} fehlgeschlagen` : "\n✓ alle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
