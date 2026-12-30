/**
 * Lohnabzüge Schweiz 2026 und 2027 — Bruttolohn → Nettolohn (ohne Quellensteuer).
 *
 * In der Schweiz zieht der Arbeitgeber bei Personen mit C-Bewilligung und
 * Schweizer Bürgern KEINE Einkommensteuer vom Lohn ab; die Steuer wird mit der
 * Steuererklärung veranlagt. Der Nettolohn auf der Lohnabrechnung ist deshalb
 * Bruttolohn minus Sozialversicherungsbeiträge — genau das rechnet dieses Modul.
 * Die Quellensteuer (B-/L-Bewilligung, Grenzgänger) folgt 26 kantonalen Tarifen
 * und ist hier bewusst nicht enthalten.
 *
 * Quellen:
 * - AHV/IV/EO: Art. 5 AHVG (AHV 8,7 %), Art. 3 IVG (IV 1,4 %), Art. 27 EOG
 *   (EO 0,5 %) — zusammen 10,6 %, je zur Hälfte Arbeitnehmer/Arbeitgeber, ohne
 *   Obergrenze. Für 2027 unverändert: Die Zusatzfinanzierung der 13. AHV-Rente
 *   über Lohnprozente wurde nicht beschlossen.
 * - ALV: Art. 3 AVIG — 2,2 % bis zum UVG-Höchstlohn von 148'200 CHF im Jahr,
 *   je hälftig (1,1 % Arbeitnehmer). Seit 2023 kein Solidaritätsprozent mehr.
 * - BVG (obligatorische berufliche Vorsorge): Art. 2, 7, 8, 16 BVG.
 *   2026: Eintrittsschwelle 22'680, Koordinationsabzug 26'460, obere Limite
 *   90'720, minimaler koordinierter Lohn 3'780 CHF.
 *   2027 (BSV, „Beträge gültig ab dem 1. Januar 2027“, Bundesrat 2.10.2026):
 *   23'040 / 26'880 / 92'160 / 3'840 CHF.
 *   Altersgutschriften in % des koordinierten Lohns: 25–34: 7, 35–44: 10,
 *   45–54: 15, 55–65: 18 (Art. 16 BVG). Der Arbeitgeber trägt mindestens die
 *   Hälfte (Art. 66 BVG); viele Kassen teilen 50:50 — so rechnet der Standard.
 * - NBU (Nichtberufsunfall) und KTG (Krankentaggeld) sind Prämien des
 *   jeweiligen Versicherers, keine gesetzlichen Sätze. Die Werte hier sind
 *   Beispielwerte und im Rechner änderbar.
 */

export type ChJahr = 2026 | 2027;
/** Jahr, das die Schweizer Seiten zuerst zeigen (Rechner, Titel, Tabellen). */
export const CH_JAHR: ChJahr = 2027;
export const CH_VORJAHR: ChJahr = 2026;

export const CH_WERTE = {
  2026: {
    ahvIvEo: 0.053,
    alv: 0.011,
    alvHoechstlohnJahr: 148200,
    bvg: { eintritt: 22680, koordination: 26460, obereLimite: 90720, minKoordiniert: 3780 },
    saeule3a: 7258,
    saeule3aOhnePk: 36288,
    ahvMinRente: 1260,
    ahvMaxRente: 2520,
  },
  2027: {
    ahvIvEo: 0.053,
    alv: 0.011,
    alvHoechstlohnJahr: 148200,
    bvg: { eintritt: 23040, koordination: 26880, obereLimite: 92160, minKoordiniert: 3840 },
    saeule3a: 7373,
    saeule3aOhnePk: 36864,
    ahvMinRente: 1280,
    ahvMaxRente: 2560,
  },
} as const;

export const CH_QUELLEN = {
  betraege2027: "https://www.bsv.admin.ch/dam/de/sd-web/7b0mzel2zpRw/d_neue-Betraege-2027_bf.pdf",
  bvg: "https://www.fedlex.admin.ch/eli/cc/1983/797_797_797/de",
} as const;

/** Altersgutschrift (Sparbeitrag gesamt) in Prozent des koordinierten Lohns, Art. 16 BVG. */
export function altersgutschriftPct(alter: number): number {
  if (alter < 25) return 0;
  if (alter <= 34) return 7;
  if (alter <= 44) return 10;
  if (alter <= 54) return 15;
  if (alter <= 65) return 18;
  return 0;
}

