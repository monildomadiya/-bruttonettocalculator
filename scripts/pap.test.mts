/**
 * Lohnsteuer-Engine (lib/taxCalculator.ts) gegen den amtlichen
 * Programmablaufplan 2026 des BMF.
 *
 * Der amtliche Pseudocode (scripts/pap/Lohnsteuer2026.xml, Quelle:
 * https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml) wird direkt
 * ausgeführt (scripts/pap/pseudocode.mts) und Fall für Fall centgenau mit der
 * Engine verglichen: laufender Arbeitslohn (Lohnsteuer, Soli, Bemessungsgrundlage
 * Kirchensteuer) und sonstige Bezüge (Weihnachtsgeld, Abfindung).
 *
 * Die Fälle sind gestreut, aber fest (Startwert des Zufallsgenerators), damit
 * der Test wiederholbar ist. PAP_PRUEFUNG in lib/papPruefung.ts nennt Zahl und
 * Datum dieser Prüfung auf der Site — der Test kontrolliert, dass sie stimmen.
 *
 * Run: npm run test:pap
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
const { calculateNetto, lohnsteuerJahr, lohnsteuerSonstigerBezug } = await import("../lib/taxCalculator.ts");
const { PAP_PRUEFUNG } = await import("../lib/papPruefung.ts");

const pap = ladePap(path.resolve(import.meta.dirname, "pap/Lohnsteuer2026.xml"));
const cent = (euro: number) => BigDecimal.valueOf(Math.round(euro * 100));
const euro = (b: BigDecimal) => b.toNumber() / 100;

let saat = 20261225;
const zufall = () => {
  saat = (saat + 0x6d2b79f5) | 0;
  let t = Math.imul(saat ^ (saat >>> 15), 1 | saat);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const eins = <T,>(xs: readonly T[]): T => xs[Math.floor(zufall() * xs.length)];
/** Monatslöhne: überwiegend 600–8.000 €, dazu kleine und sehr hohe. */
const monatslohn = () => {
  const z = zufall();
  const [von, bis] = z < 0.05 ? [50, 600] : z < 0.75 ? [600, 8000] : z < 0.95 ? [8000, 26000] : [26000, 90000];
  return Math.round((von + zufall() * (bis - von)) * 100) / 100;
};
const GRENZLOEHNE = [603, 603.01, 1249.99, 1250, 2000, 2000.01, 5812.5, 5812.51, 6374.99, 6375, 8450, 8450.01, 8850, 25000];

interface Merkmale {
  sk: 1 | 2 | 3 | 4 | 5 | 6;
  kinderlos: boolean;
  kinderU25: number;
  sachsen: boolean;
  zusatzPct: number;
  zaehler: number;
}
const merkmale = (): Merkmale => {
  const sk = (1 + Math.floor(zufall() * 6)) as Merkmale["sk"];
  const kinderlos = sk !== 2 && zufall() < 0.5;
  const kinderU25 = kinderlos ? 0 : 1 + Math.floor(zufall() * 6);
  return {
    sk,
    kinderlos,
    kinderU25,
    sachsen: zufall() < 0.1,
    zusatzPct: Math.round((218 + zufall() * 221)) / 100,
    zaehler: kinderlos || sk >= 5 ? 0 : eins([0, 0.5, 1, 1.5, 2, 3]),
  };
};
const alsPap = (m: Merkmale) => ({
  STKL: m.sk,
  KVZ: BigDecimal.valueOf(m.zusatzPct),
  PVS: m.sachsen ? 1 : 0,
  PVZ: m.kinderlos ? 1 : 0,
  PVA: BigDecimal.valueOf(Math.min(4, Math.max(0, m.kinderU25 - 1))),
  ZKF: BigDecimal.valueOf(m.zaehler),
  R: 1,
});
const alsEngine = (m: Merkmale) => ({
  steuerklasse: m.sk,
  jahr: 2026 as const,
  kinderlosUeber23: m.kinderlos,
  pvKinderUnter25: m.kinderU25,
  sachsen: m.sachsen,
  kvZusatzbeitrag: m.zusatzPct / 100,
  kinderfreibetraege: m.zaehler,
  kirche: true,
  kirchensteuerSatz: 0.09,
});

let faelle = 0;
let abweichungen = 0;
function vergleiche(art: string, was: unknown, soll: Record<string, number>, ist: Record<string, number>) {
  faelle++;
  for (const k of Object.keys(soll)) {
    if (Math.abs(soll[k] - ist[k]) < 0.001) continue;
    abweichungen++;
    if (abweichungen <= 15) console.log(`✗ ${art} ${k}: PAP ${soll[k].toFixed(2)} · Engine ${ist[k].toFixed(2)} · ${JSON.stringify(was)}`);
    break;
  }
}
const cent12 = (jahr: number) => Math.floor((jahr * 100) / 12 + 1e-7) / 100;

