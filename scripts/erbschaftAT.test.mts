// npm run test:erbschaft-at — gesetzliche Erbfolge/Pflichtteil (ABGB) und Immobilienkosten.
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
const { gesetzlicheErbfolge, immobilienkostenErbe, bruch } = await import("../lib/erbschaftAT.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.0001) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}
const anteile = (f: Parameters<typeof gesetzlicheErbfolge>[0]) => gesetzlicheErbfolge(f).erben.map((e) => bruch(e.anteil)).join(" ");
const summe = (f: Parameters<typeof gesetzlicheErbfolge>[0]) => gesetzlicheErbfolge(f).erben.reduce((s, e) => s + e.anteil, 0);

eq("Ehegatte + 2 Kinder", anteile({ ehegatte: true, kinder: 2, eltern: 2, geschwister: 0 }), "1/3 1/3 1/3");
eq("Ehegatte + 3 Kinder", anteile({ ehegatte: true, kinder: 3, eltern: 0, geschwister: 0 }), "1/3 2/9 2/9 2/9");
eq("Ehegatte + beide Eltern", anteile({ ehegatte: true, kinder: 0, eltern: 2, geschwister: 3 }), "2/3 1/6 1/6");
eq("Ehegatte + ein Elternteil", anteile({ ehegatte: true, kinder: 0, eltern: 1, geschwister: 2 }), "5/6 1/6");
eq("Ehegatte allein (Geschwister erben nichts)", anteile({ ehegatte: true, kinder: 0, eltern: 0, geschwister: 2 }), "1/1");
eq("Nur Kinder", anteile({ ehegatte: false, kinder: 4, eltern: 2, geschwister: 0 }), "1/4 1/4 1/4 1/4");
eq("Beide Eltern", anteile({ ehegatte: false, kinder: 0, eltern: 2, geschwister: 1 }), "1/2 1/2");
eq("Ein Elternteil + 2 Geschwister", anteile({ ehegatte: false, kinder: 0, eltern: 1, geschwister: 2 }), "1/2 1/4 1/4");
eq("Ein Elternteil, keine Geschwister", anteile({ ehegatte: false, kinder: 0, eltern: 1, geschwister: 0 }), "1/1");
eq("Nur Geschwister", anteile({ ehegatte: false, kinder: 0, eltern: 0, geschwister: 3 }), "1/3 1/3 1/3");
eq("Summe immer 1", summe({ ehegatte: true, kinder: 3, eltern: 0, geschwister: 0 }), 1);
const ek = gesetzlicheErbfolge({ ehegatte: true, kinder: 2, eltern: 0, geschwister: 0 }).erben;
eq("Pflichtteil Ehegatte 1/6", bruch(ek[0].pflichtteil), "1/6");
eq("Pflichtteil Kind 1/6", bruch(ek[1].pflichtteil), "1/6");
eq("Pflichtteil Eltern 0", gesetzlicheErbfolge({ ehegatte: false, kinder: 0, eltern: 2, geschwister: 0 }).erben[0].pflichtteil, 0);
eq("Lebensgefährte nur ohne Erben", gesetzlicheErbfolge({ ehegatte: false, kinder: 0, eltern: 0, geschwister: 0, lebensgefaehrte: true }).erben[0]?.anteil, 1);

// Immobilie 600.000 €: Kind mit 1/3 → 200.000 → 1.000 € GrESt; Eintragung 30 % von 200.000 × 1,1 % = 660
const kind = immobilienkostenErbe(1 / 3, { grundstueckswert: 600_000 }, { rolle: "kind", familienkreis: true });
eq("Kind 1/3 GrESt", kind.grest, 1000, 0.01);
eq("Kind 1/3 Eintragung", kind.eintragung, 660, 0.01);
// Alleinerbe 600.000 → Stufen 1.250 + 3.000 + 7.000 = 11.250
eq("Alleinerbe 600.000", immobilienkostenErbe(1, { grundstueckswert: 600_000 }, { rolle: "kind", familienkreis: true }).grest, 11_250, 0.01);
// Ehegatte Hauptwohnsitz 120 m² → befreit; 200 m² → 3/4 befreit
eq("Ehegatte HWS 120 m² befreit", immobilienkostenErbe(1, { grundstueckswert: 400_000, hauptwohnsitzEhegatte: true, wohnflaeche: 120 }, { rolle: "ehegatte", familienkreis: true }).grest, 0);
eq("Ehegatte HWS 200 m² anteilig", immobilienkostenErbe(1, { grundstueckswert: 400_000, hauptwohnsitzEhegatte: true, wohnflaeche: 200 }, { rolle: "ehegatte", familienkreis: true }).grest, 500, 0.01);
// Einheitswert: 3 × 30.000 = 90.000 < 30 % von 600.000 → 990
eq("Eintragung 3×EW", immobilienkostenErbe(1, { grundstueckswert: 600_000, einheitswert: 30_000 }, { rolle: "kind", familienkreis: true }).eintragung, 990, 0.01);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log("\nALL ERBSCHAFT-AT CHECKS PASSED");
