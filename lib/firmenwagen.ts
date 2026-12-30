import { calculateNetto, type Steuerklasse } from "@/lib/taxCalculator";
import { SEITENJAHR } from "@/lib/seitenjahr";

export type Fahrzeugtyp = "verbrenner" | "hybrid" | "elektro";
export type Anschaffung = "ab2025-07" | "2024" | "2020";

/*
 * § 6 Abs. 1 Nr. 4 Satz 2 EStG: Bemessungsgrundlage ist der Bruttolistenpreis,
 * bei Elektrofahrzeugen nur ein Viertel (bis zur Preisgrenze), sonst und bei
 * Plug-in-Hybriden, die die Voraussetzungen erfüllen, die Hälfte. Preisgrenze für
 * das Viertel nach Anschaffungsdatum: 60.000 € (2020–2023), 70.000 €
 * (1.1.2024–30.6.2025), 100.000 € (ab 1.7.2025, Investitionssofortprogramm,
 * BGBl. 2025 I Nr. 161). Die geminderte Grundlage wird auf volle 100 € abgerundet.
 */
export const PREISGRENZE_E: Record<Anschaffung, { grenze: number; label: string }> = {
  "ab2025-07": { grenze: 100000, label: "ab 1. Juli 2025" },
  "2024": { grenze: 70000, label: "1. Januar 2024 bis 30. Juni 2025" },
  "2020": { grenze: 60000, label: "2020 bis 2023" },
};

export function bemessung(listenpreis: number, typ: Fahrzeugtyp, anschaffung: Anschaffung = "ab2025-07") {
  let faktor = 1;
  if (typ === "hybrid") faktor = 0.5;
  if (typ === "elektro") faktor = listenpreis <= PREISGRENZE_E[anschaffung].grenze ? 0.25 : 0.5;
  return { faktor, basis: Math.floor((Math.max(0, listenpreis) * faktor) / 100) * 100 };
}

/** Geldwerter Vorteil je Monat: 1 % plus 0,03 % je Entfernungskilometer der (geminderten) Grundlage. */
export function geldwerterVorteil(listenpreis: number, km: number, typ: Fahrzeugtyp) {
  const { basis } = bemessung(listenpreis, typ);
  return basis * 0.01 + basis * 0.0003 * Math.max(0, km);
}

/** Was der Wagen im Monat netto kostet: Netto ohne Wagen minus ausgezahltes Netto mit Wagen. */
export function nettoKosten(opts: { brutto: number; listenpreis: number; km: number; typ: Fahrzeugtyp; steuerklasse?: Steuerklasse }) {
  const sk = opts.steuerklasse ?? 1;
  const gwv = geldwerterVorteil(opts.listenpreis, opts.km, opts.typ);
  const netto = (bruttoMonat: number) =>
    calculateNetto({ bruttoMonat, jahr: SEITENJAHR, verheiratet: sk >= 3 && sk <= 5, kinderlosUeber23: sk !== 2, kirche: false, steuerklasse: sk }).nettoMonat;
  return netto(opts.brutto) - (netto(opts.brutto + gwv) - gwv);
}
