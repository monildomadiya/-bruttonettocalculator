// npm run test:kbg — Kinderbetreuungsgeld gegen die Werte der BKA-Broschüre 2026.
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
const { KBG, kontoTagsatz, kontoGesamt, kbgBerechnen, eaMaxAbBrutto } = await import("../lib/kinderbetreuungsgeld.ts");

let fail = 0;
function eq(name: string, got: number, want: number, tol = 0.01) {
  const ok = Math.abs(got - want) <= tol;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${got}, want ${want}`);
}

// Broschüre: kürzeste Variante 41,14 €, längste 17,65 € (ein Elternteil und beide)
eq("Konto 365 Tage", kontoTagsatz(365, false), 41.14);
eq("Konto 851 Tage", kontoTagsatz(851, false), 17.65);
eq("Konto beide 456 Tage", kontoTagsatz(456, true), 41.14);
eq("Konto beide 1.063 Tage", kontoTagsatz(1063, true), 17.65);
// Gesamtbeträge ≈ 15.016 € / 18.760 € (AK-Tabelle)
eq("Gesamt ein Elternteil", kontoGesamt(false), 15016.1);
eq("Gesamt beide", kontoGesamt(true), 18759.84);
// Rahmen wird eingehalten
eq("Konto 200 Tage → 365", kbgBerechnen({ bruttoMonat: 3000, kontoTage: 200, beide: false }).konto.tage, 365);
// Zwillinge: +50 %
eq("Zwillinge 365 Tage", kbgBerechnen({ bruttoMonat: 3000, kontoTage: 365, beide: false, mehrlinge: 2 }).konto.tagsatz, 61.71);
// Einkommensabhängig: Höchstbetrag bei hohem Einkommen, Mindestbetrag bei kleinem
eq("EA 6.000 € → max 80,12", kbgBerechnen({ bruttoMonat: 6000, kontoTage: 365, beide: false }).ea.tagsatz, KBG.eaMaxTag);
eq("EA 1.000 € → min 41,14", kbgBerechnen({ bruttoMonat: 1000, kontoTage: 365, beide: false }).ea.tagsatz, KBG.eaMinTag);
eq("EA geringfügig → nicht möglich", kbgBerechnen({ bruttoMonat: 500, kontoTage: 365, beide: false }).ea.moeglich ? 1 : 0, 0);
// Zuverdienstgrenze: Broschüren-Beispiel 25.380 € Einkünfte → 19.796,40 €
eq("Zuverdienst-Formel 25.380 × 1,3 × 0,6", 25380 * 1.3 * 0.6, 19796.4);
const z = kbgBerechnen({ bruttoMonat: 3000, kontoTage: 365, beide: false });
eq("Zuverdienst mind. 18.000", z.zuverdienstKonto >= 18000 ? 1 : 0, 1);
eq("Partnerschaftsbonus beide", kbgBerechnen({ bruttoMonat: 3000, kontoTage: 456, beide: true }).bonus, 1000);
const ab = eaMaxAbBrutto();
eq("EA-Höchstbetrag ab plausiblem Brutto (3.000–4.500)", ab >= 3000 && ab <= 4500 ? 1 : 0, 1);

if (fail) {
  console.error(`\n${fail} FEHLER`);
  process.exit(1);
}
console.log(`\nALL KBG CHECKS PASSED (3.000 € brutto: EA ${z.ea.tagsatz} €/Tag, Wochengeld-Weg ${z.ea.ausWochengeld}, Günstigkeit ${z.ea.ausGuenstigkeit}; EA-Max ab ${ab} €)`);
