// npm run test:pendler-at — Zumutbarkeit (PendlerVO/BMF), Aliquotierung, Beträge § 16 EStG.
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
const { pendlerAT, hoechstdauer, aliquotFaktor } = await import("../lib/pendlerAT.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.01) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

eq("Höchstdauer 30 km", hoechstdauer(30), 90);
eq("Höchstdauer 25,3 km (aufrunden)", hoechstdauer(25.3), 86);
eq("Höchstdauer 80 km (max 120)", hoechstdauer(80), 120);
eq("Aliquot 11", aliquotFaktor(11), 1);
eq("Aliquot 10", aliquotFaktor(10), 2 / 3, 1e-9);
eq("Aliquot 4", aliquotFaktor(4), 1 / 3, 1e-9);
eq("Aliquot 3", aliquotFaktor(3), 0);

// 30 km, Öffis 50 min → zumutbar → kleines PP 696 €, Pendlereuro 180 €
const a = pendlerAT({ km: 30, oeffiMinuten: 50, tage: 20 });
eq("30 km/50 min: klein", a.art, "klein");
eq("klein 30 km", a.ppJahr, 696);
eq("Pendlereuro 30 km", a.euroJahr, 180);
// 30 km, 95 min > 90 → großes PP 1.476 €
const b = pendlerAT({ km: 30, oeffiMinuten: 95, tage: 20 });
eq("30 km/95 min: groß", b.art, "gross");
eq("groß 30 km", b.ppJahr, 1476);
// 15 km mit Öffis zumutbar → kein PP (kleines erst ab 20 km), auch kein Pendlereuro
const c = pendlerAT({ km: 15, oeffiMinuten: 40, tage: 20 });
eq("15 km zumutbar: keines", c.art, "keine");
eq("15 km Pendlereuro 0", c.euroJahr, 0);
// 15 km ohne Öffis → großes 372 €
eq("15 km keine Öffis", pendlerAT({ km: 15, oeffiMinuten: 0, keineOeffis: true, tage: 20 }).ppJahr, 372);
// 65 km, 130 min → groß 3.672; 9 Tage → 2/3 = 2.448, Pendlereuro 390 × 2/3 = 260
const d = pendlerAT({ km: 65, oeffiMinuten: 130, tage: 9 });
eq("65 km groß 2/3", d.ppJahr, 2448);
eq("65 km Pendlereuro 2/3", d.euroJahr, 260);
// Ersparnis: positiv, plausibel (unter PP × 50 % + Pendlereuro + VAB-Differenz)
const e = pendlerAT({ km: 30, oeffiMinuten: 95, tage: 20, bruttoMonat: 3000 });
eq("Ersparnis 3.000 € positiv", (e.ersparnisJahr ?? 0) > 0 ? 1 : 0, 1);
// 3.000 € brutto: Grenzsteuersatz 30 % → 1.476 × 0,3 + 180 = 622,80
eq("Ersparnis 3.000 €, groß 30 km", e.ersparnisJahr ?? 0, 622.8, 1);

// 2027: Beträge unverändert, Ersparnis bei gleichem Grenzsteuersatz gleich hoch.
const f = pendlerAT({ km: 30, oeffiMinuten: 95, tage: 20, bruttoMonat: 3000, jahr: 2027 });
eq("2027 groß 30 km", f.ppJahr, 1476);
eq("2027 Pendlereuro 30 km", f.euroJahr, 180);
eq("2027 Ersparnis 3.000 €", f.ersparnisJahr ?? 0, 622.8, 1);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log(`\nALL PENDLER-AT CHECKS PASSED (Ersparnis 3.000 €: ${e.ersparnisJahr} €/Jahr)`);
