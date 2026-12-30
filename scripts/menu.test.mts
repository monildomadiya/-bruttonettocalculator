/**
 * Prüft die Menüstruktur (lib/menu.ts) gegen lib/navigation.ts: Jeder Rechner
 * steht in genau einer Kategorie, und die Suche findet gängige Begriffe.
 * Run: npm run test:menu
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
const M = await import("../lib/menu.ts");
const N = await import("../lib/navigation.ts");

let failed = 0;
function ok(name: string, bedingung: boolean, detail = "") {
  if (!bedingung) failed++;
  console.log(`${bedingung ? "✓" : "✗"} ${name}${bedingung || !detail ? "" : ` — ${detail}`}`);
}

const hrefs = M.MENU_CATEGORIES.flatMap((k) => k.items.map((i) => i.href));
const doppelt = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
ok("jeder Rechner steht nur einmal im Menü", doppelt.length === 0, doppelt.join(", "));
ok("alle Rechner sind einer Kategorie zugeordnet", M.NICHT_EINGEORDNET.length === 0, M.NICHT_EINGEORDNET.map((l) => l.href).join(", "));
const navi = [...N.calculatorGroups, ...N.regionalGroups].flatMap((g) => g.items.map((i) => i.href));
const fehlt = navi.filter((h) => !hrefs.includes(h));
ok("kein Rechner aus lib/navigation.ts fehlt", fehlt.length === 0, fehlt.join(", "));
ok("keine Kategorie mit mehr als 20 Einträgen", M.MENU_CATEGORIES.every((k) => k.items.length <= 20));

const suche: [string, string][] = [
  ["elterngeld", "/elterngeld-rechner"],
  ["buergergeld", "/buergergeld-rechner"],
  ["burgergeld", "/buergergeld-rechner"],
  ["Bürgergeld", "/buergergeld-rechner"],
  ["tvl", "/tv-l-rechner"],
  ["TV-L", "/tv-l-rechner"],
  ["jobrad", "/dienstrad-rechner"],
  ["dienstwagen", "/firmenwagenrechner"],
  ["spesen", "/verpflegungsmehraufwand-rechner"],
  ["rente mit 63", "/renteneintrittsalter-rechner"],
  ["netto brutto", "/rechner/netto-zu-brutto"],
  ["pkv", "/private-krankenversicherung-vs-gesetzlich"],
  ["maaş", "/tr/almanya-maas-hesaplama"],
  ["зарплати", "/uk/kalkuliator-zarplaty-nimechchyna"],
];
for (const [q, soll] of suche) {
  const top = M.searchMenu(q).slice(0, 3).map((h) => h.item.href);
  ok(`Suche „${q}“`, top.includes(soll), top.join(", ") || "kein Treffer");
}
ok("Suche ohne Treffer bleibt leer", M.searchMenu("xyzabc").length === 0 && M.searchMenu("  ").length === 0);

const seite: [string, string | undefined][] = [
  ["/elterngeld-rechner", "familie"],
  ["/krankenkasse/tui-bkk", "krankenkasse"],
  ["/feiertage-2027/bayern", "kalender"],
  ["/tvoed/e9a", "oeffentlicher-dienst"],
  ["/tvoed-pflege/p8", "oeffentlicher-dienst"],
  ["/tvoed-sue/s8a", "oeffentlicher-dienst"],
  ["/tv-l/e13", "oeffentlicher-dienst"],
  ["/impressum", undefined],
];
for (const [p, soll] of seite) ok(`Kategorie für ${p}`, M.menuCategoryFor(p) === soll, String(M.menuCategoryFor(p)));

console.log(failed ? `${failed} FEHLER` : `Alle Prüfungen bestanden (${M.MENU_TOOL_COUNT} Links, ${M.MENU_CATEGORIES.length} Kategorien).`);
process.exit(failed ? 1 : 0);
