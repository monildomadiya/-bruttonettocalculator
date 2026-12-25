/**
 * SV 2027 (calculateNetto, `sv2027`) — Voreinstellung ist "entwurf". Der Name
 * stammt aus der Zeit vor den Beschlüssen; inzwischen gelten die Werte:
 * Beitragsbemessungsgrenzen 2027 (KV/PV 6.375 €, RV/ALV 8.850 € im Monat,
 * Bundesrat 20.11.2026) und Pflegezuschlag für Kinderlose 0,9 statt 0,6 Punkte
 * (Bundesrat 18.12.2026); übrige Sätze wie 2026. "beschlossen" = Stand 2026.
 *
 * Lohnsteuer 2027: Voreinstellung "ohneReform" = Programmablaufplan 2026 weiter
 * (BMF-Schreiben 4.12.2026). Der Reformtarif kommt nur mit `szenario`.
 * Run: npm run test:sv2027
 *
 * Erwartung (Steuerklasse I, ohne Kirche):
 *  - mit Kind (kein Zuschlag): unter 5.812,50 € brutto keine Änderung;
 *    8.000 €: KV/PV (6.375 − 5.812,50) × (8,75 % + 1,8 %) = 59,34 €;
 *    9.000 €: zusätzlich RV/ALV (8.850 − 8.450) × (9,3 % + 1,3 %) = 42,40 €
 *  - kinderlos: 4.000 € × 0,3 % = 12,00 €;
 *    8.000 €: 6.375 × 11,45 % − 5.812,50 × 11,15 % = 81,84 €
 *  - 2026 ignoriert den Schalter; Default 2027 = "entwurf"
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
const { calculateNetto } = await import("../lib/taxCalculator.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!ok) failed++;
}

const sv = (brutto: number, jahr: 2026 | 2027, sv2027?: "beschlossen" | "entwurf", kinderlos = true) =>
  calculateNetto({ bruttoMonat: brutto, jahr, verheiratet: false, kinderlosUeber23: kinderlos, kirche: false, steuerklasse: 1, sv2027 }).sv
    .summeMonat;

approx("4.000 € mit Kind: Entwurf = beschlossen", sv(4000, 2027, "entwurf", false) - sv(4000, 2027, "beschlossen", false), 0);
approx("8.000 € mit Kind: KV/PV-Mehrbeitrag", sv(8000, 2027, "entwurf", false) - sv(8000, 2027, "beschlossen", false), 59.34);
approx("9.000 € mit Kind: KV/PV + RV/ALV", sv(9000, 2027, "entwurf", false) - sv(9000, 2027, "beschlossen", false), 101.74);
approx("4.000 € kinderlos: Pflegezuschlag +0,3 %", sv(4000, 2027, "entwurf") - sv(4000, 2027, "beschlossen"), 12.0);
// Je Zweig auf Cent gerundet: KV 557,81 − 508,59, PV 172,13 − 139,50
approx("8.000 € kinderlos: Grenzen + Zuschlag", sv(8000, 2027, "entwurf") - sv(8000, 2027, "beschlossen"), 81.85, 0.001);
approx("Default 2027 = entwurf", sv(9000, 2027) - sv(9000, 2027, "entwurf"), 0);
approx("2026 ignoriert den Schalter", sv(9000, 2026, "entwurf") - sv(9000, 2026), 0);
approx(
  "PV-Satz AN 2027 kinderlos = 2,7 %",
  calculateNetto({ bruttoMonat: 3000, jahr: 2027, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 }).sv.pflegeSatzAnPct,
  2.7,
  0.0001
);

// Ab Januar 2027 läuft die Lohnsteuer nach dem PAP 2026 weiter: bei jedem
// Brutto dieselbe Steuer wie 2026, nur die Sozialabgaben ändern sich.
for (const b of [1500, 3000, 5000, 7000, 9000, 15000]) {
  const e = { bruttoMonat: b, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 as const };
  approx(`Default 2027 = PAP 2026: Lohnsteuer bei ${b} €`, calculateNetto({ ...e, jahr: 2027 }).steuer.summeMonat, calculateNetto({ ...e, jahr: 2026 }).steuer.summeMonat, 0.001);
}

// Mehr SV senkt über die Vorsorgepauschale 2027 das zvE — mit der Reform muss
// die Lohnsteuer deshalb bei den neuen SV-Werten etwas niedriger sein.
const lst = (sv2027: "beschlossen" | "entwurf") =>
  calculateNetto({ bruttoMonat: 9000, jahr: 2027, szenario: "entwurf2027", verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1, sv2027 }).steuer
    .summeMonat;
const ok = lst("entwurf") < lst("beschlossen");
console.log(`${ok ? "✓" : "✗"} 9.000 €: Lohnsteuer mit Reform und SV 2027 niedriger (${lst("entwurf").toFixed(2)} < ${lst("beschlossen").toFixed(2)})`);
if (!ok) failed++;

console.log(failed ? `\n${failed} CHECK(S) FAILED` : "\nALL SV-2027 CHECKS PASSED");
process.exit(failed ? 1 : 0);
