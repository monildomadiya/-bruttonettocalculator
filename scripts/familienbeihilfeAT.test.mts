// npm run test:fbh-at — Familienbeihilfe AT gegen die Beträge des Bundeskanzleramts 2026.
import { auszahlungstermineFBH, familienbeihilfeAT, grundbetrag, geschwisterZuschlag, hatAnspruch } from "../lib/familienbeihilfeAT.ts";

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.001) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

eq("0 J.", grundbetrag(0), 138.4);
eq("2 J.", grundbetrag(2), 138.4);
eq("3 J.", grundbetrag(3), 148);
eq("10 J.", grundbetrag(10), 171.8);
eq("19 J.", grundbetrag(19), 200.4);
eq("Staffel 2", geschwisterZuschlag(2), 8.6);
eq("Staffel 3", geschwisterZuschlag(3), 21.1);
eq("Staffel 7", geschwisterZuschlag(7), 63.1);
eq("Staffel 9", geschwisterZuschlag(9), 63.1);
eq("Anspruch 18 ohne Ausbildung", hatAnspruch({ alter: 18 }), false);
eq("Anspruch 23 in Ausbildung", hatAnspruch({ alter: 23, inAusbildung: true }), true);
eq("Anspruch 24", hatAnspruch({ alter: 24, inAusbildung: true }), false);
eq("Anspruch 24 behindert", hatAnspruch({ alter: 24, behindert: true }), true);

// 1 Kind, 1 Jahr: 138,40 + 70,90 = 209,30 €
eq("1 Kind 1 J.", familienbeihilfeAT([{ alter: 1 }]).monat, 209.3);
// 2 Kinder 4 und 11: (148 + 8,60 + 70,90) + (171,80 + 8,60 + 70,90) = 478,80
const zwei = familienbeihilfeAT([{ alter: 4 }, { alter: 11 }]);
eq("2 Kinder 4/11", zwei.monat, 478.8);
eq("2 Kinder Schulstartgeld (nur 11 J.)", zwei.schulstartgeld, 121.4);
eq("2 Kinder Jahr", zwei.jahr, 478.8 * 12 + 121.4, 0.01);
// 3 Kinder, Mehrkindzuschlag 24,40 €
const drei = familienbeihilfeAT([{ alter: 1 }, { alter: 5 }, { alter: 8 }], { mehrkindzuschlag: true });
eq("3 Kinder Staffel", drei.geschwisterZuschlag, 21.1);
eq("3 Kinder Mehrkind", drei.mehrkindMonat, 24.4);
eq("3 Kinder Monat", drei.monat, 138.4 + 148 + 148 + 3 * 21.1 + 3 * 70.9, 0.01);
// Kind ohne Anspruch zählt nicht für die Staffel
eq("Staffel ohne 20-Jährigen ohne Ausbildung", familienbeihilfeAT([{ alter: 5 }, { alter: 20 }]).geschwisterZuschlag, 0);
// Behinderung
eq("Behinderung", familienbeihilfeAT([{ alter: 7, behindert: true }]).monat, 148 + 189.2 + 70.9, 0.01);

// Auszahlungstermine 2027 wie veröffentlicht (finanz.at, abgerufen 30.12.2026).
eq(
  "Termine 2027",
  auszahlungstermineFBH(2027).join(" "),
  "2027-01-08 2027-02-08 2027-03-08 2027-04-08 2027-05-07 2027-06-08 2027-07-08 2027-08-06 2027-09-08 2027-10-08 2027-11-08 2027-12-07",
);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALL FAMILIENBEIHILFE-AT CHECKS PASSED");
