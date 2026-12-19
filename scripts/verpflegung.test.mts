// npm run test:verpflegung — § 9 Abs. 4a EStG / § 2 SvEV (Stand 19.12.2026).
const v = await import("../lib/verpflegung.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.006) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// Sachbezugswerte (§ 2 SvEV 2026, BR-Drs. 503/26 für 2027).
eq("Verpflegung 2026", v.verpflegungMonat(2026), 345);
eq("Verpflegung 2027", v.verpflegungMonat(2027), 355);
eq("Frühstück/Tag 2026", v.mahlzeitTag(2026, "fruehstueck"), 2.37);
eq("Mittag/Tag 2026", v.mahlzeitTag(2026, "mittag"), 4.57);
eq("Frühstück/Tag 2027", v.mahlzeitTag(2027, "fruehstueck"), 2.43);
eq("Mittag/Tag 2027", v.mahlzeitTag(2027, "mittag"), 4.7);
eq("Essenmarke 2026 max", v.essenmarkeHoechstwert(2026), 7.67);
eq("Essenmarke 2027 max", v.essenmarkeHoechstwert(2027), 7.8);
eq("Unterkunft 2027", v.unterkunftWert({ jahr: 2027 }), 289);
eq("Unterkunft 2026 Haushalt −15 %", v.unterkunftWert({ jahr: 2026, haushaltOderGemeinschaft: true }), 242.25);
eq("Unterkunft 2026 Haushalt + 2er-Belegung = 45 %", v.unterkunftWert({ jahr: 2026, haushaltOderGemeinschaft: true, belegung: 2 }), 128.25);

// Eintägig > 8 h ohne Mahlzeit: 14 €.
eq("eintägig", v.berechneVerpflegung({ tage: [{ art: "ueber8" }] }).summe, 14);
// Eintägig mit Mittagessen: 14 − 11,20 = 2,80.
eq("eintägig + Mittag", v.berechneVerpflegung({ tage: [{ art: "ueber8", mittag: true }] }).summe, 2.8);
// Kürzung höchstens bis 0: Mittag + Abend am 14-€-Tag.
eq("Kürzung gedeckelt", v.berechneVerpflegung({ tage: [{ art: "ueber8", mittag: true, abend: true }] }).summe, 0);
// Zuzahlung mindert die Kürzung: Mittag mit 5 € Eigenanteil → Kürzung 6,20.
eq("Zuzahlung", v.berechneVerpflegung({ tage: [{ art: "ueber8", mittag: true, zuzahlung: 5 }] }).summe, 7.8);
// 3 Übernachtungen mit Hotelfrühstück: 14 + 22,40 + 22,40 + 8,40 = 67,20.
const r = v.berechneVerpflegung({ tage: v.reiseTage(3, true) });
eq("Reise 3 Nächte Pauschalen 84", r.pauschalen, 84);
eq("Reise 3 Nächte Kürzung 16,80", r.kuerzungen, 16.8);
eq("Reise 3 Nächte Summe 67,20", r.summe, 67.2);
// Volltag mit allen 3 Mahlzeiten: 28 − 5,60 − 11,20 − 11,20 = 0.
eq("Volltag alle Mahlzeiten", v.berechneVerpflegung({ tage: [{ art: "voll", fruehstueck: true, mittag: true, abend: true }] }).summe, 0);
// Unter 8 h: nichts.
eq("unter 8 h", v.berechneVerpflegung({ tage: [{ art: "unter8" }] }).summe, 0);
// Dreimonatsfrist.
eq("Dreimonatsfrist", v.berechneVerpflegung({ tage: v.reiseTage(3, false), dreimonatsfristUeberschritten: true }).summe, 0);
// Erstattung: 67,20 Anspruch (ungekürzt 84), AG zahlt 150 → 67,20 steuerfrei, 82,80 pauschal (bis 2 × 84 = 168).
const e = v.berechneVerpflegung({ tage: v.reiseTage(3, true), erstattungArbeitgeber: 150 });
eq("steuerfrei 67,20", e.erstattungSteuerfrei, 67.2);
eq("pauschal 82,80", e.erstattungPauschal, 82.8);
eq("steuerpflichtig 0", e.erstattungSteuerpflichtig, 0);
const e2 = v.berechneVerpflegung({ tage: v.reiseTage(3, true), erstattungArbeitgeber: 200 });
eq("200 €: pauschal 100,80", e2.erstattungPauschal, 100.8);
eq("200 €: steuerpflichtig 32", e2.erstattungSteuerpflichtig, 32);
eq("keine Werbungskosten", e.werbungskosten, 0);
// AG zahlt 40 → Werbungskosten 27,20.
eq("Werbungskosten Differenz", v.berechneVerpflegung({ tage: v.reiseTage(3, true), erstattungArbeitgeber: 40 }).werbungskosten, 27.2);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE VERPFLEGUNGS-PRUEFUNGEN BESTANDEN");
