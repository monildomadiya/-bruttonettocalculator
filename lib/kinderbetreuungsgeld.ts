/**
 * Kinderbetreuungsgeld (KBG) Österreich — Werte laut Broschüre
 * „Kinderbetreuungsgeld und Familienzeitbonus“ des Bundeskanzleramts,
 * Ausgabe 2026 (PDF Stand 15.1.2026), gelesen am 18.12.2026. 2027 gelten
 * dieselben Beträge: Die Valorisierung ist für 2026 und 2027 ausgesetzt, mit
 * dem Budgetbegleitgesetz 2027-2028 auch für 2028 (geprüft 30.12.2026):
 * - KBG-Konto: 365–851 Tage (ein Elternteil) bzw. 456–1.063 Tage (beide),
 *   41,14 € (kürzeste) bis 17,65 € (längste Variante) täglich; der
 *   Gesamtbetrag bleibt gleich, der Tagsatz ergibt sich aus der Dauer.
 *   Rund 20 % sind dem zweiten Elternteil vorbehalten (91 Tage in der
 *   kürzesten Variante). Mehrlinge: +50 % des Tagesbetrags je weiterem Kind.
 * - Einkommensabhängig: 80 % des (fiktiven) Wochengeldes, mind. 41,14 €,
 *   max. 80,12 € täglich; 365 Tage bzw. 426 Tage mit 61 Partnertagen.
 *   Günstigkeitsrechnung: (Einkünfte × 0,62 + 4.000) / 365.
 * - Zuverdienstgrenze Konto: 60 % der Einkünfte × 1,3, mind. 18.000 €/Jahr;
 *   einkommensabhängig 8.600 €/Jahr.
 * - Partnerschaftsbonus 500 € je Elternteil (50:50 bis 60:40, je ≥ 124 Tage).
 * - Familienzeitbonus 54,87 € täglich für 28–31 Tage.
 * - Beihilfe zum Konto 6,06 € täglich, max. 365 Tage.
 */
import { berechneBruttoNettoAT } from "@/lib/oesterreich";

export const KBG = {
  kontoMaxTag: 41.14,
  kontoMinTag: 17.65,
  allein: { min: 365, max: 851 },
  beide: { min: 456, max: 1063 },
  eaMaxTag: 80.12,
  eaMinTag: 41.14,
  eaQuote: 0.8,
  eaTageAllein: 365,
  eaTageBeide: 426,
  eaPartnertage: 61,
  zuverdienstKonto: 18_000,
  zuverdienstEa: 8_600,
  partnerschaftsbonus: 500,
  partnerschaftsbonusMinTage: 124,
  familienzeitbonusTag: 54.87,
  beihilfeTag: 6.06,
  mehrlingQuote: 0.5,
  werbungskostenpauschale: 132,
  untersuchungsKuerzung: 1300,
  stand: "Broschüre BKA 2026",
  quelle: "https://www.bundeskanzleramt.gv.at/dam/jcr:27880960-10fc-4120-9568-f5074f943915/broschuere_kinderbetreuungsgeld_2026.pdf",
} as const;

const r2 = (x: number) => Math.round(x * 100) / 100;

/** Gesamtbetrag des Kontos: kürzeste Variante × Tagsatz (ein Elternteil 365 Tage, beide 456 Tage). */
export function kontoGesamt(beide: boolean): number {
  return r2(KBG.kontoMaxTag * (beide ? KBG.beide.min : KBG.allein.min));
}

/** Tagsatz des KBG-Kontos für die gewählte Gesamtdauer (Tage ab Geburt). */
export function kontoTagsatz(tage: number, beide: boolean): number {
  const rahmen = beide ? KBG.beide : KBG.allein;
  const t = Math.min(rahmen.max, Math.max(rahmen.min, Math.round(tage)));
  return r2(kontoGesamt(beide) / t);
}

export interface KbgEingabe {
  /** Bruttogehalt pro Monat im Jahr vor der Geburt (14 Gehälter). */
  bruttoMonat: number;
  /** Gewählte Gesamtdauer des Kontos in Tagen. */
  kontoTage: number;
  /** Beide Elternteile beziehen (verlängert den Rahmen, Partnerschaftsbonus möglich). */
  beide: boolean;
  /** Anzahl Kinder bei der Geburt (Mehrlinge). */
  mehrlinge?: number;
}

