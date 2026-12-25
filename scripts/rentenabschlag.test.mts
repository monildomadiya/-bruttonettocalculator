// npm run test:rentenabschlag — § 77 / § 187a SGB VI (Stand 19.12.2026).
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = pathToFileURL(path.resolve(import.meta.dirname, "..") + "/").href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { if (s.startsWith("@/")) return n(${JSON.stringify(root)} + s.slice(2) + ".ts", c); return n(s, c); }`
    )
);
const ra = await import("../lib/rentenabschlag.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.011) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// § 187 Abs. 3: Beitragssatz × vorläufiges Durchschnittsentgelt.
eq("Beitrag je EP 2026 (18,6 % × 51.944)", ra.beitragJeEntgeltpunkt(2026), 9661.58);
eq("Beitrag je EP 2027 (18,6 % × 53.452)", ra.beitragJeEntgeltpunkt(2027), 9942.07);

// Jahrgang 1964 (15.6.), langjährig versichert, Beginn mit 63: 48 Monate, 14,4 %.
const geb = new Date(1964, 5, 15);
const a = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2027, 6, 1), renteOhneAbschlag: 1500 });
eq("48 Monate vorzeitig", a.monateVorzeitig, 48);
eq("Abschlag 14,4 %", a.abschlagProzent, 14.4);
eq("Zugangsfaktor 0,856", a.zugangsfaktor, 0.856);
eq("Rente mit Abschlag 1.284 €", a.renteMit, 1284);
eq("Abschlag 216 €", a.abschlagEuro, 216);
eq("Vorsprung 48 × 1.284", a.vorsprung, 61632);
eq("Break-even 286 Monate (61.632 / 216 aufgerundet)", a.breakEvenMonate, 286);
eq("Break-even-Alter 90 J.", a.breakEvenAlter?.jahre, 90);
eq("Break-even-Alter + 10 Monate", a.breakEvenAlter?.monate, 10);
// § 187a Abs. 3: EP × (1 − ZF) × Beitrag je EP / ZF.
const ausgleichSoll = Math.round((1500 / 42.52) * 0.144 * (0.186 * 53452) / 0.856 * 100) / 100;
eq("Ausgleichszahlung 2027", a.ausgleich.betrag, ausgleichSoll, 0.6);
eq("Amortisation 274 Monate", a.ausgleich.amortisationMonate, Math.ceil(ausgleichSoll / 216));

// Beginn 1.1.2029 → 30 Monate vor dem 1.7.2031 → 9 %.
const b = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2029, 0, 1), renteOhneAbschlag: 1500 });
eq("30 Monate", b.monateVorzeitig, 30);
eq("9 %", b.abschlagProzent, 9);
eq("Rente 1.365 €", b.renteMit, 1365);

// Zu früh → auf frühestmöglichen Beginn gesetzt.
const c = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2026, 0, 1), renteOhneAbschlag: 1500 });
eq("zu früh erkannt", c.zuFrueh, true);
eq("zu früh → 48 Monate", c.monateVorzeitig, 48);

// Abschlagsfreier Beginn → 0.
const d = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2031, 6, 1), renteOhneAbschlag: 1500 });
eq("abschlagsfrei 0 Monate", d.monateVorzeitig, 0);
eq("Rente unverändert", d.renteMit, 1500);
eq("kein Break-even", d.breakEvenMonate, null);
eq("kein Ausgleich", d.ausgleich.betrag, 0);

// Schwerbehindert, Jahrgang 1964: ab 62 mit 36 Monaten = 10,8 %.
const e = ra.berechneRentenabschlag({ geburt: geb, rentenart: "schwerbehindert", beginn: new Date(2026, 6, 1), renteOhneAbschlag: 1500 });
eq("SB 36 Monate", e.monateVorzeitig, 36);
eq("SB 10,8 %", e.abschlagProzent, 10.8);

// Beitragslücke: 50.000 €/Jahr, 48 Monate früher aufhören (Durchschnittsentgelt 2027: 53.452 €).
const f = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2027, 6, 1), renteOhneAbschlag: 1500, gehaltJahr: 50000 });
eq("EP-Lücke 200.000 / 53.452", f.epLuecke, 3.7417, 0.0001);
eq("Lücke in € (3,7417 × 42,52)", f.lueckeEuro, 159.1);
eq("Rente mit Abschlag und Lücke", f.renteMit, Math.round((1500 / 42.52 - 200000 / 53452) * 0.856 * 42.52 * 100) / 100);
// Gehalt über der BBG wird gekappt.
const g = ra.berechneRentenabschlag({ geburt: geb, rentenart: "langjaehrig", beginn: new Date(2027, 6, 1), renteOhneAbschlag: 1500, gehaltJahr: 200000 });
eq("BBG-Kappung 106.200", g.epLuecke, (106200 / 12 * 48) / 53452, 0.0001);

// Tabelle.
const t = ra.abschlagTabelle([12, 48]);
eq("12 Monate 3,6 %", t[0].prozent, 3.6);
eq("12 Monate Break-even 26,8 J. (12 × 0,964 / 0,036 / 12)", t[0].breakEvenJahre, 26.8);
eq("48 Monate Break-even 23,8 J.", t[1].breakEvenJahre, 23.8);

eq("Dativ", ra.formatAlterDativ({ jahre: 90, monate: 10 }), "90 Jahren und 10 Monaten");
eq("Dativ 1 Monat", ra.formatAlterDativ({ jahre: 64, monate: 1 }), "64 Jahren und 1 Monat");

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE RENTENABSCHLAG-PRUEFUNGEN BESTANDEN");
