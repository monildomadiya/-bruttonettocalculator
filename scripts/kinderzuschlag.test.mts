/**
 * Kinderzuschlag (lib/kinderzuschlag.ts) gegen die Rechenbeispiele der
 * Durchführungsanweisung Kinderzuschlag (DA-KiZ, Stand 20.02.2026).
 * Run: npm run test:kiz
 */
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
const K = await import("../lib/kinderzuschlag.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!ok) failed++;
}

// DA-KiZ C.3.3 Abs. 4: Frau T., alleinerziehend, 2 Kinder, Miete 400 €, Erwerb 600 €, anderes Einkommen 450 €.
const t = K.kinderzuschlagKern({ alleinerziehend: true, kinderAlter: [4, 9], kindEinkommen: [0, 0], warmmiete: 400, erwerbAngerechnet: 600, sonstiges: 450 });
approx("Frau T.: Bedarf der Mutter", t.bedarfEltern, 1017.68);
approx("Frau T.: Mehrbedarf 36 %", t.mehrbedarf, 202.68);
approx("Frau T.: Minderung", t.minderungEltern, 14.54, 0.01);

// DA-KiZ C.3.3 Abs. 5: Rentnerehepaar X., 3 Kinder, Wohnkostenanteil 400 €, Rente 1.450 €, Erwerb 300 € -> 718 €.
const x = K.kinderzuschlagKern({ alleinerziehend: false, kinderAlter: [12, 14, 16], kindEinkommen: [0, 0, 0], warmmiete: 400 / 0.62, erwerbAngerechnet: 300, sonstiges: 1450 });
approx("Ehepaar X.: Bedarf", x.bedarfEltern, 1412);
approx("Ehepaar X.: KiZ", x.kiz, 718);

// DA-KiZ C.3.3 Abs. 6: Patchwork, Kinder 5 und 8, Kind 8 mit 100 € Einkommen, Miete 600 €, Elterneinkommen 1.538 € -> 504 € (231 + 273).
const p = K.kinderzuschlagKern({ alleinerziehend: false, kinderAlter: [8, 5], kindEinkommen: [100, 0], warmmiete: 600, erwerbAngerechnet: 1538, sonstiges: 0 });
approx("Patchwork: Bedarf Eltern", p.bedarfEltern, 1438);
approx("Patchwork: KiZ gesamt", p.kiz, 504);
approx("Patchwork: Kind 1", p.jeKind[0], 231);
approx("Patchwork: Kind 2", p.jeKind[1], 273);

// § 11b SGB II: Höchstfreibetrag mit Kind 378 € (100 + 84 + 144 + 50).
approx("Freibetrag 1.500 €", K.erwerbsfreibetrag(1500), 378);
approx("Freibetrag 520 €", K.erwerbsfreibetrag(520), 184);

// Mindesteinkommen: Paar mit 800 € brutto bekommt nichts.
const m = K.kinderzuschlagBerechnen({ alleinerziehend: false, bruttoA: 800, bruttoB: 0, kinderAlter: [3], kindEinkommen: [0], warmmiete: 700, sonstiges: 0 });
approx("Paar 800 € brutto: kein KiZ", m.kiz, 0);

console.log(failed ? `\n${failed} FEHLER` : "\nALL KINDERZUSCHLAG CHECKS PASSED");
if (failed) process.exit(1);
