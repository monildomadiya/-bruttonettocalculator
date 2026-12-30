// npm run test:uebergangsgeld-at — § 306 ASVG, Richtsätze 2026 (§ 293). Stand 19.12.2026.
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
const u = await import("../lib/uebergangsgeldAT.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) < 0.006 : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}

// Richtsätze 2026.
eq("Richtsatz allein", u.richtsatzAT(false, 0), 1308.39);
eq("Richtsatz Paar", u.richtsatzAT(true, 0), 2064.12);
eq("Paar + 2 Kinder", u.richtsatzAT(true, 2), 2064.12 + 2 * 201.88);
eq("allein + 1 Kind", u.richtsatzAT(false, 1), 1510.27);

// Richtsätze 2027 (PVA „Aktuelle Werte“).
eq("2027 Richtsatz allein", u.richtsatzAT(false, 0, 2027), 1351.57);
eq("2027 Richtsatz Paar", u.richtsatzAT(true, 0, 2027), 2132.24);
eq("2027 Paar + 2 Kinder", u.richtsatzAT(true, 2, 2027), 2132.24 + 2 * 208.54);
eq("2027 niedrige Pension → Richtsatz", u.berechneUebergangsgeldAT({ pension: 900, jahr: 2027 }).uebergangsgeld, 1351.57);

// Pension 1.800, allein, ohne Angehörige → 1.800 (über Richtsatz).
const a = u.berechneUebergangsgeldAT({ pension: 1800 });
eq("ohne Zuschlag", a.zuschlag, 0);
eq("Übergangsgeld = Pension", a.uebergangsgeld, 1800);
eq("nicht aufgestockt", a.aufgestockt, false);

// Pension 1.800, Partner + 2 Kinder → +20 % = 2.160; Richtsatz 2.467,88 > 2.160 → aufgestockt.
const b = u.berechneUebergangsgeldAT({ pension: 1800, partner: true, kinder: 2 });
eq("Zuschlag 20 %", b.zuschlagProzent, 20);
eq("Grundlage 2.160", b.berechnungsgrundlage, 2160);
eq("Richtsatz 2.467,88", b.richtsatz, 2467.88);
eq("aufgestockt", b.aufgestockt, true);
eq("Übergangsgeld = Richtsatz", b.uebergangsgeld, 2467.88);

// Pension 2.500, Partner + 1 Kind → +15 % = 2.875 > 2.266 → 2.875.
const c = u.berechneUebergangsgeldAT({ pension: 2500, partner: true, kinder: 1 });
eq("Grundlage 2.875", c.uebergangsgeld, 2875);

// Niedrige Pension 900, allein → Richtsatz 1.308,39.
eq("Mindestens Richtsatz", u.berechneUebergangsgeldAT({ pension: 900 }).uebergangsgeld, 1308.39);

// Krankengeld höher als Grundlage und Richtsatz.
const k = u.berechneUebergangsgeldAT({ pension: 1200, krankengeldMonat: 1750 });
eq("Krankengeld als Minimum", k.uebergangsgeld, 1750);
eq("Grund Krankengeld", k.mindestGrund, "krankengeld");

// Anrechnung Einkommen.
const an = u.berechneUebergangsgeldAT({ pension: 2000, anrechnungMonat: 600 });
eq("Anrechnung 600", an.uebergangsgeld, 1400);
eq("Anrechnung höchstens alles", u.berechneUebergangsgeldAT({ pension: 1500, anrechnungMonat: 5000 }).uebergangsgeld, 0);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALLE UEBERGANGSGELD-AT-PRUEFUNGEN BESTANDEN");
