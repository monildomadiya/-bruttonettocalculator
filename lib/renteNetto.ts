/**
 * Nettorente — Bruttorente → Nettorente für gesetzlich Versicherte in der
 * Krankenversicherung der Rentner (KVdR), Steuerjahr 2026 und 2027.
 *
 * Rechenweg (identisch mit scripts/article-figures.mts, Abschnitt 7, aus dem
 * die Tabelle im Ratgeber "rente-netto-berechnen" stammt):
 *   1. KV: halber allgemeiner Beitragssatz (7,3 %) + halber Zusatzbeitrag —
 *      die andere Hälfte trägt die Rentenversicherung.
 *   2. PV: voller Beitragssatz 3,6 %, Kinderlose zusätzlich 0,6 % (2026) bzw.
 *      0,9 % (ab 1.1.2027, Pflegereform, Bundesrat 18.12.2026) — Rentner tragen
 *      die Pflegeversicherung allein.
 *   3. Steuerpflichtiger Teil = Jahresrente × Besteuerungsanteil (nach Jahr des
 *      Rentenbeginns, § 22 Nr. 1 Satz 3 Buchst. a Doppelbuchst. aa EStG).
 *   4. zvE = steuerpflichtiger Teil − Werbungskosten-Pauschbetrag 102 € −
 *      KV/PV-Beiträge (Vorsorgeaufwendungen) − Sonderausgaben-Pauschbetrag 36 €.
 *   5. Einkommensteuer nach Tarif des Steuerjahrs (2026 amtlich, 2027 nach dem
 *      Gesetzentwurf BT-Drs. 21/8235), Soli, optional Kirchensteuer.
 *
 * Vereinfachungen (auf der Seite offengelegt):
 *   • Einzelveranlagung, keine weiteren Einkünfte.
 *   • Der Besteuerungsanteil wird auf die aktuelle Rente angewandt. Das ist im
 *     ersten vollen Rentenjahr exakt; danach bleibt der steuerfreie Teil als
 *     fester Euro-Betrag eingefroren, spätere Rentenerhöhungen sind voll
 *     steuerpflichtig — für langjährige Rentner liegt die Steuer also etwas höher.
 *   • 2027: Zusatzbeitrag im Schnitt weiter 2,9 % (Bekanntmachung vom
 *     30.10.2026). Ein neuer Satz der eigenen Kasse wirkt auf die Rente erst ab
 *     1. März (§ 247 SGB V); der Rechner setzt den eingegebenen Satz fürs Jahr an.
 */
import {
  BBG_2026,
  PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF,
  SV_RECHENGROESSEN_2027_ENTWURF,
  resolveSteuerkontext,
  soliBerechnen,
  type Steuerjahr,
} from "@/lib/taxCalculator";

/**
 * Beitragssätze der Rentner. KV, Durchschnitts-Zusatzbeitrag und PV-Grundbeitrag
 * sind 2026 und 2027 gleich; nur der Zuschlag für Kinderlose ändert sich, siehe
 * pvZuschlagRentner().
 */
export const RENTNER_SV_2026 = {
  kvAllgemein: 0.146,
  zusatzbeitragDurchschnitt: 0.029,
  pv: 0.036,
  pvZuschlagKinderlos: 0.006,
} as const;

/** Beitragszuschlag für Kinderlose, § 55 Abs. 3 SGB XI: 2026 0,6, ab 2027 0,9 Prozentpunkte. */
export function pvZuschlagRentner(jahr: Steuerjahr): number {
  return jahr === 2027 ? PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF : RENTNER_SV_2026.pvZuschlagKinderlos;
}

/** Pflegebeitrag der Rentner als Anteil: 3,6 % mit Kindern, kinderlos 4,2 % (2026) bzw. 4,5 % (2027). */
export function pvSatzRentner(jahr: Steuerjahr, kinderlos: boolean): number {
  return RENTNER_SV_2026.pv + (kinderlos ? pvZuschlagRentner(jahr) : 0);
}

/** Beitragsbemessungsgrenze der Kranken- und Pflegeversicherung im Monat. */
export function bbgKvPvRentner(jahr: Steuerjahr): number {
  return (jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr : BBG_2026.kvPvJahr) / 12;
}

/** § 9a Satz 1 Nr. 3 EStG — Werbungskosten-Pauschbetrag für Renten. */
export const WK_PAUSCHBETRAG_RENTE = 102;
/** § 10c EStG — Sonderausgaben-Pauschbetrag (Einzelveranlagung). */
export const SONDERAUSGABEN_PAUSCHBETRAG = 36;

/** Aktueller Rentenwert seit 1.7.2026 (Rentenanpassung +4,24 %, vorher 40,79 €). */
export const AKTUELLER_RENTENWERT_2026 = 42.52;

/**
 * Prognose der Rentenanpassung zum 1.7.2027 aus dem Rentenversicherungsbericht
 * 2026 (mittlere Variante, Kabinettsbeschluss 18.11.2026): +4,09 %, aktueller
 * Rentenwert 42,52 → 44,26 €. KEINE Festsetzung — die kommt im Frühjahr 2027
 * mit der Lohnentwicklung 2026. Deshalb rechnet die Engine damit nicht, nur die
 * Seite zeigt die Prognose als solche an. Google Trends DE (7 Tage bis
 * 14.12.2026): „rentenerhöhung 2027 prognose“ +2.900 %.
 */
