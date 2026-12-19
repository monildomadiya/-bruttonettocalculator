// npm run test:lohnfortzahlung — §§ 3, 4 EFZG (Stand 19.12.2026).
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
const lf = await import("../lib/lohnfortzahlung.ts");

let fail = 0;
function eq(name: string, got: unknown, want: unknown, tol = 0.011) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) <= tol : got === want;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${name}: got ${String(got)}, want ${String(want)}`);
}
const basis = { bruttoMonat: 4000, nettoMonat: 2600, jahr: 2027 as const };

// Standardfall: AU 5.1.–28.2.2027, lange beschäftigt.
const a = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-05", auEnde: "2027-02-28" });
eq("AU-Tage", a.auTage, 55);
eq("EFZ-Ende = Tag 42", a.efzEnde, "2027-02-15");
eq("EFZ-Tage", a.efzTage, 42);
eq("Krankengeld ab", a.krankengeldAb, "2027-02-16");
eq("Krankengeld-Tage", a.krankengeldTage, 13);
eq("Krankengeld netto/Tag (78 € brutto − 12,4 %)", a.kgTagNetto, 68.33);
eq("Lücke pro Monat", a.luckeMonat, 550.16);
eq("EFZ brutto", a.efzBrutto, 5600);

// Erkrankt während der Arbeit: Frist beginnt am Folgetag.
const b = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-05", auEnde: "2027-02-28", waehrendArbeitErkrankt: true });
eq("während Arbeit: Beginn", b.efzBeginn, "2027-01-06");
eq("während Arbeit: Ende", b.efzEnde, "2027-02-16");

// Kurze AU: endet vor der Frist.
const c = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-03-01", auEnde: "2027-03-05" });
eq("kurz: EFZ-Tage", c.efzTage, 5);
eq("kurz: kein Krankengeld", c.krankengeldTage, 0);
eq("kurz: Frist liefe bis", c.fristEnde, "2027-04-11");

// Wartezeit: seit 1.1.2027 beschäftigt, AU 10.1.–31.3.
const d = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-10", auEnde: "2027-03-31", beschaeftigtSeit: "2027-01-01" });
eq("Wartezeit endet", d.wartezeitEnde, "2027-01-28");
eq("EFZ ab Ende Wartezeit", d.efzBeginn, "2027-01-29");
eq("EFZ dann volle 6 Wochen", d.efzEnde, "2027-03-11");
eq("Krankengeld in Wartezeit", d.krankengeldTageWartezeit, 19);
eq("Krankengeld gesamt (19 + 20)", d.krankengeldTage, 39);

// AU ganz in der Wartezeit.
const e = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-05", auEnde: "2027-01-09", beschaeftigtSeit: "2027-01-01" });
eq("AU in Wartezeit: keine EFZ", e.efzTage, 0);
eq("AU in Wartezeit: Krankengeld 5 Tage", e.krankengeldTage, 5);

// Fortsetzungserkrankung: 20 Tage verbraucht.
const f = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-05", auEnde: "2027-02-28", vorerkrankungTage: 20 });
eq("Rest 22 Tage", f.restTageAnspruch, 22);
eq("Ende nach 22 Tagen", f.efzEnde, "2027-01-26");
const g = lf.berechneLohnfortzahlung({ ...basis, auBeginn: "2027-01-05", auEnde: "2027-01-20", vorerkrankungTage: 42 });
eq("Anspruch verbraucht: 0 EFZ", g.efzTage, 0);
eq("Anspruch verbraucht: Krankengeld ab Tag 1", g.krankengeldTage, 16);

// § 3 Abs. 1 Satz 2.
eq("5,5 Monate frei, 6,5 Monate seit Beginn → zählt", lf.vorerkrankungAnrechenbar("2026-05-01", "2026-06-01", "2026-11-15"), true);
eq("über 6 Monate frei → neuer Anspruch", lf.vorerkrankungAnrechenbar("2026-05-01", "2026-06-01", "2026-12-05"), false);
eq("12 Monate seit erster AU → neuer Anspruch", lf.vorerkrankungAnrechenbar("2026-01-10", "2026-12-01", "2027-01-10"), false);

console.log(fail ? `\n${fail} FEHLER` : "\nalle Tests ok");
if (fail) process.exit(1);
