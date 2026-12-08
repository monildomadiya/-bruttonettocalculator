/**
 * Aktivrente-Engine (lib/aktivrente.ts) gegen feste Prüfpunkte.
 * Run: npm run test:aktivrente
 *
 * Geprüft werden die Eigenschaften, die aus § 3 Nr. 21 EStG und den
 * SV-Regeln des arbeitenden Vollrentners folgen — nicht einzelne
 * Euro-Beträge aus einer fremden Quelle, denn eine amtliche
 * Vergleichstabelle zur Aktivrente gibt es nicht.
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
const { calculateAktivrente, AKTIVRENTE_FREIBETRAG_MONAT } = await import("../lib/aktivrente.ts");

let failed = 0;
function ok(name: string, cond: boolean, extra = "") {
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}
function approx(name: string, got: number, want: number, eps = 0.01) {
  const good = Math.abs(got - want) <= eps;
  console.log(`${good ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!good) failed++;
}

const basis = { renteMonat: 1500, rentenbeginn: 2026, kinderlos: false, jahr: 2026 as const };

// --- Freibetrag ---
approx("Freibetrag", AKTIVRENTE_FREIBETRAG_MONAT, 2000, 0);

const a1500 = calculateAktivrente({ ...basis, lohnMonat: 1500 });
approx("1.500 € Lohn: genutzter Freibetrag", a1500.freibetragGenutztMonat, 1500, 0);
approx("1.500 € Lohn: verfallender Rest", a1500.freibetragUngenutztMonat, 500, 0);
approx("1.500 € Lohn: Lohn über Freibetrag", a1500.lohnUeberFreibetragMonat, 0, 0);

const a3000 = calculateAktivrente({ ...basis, lohnMonat: 3000 });
approx("3.000 € Lohn: genutzter Freibetrag", a3000.freibetragGenutztMonat, 2000, 0);
approx("3.000 € Lohn: Lohn über Freibetrag", a3000.lohnUeberFreibetragMonat, 1000, 0);
approx("3.000 € Lohn: steuerfrei im Jahr", a3000.mit.steuerfreierLohnJahr, 24000, 0);
approx("3.000 € Lohn: steuerpflichtig im Jahr", a3000.mit.steuerpflichtigerLohnJahr, 12000, 0);

// --- Die Aktivrente senkt die Steuer, nie umgekehrt ---
for (const lohn of [0, 500, 1000, 2000, 2500, 3000, 5000, 8000]) {
  const r = calculateAktivrente({ ...basis, lohnMonat: lohn });
  ok(`Ersparnis >= 0 bei ${lohn} € Lohn`, r.ersparnisJahr >= -0.01, `${r.ersparnisJahr.toFixed(0)} €`);
  ok(
    `Netto mit >= Netto ohne bei ${lohn} € Lohn`,
    r.mit.nettoMonat >= r.ohne.nettoMonat - 0.01,
    `${r.mit.nettoMonat.toFixed(0)} € vs ${r.ohne.nettoMonat.toFixed(0)} €`,
  );
}

// Ohne Lohn gibt es nichts freizustellen.
const a0 = calculateAktivrente({ ...basis, lohnMonat: 0 });
approx("0 € Lohn: keine Ersparnis", a0.ersparnisJahr, 0, 0.01);

// --- Die Ersparnis steigt mit dem Lohn, bis der Freibetrag voll ist ---
const e = [500, 1000, 1500, 2000].map(
  (l) => calculateAktivrente({ ...basis, lohnMonat: l }).ersparnisJahr,
);
ok("Ersparnis wächst bis 2.000 €", e[0] < e[1] && e[1] < e[2] && e[2] < e[3], e.map((x) => x.toFixed(0)).join(" < "));

// Oberhalb von 2.000 € wächst die Ersparnis weiter, aber nur noch über den
// Steuersatz auf den freigestellten Betrag — nie sprunghaft.
const e2500 = calculateAktivrente({ ...basis, lohnMonat: 2500 }).ersparnisJahr;
const e3000 = calculateAktivrente({ ...basis, lohnMonat: 3000 }).ersparnisJahr;
ok("Ersparnis oberhalb 2.000 € weiter steigend", e3000 >= e2500 && e2500 >= e[3], `${e[3].toFixed(0)} ≤ ${e2500.toFixed(0)} ≤ ${e3000.toFixed(0)}`);

// --- Sozialversicherung bleibt unangetastet (Aktivrente ist nur Steuer) ---
const svMit = calculateAktivrente({ ...basis, lohnMonat: 2000 });
ok("SV auf Lohn > 0 trotz Steuerfreiheit", svMit.svLohnMonat > 0, `${svMit.svLohnMonat.toFixed(2)} €`);
// KV ermäßigt 7,0 % + halber Zusatzbeitrag 1,45 % + PV 1,8 % = 10,25 %
approx("SV-Satz auf 2.000 € Lohn", svMit.svLohnMonat, 2000 * 0.1025, 0.01);

const svKinderlos = calculateAktivrente({ ...basis, lohnMonat: 2000, kinderlos: true });
// + Kinderlosenzuschlag 0,6 Pp. (2026) → 10,85 %
approx("SV-Satz kinderlos 2026", svKinderlos.svLohnMonat, 2000 * 0.1085, 0.01);
const svKinderlos27 = calculateAktivrente({ ...basis, lohnMonat: 2000, kinderlos: true, jahr: 2027 });
// 2027: Zuschlag 0,9 Pp. (PNOG) → 11,15 %
approx("SV-Satz kinderlos 2027", svKinderlos27.svLohnMonat, 2000 * 0.1115, 0.01);

// --- Beitragsbemessungsgrenze: Rente zählt zuerst (§ 238 SGB V) ---
const hoch = calculateAktivrente({ ...basis, renteMonat: 6000, lohnMonat: 3000, jahr: 2026 });
// BBG KV/PV 2026: 69.750 €/Jahr = 5.812,50 €/Monat — die Rente schöpft sie aus,
// für den Lohn bleibt nichts übrig.
approx("Lohn-SV bei ausgeschöpfter BBG", hoch.svLohnMonat, 0, 0.01);
ok("Rente-SV bei ausgeschöpfter BBG > 0", hoch.svRenteMonat > 0, `${hoch.svRenteMonat.toFixed(2)} €`);
approx("BBG 2026", hoch.kvPvBbgJahr, 69750, 0);
approx("BBG 2027", calculateAktivrente({ ...basis, lohnMonat: 2000, jahr: 2027 }).kvPvBbgJahr, 76500, 0);

// --- Entwurfsflagge ---
ok("2026 ist kein Entwurf", calculateAktivrente({ ...basis, lohnMonat: 2000 }).istEntwurf === false);
ok("2027 ist Entwurf", calculateAktivrente({ ...basis, lohnMonat: 2000, jahr: 2027 }).istEntwurf === true);

// --- Besteuerungsanteil der Rente wird durchgereicht ---
approx("Besteuerungsanteil Rentenbeginn 2026", a1500.besteuerungsanteilProzent, 84, 0);
approx(
  "Besteuerungsanteil Rentenbeginn 2010",
  calculateAktivrente({ ...basis, lohnMonat: 1500, rentenbeginn: 2010 }).besteuerungsanteilProzent,
  60,
  0,
);

// --- Kirchensteuer erhöht die Steuer, aber nicht die Ersparnisrichtung ---
const kirche = calculateAktivrente({ ...basis, lohnMonat: 3000, kirchensteuer: 0.09 });
ok("Kirchensteuer erhöht die Steuer", kirche.mit.steuerJahr > a3000.mit.steuerJahr);
ok("Kirchensteuer erhöht auch die Ersparnis", kirche.ersparnisJahr > a3000.ersparnisJahr);

// --- Anker: der Ratgeber "aktivrente" nennt dieselbe Ersparnis ---
// Artikel und Rechner dürfen sich nicht widersprechen; der Artikel rechnet
// 1.500 € Rente + 2.000 € Lohn, Rentenbeginn 2026, mit Kindern, ohne Kirche.
const { post } = await import("../content/blog/aktivrente.ts");
const artikelTreffer = post.answer.match(/rund ([\d.]+) € Steuern/);
const artikelWert = artikelTreffer ? Number(artikelTreffer[1].replace(/\./g, "")) : NaN;
const rechnerWert = calculateAktivrente({ ...basis, lohnMonat: 2000 }).ersparnisJahr;
ok(
  "Ratgeber und Rechner nennen dieselbe Ersparnis",
  Number.isFinite(artikelWert) && Math.abs(artikelWert - rechnerWert) <= 1,
  `Artikel ${artikelWert} € vs Rechner ${rechnerWert.toFixed(0)} €`,
);

console.log(failed === 0 ? "\nAlle Prüfpunkte bestanden." : `\n${failed} Prüfpunkt(e) fehlgeschlagen.`);
process.exit(failed === 0 ? 0 : 1);
