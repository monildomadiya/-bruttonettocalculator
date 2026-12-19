// npm run test:pflegegeld — §§ 36–38, 45b SGB XI; PNOG (BT-Drs. 21/9687), Stand 19.12.2026.
const p = await import("../lib/pflegegeld.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.006) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// § 37 Abs. 1 — 2026 = 2027, 2028 je +9 €.
eq("Pflegegeld PG 2 2026", p.pflegegeld(2, 2026), 347);
eq("Pflegegeld PG 5 2027", p.pflegegeld(5, 2027), 990);
eq("Pflegegeld PG 2 2028", p.pflegegeld(2, 2028), 356);
eq("Pflegegeld PG 4 2028", p.pflegegeld(4, 2028), 809);
eq("Pflegegeld PG 1", p.pflegegeld(1, 2027), 0);
eq("Sachleistung PG 3 2027", p.sachleistung(3, 2027), 1497);
eq("Sachleistung PG 5 2028", p.sachleistung(5, 2028), 2299);

// § 15 Abs. 3 — alte vs. neue Schwellen.
eq("12,5 Punkte bis 2026 → PG 1", p.pflegegradAusPunkten(12.5, "bis2026"), 1);
eq("12,5 Punkte ab 2027 → kein PG", p.pflegegradAusPunkten(12.5, "ab2027"), 0);
eq("28 Punkte bis 2026 → PG 2", p.pflegegradAusPunkten(28, "bis2026"), 2);
eq("28 Punkte ab 2027 → PG 1", p.pflegegradAusPunkten(28, "ab2027"), 1);
eq("48 Punkte bis 2026 → PG 3", p.pflegegradAusPunkten(48, "bis2026"), 3);
eq("48 Punkte ab 2027 → PG 2", p.pflegegradAusPunkten(48, "ab2027"), 2);
eq("70 Punkte → PG 4 (beide)", p.pflegegradAusPunkten(70, "ab2027"), 4);
eq("95 Punkte → PG 5", p.pflegegradAusPunkten(95, "bis2026"), 5);

// § 38 — Kombinationsleistung.
const k = p.kombinationsleistung(3, 2027, 748.5);
eq("Kombi PG 3: 50 % Sach → Pflegegeld", k.pflegegeld, 299.5);
eq("Kombi PG 3: Gesamtwert", k.gesamtWert, 1048);
const k2 = p.kombinationsleistung(2, 2026, 398);
eq("Kombi PG 2: 398 € Sach = 50 % → 173,50", k2.pflegegeld, 173.5);
const k3 = p.kombinationsleistung(4, 2028, 5000);
eq("Kombi: Sach über Budget gedeckelt", k3.sachGenutzt, 1859);
eq("Kombi: dann kein Pflegegeld", k3.pflegegeld, 0);
eq("Umwandlung 40 % PG 2", p.kombinationsleistung(2, 2027, 0).umwandlungMax, 318.4);

// § 45b — Entlastungsbetrag.
eq("Entlastung 2026 PG 1 monatlich", p.entlastungsbetrag(1, 2026).monat, 131);
eq("Entlastung 2027 PG 3 Quartal", p.entlastungsbetrag(3, 2027).quartal, 393);
eq("Entlastung 2027 PG 3 Jahr", p.entlastungsbetrag(3, 2027).jahr, 1572);
eq("Entlastung 2027 PG 1 neu → 0", p.entlastungsbetrag(1, 2027).jahr, 0);
eq("Entlastung 2027 PG 1 Besitzstand", p.entlastungsbetrag(1, 2027, true).jahr, 1572);
eq("Entlastung 2028 PG 1 Besitzstand bis 30.6.", p.entlastungsbetrag(1, 2028, true).jahr, 786);

// Teilmonat, Verhinderungspflege.
eq("Teilmonat PG 2 2026, 15 Tage", p.pflegegeldTeilmonat(2, 2026, 15), 173.5);
eq("Verhinderung Angehörige PG 3", p.verhinderungAngehoerigeMax(3, 2027), 1198);

console.log(fail ? `\n${fail} FEHLER` : "\nalle Tests ok");
if (fail) process.exit(1);
