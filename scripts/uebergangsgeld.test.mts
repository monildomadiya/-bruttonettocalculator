// npm run test:uebergangsgeld — handgerechnete Fälle nach §§ 66, 67 SGB IX.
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
const { uebergangsgeld, regelentgeltMaxTag } = await import("../lib/uebergangsgeld.ts");

let fail = 0;
function eq(name: string, got: number, want: number, tol = 0.01) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

// 3.000 € brutto, 2.000 € netto: 80 % = 80 €/Tag > Netto 66,67 → BG 66,67 × 68 % = 45,33
eq("3.000/2.000 ohne Kind", uebergangsgeld({ bruttoMonat: 3000, nettoMonat: 2000, mitKind: false }).tag, 45.33);
// mit Kind 75 % = 50,00
eq("3.000/2.000 mit Kind", uebergangsgeld({ bruttoMonat: 3000, nettoMonat: 2000, mitKind: true }).tag, 50);
// Einmalzahlung 3.000 €: RE 108,33; Netto 66,67 × 1,0833 = 72,22; 80 % = 86,67 → BG 72,22 × 75 % = 54,17
eq("mit 3.000 € Einmalzahlung", uebergangsgeld({ bruttoMonat: 3000, nettoMonat: 2000, einmalzahlungenJahr: 3000, mitKind: true }).tag, 54.17);
// 80-%-Grenze greift: 3.000 brutto, 2.600 netto (Kl. III) → 80 % = 80 < 86,67 → 80 × 68 % = 54,40
eq("80-%-Grenze greift", uebergangsgeld({ bruttoMonat: 3000, nettoMonat: 2600, mitKind: false }).tag, 54.4);
// BBG-Kappung 2026: 101.400 / 360 = 281,67; 80 % = 225,33 × 68 % = 153,23
eq("RE-Höchstwert 2026", regelentgeltMaxTag(2026), 281.67);
eq("BBG-Kappung 2026", uebergangsgeld({ jahr: 2026, bruttoMonat: 12000, nettoMonat: 9000, mitKind: false }).tag, 153.23);
// 2027 (Standard): 106.200 / 360 = 295,00; 80 % = 236,00 × 68 % = 160,48, mit Kind × 75 % = 177,00
eq("BBG-Kappung 2027", uebergangsgeld({ bruttoMonat: 12000, nettoMonat: 9000, mitKind: false }).tag, 160.48);
eq("Höchstbetrag 2027 mit Kind", uebergangsgeld({ bruttoMonat: 12000, nettoMonat: 9000, mitKind: true }).tag, 177);
eq("BBG 2027 (106.200 / 360)", regelentgeltMaxTag(2027), 295);
// Monat = 30 Tage
eq("Monat = Tag × 30", uebergangsgeld({ bruttoMonat: 3000, nettoMonat: 2000, mitKind: true }).monat, 1500);
const auto = uebergangsgeld({ bruttoMonat: 3500, mitKind: false });
eq("Netto aus Engine plausibel", auto.nettoMonat > 2000 && auto.nettoMonat < 2600 ? 1 : 0, 1);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log(`\nALL UEBERGANGSGELD CHECKS PASSED (3.500 € SK I: netto ${auto.nettoMonat}, ÜG ${auto.monat} €/Monat)`);
