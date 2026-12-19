// npm run test:zuschlaege — § 3b EStG / R 3b LStR / § 1 SvEV (Stand 19.12.2026).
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
const z = await import("../lib/zuschlaege.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.011) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// R 3b Abs. 2 Nr. 3: 3.000 € ÷ (4,35 × 40) = 17,2414 €/Std.
const gl = z.grundlohnJeStunde(3000, 40);
eq("Grundlohn 3.000 € / 40 h", gl, 17.2414, 0.0001);

// Unter 25 €: alles steuer- und beitragsfrei.
const a = z.berechneZuschlaege({ grundlohn: gl, zeilen: [{ art: "nacht", stunden: 40, satz: 0.25 }, { art: "sonntag", stunden: 16, satz: 0.5 }] });
eq("Nacht 40 h × 25 %", a.zeilen[0].gezahlt, 172.41);
eq("Sonntag 16 h × 50 %", a.zeilen[1].gezahlt, 137.93);
eq("alles steuerfrei", a.steuerpflichtig, 0);
eq("alles beitragsfrei", a.beitragspflichtig, 0);

// Satz über dem Höchstsatz: Feiertag 150 % bei max. 125 %.
const b = z.berechneZuschlaege({ grundlohn: 20, zeilen: [{ art: "feiertag", stunden: 8, satz: 1.5 }] });
eq("Feiertag gezahlt 240", b.gezahlt, 240);
eq("steuerfrei nur 125 % = 200", b.steuerfrei, 200);
eq("steuerpflichtig 40", b.steuerpflichtig, 40);
eq("beitragspflichtig 40", b.beitragspflichtig, 40);

// Hoher Grundlohn: 10.000 € / 40 h = 57,47 €/Std., Sonntag 10 h × 50 %.
const gl2 = z.grundlohnJeStunde(10000, 40);
const c = z.berechneZuschlaege({ grundlohn: gl2, zeilen: [{ art: "sonntag", stunden: 10, satz: 0.5 }] });
eq("gezahlt 287,36", c.gezahlt, 287.36);
eq("steuerfrei bis 50 € = 250", c.steuerfrei, 250);
eq("beitragsfrei bis 25 € = 125", c.beitragsfrei, 125);
eq("steuerpflichtig 37,36", c.steuerpflichtig, 37.36);
eq("beitragspflichtig 162,36", c.beitragspflichtig, 162.36);

// 2027-Entwurf: Sonntag bis 75 € steuerfrei, SV nur mit Tarifvertrag.
const d = z.berechneZuschlaege({ grundlohn: gl2, zeilen: [{ art: "sonntag", stunden: 10, satz: 0.5 }], recht: "2027entwurf", tarifvertrag: false });
eq("2027 ohne TV: steuerfrei 287,36", d.steuerfrei, 287.36);
eq("2027 ohne TV: beitragsfrei 125", d.beitragsfrei, 125);
const e = z.berechneZuschlaege({ grundlohn: gl2, zeilen: [{ art: "sonntag", stunden: 10, satz: 0.5 }], recht: "2027entwurf", tarifvertrag: true });
eq("2027 mit TV: beitragsfrei 287,36", e.beitragsfrei, 287.36);
const f = z.berechneZuschlaege({ grundlohn: gl2, zeilen: [{ art: "nacht", stunden: 10, satz: 0.25 }], recht: "2027entwurf", tarifvertrag: true });
eq("2027 Nacht bleibt 50 €: steuerfrei 125", f.steuerfrei, 125);
eq("2027 Nacht bleibt 25 €: beitragsfrei 62,50", f.beitragsfrei, 62.5);

// Netto: unter 25 € kommt der Zuschlag ungekürzt an.
const n = z.nettoMitZuschlaegen({ monatsbrutto: 3000, ergebnis: a, steuerklasse: 1, kirche: false, kinderlosUeber23: true, jahr: 2026 });
eq("Zuschlag netto = gezahlt", n.zuschlagNetto, a.gezahlt);
eq("Vorteil > 0", n.vorteil > 0, true);
// Hoher Lohn: netto mit Zuschlag zwischen voll versteuert und ungekürzt.
const m = z.nettoMitZuschlaegen({ monatsbrutto: 10000, ergebnis: c, steuerklasse: 1, kirche: false, kinderlosUeber23: true, jahr: 2026 });
eq("teilweise belastet", m.zuschlagNetto < c.gezahlt && m.nettoMit > m.nettoVollVersteuert, true);
console.log("  (10.000 €: Zuschlag netto", m.zuschlagNetto, "Vorteil", m.vorteil, ")");

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE ZUSCHLAEGE-PRUEFUNGEN BESTANDEN");
