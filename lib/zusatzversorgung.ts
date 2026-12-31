/**
 * Netto im öffentlichen Dienst mit Zusatzversorgung (VBLklassik).
 *
 * Tarifbeschäftigte der Länder sind bei der VBL pflichtversichert (§ 25 TV-L).
 * Ihr Eigenanteil geht vom Netto ab, und ein Teil der Arbeitgeberumlage zählt
 * als sozialversicherungspflichtiges Entgelt. Ohne beides ist das Netto in E 9b
 * Stufe 3 rund 109 € im Monat zu hoch (Stand der Seite bis 30.12.2026).
 *
 * Sätze: Bayerisches Landesamt für Finanzen, „Zusatzversorgungswerte 2026 – 2027“,
 * Stand 12.11.2026 (ZV_QUELLE). Regeln:
 *  - West, Umlage 7,30 %: 5,49 % Arbeitgeber, 1,81 % aus versteuertem Netto.
 *  - Ost: 4,25 % Arbeitnehmerbeitrag im Kapitaldeckungsverfahren, steuerfrei nach
 *    § 3 Nr. 63 EStG; dazu Arbeitgeber 2,00 % Beitrag und 1,06 % Umlage.
 *  - Sozialabgaben auf die Umlage: § 1 Abs. 1 Satz 3 und 4 SvEV. Bis 100 € im
 *    Monat höchstens 2,5 % des Entgelts minus 13,30 €, darüber voll.
 *  - Sozialabgabenfrei nach § 3 Nr. 63 EStG: zusammen 4 % der BBG (§ 1 Abs. 1
 *    Satz 1 Nr. 9 SvEV); der Arbeitgeberbeitrag zählt zuerst.
 *  - Steuerfrei nach § 3 Nr. 56 EStG sind 4 % der BBG minus Nr. 63, dann zahlt
 *    der Arbeitgeber die Pauschalsteuer bis 92,03 € (West) oder 89,48 € (Ost).
 *    Nur ein Rest darüber wird individuell versteuert.
 *
 * Gegengeprüft mit dem Gehaltsrechner auf oeffentlicher-dienst.info
 * (31.12.2026), siehe scripts/zusatzversorgung.test.mts. Dort läuft die
 * Lohnsteuer schon nach dem Reformentwurf 2027; mit demselben Szenario stimmt
 * das Netto auf den Cent, unsere Voreinstellung bleibt die Abrechnung ab Januar.
 *
 * Nicht abgebildet: Hamburg (eigene Versorgung) und Saarland (RZVK), die
 * kommunalen Zusatzversorgungskassen, Riester-Variante, Steuerklasse VI ohne
 * § 3 Nr. 56, Obergrenze des zusatzversorgungspflichtigen Entgelts (22.125 €).
 */
import {
  SV_RECHENGROESSEN_2027_ENTWURF,
  calculateNetto,
  rundeCent,
  type Steuerklasse,
  type Szenario,
} from "@/lib/taxCalculator";
import { nettoEinmalzahlung } from "@/lib/einmalzahlung";

export type ZvKasse = "west" | "ost" | "ohne";

export const ZV_QUELLE = {
  titel: "Bayerisches Landesamt für Finanzen: Zusatzversorgungswerte 2026 – 2027",
  url: "https://www.lff.bayern.de/media/v5bfy1ed/rechengroessen-zusatzversorgung-2027.pdf",
};

export const ZV_SAETZE = {
  west: { an: 0.0181, agUmlage: 0.0549, agBeitrag: 0, anSteuerfrei: false, pauschal: 92.03 },
  ost: { an: 0.0425, agUmlage: 0.0106, agBeitrag: 0.02, anSteuerfrei: true, pauschal: 89.48 },
  ohne: { an: 0, agUmlage: 0, agBeitrag: 0, anSteuerfrei: false, pauschal: 0 },
} as const;

export const ZV_LABEL: Record<ZvKasse, string> = {
  west: "VBL West (1,81 %)",
  ost: "VBL Ost (4,25 %)",
  ohne: "ohne Zusatzversorgung",
};

/** 4 % der BBG der Rentenversicherung 2027 je Monat: 354 €. */
const VIER_PROZENT_BBG = (SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr * 0.04) / 12;
const SVEV_GRENZE = 100;
const SVEV_SATZ = 0.025;
const SVEV_ABZUG = 13.3;

export interface ZvPerson {
  steuerklasse?: Steuerklasse;
  kinderlos?: boolean;
  kirche?: boolean;
  kvZusatzbeitrag?: number;
  /** Nur für den Abgleich mit Rechnern, die schon mit dem Reformentwurf rechnen. */
  szenario?: Szenario;
}

