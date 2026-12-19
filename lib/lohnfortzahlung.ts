/*
 * Entgeltfortzahlung im Krankheitsfall (EFZG), Stand 19.12.2026.
 * § 3 Abs. 1: bis sechs Wochen (42 Kalendertage) je Krankheit; dieselbe Krankheit
 *   (Fortsetzungserkrankung) verbraucht den Anspruch, außer nach 6 Monaten ohne AU
 *   wegen dieser Krankheit oder 12 Monate nach Beginn der ersten AU.
 * § 3 Abs. 3: Anspruch erst nach vier Wochen ununterbrochenem Arbeitsverhältnis
 *   (Wartezeit); die sechs Wochen laufen dann ab Ende der Wartezeit (BAG 26.5.1999 – 5 AZR 476/98).
 * § 4 Abs. 1/1a: 100 % des regelmäßigen Entgelts, ohne Überstundenvergütung.
 * Erkrankt jemand während der Arbeit, zählt dieser Tag nicht mit (§ 187 Abs. 1 BGB; BAG).
 * Danach Krankengeld der Krankenkasse — Rechenlogik aus lib/krankengeld.ts.
 * 2027: keine Gesetzesänderung beschlossen (Karenztag / Attest ab Tag 1 nur Koalitionspläne).
 * Test: npm run test:lohnfortzahlung
 */
import { krankengeldTag, type KrankengeldJahr } from "@/lib/krankengeld";

export const EFZ_TAGE = 42;
export const WARTEZEIT_TAGE = 28;

const DAY = 86_400_000;
const toMs = (iso: string) => Date.parse(iso + "T00:00:00Z");
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (iso: string, n: number) => toIso(toMs(iso) + n * DAY);
/** Kalendertage von a bis b einschließlich (0, wenn b < a). */
export const tageInklusive = (a: string, b: string) => Math.max(0, Math.round((toMs(b) - toMs(a)) / DAY) + 1);

export interface LohnfortzahlungEingabe {
  auBeginn: string;
  auEnde: string;
  /** Beginn des Arbeitsverhältnisses; leer = länger als vier Wochen. */
  beschaeftigtSeit?: string;
  waehrendArbeitErkrankt?: boolean;
  /** Bereits verbrauchte EFZ-Tage wegen derselben Krankheit (anrechenbar). */
  vorerkrankungTage?: number;
  bruttoMonat: number;
  nettoMonat: number;
  kinderlos?: boolean;
  jahr?: KrankengeldJahr;
}

export interface LohnfortzahlungErgebnis {
  auTage: number;
  efzBeginn: string | null;
  efzEnde: string | null;
  efzTage: number;
  /** Ende der möglichen sechs Wochen, auch wenn die AU vorher endet. */
  fristEnde: string;
  restTageAnspruch: number;
  wartezeitEnde: string | null;
  krankengeldTageWartezeit: number;
  krankengeldAb: string | null;
  krankengeldTage: number;
  lohnTagBrutto: number;
  lohnTagNetto: number;
  efzBrutto: number;
  efzNetto: number;
  kgTagNetto: number;
  kgTagBrutto: number;
  krankengeldNetto: number;
  /** Nettoeinbuße pro vollem Monat Krankengeld gegenüber dem Gehalt. */
  luckeMonat: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function berechneLohnfortzahlung(e: LohnfortzahlungEingabe): LohnfortzahlungErgebnis {
  const jahr = e.jahr ?? 2027;
  const auTage = tageInklusive(e.auBeginn, e.auEnde);
  const fristStart = e.waehrendArbeitErkrankt ? addDays(e.auBeginn, 1) : e.auBeginn;
  const wartezeitEnde = e.beschaeftigtSeit ? addDays(e.beschaeftigtSeit, WARTEZEIT_TAGE - 1) : null;
  const anspruchAb = wartezeitEnde ? addDays(wartezeitEnde, 1) : fristStart;
  const efzStartTheo = anspruchAb > fristStart ? anspruchAb : fristStart;
  const restTageAnspruch = Math.max(0, EFZ_TAGE - Math.max(0, Math.floor(e.vorerkrankungTage ?? 0)));
  const fristEnde = addDays(efzStartTheo, restTageAnspruch - 1);

  const efzTage = restTageAnspruch > 0 ? tageInklusive(efzStartTheo, fristEnde < e.auEnde ? fristEnde : e.auEnde) : 0;
  const efzBeginn = efzTage > 0 ? efzStartTheo : null;
  const efzEnde = efzTage > 0 ? addDays(efzStartTheo, efzTage - 1) : null;

  // Krankengeld in der Wartezeit (AU-Tage vor Anspruchsbeginn, ohne den Arbeitstag der Erkrankung).
  const wzEnde = addDays(anspruchAb, -1);
  const krankengeldTageWartezeit = wartezeitEnde && anspruchAb > fristStart ? tageInklusive(fristStart, wzEnde < e.auEnde ? wzEnde : e.auEnde) : 0;

  // Krankengeld nach Ende der Entgeltfortzahlung.
  const nachStart = restTageAnspruch > 0 ? addDays(fristEnde, 1) : efzStartTheo;
  const krankengeldTageNach = tageInklusive(nachStart, e.auEnde);
  const krankengeldTage = krankengeldTageWartezeit + krankengeldTageNach;
  const krankengeldAb = krankengeldTageWartezeit > 0 ? fristStart : krankengeldTageNach > 0 ? nachStart : null;

  const kg = krankengeldTag(e.bruttoMonat, e.nettoMonat, e.kinderlos ?? false, jahr);
  const lohnTagBrutto = e.bruttoMonat / 30;
  const lohnTagNetto = e.nettoMonat / 30;
  return {
    auTage,
    efzBeginn,
    efzEnde,
    efzTage,
    fristEnde,
    restTageAnspruch,
    wartezeitEnde,
    krankengeldTageWartezeit,
    krankengeldAb,
    krankengeldTage,
    lohnTagBrutto: r2(lohnTagBrutto),
    lohnTagNetto: r2(lohnTagNetto),
    efzBrutto: r2(lohnTagBrutto * efzTage),
    efzNetto: r2(lohnTagNetto * efzTage),
    kgTagNetto: r2(kg.nettoKg),
    kgTagBrutto: r2(kg.bruttoKg),
    krankengeldNetto: r2(kg.nettoKg * krankengeldTage),
    luckeMonat: r2(e.nettoMonat - kg.nettoKg * 30),
  };
}

/**
 * Zählt eine frühere AU wegen derselben Krankheit noch? § 3 Abs. 1 Satz 2:
 * nein, wenn dazwischen mind. 6 Monate ohne AU wegen dieser Krankheit lagen
 * oder seit Beginn der ersten AU 12 Monate vergangen sind.
 */
export function vorerkrankungAnrechenbar(ersteAuBeginn: string, letzteAuEnde: string, neueAuBeginn: string): boolean {
  const sechsMonateFrei = addMonths(letzteAuEnde, 6) < neueAuBeginn;
  const zwoelfMonate = addMonths(ersteAuBeginn, 12) <= neueAuBeginn;
  return !(sechsMonateFrei || zwoelfMonate);
}

function addMonths(iso: string, m: number): string {
  const d = new Date(iso + "T00:00:00Z");
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + m);
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return toIso(d.getTime());
}
