// npm run test:witwenpension-at — § 264 ASVG gegen Gesetzestext und PVA-Angaben (Stand 2026).
import { basisProzentsatz, berechneWitwenpensionAT, befristung } from "../lib/witwenpensionAT.ts";

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.011) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

// Abs. 2 und PVA: gleich → 40 %, Verstorbener 3× so viel → 60 %, Witwe > 2⅓× → 0 %.
eq("Anteil 100 %", basisProzentsatz(100), 40);
eq("Anteil 1/3 (PVA: 3× → 60 %)", basisProzentsatz(100 / 3), 60);
eq("Anteil 10 % (Deckel 60)", basisProzentsatz(10), 60);
eq("Anteil 233,33 % (PVA: 2⅓× → 0 %)", basisProzentsatz(700 / 3), 0);
eq("Anteil 300 % (Untergrenze 0)", basisProzentsatz(300), 0);
eq("Anteil 50 %", basisProzentsatz(50), 55);
eq("Anteil 150 %", basisProzentsatz(150), 25);
eq("Anteil 99,5 % (Teile verhältnismäßig)", basisProzentsatz(99.5), 40.15);

// Berechnungsgrundlage = Zwei-Jahres-Einkommen / 24.
const a = berechneWitwenpensionAT({ pensionVerstorben: 2000, einkommenVerstorben2J: 96000, einkommenWitwe2J: 48000, eigenesEinkommenMonat: 3000 });
eq("BG Verstorbener", a.bgVerstorben, 4000);
eq("BG Witwe", a.bgWitwe, 2000);
eq("Anteil 50 → 55 %", a.basisProzent, 55);
eq("Basispension 1.100", a.basisPension, 1100);
eq("keine Erhöhung (Summe 4.100 > 2.616,70)", a.pension, 1100);

// Abs. 6: Erhöhung bis zum Grenzbetrag 2.616,70 €.
const b = berechneWitwenpensionAT({ pensionVerstorben: 2000, einkommenVerstorben2J: 50000, einkommenWitwe2J: 50000, eigenesEinkommenMonat: 1500 });
eq("gleich → 40 % = 800", b.basisPension, 800);
eq("Erhöhung auf 2.616,70 − 1.500 = 1.116,70", b.pension, 1116.7);
eq("Erhöhung 316,70", b.erhoehung, 316.7);
eq("Gesamt = Grenzbetrag", b.gesamtMonat, 2616.7);

// 2027: Grenzbetrag 2.705,67 € (Arbeiterkammer „Hinterbliebenenpension“).
const b27 = berechneWitwenpensionAT({ pensionVerstorben: 2000, einkommenVerstorben2J: 50000, einkommenWitwe2J: 50000, eigenesEinkommenMonat: 1700, jahr: 2027 });
eq("2027: Erhöhung auf 2.705,67 − 1.700 = 1.005,67", b27.pension, 1005.67);
eq("2027: Gesamt = Grenzbetrag", b27.gesamtMonat, 2705.67);

// Ohne eigenes Einkommen: höchstens 60 %.
const c = berechneWitwenpensionAT({ pensionVerstorben: 2000, einkommenVerstorben2J: 50000, einkommenWitwe2J: 50000, eigenesEinkommenMonat: 0 });
eq("ohne Einkommen → 60 % = 1.200", c.pension, 1200);
eq("Endprozent 60", c.endProzent, 60);

// Abs. 6 Satz 3: 60-%-Pension (3.000) > Grenzbetrag → tritt an dessen Stelle.
const d = berechneWitwenpensionAT({ pensionVerstorben: 5000, einkommenVerstorben2J: 100000, einkommenWitwe2J: 100000, eigenesEinkommenMonat: 500 });
eq("Basis 40 % = 2.000", d.basisPension, 2000);
eq("Erhöhung bis 3.000 − 500 = 2.500", d.pension, 2500);
const d2 = berechneWitwenpensionAT({ pensionVerstorben: 5000, einkommenVerstorben2J: 100000, einkommenWitwe2J: 100000, eigenesEinkommenMonat: 3000 });
eq("keine Erhöhung bei Summe 5.000 ≥ 3.000", d2.pension, 2000);

// Abs. 6a: Kürzung über 8.460 €.
const e = berechneWitwenpensionAT({ pensionVerstorben: 8000, einkommenVerstorben2J: 200000, einkommenWitwe2J: 200000, eigenesEinkommenMonat: 6000 });
eq("Basis 3.200", e.basisPension, 3200);
eq("Kürzung 6.000 + 3.200 − 8.460 = 740", e.kuerzung, 740);
eq("Pension 2.460", e.pension, 2460);
const e2 = berechneWitwenpensionAT({ pensionVerstorben: 3000, einkommenVerstorben2J: 100000, einkommenWitwe2J: 50000, eigenesEinkommenMonat: 9000 });
eq("Kürzung bis 0", e2.pension, 0);

// Verstorbener ohne Einkommen, Witwe mit Einkommen → 0 %; beide ohne → 40 %.
eq("BG V = 0", berechneWitwenpensionAT({ pensionVerstorben: 1000, einkommenVerstorben2J: 0, einkommenWitwe2J: 10000, eigenesEinkommenMonat: 3000 }).basisProzent, 0);
eq("beide 0", berechneWitwenpensionAT({ pensionVerstorben: 1000, einkommenVerstorben2J: 0, einkommenWitwe2J: 0, eigenesEinkommenMonat: 3000 }).basisProzent, 40);

// Befristung (PVA-Fallgruppen).
eq("unter 35, 8 J. Ehe → befristet", befristung({ alterWitwe: 30, ehedauer: 8, statusBeiHeirat: "aktiv", altersunterschied: 2, ausnahme: false }).befristet, true);
eq("unter 35, 10 J. Ehe → unbefristet", befristung({ alterWitwe: 34, ehedauer: 10, statusBeiHeirat: "aktiv", altersunterschied: 2, ausnahme: false }).befristet, false);
eq("unter 35, Kind → unbefristet", befristung({ alterWitwe: 30, ehedauer: 1, statusBeiHeirat: "aktiv", altersunterschied: 2, ausnahme: true }).befristet, false);
eq("in Pension, Diff 22, 4 J. → befristet (5)", befristung({ alterWitwe: 50, ehedauer: 4, statusBeiHeirat: "inPension", altersunterschied: 22, ausnahme: false }).mindestEhedauer, 5);
eq("in Pension, Diff 30 → 10 J.", befristung({ alterWitwe: 40, ehedauer: 9, statusBeiHeirat: "inPension", altersunterschied: 30, ausnahme: false }).befristet, true);
eq("in Pension, Diff 10, 3 J. → unbefristet", befristung({ alterWitwe: 60, ehedauer: 3, statusBeiHeirat: "inPension", altersunterschied: 10, ausnahme: false }).befristet, false);
eq("über Regelalter, 1 J. → befristet", befristung({ alterWitwe: 55, ehedauer: 1, statusBeiHeirat: "ueberRegelalter", altersunterschied: 12, ausnahme: false }).befristet, true);
eq("ab 35, aktiv → unbefristet", befristung({ alterWitwe: 45, ehedauer: 1, statusBeiHeirat: "aktiv", altersunterschied: 3, ausnahme: false }).befristet, false);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE WITWENPENSION-AT-PRUEFUNGEN BESTANDEN");