export interface ZvNetto {
  netto: number;
  /** Eigenanteil zur Zusatzversorgung im Monat. */
  eigenanteil: number;
  steuer: number;
  sozialabgaben: number;
  steuerBrutto: number;
  svBrutto: number;
}

/** Was die Zusatzversorgung an Steuer- und Sozialversicherungsbrutto ändert. */
export function zvBemessung(brutto: number, kasse: ZvKasse) {
  const s = ZV_SAETZE[kasse];
  const an = rundeCent(brutto * s.an);
  const umlage = rundeCent(brutto * s.agUmlage);
  const agBeitrag = rundeCent(brutto * s.agBeitrag);

  const nr63 = s.anSteuerfrei ? an + agBeitrag : 0;
  const nr56 = Math.max(0, VIER_PROZENT_BBG - nr63);
  const individuell = rundeCent(Math.max(0, umlage - nr56 - s.pauschal));

  const beguenstigt = umlage - individuell;
  const bis100 = Math.min(beguenstigt, SVEV_GRENZE);
  // Entgelt, das auf die ersten 100 € Umlage entfällt.
  const entgelt = s.agUmlage > 0 ? bis100 / s.agUmlage : 0;
  const hinzu = rundeCent(
    Math.max(0, Math.min(bis100, entgelt * SVEV_SATZ) - SVEV_ABZUG) + Math.max(0, beguenstigt - SVEV_GRENZE),
  );
  const svFrei = s.anSteuerfrei ? Math.min(an, Math.max(0, VIER_PROZENT_BBG - agBeitrag)) : 0;

  return {
    an,
    umlage,
    steuerBrutto: rundeCent(brutto - (s.anSteuerfrei ? an : 0) + individuell),
    svBrutto: rundeCent(brutto - svFrei + hinzu + individuell),
  };
}

const eingabe = (p: ZvPerson) => {
  const sk = p.steuerklasse ?? 1;
  return {
    jahr: 2027 as const,
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: (p.kinderlos ?? true) && sk !== 2,
    kirche: p.kirche ?? false,
    kvZusatzbeitrag: p.kvZusatzbeitrag,
    szenario: p.szenario,
  };
};

/** Monatsnetto 2027 nach Abzug der Zusatzversorgung. */
export function nettoMitZv(brutto: number, kasse: ZvKasse, p: ZvPerson = {}): ZvNetto {
  const b = zvBemessung(brutto, kasse);
  const e = eingabe(p);
  const steuer = calculateNetto({ ...e, bruttoMonat: b.steuerBrutto }).steuer.summeMonat;
  const sozialabgaben = calculateNetto({ ...e, bruttoMonat: b.svBrutto }).sv.summeMonat;
  return {
    netto: rundeCent(brutto - steuer - sozialabgaben - b.an),
    eigenanteil: b.an,
    steuer,
    sozialabgaben,
    steuerBrutto: b.steuerBrutto,
    svBrutto: b.svBrutto,
  };
}

/**
 * Netto einer Sonderzahlung (Auszahlung im November). Die 100-€-Schwelle ist mit
 * dem laufenden Gehalt meist schon verbraucht, deshalb zählt die Umlage auf die
 * Sonderzahlung voll zum beitragspflichtigen Entgelt. Näherung auf wenige Euro.
 */
export function sonderzahlungMitZv(brutto: number, einmal: number, kasse: ZvKasse, p: ZvPerson = {}) {
  const s = ZV_SAETZE[kasse];
  const laufend = zvBemessung(brutto, kasse);
  const e = { ...eingabe(p), auszahlungsMonat: 11 };
  const steuerfrei = s.anSteuerfrei ? einmal * s.an : 0;
  const steuer = nettoEinmalzahlung({ ...e, bruttoMonat: laufend.steuerBrutto, einmal: einmal - steuerfrei }).steuerSumme;
  const sv = nettoEinmalzahlung({ ...e, bruttoMonat: laufend.svBrutto, einmal: einmal - steuerfrei + einmal * s.agUmlage }).svSumme;
  const eigenanteil = rundeCent(einmal * s.an);
  return { netto: rundeCent(einmal - steuer - sv - eigenanteil), eigenanteil };
}

/** Kurzform für Tabellen. */
export const zvNetto = (brutto: number, kasse: ZvKasse = "west", steuerklasse: Steuerklasse = 1) =>
  nettoMitZv(brutto, kasse, { steuerklasse }).netto;
