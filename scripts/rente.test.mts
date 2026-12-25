/**
 * Nettorente-Engine (lib/renteNetto.ts) gegen feste Prüfpunkte.
 * Run: npm run test:rente
 *
 * Anker: Die 2026-Werte müssen exakt die Tabelle im Ratgeber
 * "rente-netto-berechnen" reproduzieren (dort per scripts/article-figures.mts
 * erzeugt) — sonst widersprechen sich Rechner und Artikel.
 */
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

// lib/renteNetto.ts importiert über den Next-Alias "@/…"; Node kennt den nicht.
const root = pathToFileURL(path.resolve(import.meta.dirname, "..") + "/").href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { if (s.startsWith("@/")) return n(${JSON.stringify(root)} + s.slice(2) + ".ts", c); return n(s, c); }`
    )
);
const { calculateRentenNetto, besteuerungsanteilProzent, steuerpflichtAbRente, pvSatzRentner } = await import("../lib/renteNetto.ts");
const { rentenbesteuerungRechnen } = await import("../lib/rentenbesteuerung.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want})`);
  if (!ok) failed++;
}

// Besteuerungsanteil (Wachstumschancengesetz: ab 2023 +0,5 Pp. je Jahrgang)
approx("Anteil 2005", besteuerungsanteilProzent(2005), 50, 0);
approx("Anteil 2020", besteuerungsanteilProzent(2020), 80, 0);
approx("Anteil 2022", besteuerungsanteilProzent(2022), 82, 0);
approx("Anteil 2023", besteuerungsanteilProzent(2023), 82.5, 0);
approx("Anteil 2026", besteuerungsanteilProzent(2026), 84, 0);
approx("Anteil 2027", besteuerungsanteilProzent(2027), 84.5, 0);
approx("Anteil 2058", besteuerungsanteilProzent(2058), 100, 0);

// Ratgeber-Tabelle 2026 (Rentenbeginn 2026, mit Kindern, ohne Kirche)
const r = (b: number, jahr: 2026 | 2027 = 2026, beginn = 2026) =>
  calculateRentenNetto({ bruttoRenteMonat: b, rentenbeginn: beginn, jahr, kinderlos: false });
approx("2026 · 1.200 € netto", r(1200).nettoRenteMonat, 1051.8);
approx("2026 · 1.500 € Steuer/Monat", r(1500).steuerMonat, 4.92);
approx("2026 · 2.000 € KV+PV", r(2000).kvMonat + r(2000).pvMonat, 247.0);
approx("2026 · 2.000 € netto", r(2000).nettoRenteMonat, 1681.14);
approx("2026 · 3.000 € netto", r(3000).nettoRenteMonat, 2377.41);
approx("2026 · Steuerpflicht ab", steuerpflichtAbRente(2026, 2026), 1455, 0);

// 2027 (Gesetzentwurf): gleiche Rente, gleicher Rentenbeginn -> weniger Steuer
const d = r(2000, 2027).nettoRenteMonat - r(2000, 2026).nettoRenteMonat;
console.log(`  2.000 € Rentenbeginn 2026: 2027 netto ${r(2000, 2027).nettoRenteMonat.toFixed(2)} € (${d >= 0 ? "+" : ""}${d.toFixed(2)} €)`);
if (!(d > 0)) { console.log("✗ 2027 muss bei gleicher Rente entlasten"); failed++; }
console.log(`  Steuerpflicht ab: Beginn 2026 im Jahr 2027 ${steuerpflichtAbRente(2026, 2027)} €, Neurentner 2027 ${steuerpflichtAbRente(2027, 2027)} €`);

// Kinderlose Rentner: Zuschlag steigt zum 1.1.2027 von 0,6 auf 0,9 Prozentpunkte
// (Pflegereform, Bundesrat 18.12.2026). Beispiel der Presse: 1.500 € Rente, 54 € im Jahr mehr.
const k = (b: number, jahr: 2026 | 2027) => calculateRentenNetto({ bruttoRenteMonat: b, rentenbeginn: 2026, jahr, kinderlos: true });
approx("PV-Satz kinderlos 2026", pvSatzRentner(2026, true) * 100, 4.2, 1e-9);
approx("PV-Satz kinderlos 2027", pvSatzRentner(2027, true) * 100, 4.5, 1e-9);
approx("PV-Satz mit Kind 2027", pvSatzRentner(2027, false) * 100, 3.6, 1e-9);
approx("1.500 € kinderlos: mehr Pflegebeitrag im Jahr", (k(1500, 2027).pvMonat - k(1500, 2026).pvMonat) * 12, 54, 1e-6);
approx("Rentenbesteuerung rechnet denselben Pflegesatz", rentenbesteuerungRechnen({ jahr: 2027, bruttoRenteMonat: 1500, rentenbeginn: 2026, kinderlos: true }).kvPvRenteJahr, (k(1500, 2027).kvMonat + k(1500, 2027).pvMonat) * 12, 1e-6);
// Witwenrente: Freibetrag 26,4 × 42,52 €, Altersgrenze § 242a, Zuschlag § 78a.
const W = await import("../lib/witwenrente.ts");
approx("Witwenrente Freibetrag", W.WITWEN_FREIBETRAG, 1122.53, 1e-9);
approx("Witwenrente Freibetrag je Kind", W.WITWEN_FREIBETRAG_KIND, 238.11, 1e-9);
approx("Altersgrenze 2023: 46 Jahre 0 Monate", W.witwenAltersgrenze(2023).jahre * 12 + W.witwenAltersgrenze(2023).monate, 46 * 12, 0);
approx("Altersgrenze 2026: 46 Jahre 6 Monate", W.witwenAltersgrenze(2026).jahre * 12 + W.witwenAltersgrenze(2026).monate, 46 * 12 + 6, 0);
approx("Altersgrenze 2027: 46 Jahre 8 Monate", W.witwenAltersgrenze(2027).jahre * 12 + W.witwenAltersgrenze(2027).monate, 46 * 12 + 8, 0);
approx("Altersgrenze 2029: 47 Jahre", W.witwenAltersgrenze(2029).jahre * 12 + W.witwenAltersgrenze(2029).monate, 47 * 12, 0);
approx("Zuschlag 1. Kind, große Witwenrente (2 EP)", W.witwenKinderzuschlag("gross", 1), 85.03);
approx("Zuschlag altes Recht", W.witwenKinderzuschlag("grossAlt", 2), 0, 0);
const wr = W.witwenrenteRechnen({ renteVerstorben: 1600, art: "gross", einkommen: 1600, waisen: 1, erzogen: 0 });
approx("Beispiel im Ratgeber: 1.600 € Rente, 1.600 € Einkommen, 1 Kind", wr.auszahlung, 784.26);
approx("Hohe Einkünfte: Rente nie negativ", W.witwenrenteRechnen({ renteVerstorben: 1000, art: "klein", einkommen: 9000, waisen: 0, erzogen: 0 }).auszahlung, 0, 0);

// Beitragsbemessungsgrenze: darüber keine weiteren KV-/PV-Beiträge.
approx("BBG 2027: 7.000 € Rente zahlt Beiträge auf 6.375 €", r(7000, 2027).pvMonat, 6375 * 0.036, 1e-6);

console.log(failed === 0 ? "\nALLE RENTEN-PRUEFUNGEN BESTANDEN" : `\n${failed} PRUEFUNG(EN) FEHLGESCHLAGEN`);
process.exit(failed === 0 ? 0 : 1);
