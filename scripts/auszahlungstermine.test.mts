/**
 * Auszahlungstermine 2027 gegen veröffentlichte Termine (gegen-hartz.de,
 * insidebw.de, finanz.de, cash-online, abgerufen 31.12.2026) und Kindergeld-Daten
 * auf Plausibilität. Run: npm run test:termine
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
const A = await import("../lib/auszahlungstermine.ts");
const K = await import("../data/kindergeldAuszahlung.ts");
const F = await import("../lib/feiertage.ts");

let failed = 0;
function ok(name: string, ist: string, soll: string) {
  if (ist !== soll) failed++;
  console.log(`${ist === soll ? "✓" : "✗"} ${name}${ist === soll ? "" : ` — ${ist} statt ${soll}`}`);
}
const SOLL = ["29.01.", "26.02.", "31.03.", "30.04.", "31.05.", "30.06.", "30.07.", "31.08.", "30.09.", "29.10.", "30.11.", "30.12."];
ok("Rente 2027, nachschüssig", A.TERMINE_2027.map((m) => A.kurz(m.rente).slice(0, 6)).join(" "), SOLL.join(" "));
ok("Rente 2027, vorschüssig", A.TERMINE_2027.map((m) => A.kurz(m.imVoraus)).join(" "), ["30.12.2026", ...SOLL.slice(0, 11).map((s) => `${s}2027`)].join(" "));
ok("Wochentag", A.mitWochentag(A.TERMINE_2027[0].rente), "Fr, 29.01.2027");

const frei = new Set(F.feiertage(2027, "NW").filter((f) => f.name !== "Fronleichnam" && f.name !== "Allerheiligen").map((f) => f.t));
const amFreienTag: string[] = [];
const ruecklaeufig: string[] = [];
for (let m = 0; m < 12; m++) {
  K.KG_AUSZAHLUNG_2027.forEach((z, i) => {
    const t = F.tag(2027, m + 1, z.tage[m]);
    if (F.istWochenende(t) || frei.has(t)) amFreienTag.push(`${z.endziffer}/${m + 1}`);
    if (i > 0 && z.tage[m] <= K.KG_AUSZAHLUNG_2027[i - 1].tage[m]) ruecklaeufig.push(`${z.endziffer}/${m + 1}`);
  });
}
ok("Kindergeld: kein Termin am Wochenende oder Feiertag", amFreienTag.join(" "), "");
ok("Kindergeld: Termine steigen mit der Endziffer", ruecklaeufig.join(" "), "");

console.log(failed ? `${failed} FEHLER` : "Alle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