export interface KbgErgebnis {
  konto: { tage: number; tagsatz: number; monat: number; gesamt: number; vorbehalten: number };
  ea: {
    moeglich: boolean;
    tage: number;
    tagsatz: number;
    monat: number;
    gesamt: number;
    ausWochengeld: number;
    ausGuenstigkeit: number;
    einkuenfte: number;
  };
  zuverdienstKonto: number;
  /** Partnerschaftsbonus für beide Eltern zusammen, falls zutreffend. */
  bonus: number;
  empfehlung: "konto" | "ea";
}

/**
 * Vergleich KBG-Konto vs. einkommensabhängiges KBG. Das Wochengeld wird aus
 * dem Jahresnetto (inkl. 13./14.) je Kalendertag geschätzt; die Günstigkeits-
 * rechnung nutzt die Einkünfte aus nichtselbständiger Arbeit (laufende Bezüge
 * minus SV minus 132 € Werbungskostenpauschale, ohne 13./14. Gehalt).
 * Monatswerte = Tagsatz × 30,42.
 */
export function kbgBerechnen(e: KbgEingabe): KbgErgebnis {
  const beide = e.beide;
  const rahmen = beide ? KBG.beide : KBG.allein;
  const tage = Math.min(rahmen.max, Math.max(rahmen.min, Math.round(e.kontoTage)));
  const mehr = Math.max(0, (e.mehrlinge ?? 1) - 1);
  const basisTag = kontoTagsatz(tage, beide);
  const kontoTag = r2(basisTag * (1 + KBG.mehrlingQuote * mehr));
  const MONAT = 365 / 12;

  const brutto = Math.max(0, e.bruttoMonat);
  const at = berechneBruttoNettoAT({
    bruttoMonat: brutto,
    bundesland: "wien",
    gehaelter: 14,
    kinderUnter18: 0,
    kinderAb18: 0,
    familienbonusVoll: true,
    avab: false,
    pendler: "keine",
    pendlerKm: 0,
  });
  const erwerb = brutto > 0 && !at.geringfuegig;
  const einkuenfte = erwerb ? Math.max(0, (at.laufend.brutto - at.laufend.sv) * 12 - KBG.werbungskostenpauschale) : 0;
  const ausWochengeld = erwerb ? r2((at.jahr.netto / 365) * KBG.eaQuote) : 0;
  const ausGuenstigkeit = erwerb ? r2((einkuenfte * 0.62 + 4000) / 365) : 0;
  const eaTag = erwerb ? r2(Math.min(KBG.eaMaxTag, Math.max(KBG.eaMinTag, ausWochengeld, ausGuenstigkeit))) : 0;
  const eaTage = beide ? KBG.eaTageBeide : KBG.eaTageAllein;

  const kontoGesamtBetrag = r2(kontoTag * tage);
  const eaGesamt = r2(eaTag * eaTage);
  const bonus = beide ? 2 * KBG.partnerschaftsbonus : 0;
  const zuverdienstKonto = Math.max(KBG.zuverdienstKonto, r2(einkuenfte * 1.3 * 0.6));

  return {
    konto: {
      tage,
      tagsatz: kontoTag,
      monat: r2(kontoTag * MONAT),
      gesamt: kontoGesamtBetrag,
      vorbehalten: beide ? Math.round(tage * 0.2) : 0,
    },
    ea: {
      moeglich: erwerb,
      tage: eaTage,
      tagsatz: eaTag,
      monat: r2(eaTag * MONAT),
      gesamt: eaGesamt,
      ausWochengeld,
      ausGuenstigkeit,
      einkuenfte: r2(einkuenfte),
    },
    zuverdienstKonto,
    bonus,
    empfehlung: erwerb && eaGesamt > kontoGesamtBetrag ? "ea" : "konto",
  };
}

/** Ab welchem Bruttomonatsgehalt (14×) das einkommensabhängige KBG den Höchstbetrag erreicht. */
export function eaMaxAbBrutto(): number {
  let lo = 1000;
  let hi = 10_000;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (kbgBerechnen({ bruttoMonat: mid, kontoTage: 365, beide: false }).ea.tagsatz >= KBG.eaMaxTag) hi = mid;
    else lo = mid;
  }
  return Math.ceil(hi / 10) * 10;
}
