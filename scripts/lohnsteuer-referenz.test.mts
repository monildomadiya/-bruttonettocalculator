/**
 * Referenzfälle Lohnsteuer 2026 zum Nachlesen: 13 typische Fälle, Engine gegen
 * den amtlichen Programmablaufplan (scripts/pap/Lohnsteuer2026.xml, ausgeführt
 * von scripts/pap/pseudocode.mts). Dazu Kontrollwerte fürs Monatsnetto, die am
 * 24.12.2026 auf unabhängigen Rechnern abgelesen wurden (netto-check.de,
 * rechnercheck.de, nomado24.de; Klasse I, kinderlos, Zusatzbeitrag 2,9 %).
 *
 * Die breite Prüfung mit 15.000 Fällen ist `npm run test:pap`.
 *
 * Run: npm run test:referenz
 */
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { BigDecimal, ladePap } from "./pap/pseudocode.mts";

const root = pathToFileURL(path.resolve(import.meta.dirname, "..") + "/").href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { if (s.startsWith("@/")) return n(${JSON.stringify(root)} + s.slice(2) + ".ts", c); return n(s, c); }`
    )
);
const { calculateNetto } = await import("../lib/taxCalculator.ts");
const { nettoEinmalzahlung } = await import("../lib/einmalzahlung.ts");
const pap = ladePap(path.resolve(import.meta.dirname, "pap/Lohnsteuer2026.xml"));
const cent = (euro: number) => BigDecimal.valueOf(Math.round(euro * 100));

interface Fall {
  name: string;
  brutto: number;
  sk: 1 | 2 | 3 | 4 | 5 | 6;
  kinderlos?: boolean;
  sachsen?: boolean;
  /** Sonstiger Bezug (z. B. Weihnachtsgeld) im November: Lohnsteuer darauf statt laufend. */
  einmal?: number;
}

const FAELLE: Fall[] = [
  { name: "SK I, 3.500 €, kinderlos", brutto: 3500, sk: 1, kinderlos: true },
  { name: "SK II, 3.500 €, mit Kind", brutto: 3500, sk: 2 },
  { name: "SK III, 5.000 €, mit Kind", brutto: 5000, sk: 3 },
  { name: "SK IV, 4.000 €, kinderlos", brutto: 4000, sk: 4, kinderlos: true },
  { name: "SK V, 2.500 €, kinderlos", brutto: 2500, sk: 5, kinderlos: true },
  { name: "SK VI, 1.500 €, kinderlos", brutto: 1500, sk: 6, kinderlos: true },
  { name: "SK I, 3.000 €, mit Kind (kein PV-Zuschlag)", brutto: 3000, sk: 1 },
  { name: "SK I, 3.500 €, Sachsen, kinderlos", brutto: 3500, sk: 1, kinderlos: true, sachsen: true },
  { name: "SK I, 7.000 € (über der BBG KV)", brutto: 7000, sk: 1, kinderlos: true },
  { name: "SK I, 9.000 € (über beiden BBG, mit Soli)", brutto: 9000, sk: 1, kinderlos: true },
  { name: "SK I, 1.500 € Midijob", brutto: 1500, sk: 1, kinderlos: true },
  { name: "SK I, 3.500 € + 2.000 € Weihnachtsgeld", brutto: 3500, sk: 1, kinderlos: true, einmal: 2000 },
  { name: "SK V, 2.500 € + 1.500 € Weihnachtsgeld", brutto: 2500, sk: 5, kinderlos: true, einmal: 1500 },
];

/** Monatsnetto 2026, Klasse I, kinderlos — abgelesen auf den oben genannten Rechnern. */
const KONTROLLE_2026: [brutto: number, netto: number][] = [
  [2409.33, 1716.47],
  [2500, 1768.92],
  [3000, 2054.42],
  [4000, 2605.5],
  [5000, 3130.09],
];
/** Januar 2027: Lohnsteuer nach PAP 2026, Sozialabgaben 2027. */
const KONTROLLE_JANUAR_2027: [brutto: number, netto: number][] = [
  [2530.67, 1779.08],
  [4000, 2593.5],
  [5000, 3115.09],
];

const eur = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let fehler = 0;
const pruefe = (name: string, ist: number, soll: number) => {
  const ok = Math.abs(ist - soll) < 0.005;
  if (!ok) fehler++;
  console.log(`${ok ? "✓" : "✗"} ${name} | ${eur(ist)} | ${eur(soll)}`);
};

console.log("Lohnsteuer | Engine | amtlicher PAP 2026");
for (const f of FAELLE) {
  const amtlich = pap({
    LZZ: 2,
    RE4: cent(f.brutto),
    JRE4: cent(f.brutto * 12),
    SONSTB: cent(f.einmal ?? 0),
    STKL: f.sk,
    KVZ: BigDecimal.valueOf(2.9),
    PVZ: f.kinderlos ? 1 : 0,
    PVS: f.sachsen ? 1 : 0,
  });
  const engine = f.einmal
    ? nettoEinmalzahlung({
        bruttoMonat: f.brutto,
        einmal: f.einmal,
        steuerklasse: f.sk,
        kirche: false,
        kinderlosUeber23: !!f.kinderlos,
        auszahlungsMonat: 11,
      }).lohnsteuer
    : calculateNetto({
        bruttoMonat: f.brutto,
        jahr: 2026,
        steuerklasse: f.sk,
        verheiratet: f.sk === 3 || f.sk === 4 || f.sk === 5,
        kinderlosUeber23: !!f.kinderlos,
        kirche: false,
        sachsen: f.sachsen,
      }).steuer.einkommensteuerJahr / 12;
  pruefe(f.name, engine, (f.einmal ? amtlich.STS : amtlich.LSTLZZ).toNumber() / 100);
}

console.log("\nMonatsnetto | Engine | unabhängiger Rechner");
const klasse1 = { steuerklasse: 1 as const, verheiratet: false, kinderlosUeber23: true, kirche: false };
for (const [b, soll] of KONTROLLE_2026) pruefe(`${eur(b)} € 2026`, calculateNetto({ bruttoMonat: b, jahr: 2026, ...klasse1 }).nettoMonat, soll);
for (const [b, soll] of KONTROLLE_JANUAR_2027)
  pruefe(`${eur(b)} € Januar 2027`, calculateNetto({ bruttoMonat: b, jahr: 2027, szenario: "ohneReform", ...klasse1 }).nettoMonat, soll);

console.log(fehler ? `\n${fehler} FALL/FÄLLE WEICHEN AB` : "\nALLE REFERENZFÄLLE STIMMEN");
process.exit(fehler ? 1 : 0);
