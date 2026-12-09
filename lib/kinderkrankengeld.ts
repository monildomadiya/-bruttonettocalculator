/**
 * Kinderkrankengeld (§ 45 SGB V) — 2026 und 2027.
 *
 * Höhe (§ 45 Abs. 2 Satz 3): 90 % des ausgefallenen Nettoarbeitsentgelts, 100 %
 * wenn in den zwölf Kalendermonaten vor der Freistellung beitragspflichtige
 * Einmalzahlungen (Weihnachts-, Urlaubsgeld) flossen; höchstens 70 % der
 * Beitragsbemessungsgrenze der KV je Kalendertag (§ 223 Abs. 3):
 *   2026: 69.750 € × 70 % / 360 = 135,63 €,  2027: 76.500 € × 70 % / 360 = 148,75 €.
 *
 * Tage (gelesen am 09.12.2026 auf gesetze-im-internet.de):
 *   § 45 Abs. 2a — nur für das Kalenderjahr 2026: 15 Arbeitstage je Kind und
 *   Elternteil, höchstens 35; Alleinerziehende 30 / 70.
 *   § 45 Abs. 2 — Regelanspruch, gilt ab 2027 wieder, solange keine neue
 *   Verlängerung beschlossen wird: 10 je Kind, höchstens 25; Alleinerziehende 20 / 50.
 *
 * Ausgefallenes Netto je Fehltag = Monatsnetto ÷ Arbeitstage im Monat (so kürzt
 * der Arbeitgeber das Gehalt für unbezahlte Freistellung; die Kasse bekommt das
 * tatsächlich ausgefallene Netto per Entgeltbescheinigung).
 *
 * Abzüge: Renten-, Arbeitslosen- und Pflegeversicherung, Arbeitnehmerhälfte;
 * keine Krankenversicherung, keine Lohnsteuer (Progressionsvorbehalt, § 32b
 * EStG). Vereinfachung wie im Krankengeld-Rechner: Sätze auf das Kinderkrankengeld.
 */
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";
import { kgSvSatz } from "@/lib/krankengeld";

export type KkgJahr = 2026 | 2027;

export const KKG_TAGE: Record<KkgJahr, { proKind: number; max: number; alleinProKind: number; alleinMax: number; quelle: string }> = {
  2026: { proKind: 15, max: 35, alleinProKind: 30, alleinMax: 70, quelle: "§ 45 Abs. 2a SGB V (nur 2026)" },
  2027: { proKind: 10, max: 25, alleinProKind: 20, alleinMax: 50, quelle: "§ 45 Abs. 2 SGB V (Regelanspruch)" },
};

export const KKG_HOECHST_TAG: Record<KkgJahr, number> = {
  2026: (BBG_2026.kvPvJahr * 0.7) / 360,
  2027: (SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr * 0.7) / 360,
};

/** Anspruchstage je Elternteil und Jahr. */
export function kinderkrankentage(jahr: KkgJahr, kinder: number, alleinerziehend: boolean): number {
  const t = KKG_TAGE[jahr];
  const n = Math.max(0, Math.floor(kinder));
  return alleinerziehend ? Math.min(n * t.alleinProKind, t.alleinMax) : Math.min(n * t.proKind, t.max);
}

export interface KkgInput {
  jahr: KkgJahr;
  nettoMonat: number;
  /** Arbeitstage pro Woche (1–6), Standard 5. */
  tageWoche?: number;
  fehltage: number;
  /** Einmalzahlungen in den letzten 12 Monaten → 100 % statt 90 %. */
  einmalzahlung: boolean;
}

export function kinderkrankengeldRechnen(input: KkgInput) {
  const tageWoche = Math.min(6, Math.max(1, input.tageWoche ?? 5));
  const arbeitstageMonat = (tageWoche * 13) / 3;
  const nettoTag = Math.max(0, input.nettoMonat) / arbeitstageMonat;
  const satz = input.einmalzahlung ? 1 : 0.9;
  const hoechst = KKG_HOECHST_TAG[input.jahr];
  const bruttoTag = Math.min(nettoTag * satz, hoechst);
  const svSatz = kgSvSatz(false);
  const nettoKkgTag = bruttoTag * (1 - svSatz);
  const tage = Math.max(0, input.fehltage);
  return {
    arbeitstageMonat,
    nettoTag,
    satz,
    gedeckelt: nettoTag * satz > hoechst,
    hoechst,
    bruttoTag,
    svTag: bruttoTag - nettoKkgTag,
    nettoKkgTag,
    gesamtNetto: nettoKkgTag * tage,
    ausgefallenNetto: nettoTag * tage,
    verlust: (nettoTag - nettoKkgTag) * tage,
    ersatzQuote: nettoTag > 0 ? nettoKkgTag / nettoTag : 0,
  };
}
