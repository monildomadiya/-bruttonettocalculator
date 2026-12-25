/**
 * Prüft die Kassenliste (data/kassenliste.ts) gegen die ausführlichen
 * Kassendaten (data/krankenkassen.ts) und die Bundesländer.
 * Run: npm run test:kassen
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
const L = await import("../data/kassenliste.ts");
const K = await import("../data/krankenkassen.ts");
const { BUNDESLAENDER } = await import("../data/bundeslaender.ts");

let failed = 0;
function ok(name: string, bedingung: boolean, detail = "") {
  if (!bedingung) failed++;
  console.log(`${bedingung ? "✓" : "✗"} ${name}${bedingung || !detail ? "" : ` — ${detail}`}`);
}

const liste = L.KASSENLISTE;
ok("91 Kassen", liste.length === 91, String(liste.length));
ok("Slugs eindeutig", new Set(liste.map((k) => k.slug)).size === liste.length);
ok("Namen eindeutig", new Set(liste.map((k) => k.name)).size === liste.length);
ok("Sätze plausibel (1,5–6 %)", liste.every((k) => k.z26 >= 1.5 && k.z26 <= 6 && (k.z27 === null || (k.z27 >= 1.5 && k.z27 <= 6))));
ok("Satz 2027 fehlt nur bei status „offen“", liste.every((k) => (k.z27 === null) === (k.status === "offen")), liste.filter((k) => (k.z27 === null) !== (k.status === "offen")).map((k) => k.slug).join(", "));

const kz = new Set(L.LAENDER.map((l) => l.kz));
ok("16 Länder", L.LAENDER.length === 16);
ok("Länder-Slugs wie data/bundeslaender.ts", [...L.LAENDER.map((l) => l.slug)].sort().join() === BUNDESLAENDER.map((b) => b.slug).sort().join());
ok("Wahlgebiete nur aus bekannten Länderkürzeln", liste.every((k) => k.offen === "bund" || k.offen === "betrieb" || k.offen.split(" ").every((x) => kz.has(x))));
ok("Jedes Land hat eine AOK", L.LAENDER.every((l) => liste.some((k) => k.art === "AOK" && L.istWaehlbar(k, l.kz))));

for (const d of K.KRANKENKASSEN_2026) {
  const k = L.findKasse(d.slug);
  if (!k) { ok(`${d.slug} steht in der Liste`, false); continue; }
  ok(`${d.slug}: Satz 2026 ${k.z26} %`, k.z26 === d.zusatzbeitrag, String(d.zusatzbeitrag));
  const s27 = K.satz2027(d)?.satz ?? null;
  ok(`${d.slug}: Satz 2027 ${k.z27} %`, k.z27 === s27, String(s27));
  ok(`${d.slug}: „geplant“ in beiden Dateien`, (k.status === "kasse") === (K.satz2027(d)?.fest ?? false), k.status);
  ok(`${d.slug}: bundesweit wählbar`, (k.offen === "bund") === d.bundesweit, `Liste ${k.offen}, Daten ${d.bundesweit}`);
}

// Die Kassenseiten setzen einen Satz 2027 voraus und rechnen mit dem Durchschnitt.
ok("Jede Kasse mit eigener Seite hat einen Satz 2027", K.KRANKENKASSEN_2026.every((d) => K.satz2027(d) !== null), K.KRANKENKASSEN_2026.filter((d) => !K.satz2027(d)).map((d) => d.slug).join(", "));
ok("Durchschnitt in beiden Dateien gleich", L.DURCHSCHNITT[2026] === K.DURCHSCHNITT_ZUSATZBEITRAG_2026 && L.DURCHSCHNITT[2027] === K.ZUSATZBEITRAG_DURCHSCHNITT_2027);

ok("Günstigste bundesweit 2026: TUI BKK 2,5 %", L.guenstigsteKasse(2026).slug === "tui-bkk" && L.guenstigsteKasse(2026).z26 === 2.5, JSON.stringify(L.guenstigsteKasse(2026)));
ok("Günstigste bundesweit 2027: hkk 2,59 %", L.guenstigsteKasse(2027).slug === "hkk" && L.guenstigsteKasse(2027).z27 === 2.59, JSON.stringify(L.guenstigsteKasse(2027)));
ok("Günstigste in Bayern 2027: BKK firmus 2,48 %", L.guenstigsteKasse(2027, "BY").slug === "bkk-firmus" && L.guenstigsteKasse(2027, "BY").z27 === 2.48, JSON.stringify(L.guenstigsteKasse(2027, "BY")));

if (failed) { console.error(`\n${failed} Prüfung(en) fehlgeschlagen`); process.exit(1); }
console.log("\nAlle Prüfungen bestanden.");
