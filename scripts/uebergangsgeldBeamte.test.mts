// npm run test:uebergangsgeld-beamte — § 47 BeamtVG (Bund), Stand 19.12.2026.
const u = await import("../lib/uebergangsgeldBeamte.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) < 0.006 : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// Faktor: 1 Jahr = 1, jedes weitere volle Jahr + 0,5, max. 6.
eq("0 Jahre", u.faktorBeamte(0), 0);
eq("1 Jahr", u.faktorBeamte(1), 1);
eq("2 Jahre", u.faktorBeamte(2), 1.5);
eq("3 Jahre", u.faktorBeamte(3), 2);
eq("5 Jahre", u.faktorBeamte(5), 3);
eq("10 Jahre", u.faktorBeamte(10), 5.5);
eq("11 Jahre = Maximum", u.faktorBeamte(11), 6);
eq("20 Jahre gedeckelt", u.faktorBeamte(20), 6);

// Probebeamter, 3 Jahre 8 Monate, 4.200 €.
const a = u.berechneUebergangsgeldBeamte({ vollzeitMonate: 44, dienstbezuege: 4200 });
eq("3 volle Jahre", a.volleJahre, 3);
eq("Faktor 2", a.faktor, 2);
eq("Betrag 8.400", a.betrag, 8400);
eq("2 volle Monate", a.volleMonate, 2);
eq("kein Rest", a.restbetrag, 0);

// 4 Jahre → 2,5-fach → 2 Monate + halber Monat.
const b = u.berechneUebergangsgeldBeamte({ vollzeitMonate: 48, dienstbezuege: 4000 });
eq("2,5-fach = 10.000", b.betrag, 10000);
eq("Rest 2.000", b.restbetrag, 2000);

// Teilzeit anteilig: 24 Monate Vollzeit + 24 Monate halbe Stelle = 3 Jahre.
const t = u.berechneUebergangsgeldBeamte({ vollzeitMonate: 24, teilzeitMonate: 24, teilzeitQuote: 0.5, dienstbezuege: 4000 });
eq("Teilzeit: 3 Jahre angerechnet", t.volleJahre, 3);
eq("Teilzeit: Faktor 2", t.faktor, 2);
eq("Teilzeit: volle Bezüge", t.betrag, 8000);
// 12 Monate halbe Stelle = 6 Monate → unter einem Jahr.
const t2 = u.berechneUebergangsgeldBeamte({ vollzeitMonate: 0, teilzeitMonate: 12, teilzeitQuote: 0.5, dienstbezuege: 4000 });
eq("Teilzeit 12 × 0,5 → kein Anspruch", t2.kein, "unterEinemJahr");

// Ausschlüsse.
eq("eigener Antrag", u.berechneUebergangsgeldBeamte({ vollzeitMonate: 60, dienstbezuege: 4000, grund: "eigenerAntrag" }).betrag, 0);
eq("Ausschluss § 47 Abs. 3", u.berechneUebergangsgeldBeamte({ vollzeitMonate: 60, dienstbezuege: 4000, grund: "ausschluss" }).kein, "ausschluss");
eq("Anwärter", u.berechneUebergangsgeldBeamte({ vollzeitMonate: 30, dienstbezuege: 1500, anwaerter: true }).kein, "anwaerter");
eq("11 Monate", u.berechneUebergangsgeldBeamte({ vollzeitMonate: 11, dienstbezuege: 4000 }).betrag, 0);

// Maximum: 15 Jahre, 5.000 € → 30.000.
const m = u.berechneUebergangsgeldBeamte({ vollzeitMonate: 180, dienstbezuege: 5000, grund: "sonstig" });
eq("Maximum 6-fach", m.betrag, 30000);
eq("6 volle Monate", m.volleMonate, 6);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE UEBERGANGSGELD-BEAMTE-PRUEFUNGEN BESTANDEN");