export const RENTENANPASSUNG_2027_PROGNOSE = {
  prozent: 4.09,
  rentenwert: 44.26,
  quelle: "Rentenversicherungsbericht 2026 der Bundesregierung (Kabinettsbeschluss 18. November 2026)",
  // Die BMAS-Pressemitteilung nennt den Bericht, die 4,09 % stehen in dessen
  // Modellrechnung; zitiert u. a. von buerger-geld.org (zweite Quelle).
  quelleUrl: "https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2026/bundeskabinett-beschliesst-rentenversicherungsbericht-2026.html",
  quelle2Url: "https://www.buerger-geld.org/news/rente/neuer-rentenversicherungsbericht-bis-2040-sollen-die-renten-um-462-prozent-zulegen/",
} as const;

/**
 * Besteuerungsanteil nach Jahr des Rentenbeginns, in Prozent.
 * Bis 2005: 50 %; 2006–2020: +2 Pp. je Jahrgang; 2021–2022: +1 Pp.; ab 2023
 * nach dem Wachstumschancengesetz nur noch +0,5 Pp. je Jahrgang
 * (2026: 84 %, 2027: 84,5 %, 2028: 85 % … 100 % erst 2058).
 */
export function besteuerungsanteilProzent(rentenbeginn: number): number {
  const y = Math.floor(rentenbeginn);
  if (y <= 2005) return 50;
  if (y <= 2020) return 50 + 2 * (y - 2005);
  if (y <= 2022) return 80 + (y - 2020);
  return Math.min(100, 82 + 0.5 * (y - 2022));
}

export interface RentenNettoInput {
  bruttoRenteMonat: number;
  /** Jahr des Rentenbeginns — bestimmt den Besteuerungsanteil. */
  rentenbeginn: number;
  /** Steuerjahr: 2026 amtlich, 2027 nach Gesetzentwurf. */
  jahr: Steuerjahr;
  kinderlos: boolean;
  /** Kassenindividueller Zusatzbeitrag als Anteil (0.029 = 2,9 %). */
  zusatzbeitrag?: number;
  /** Kirchensteuersatz als Anteil (0, 0.08 oder 0.09). */
  kirchensteuer?: number;
}

export interface RentenNettoResult {
  bruttoRenteMonat: number;
  kvMonat: number;
  pvMonat: number;
  besteuerungsanteilProzent: number;
  zvEJahr: number;
  einkommensteuerJahr: number;
  soliJahr: number;
  kirchensteuerJahr: number;
  steuerMonat: number;
  nettoRenteMonat: number;
  nettoQuote: number;
  steuerIstEntwurf: boolean;
}

export function calculateRentenNetto(input: RentenNettoInput): RentenNettoResult {
  const brutto = Math.max(0, input.bruttoRenteMonat);
  const zb = input.zusatzbeitrag ?? RENTNER_SV_2026.zusatzbeitragDurchschnitt;
  const beitragspflichtig = Math.min(brutto, bbgKvPvRentner(input.jahr));
  const kvMonat = beitragspflichtig * (RENTNER_SV_2026.kvAllgemein / 2 + zb / 2);
  const pvMonat = beitragspflichtig * pvSatzRentner(input.jahr, input.kinderlos);

  const anteil = besteuerungsanteilProzent(input.rentenbeginn);
  const steuerpflichtigJahr = brutto * 12 * (anteil / 100);
  const zvEJahr = Math.max(
    0,
    steuerpflichtigJahr - WK_PAUSCHBETRAG_RENTE - (kvMonat + pvMonat) * 12 - SONDERAUSGABEN_PAUSCHBETRAG
  );

  // Jahressteuer: 2027 nach dem Regierungsentwurf, auf den Seiten so ausgewiesen.
  const ctx = resolveSteuerkontext(input.jahr, "entwurf2027");
  const einkommensteuerJahr = ctx.est(zvEJahr);
  const soliJahr = soliBerechnen(einkommensteuerJahr, false, ctx.soliFaktor);
  const kirchensteuerJahr = einkommensteuerJahr * (input.kirchensteuer ?? 0);
  const steuerMonat = (einkommensteuerJahr + soliJahr + kirchensteuerJahr) / 12;

  const nettoRenteMonat = brutto - kvMonat - pvMonat - steuerMonat;
  return {
    bruttoRenteMonat: brutto,
    kvMonat,
    pvMonat,
    besteuerungsanteilProzent: anteil,
    zvEJahr,
    einkommensteuerJahr,
    soliJahr,
    kirchensteuerJahr,
    steuerMonat,
    nettoRenteMonat,
    nettoQuote: brutto > 0 ? nettoRenteMonat / brutto : 0,
    steuerIstEntwurf: ctx.istEntwurf,
  };
}

/** Kleinste Bruttorente (5-€-Schritte), ab der Einkommensteuer anfällt. */
export function steuerpflichtAbRente(rentenbeginn: number, jahr: Steuerjahr, kinderlos = false): number {
  for (let b = 800; b <= 4000; b += 5) {
    if (calculateRentenNetto({ bruttoRenteMonat: b, rentenbeginn, jahr, kinderlos }).einkommensteuerJahr > 0) return b;
  }
  return 4000;
}
