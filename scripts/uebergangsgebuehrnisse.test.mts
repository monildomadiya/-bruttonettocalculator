// npm run test:uebergangsgebuehrnisse — §§ 16, 17, 19 SVG (Fassung 2025), Stand 19.12.2026.
const u = await import("../lib/uebergangsgebuehrnisse.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) < 0.006 : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// § 16 Abs. 2 Satz 1 — Grenzen der Staffel.
eq("11 Monate → 0", u.bezugsdauerMonate(11), 0);
eq("12 Monate → 1", u.bezugsdauerMonate(12), 1);
eq("47 Monate → 3", u.bezugsdauerMonate(47), 3);
eq("48 Monate (4 J.) → 12", u.bezugsdauerMonate(48), 12);
eq("8 J. → 36", u.bezugsdauerMonate(96), 36);
eq("11 J. 11 M. → 54", u.bezugsdauerMonate(143), 54);
eq("12 J. → 60", u.bezugsdauerMonate(144), 60);
eq("25 J. → 60", u.bezugsdauerMonate(300), 60);

// § 19 Abs. 2 — Faktoren.
eq("6 Monate → 0", u.beihilfeFaktor(6), 0);
eq("7 Monate → 1,5", u.beihilfeFaktor(7), 1.5);
eq("18 Monate → 1,8", u.beihilfeFaktor(18), 1.8);
eq("2 J. → 2", u.beihilfeFaktor(24), 2);
eq("3 J. 11 M. → 2", u.beihilfeFaktor(47), 2);
eq("4 J. → 4", u.beihilfeFaktor(48), 4);
eq("12 J. → 8", u.beihilfeFaktor(144), 8);
eq("13 J. → 8,5", u.beihilfeFaktor(156), 8.5);
eq("20 J. → 12", u.beihilfeFaktor(240), 12);
eq("25 J. → 15", u.beihilfeFaktor(300), 15);

// SaZ 12, 4.000 € Dienstbezüge, davon 150 € Kinder-Familienzuschlag.
const a = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 144, dienstbezuege: 4000, familienzuschlagKinder: 150 });
eq("SaZ 12: 60 Monate", a.monate, 60);
eq("Bemessung ohne Kinderzuschlag 3.850", a.bemessungUeG, 3850);
eq("75 % = 2.887,50", a.ueGMonat, 2887.5);
eq("Summe 60 × 2.887,50", a.ueGSumme, 173250);
eq("Beihilfe 8 × 4.000 (ohne Kappung)", a.beihilfe, 32000);
eq("Gesamt", a.gesamt, 205250);

// Bildungszuschuss 24 Monate.
const b = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 144, dienstbezuege: 4000, bildungsMonate: 24 });
eq("Bildungszuschuss 25 % = 1.000", b.bildungszuschussMonat, 1000);
eq("Summe 60 × 3.000 + 24 × 1.000", b.ueGSumme, 204000);
const b2 = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 48, dienstbezuege: 3000, bildungsMonate: 99 });
eq("Bildungsmonate auf Bezugsdauer gekappt", b2.bildungsMonate, 12);

// Zulassungs- / Eingliederungsschein.
const z = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 144, dienstbezuege: 4000, schein: "zulassung" });
eq("ZS: ÜGG bleiben", z.monate, 60);
eq("ZS: Beihilfe 50 %", z.beihilfe, 16000);
const es = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 144, dienstbezuege: 4000, schein: "eingliederung" });
eq("ES: keine ÜGG", es.ueGSumme, 0);
eq("ES: Beihilfe 25 %", es.beihilfe, 8000);
eq("ES: Hinweis", es.hinweis, "ausgleichsbezuege");

// Eigener Antrag.
const e1 = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 40, dienstbezuege: 3000, endgrund: "eigenerAntrag" });
eq("eigener Antrag < 4 J.: nichts", e1.gesamt, 0);
eq("eigener Antrag < 4 J.: Hinweis", e1.hinweis, "keinAnspruch");
const e2 = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 72, dienstbezuege: 3000, endgrund: "eigenerAntrag" });
eq("eigener Antrag 6 J.: höchstens 24 Monate", e2.monate, 24);
eq("eigener Antrag: Ermessen", e2.hinweis, "ermessen");

// Förderungsplan überschreibt (§ 7 Abs. 10).
const f = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 156, dienstbezuege: 5000, monateFoerderplan: 24 });
eq("Förderplan 24 Monate", f.monate, 24);
eq("Tabelle wäre 60", f.monateAusTabelle, 60);
eq("Summe 24 × 3.750", f.ueGSumme, 90000);

// Kurze Dienstzeit: 8 Monate → keine ÜGG, Beihilfe 1,5-fach.
const k = u.berechneUebergangsgebuehrnisse({ dienstzeitMonate: 8, dienstbezuege: 2400 });
eq("8 Monate: keine ÜGG", k.monate, 0);
eq("8 Monate: Beihilfe 3.600", k.beihilfe, 3600);

// § 52 SVG Berufssoldaten: max. 5-fach.
eq("BS 0 Jahre", u.faktorBerufssoldat(0), 0);
eq("BS 1 Jahr", u.faktorBerufssoldat(1), 1);
eq("BS 4 Jahre", u.faktorBerufssoldat(4), 2.5);
eq("BS 9 Jahre = 5", u.faktorBerufssoldat(9), 5);
eq("BS 20 Jahre gedeckelt", u.faktorBerufssoldat(20), 5);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE UEBERGANGSGEBUEHRNISSE-PRUEFUNGEN BESTANDEN");
