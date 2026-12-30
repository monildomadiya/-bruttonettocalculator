/** Steuererstattung 2026 (lib/steuererstattung.ts). Run: npm run test:steuererstattung */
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
const { berechneErstattung } = await import("../lib/steuererstattung.ts");
const { calculateNetto, einkommensteuerFuerZvE, lohnsteuerJahr } = await import("../lib/taxCalculator.ts");

let failed = 0;
function approx(name: string, got: number, want: number, eps = 0.01) {
  const ok = Math.abs(got - want) <= eps;
  if (!ok) failed++;
  console.log(`${ok ? "✓" : "✗"} ${name}: ${got.toFixed(2)} (erwartet ${want.toFixed(2)})`);
}
const wahr = (name: string, b: boolean) => approx(name, b ? 1 : 0, 1);

const basis = { bruttoMonat: 3750, monate: 12, steuerklasse: 1 as const, werbungskosten: 0 };
approx("volles Jahr ohne Kosten: nichts zu erstatten", berechneErstattung(basis).gesamt, 0);
approx("Werbungskosten bis zum Pauschbetrag wirken nicht", berechneErstattung({ ...basis, werbungskosten: 1230 }).gesamt, 0);

const zvE = calculateNetto({ bruttoMonat: 3750, jahr: 2026, steuerklasse: 1, verheiratet: false, kinderlosUeber23: true, kirche: false }).steuer.zvE;
approx("2.230 € Werbungskosten = ESt(zvE) − ESt(zvE − 1.000)", berechneErstattung({ ...basis, werbungskosten: 2230 }).gesamt, einkommensteuerFuerZvE(zvE) - einkommensteuerFuerZvE(zvE - 1000));

const halb = berechneErstattung({ ...basis, monate: 6 });
const lst = (b: number) => lohnsteuerJahr({ arbeitslohnJahr: b, steuerklasse: 1, jahr: 2026, kinderlosUeber23: true, kirche: false }).summeJahr;
approx("6 Monate: einbehalten = halbe Jahressteuer", halb.einbehalten, lst(45000) / 2);
approx("6 Monate: Erstattung = einbehalten − Steuer auf 22.500 €", halb.gesamt, lst(45000) / 2 - lst(22500));
wahr("Lohnersatz senkt die Erstattung", berechneErstattung({ ...basis, monate: 6, lohnersatz: 8000 }).gesamt < halb.gesamt);
wahr("volles Jahr plus Lohnersatz: Nachzahlung", berechneErstattung({ ...basis, lohnersatz: 3000 }).gesamt < 0);
approx("Handwerker 20 %", berechneErstattung({ ...basis, handwerkerlohn: 2000 }).gesamt, 400);
approx("Handwerker höchstens 1.200 €", berechneErstattung({ ...basis, handwerkerlohn: 20000 }).gesamt, 1200);
approx("nie mehr als gezahlt", berechneErstattung({ ...basis, bruttoMonat: 1600, monate: 2, werbungskosten: 9000 }).gesamt, berechneErstattung({ ...basis, bruttoMonat: 1600, monate: 2 }).einbehalten);
approx("Klasse V: Monate zählen nicht", berechneErstattung({ ...basis, steuerklasse: 5, monate: 3 }).gesamt, 0);

console.log(failed ? `${failed} FEHLER` : "Alle Prüfungen bestanden.");
process.exit(failed ? 1 : 0);
