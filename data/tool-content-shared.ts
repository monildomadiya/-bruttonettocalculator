import {
  calculateNetto,
  SV_RECHENGROESSEN_2027_ENTWURF as SV27,
  type CalculatorInput,
  type Steuerklasse,
} from "@/lib/taxCalculator";
import { SEITENJAHR } from "@/lib/seitenjahr";

/**
 * Formatting and tax-engine helpers shared by the `tool-content*` config
 * modules.
 *
 * Split into its own module so the config files can import them without
 * importing each other — `tool-content.ts` owns the registry and pulls in
 * `tool-content-extra.ts`, so any helper living in the former would make that a
 * cycle.
 *
 * Server-only in practice: every consumer is a `page.tsx` server component, so
 * neither these helpers nor the tax engine they call reach the browser.
 */

/** Whole euros, German grouping — "3.000 €". */
export const eur = (n: number) =>
  new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.round(n)) + " €";

/** Euros with cents — "603,01 €". */
export const eur2 = (n: number) =>
  new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n) + " €";

/** Percentage with a German decimal comma — "21,15 %". */
export const pct = (n: number, digits = 1) =>
  new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n) + " %";

/**
 * One net calculation for the site's current year (SEITENJAHR, i.e. "as payslips
 * run from January 2027") with the default assumptions: Steuerklasse 1, childless
 * over 23, no church tax, average GKV top-up. Class 2 always has a child, so the
 * childless surcharge never applies there.
 *
 * Pages that are about 2026 on purpose must pass `{ jahr: 2026 }`.
 *
 * `verheiratet` is derived from the tax class rather than passed separately, so
 * a caller cannot produce the impossible combination of class 3 or 5 with
 * single assessment.
 */
export function netto(bruttoMonat: number, opts: Partial<CalculatorInput> = {}) {
  const steuerklasse = (opts.steuerklasse ?? 1) as Steuerklasse;
  return calculateNetto({
    bruttoMonat,
    jahr: SEITENJAHR,
    verheiratet: steuerklasse === 3 || steuerklasse === 5,
    kinderlosUeber23: steuerklasse !== 2,
    kirche: false,
    steuerklasse,
    ...opts,
  });
}

const glatt = (n: number) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 }).format(n) + " €";

/**
 * Rechengrößen 2027 als fertige Texte, damit Fließtext, Faktenkasten und Tabelle
 * denselben Stand haben. Quelle: SV-Rechengrößenverordnung 2027 (Bundesrat
 * 20.11.2026), § 3 Nr. 63 EStG (8 %) und § 1 Abs. 1 Nr. 9 SvEV (4 %).
 */
export const RG27 = {
  kvMonat: glatt(SV27.kvPvBbgMonat),
  kvJahr: glatt(SV27.kvPvBbgJahr),
  rvMonat: glatt(SV27.rvAlvBbgMonat),
  rvJahr: glatt(SV27.rvAlvBbgJahr),
  jaegMonat: eur2(SV27.versicherungspflichtgrenzeMonat),
  jaegJahr: glatt(SV27.versicherungspflichtgrenzeJahr),
  bavSteuerfrei: glatt((SV27.rvAlvBbgJahr * 0.08) / 12),
  bavSvFrei: glatt((SV27.rvAlvBbgJahr * 0.04) / 12),
  /** Der Grundfreibetrag, mit dem Arbeitgeber ab Januar 2027 rechnen. */
  grundfreibetrag: "12.348 € (Entwurf 2027: 12.564 €)",
} as const;

/** Halbsatz für Tabellen-Fußnoten: womit 2027 gerechnet wird. */
export const STAND_2027 =
  "2027 wie ab Januar abgerechnet: Lohnsteuer nach dem amtlichen Programmablaufplan 2026, Sozialabgaben mit den Werten 2027";

/** Monthly gross levels used across the example tables. */
export const LADDER = [2000, 3000, 4000, 5000, 6000, 8000];
