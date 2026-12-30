/**
 * Prüft den Block "Ähnliche Rechner & Tools" (lib/related.ts): keine toten oder
 * doppelten Links, und jeder Rechner bekommt genug davon.
 * Run: npm run test:related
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
const N = await import("../lib/navigation.ts");
const R = await import("../lib/related.ts");

let failed = 0;
function ok(name: string, bedingung: boolean, detail = "") {
  if (!bedingung) failed++;
  console.log(`${bedingung ? "✓" : "✗"} ${name}${bedingung || !detail ? "" : ` — ${detail}`}`);
}

const deutsch = N.calculatorGroups.flatMap((g) => g.items.map((i) => i.href));
const alle = [...N.calculatorGroups, ...N.regionalGroups].flatMap((g) => g.items.map((i) => i.href));
// Rumänisch, Türkisch und Ukrainisch haben einen eigenen Block in ihrer Sprache.
const mitThema = [...new Set([...alle, "/en/tax-classes-germany", "/en/average-salary-germany", "/pl/kalkulator-brutto-netto-niemcy", "/brutto-netto-gehaltstabelle"])].filter((h) => !/^\/(ro|tr|uk)\//.test(h));

const ohne = mitThema.filter((h) => !R.themaVon(h));
ok("jeder Rechner gehört zu einem Thema", ohne.length === 0, ohne.join(", "));

const eingang = new Map<string, number>();
const schlecht: string[] = [];
for (const h of mitThema) {
  const links = R.getRelatedCalculators(h).map((l) => l.href);
  if (links.length < 5 || links.includes(h) || new Set(links).size !== links.length) schlecht.push(`${h} (${links.length})`);
  for (const l of links) eingang.set(l, (eingang.get(l) ?? 0) + 1);
}
ok("5–6 verschiedene Links je Rechner, nie auf sich selbst", schlecht.length === 0, schlecht.join(", "));

const themenZiele = [...new Set(Object.values(R.THEMEN).flatMap((t) => [...t.kreis, ...t.auch]))];
const unbekannt = themenZiele.filter((h) => !R.LINK_ZIELE.has(h));
ok("alle Ziele haben eine Bezeichnung", unbekannt.length === 0, unbekannt.join(", "));

const wenig = mitThema.filter((h) => (eingang.get(h) ?? 0) < 2);
ok("jeder Rechner bekommt mindestens zwei Links von anderen Rechnern", wenig.length === 0, wenig.map((h) => `${h} ${eingang.get(h) ?? 0}`).join(", "));

const at = N.regionalGroups[0].items.map((i) => i.href);
const raus = at.flatMap((h) => R.getRelatedCalculators(h).map((l) => l.href)).filter((h) => !at.includes(h));
ok("österreichische Seiten bleiben in Österreich", raus.length === 0, [...new Set(raus)].join(", "));

const varianten = ["/rechner/1300-euro-brutto-netto", "/rechner/3000-euro-brutto-netto-steuerklasse-1", "/rechner/95000-euro-jahresgehalt-brutto-netto",
  "/rechner/2500-euro-netto-in-brutto", "/krankenkasse/tk", "/tvoed/e9a", "/tv-l/e13", "/tvoed-sue/s8a", "/tvoed-pflege/p8", "/feiertage-2027/bayern", "/brutto-netto-rechner/hessen", "/brutto-netto/pflege", "/blog/minijob-2027", "/faq"];
for (const v of varianten) {
  const links = R.getRelatedCalculators(v).map((l) => l.href);
  ok(`sechs Links auf ${v}`, links.length === 6, links.join(", "));
}
ok("hohe Gehälter sehen kein Bürgergeld", !R.getRelatedCalculators("/rechner/95000-euro-jahresgehalt-brutto-netto").some((l) => /buergergeld|minijob/.test(l.href)));
ok("gleiche Seite, gleiche Links", JSON.stringify(R.getRelatedCalculators("/faq")) === JSON.stringify(R.getRelatedCalculators("/faq")));

console.log(failed ? `${failed} FEHLER` : `Alle Prüfungen bestanden (${mitThema.length} Rechner, ${deutsch.length} deutsch).`);
process.exit(failed ? 1 : 0);