/* ── 1. Laufender Monatslohn, gesetzlich versichert: ganzer Rechenweg ────── */
for (let n = 0; n < 9000; n++) {
  const m = merkmale();
  const brutto = n < GRENZLOEHNE.length * 6 ? GRENZLOEHNE[n % GRENZLOEHNE.length] : monatslohn();
  const p = pap({ LZZ: 2, RE4: cent(brutto), ...alsPap(m) });
  const e = calculateNetto({ bruttoMonat: brutto, verheiratet: m.sk >= 3 && m.sk <= 5, ...alsEngine(m) });
  const bk = euro(p.BK);
  vergleiche(
    "Monat",
    { brutto, ...m },
    { lst: euro(p.LSTLZZ), soli: euro(p.SOLZLZZ), kist: Math.floor(bk * 9 + 1e-7) / 100, vsp: p.VSP.toNumber() },
    // VSP steht nach dem zweiten Durchlauf (Kinderfreibetrag) unverändert im PAP.
    {
      lst: e.steuer.einkommensteuerJahr / 12,
      soli: e.steuer.soliJahr / 12,
      kist: e.steuer.kirchensteuerJahr / 12,
      vsp: e.steuer.vorsorgepauschaleJahr,
    }
  );
}

/* ── 2. Sonderfälle: privat versichert, Beamte, Lohnsteuer-Freibetrag ────── */
for (let n = 0; n < 3000; n++) {
  const m = merkmale();
  const brutto = monatslohn();
  const privat = zufall() < 0.6;
  const praemie = Math.round((150 + zufall() * 900) * 100) / 100;
  const zuschuss = zufall() < 0.5 ? 0 : Math.round((praemie / 2) * 100) / 100;
  const beamter = privat && zuschuss === 0;
  const freibetragMonat = zufall() < 0.5 ? 0 : Math.round(zufall() * 900);
  const p = pap({
    LZZ: 2,
    RE4: cent(brutto),
    ...alsPap(m),
    PKV: privat ? 1 : 0,
    PKPV: privat ? cent(praemie) : BigDecimal.ZERO,
    PKPVAGZ: privat ? cent(zuschuss) : BigDecimal.ZERO,
    KRV: beamter ? 1 : 0,
    ALV: beamter ? 1 : 0,
    LZZFREIB: cent(freibetragMonat),
  });
  const e = lohnsteuerJahr({
    ...alsEngine(m),
    arbeitslohnJahr: brutto * 12,
    pkvEigenanteilJahr: privat ? (praemie - zuschuss) * 12 : undefined,
    rentenversicherungspflichtig: !beamter,
    arbeitslosenversicherungspflichtig: !beamter,
    freibetragJahr: freibetragMonat * 12,
  });
  vergleiche(
    "Sonderfall",
    { brutto, ...m, privat, praemie, zuschuss, beamter, freibetragMonat },
    { lst: euro(p.LSTLZZ), soli: euro(p.SOLZLZZ), bk: euro(p.BK) },
    { lst: cent12(e.estJahr), soli: cent12(e.soliJahr), bk: cent12(e.bemessungZuschlagJahr) }
  );
}

/* ── 3. Sonstige Bezüge: Weihnachtsgeld/Bonus und Abfindung ─────────────── */
for (let n = 0; n < 3000; n++) {
  const m = merkmale();
  const jahreslohn = Math.round(monatslohn() * 1200) / 100;
  const abfindung = zufall() < 0.3;
  const bezug = Math.round((100 + zufall() ** 2 * (abfindung ? 150000 : 20000)) * 100) / 100;
  const p = pap({
    LZZ: 2,
    RE4: cent(jahreslohn / 12),
    JRE4: cent(jahreslohn),
    SONSTB: cent(bezug),
    SONSTENT: abfindung ? cent(bezug) : BigDecimal.ZERO,
    ...alsPap(m),
  });
  const e = lohnsteuerSonstigerBezug({
    ...alsEngine(m),
    arbeitslohnJahr: jahreslohn,
    sonstigerBezug: bezug,
    entschaedigung: abfindung,
  });
  vergleiche(
    abfindung ? "Abfindung" : "Einmalzahlung",
    { jahreslohn, bezug, ...m },
    { lst: euro(p.STS), soli: euro(p.SOLZS), kist: Math.floor(euro(p.BKS) * 9 + 1e-7) / 100 },
    { lst: e.lohnsteuer, soli: e.soli, kist: e.kirchensteuer }
  );
}

console.log(`${faelle.toLocaleString("de-DE")} Fälle gegen den amtlichen PAP 2026, ${abweichungen} mit Abweichung.`);
if (faelle !== PAP_PRUEFUNG.faelle) {
  console.log(`✗ lib/papPruefung.ts nennt ${PAP_PRUEFUNG.faelle} Fälle, gerechnet wurden ${faelle}.`);
  abweichungen++;
}
console.log(abweichungen ? "PAP CHECK FAILED" : "ALL PAP CHECKS PASSED");
process.exit(abweichungen ? 1 : 0);
