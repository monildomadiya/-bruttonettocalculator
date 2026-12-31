/**
 * Zusatzversorgung (VBL) gegen den Gehaltsrechner von oeffentlicher-dienst.info,
 * abgelesen am 31.12.2026: TV-L ab 01.03.2027, Steuerjahr 2027, KV 17,5 %,
 * kinderlos, ohne Kirche. Die Referenz rechnet die Lohnsteuer nach dem Entwurf
 * der Steuerreform, deshalb hier szenario "entwurf2027".  npm run test:zv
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
const { nettoMitZv, sonderzahlungMitZv, zvBemessung } = await import("../lib/zusatzversorgung.ts");
const { calculateNetto } = await import("../lib/taxCalculator.ts");

let failed = 0;
function ok(name: string, cond: boolean, extra = "") {
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}
const nah = (a: number, b: number, t = 0.021) => Math.abs(a - b) <= t;

// [Name, Kasse, Brutto, Klasse, SV-Brutto, Eigenanteil, Lohnsteuer mit Soli, Netto, Toleranz Netto]
const REFERENZ: [string, "west" | "ost", number, 1 | 3, number, number, number, number, number][] = [
  ["E 9b/3", "west", 4115.77, 1, 4273.97, 74.5, 539.75, 2559.11, 0.02],
  ["E 5/2", "west", 3367.91, 1, 3485.05, 60.96, 363.75, 2174.75, 0.02],
  ["E 13/1", "west", 4854.56, 1, 5053.32, 87.87, 727.91, 2924.52, 0.02],
  ["E 13/4 Klasse III", "west", 5991.03, 3, 6252.18, 108.44, 596.33, 3907.66, 0.02],
  ["E 12/5", "west", 6568.65, 1, 6861.51, 118.89, 1227.33, 3765.17, 0.02],
  ["E 9b/3", "ost", 4115.77, 1, 3971.18, 174.92, 497.33, 2567.88, 0.02],
  ["E 5/2", "ost", 3367.91, 1, 3247.17, 143.14, 331.75, 2177.02, 0.02],
];
for (const [name, kasse, brutto, steuerklasse, svBrutto, an, steuer, netto, tol] of REFERENZ) {
  const r = nettoMitZv(brutto, kasse, { steuerklasse, szenario: "entwurf2027" });
  ok(
    `${name} ${kasse}`,
    nah(r.svBrutto, svBrutto) && nah(r.eigenanteil, an) && nah(r.steuer, steuer) && nah(r.netto, netto, tol),
    `Netto ${r.netto} (Referenz ${netto}), SV-Brutto ${r.svBrutto}, Steuer ${r.steuer}`,
  );
}

// E 13/4 Ost: Arbeitgeber- und Arbeitnehmerbeitrag liegen zusammen über 4 % der
// BBG. Die Referenz lässt den Arbeitgeberbeitrag dabei weg, § 1 SvEV nicht.
const o = nettoMitZv(5991.03, "ost", { steuerklasse: 3, szenario: "entwurf2027" });
ok("E 13/4 Ost Klasse III: höchstens 6 € unter der Referenz", 3919.13 - o.netto >= 0 && 3919.13 - o.netto < 6, String(o.netto));

// Teilzeit unter 100 € Umlage: 2,5 % minus 13,30 €.
ok("Teilzeit 960,98 €: SV-Brutto", nah(zvBemessung(960.98, "west").svBrutto, 971.71));

// Ohne Kasse muss es das normale Netto sein.
const normal = calculateNetto({ bruttoMonat: 4115.77, jahr: 2027, steuerklasse: 1, verheiratet: false, kinderlosUeber23: true, kirche: false });
ok("ohne Zusatzversorgung = Engine", nettoMitZv(4115.77, "ohne").netto === normal.nettoMonat);
const vorteil = normal.nettoMonat - nettoMitZv(4115.77, "west").netto;
ok("VBL West kostet in E 9b/3 rund 109 € netto", nah(vorteil, 109, 1), vorteil.toFixed(2));

// Jahreswert der Referenz: 32.241,29 € netto im Jahr minus zwölf Monatsnetto.
const jsz = sonderzahlungMitZv(4115.77, 3060.07, "west");
ok("Jahressonderzahlung E 9b/3 netto", nah(jsz.netto, 32241.29 - 12 * 2559.11, 12), `${jsz.netto} (Referenz ${(32241.29 - 12 * 2559.11).toFixed(2)})`);

console.log(failed ? `\n${failed} fehlgeschlagen` : "\nAlle Prüfpunkte bestanden");
process.exit(failed ? 1 : 0);
