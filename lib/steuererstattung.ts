import { ENTLASTUNGSBETRAG_KLASSE_2, lohnsteuerJahr, steuerNachKlasse, type Steuerklasse, type SteuerJahr } from "@/lib/taxCalculator";

/**
 * Geschätzte Steuererstattung für 2026: einbehaltene Lohnsteuer minus
 * festgesetzte Steuer.
 *
 * Der Arbeitgeber rechnet jeden Monat so, als liefe der Lohn zwölf Monate
 * (§ 39b Abs. 2 EStG). Wer nur einen Teil des Jahres gearbeitet hat, zahlt
 * deshalb zu viel und bekommt die Differenz über die Steuererklärung zurück.
 * Dazu kommen Werbungskosten über dem Pauschbetrag, Sonderausgaben und 20 % der
 * Handwerkerlöhne (§ 35a Abs. 3 EStG, höchstens 1.200 €). Lohnersatzleistungen
 * erhöhen über den Progressionsvorbehalt den Steuersatz (§ 32b EStG).
 *
 * Vereinfacht: ein Arbeitsverhältnis, Vorsorgepauschale statt der tatsächlichen
 * Beiträge. In V und VI fehlt der Lohn des Partners bzw. des Hauptjobs, dort
 * zeigt die Rechnung nur die Wirkung der abziehbaren Kosten (Grundtarif).
 */
export const PAUSCHBETRAG_WK = 1230;
export const HANDWERKER_HOECHSTBETRAG = 1200;

export interface ErstattungEingabe {
  bruttoMonat: number;
  /** Monate mit diesem Lohn im Jahr 2026, 1–12. */
  monate: number;
  steuerklasse: Steuerklasse;
  werbungskosten: number;
  sonderausgaben?: number;
  handwerkerlohn?: number;
  lohnersatz?: number;
  kirche?: boolean;
}

export interface Erstattung {
  /** Lohnsteuer, Soli und Kirchensteuer laut Lohnabrechnungen. */
  einbehalten: number;
  festgesetzt: number;
  /** Negativ = Nachzahlung. */
  gesamt: number;
  est: number;
  soli: number;
  kirchensteuer: number;
  /** Zusätzlich abziehbar: Werbungskosten über dem Pauschbetrag plus Sonderausgaben. */
  zusatz: number;
  /** Anteil der Erstattung, der nur aus den fehlenden Monaten kommt. */
  ausFehlendenMonaten: number;
}

function steuerMitProgression(zvE: number, lohnersatz: number, sk: Steuerklasse, kirche: boolean): SteuerJahr {
  const basis = { steuerklasse: sk, jahr: 2026 as const, kirche };
  if (lohnersatz <= 0 || zvE <= 0) return steuerNachKlasse({ zvE, ...basis });
  const voll = steuerNachKlasse({ zvE: zvE + lohnersatz, ...basis });
  const entlastung = sk === 2 ? ENTLASTUNGSBETRAG_KLASSE_2 : 0;
  const z = Math.max(0, zvE - entlastung);
  const anteil = z > 0 ? z / (z + lohnersatz) : 0;
  const estJahr = Math.floor(voll.estJahr * anteil);
  // Soli und Kirchensteuer folgen der Einkommensteuer; unter der Freigrenze bleibt der Soli bei 0.
  const soliJahr = voll.soliJahr * anteil;
  const kirchensteuerJahr = kirche ? Math.floor(estJahr * 9) / 100 : 0;
  return { estJahr, bemessungZuschlagJahr: estJahr, soliJahr, kirchensteuerJahr, summeJahr: estJahr + soliJahr + kirchensteuerJahr };
}

export function berechneErstattung(e: ErstattungEingabe): Erstattung {
  const brutto = Math.max(0, e.bruttoMonat);
  const nurKosten = e.steuerklasse >= 5;
  const sk: Steuerklasse = nurKosten ? 1 : e.steuerklasse;
  const monate = nurKosten ? 12 : Math.min(12, Math.max(1, Math.round(e.monate) || 1));
  const kirche = e.kirche ?? false;
  const lohnersatz = nurKosten ? 0 : Math.max(0, e.lohnersatz ?? 0);
  const zusatz = Math.max(0, e.werbungskosten - PAUSCHBETRAG_WK) + Math.max(0, e.sonderausgaben ?? 0);
  const basis = { steuerklasse: sk, jahr: 2026 as const, kinderlosUeber23: true, kirche };

  const vollesJahr = lohnsteuerJahr({ ...basis, arbeitslohnJahr: brutto * 12 });
  const anteil = monate / 12;
  const tatsaechlich = lohnsteuerJahr({ ...basis, arbeitslohnJahr: brutto * monate });

  const fest = steuerMitProgression(Math.max(0, tatsaechlich.zvE - zusatz), lohnersatz, sk, kirche);
  const handwerker = Math.min(HANDWERKER_HOECHSTBETRAG, Math.max(0, e.handwerkerlohn ?? 0) * 0.2, fest.estJahr);

  const est = vollesJahr.estJahr * anteil - (fest.estJahr - handwerker);
  const soli = vollesJahr.soliJahr * anteil - fest.soliJahr;
  const kirchensteuer = vollesJahr.kirchensteuerJahr * anteil - fest.kirchensteuerJahr;
  const einbehalten = vollesJahr.summeJahr * anteil;
  const gesamt = est + soli + kirchensteuer;
  return {
    einbehalten,
    festgesetzt: einbehalten - gesamt,
    gesamt,
    est,
    soli,
    kirchensteuer,
    zusatz,
    ausFehlendenMonaten: einbehalten - tatsaechlich.summeJahr,
  };
}