/** Koordinierter Jahreslohn nach BVG-Obligatorium (0 unter der Eintrittsschwelle). */
export function koordinierterLohn(jahreslohn: number, jahr: ChJahr): number {
  const b = CH_WERTE[jahr].bvg;
  if (jahreslohn < b.eintritt) return 0;
  const k = Math.min(jahreslohn, b.obereLimite) - b.koordination;
  return Math.max(b.minKoordiniert, k);
}

export interface ChLohnInput {
  jahr: ChJahr;
  /** Monatslohn brutto (CHF). */
  monatslohn: number;
  /** 12 oder 13 Monatslöhne. */
  anzahlLoehne: 12 | 13;
  alter: number;
  /** NBU-Prämie Arbeitnehmer in % (Beispiel 1,0). Nur ab 8 Std./Woche obligatorisch. */
  nbuPct: number;
  /** Krankentaggeld-Anteil Arbeitnehmer in % (Beispiel 0,5). */
  ktgPct: number;
  /**
   * Eigener BVG-Abzug in % des Bruttolohns (laut Lohnausweis). Ohne Angabe:
   * BVG-Minimum = halbe Altersgutschrift auf den koordinierten Lohn.
   */
  bvgEigenPct?: number;
}

export interface ChLohnResult {
  jahreslohn: number;
  monat: {
    brutto: number;
    ahvIvEo: number;
    alv: number;
    bvg: number;
    nbu: number;
    ktg: number;
    summe: number;
    netto: number;
  };
  /** Netto des 13. Monatslohns (ohne BVG — die Pensionskasse zieht 12× ab). */
  netto13: number;
  nettoJahr: number;
  abzugQuotePct: number;
  koordinierterLohn: number;
  bvgJahrArbeitnehmer: number;
  bvgAltersgutschriftPct: number;
  unterBvgSchwelle: boolean;
}

export function lohnSchweiz(input: ChLohnInput): ChLohnResult {
  const w = CH_WERTE[input.jahr];
  const m = Math.max(0, input.monatslohn);
  const n = input.anzahlLoehne;
  const jahreslohn = m * n;

  const ahvIvEo = m * w.ahvIvEo;
  // ALV-Höchstlohn anteilig je Lohnzahlung verteilt (vereinfachte Monatsbetrachtung).
  const alvGrenzeJeLohn = w.alvHoechstlohnJahr / n;
  const alv = Math.min(m, alvGrenzeJeLohn) * w.alv;
  const uvgGrenzeJeLohn = w.alvHoechstlohnJahr / n; // UVG-Höchstlohn = ALV-Höchstlohn
  const nbu = Math.min(m, uvgGrenzeJeLohn) * (Math.max(0, input.nbuPct) / 100);
  const ktg = Math.min(m, uvgGrenzeJeLohn) * (Math.max(0, input.ktgPct) / 100);

  const kl = koordinierterLohn(jahreslohn, input.jahr);
  const agPct = altersgutschriftPct(input.alter);
  const bvgJahr =
    input.bvgEigenPct !== undefined
      ? jahreslohn * (Math.max(0, input.bvgEigenPct) / 100)
      : (kl * agPct) / 100 / 2;
  const bvg = bvgJahr / 12;

  const summe = ahvIvEo + alv + bvg + nbu + ktg;
  const netto = m - summe;
  const netto13 = n === 13 ? m - ahvIvEo - alv - nbu - ktg : 0;
  const nettoJahr = netto * 12 + netto13;

  return {
    jahreslohn,
    monat: { brutto: m, ahvIvEo, alv, bvg, nbu, ktg, summe, netto },
    netto13,
    nettoJahr,
    abzugQuotePct: jahreslohn > 0 ? ((jahreslohn - nettoJahr) / jahreslohn) * 100 : 0,
    koordinierterLohn: kl,
    bvgJahrArbeitnehmer: bvgJahr,
    bvgAltersgutschriftPct: agPct,
    unterBvgSchwelle: jahreslohn < w.bvg.eintritt,
  };
}

/** Ferienentschädigung im Stundenlohn: Ferienwochen ÷ (52 − Ferienwochen). */
export function ferienzuschlagPct(ferienwochen: number): number {
  const f = Math.min(8, Math.max(0, ferienwochen));
  return (f / (52 - f)) * 100;
}

/** 13. Monatslohn anteilig: Monatslohn × Monate ÷ 12. Im Stundenlohn: 8,33 % (1/12). */
export function dreizehnterAnteilig(monatslohn: number, monate: number): number {
  return (Math.max(0, monatslohn) * Math.min(12, Math.max(0, monate))) / 12;
}

export function formatCHF(v: number): string {
  return `${v.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} CHF`;
}
