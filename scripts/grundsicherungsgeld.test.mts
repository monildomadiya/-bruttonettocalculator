/**
 * Grundsicherungsgeld (lib/grundsicherungsgeldRechner.ts) gegen den
 * Gesetzestext der §§ 11, 11b, 20, 21 und 72 SGB II, dazu der Freibetrag für
 * Grundrentenzeiten nach § 82a SGB XII (lib/grundsicherungAlter.ts).
 * Run: npm run test:gsg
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
const G = await import("../lib/grundsicherungsgeldRechner.ts");
const K = await import("../lib/kinderzuschlag.ts");
const A = await import("../lib/grundsicherungAlter.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!ok) failed++;
}
const basis = { paar: false, kinder0_5: 0, kinder6_13: 0, kinder14_17: 0, kinder18_24: 0, warmmiete: 500, brutto: 0 };

// § 11b Abs. 2, 3: Stufen von Hand gerechnet
approx("Freibetrag 80 €", G.erwerbsFreibetrag(80, false), 80);
approx("Freibetrag 520 €", G.erwerbsFreibetrag(520, false), 184);
approx("Freibetrag 1.000 €", G.erwerbsFreibetrag(1000, false), 328);
approx("Freibetrag ab 1.200 € ohne Kind", G.erwerbsFreibetrag(2000, false), 348);
approx("Freibetrag ab 1.500 € mit Kind", G.erwerbsFreibetrag(2000, true), 378);
for (const b of [50, 300, 700, 1100, 1400, 3000])
  approx(`wie beim Kinderzuschlag: ${b} €`, G.erwerbsFreibetrag(b, true), K.erwerbsfreibetrag(b));

// Alleinstehend, 500 € Warmmiete, ohne Einkommen: 563 + 500
approx("Single ohne Lohn", G.grundsicherungsgeldBerechnen(basis).anspruch, 1063);
// Minijob 520 €: 184 € bleiben, 336 € werden angerechnet
const mini = G.grundsicherungsgeldBerechnen({ ...basis, brutto: 520 });
approx("Minijob 520 €: Anspruch", mini.anspruch, 727);
approx("Minijob 520 €: verfügbar", mini.verfuegbar, 1247);
// Der Freibetrag richtet sich nach dem Brutto, angerechnet wird das Netto
const voll = G.grundsicherungsgeldBerechnen({ ...basis, brutto: 1200, netto: 950 });
approx("1.200 € brutto, 950 € netto: angerechnet", voll.erwerbAngerechnet, 602);
approx("1.200 € brutto, 950 € netto: Anspruch", voll.anspruch, 461);
// Alleinerziehend, 1 Kind unter 6: Mehrbedarf 36 %, Kindergeld 259 €, Sofortzuschlag 25 €
const allein = G.grundsicherungsgeldBerechnen({ ...basis, kinder0_5: 1, warmmiete: 600 });
approx("Alleinerziehend: Mehrbedarf", allein.mehrbedarf, 202.68);
approx("Alleinerziehend: Anspruch", allein.anspruch, 563 + 357 + 202.68 + 600 - 259);
approx("Alleinerziehend: verfügbar", allein.verfuegbar, 563 + 357 + 202.68 + 600 + 25);
// Paar mit zwei Kindern (6–13), 800 € Warmmiete: kein Mehrbedarf
const paar = G.grundsicherungsgeldBerechnen({ ...basis, paar: true, kinder6_13: 2, warmmiete: 800 });
approx("Paar, 2 Kinder: Anspruch", paar.anspruch, 2 * 506 + 2 * 390 + 800 - 2 * 259);
// Lohn deckt den Bedarf: kein Anspruch, kein Sofortzuschlag
const satt = G.grundsicherungsgeldBerechnen({ ...basis, brutto: 3000 });
approx("3.000 € brutto: kein Anspruch", satt.anspruch, 0);
approx("3.000 € brutto: kein Sofortzuschlag", satt.sofortzuschlag, 0);

// § 82a SGB XII: 100 € + 30 % des Rests, höchstens die Hälfte von 563 €
approx("Grundrentenzeiten: 80 € Rente", A.grundrentenFreibetrag(80), 80);
approx("Grundrentenzeiten: 600 € Rente", A.grundrentenFreibetrag(600), 250);
approx("Grundrentenzeiten: 800 € Rente (Höchstbetrag)", A.grundrentenFreibetrag(800), 281.5);

console.log(failed === 0 ? "\nAlle Prüfungen bestanden." : `\n${failed} Abweichungen.`);
process.exit(failed === 0 ? 0 : 1);
