/**
 * Rentenabschlag-Rechner (Deutschland), Stand 19.12.2026.
 *
 * Gesetzestext gelesen am 19.12.2026 (gesetze-im-internet.de):
 * - § 77 Abs. 2 Nr. 2a SGB VI: Zugangsfaktor bei vorzeitiger Altersrente
 *   für jeden Kalendermonat um 0,003 niedriger als 1,0 (= 0,3 % Abschlag).
 * - § 187a SGB VI: Bis zur Regelaltersgrenze können Rentenminderungen durch
 *   Beiträge ausgeglichen werden (Auskunft ab 50, Teilzahlungen zulässig,
 *   keine Erstattung). Abs. 2: Minderung aus der Summe aller Entgeltpunkte
 *   bis zum beabsichtigten Rentenbeginn. Abs. 3: Je gemindertem persönlichen
 *   Entgeltpunkt ist der Betrag nach § 187 Abs. 3 (Beitragssatz × vorläufiges
 *   Durchschnittsentgelt des Zahlungsjahres) GETEILT durch den Zugangsfaktor
 *   zu zahlen.
 *
 * Werte: Beitragssatz 18,6 % für 2026 und 2027 (RVBeitrSBek 2027 vom
 * 8.12.2026, BGBl. 2026 I Nr. 375); vorläufiges Durchschnittsentgelt 2026
 * 51.944 €, 2027 53.452 € (SV-Rechengrößenverordnung 2027, Bundesrat
 * 20.11.2026); aktueller Rentenwert 42,52 € seit 1.7.2026.
 *
 * Altersgrenzen und Abschlagsmonate kommen aus lib/renteneintritt.ts.
 */
import { rentenarten, type Alter, type Rentenart } from "@/lib/renteneintritt";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";
import { DURCHSCHNITTSENTGELT_2026 } from "@/lib/dienstrad";
import { SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";

export const RENTENABSCHLAG = {
  abschlagProMonat: 0.003,
  beitragssatz: { 2026: 0.186, 2027: 0.186 } as Record<ZahlungsJahr, number>,
  durchschnittsentgelt: { 2026: DURCHSCHNITTSENTGELT_2026, 2027: SV_RECHENGROESSEN_2027_ENTWURF.durchschnittsentgeltVorlaeufig2027 } as Record<ZahlungsJahr, number>,
  rentenwert: AKTUELLER_RENTENWERT_2026,
  /** BBG RV 2027 im Jahr, kappt die Entgeltpunkte aus Weiterarbeit. */
  bbgRvJahr: SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr,
} as const;

export type ZahlungsJahr = 2026 | 2027;
export type AbschlagRentenart = "langjaehrig" | "schwerbehindert";

const monateZwischen = (a: Date, b: Date) => (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Kosten je Entgeltpunkt nach § 187 Abs. 3 (ohne Teilung durch den Zugangsfaktor). */
export function beitragJeEntgeltpunkt(jahr: ZahlungsJahr): number {
  return r2(RENTENABSCHLAG.beitragssatz[jahr] * RENTENABSCHLAG.durchschnittsentgelt[jahr]);
}

export interface EingabeRentenabschlag {
  geburt: Date;
  rentenart: AbschlagRentenart;
  /** Gewünschter Rentenbeginn (1. eines Monats). */
  beginn: Date;
  /** Erwartete Bruttorente bei abschlagsfreiem Beginn (Renteninformation). */
  renteOhneAbschlag: number;
  /**
   * Bruttojahresgehalt, falls Sie bei früherem Rentenbeginn aufhören zu
   * arbeiten: Die Renteninformation rechnet mit Beiträgen bis zur
   * Regelaltersgrenze — diese Entgeltpunkte fehlen dann. 0 = nicht berücksichtigen.
   */
  gehaltJahr?: number;
  zahlungsjahr?: ZahlungsJahr;
}

export interface ErgebnisRentenabschlag {
  art: Rentenart;
  /** Beginn liegt vor dem frühestmöglichen Beginn. */
  zuFrueh: boolean;
  monateVorzeitig: number;
  abschlagProzent: number;
  zugangsfaktor: number;
  epOhne: number;
  /** Fehlende Entgeltpunkte durch früheres Aufhören (0 ohne Gehaltsangabe). */
  epLuecke: number;
  epMit: number;
  renteOhne: number;
  renteMit: number;
  /** Davon Abschlag (€/Monat). */
  abschlagEuro: number;
  /** Davon fehlende Beiträge (€/Monat). */
  lueckeEuro: number;
  /** Rente, die man durch den früheren Beginn zusätzlich bekommt (Summe). */
  vorsprung: number;
  /** Monate nach dem abschlagsfreien Beginn, bis der Vorsprung aufgebraucht ist (null = nie). */
  breakEvenMonate: number | null;
  breakEvenAlter: Alter | null;
  ausgleich: {
    jahr: ZahlungsJahr;
    epMinderung: number;
    kostenJeEp: number;
    betrag: number;
    /** Monate Rentenbezug, bis sich die Zahlung brutto gelohnt hat. */
    amortisationMonate: number | null;
  };
}

export function berechneRentenabschlag(e: EingabeRentenabschlag): ErgebnisRentenabschlag {
  const art = rentenarten(e.geburt).find((a) => a.key === e.rentenart)!;
  const frei = art.beginnAbschlagsfrei;
  const frueh = art.beginnFruehestens!;
  const zuFrueh = e.beginn < frueh;
  const beginn = zuFrueh ? frueh : e.beginn;
  const monate = Math.max(0, Math.min(art.abschlagMonate, monateZwischen(beginn, frei)));
  const zf = Math.round((1 - RENTENABSCHLAG.abschlagProMonat * monate) * 1000) / 1000;
  const rw = RENTENABSCHLAG.rentenwert;

  const epOhne = Math.max(0, e.renteOhneAbschlag) / rw;
  const gehalt = Math.min(Math.max(0, e.gehaltJahr ?? 0), RENTENABSCHLAG.bbgRvJahr);
  const epLuecke = Math.min(epOhne, ((gehalt / 12) * monate) / RENTENABSCHLAG.durchschnittsentgelt[2027]);
  const epMit = epOhne - epLuecke;

  const renteOhne = r2(epOhne * rw);
  const renteMit = r2(epMit * zf * rw);
  const abschlagEuro = r2(epMit * (1 - zf) * rw);
  const lueckeEuro = r2(epLuecke * rw);

  const vorsprung = r2(monate * renteMit);
  const diff = renteOhne - renteMit;
  const breakEvenMonate = monate > 0 && diff > 0 ? Math.ceil(vorsprung / diff) : null;
  const breakEvenAlter =
    breakEvenMonate === null
      ? null
      : (() => {
          const total = art.alterAbschlagsfrei.jahre * 12 + art.alterAbschlagsfrei.monate + breakEvenMonate;
          return { jahre: Math.floor(total / 12), monate: total % 12 };
        })();

  const jahr = e.zahlungsjahr ?? 2027;
  const epMinderung = epMit * (1 - zf);
  const kostenJeEp = zf > 0 ? beitragJeEntgeltpunkt(jahr) / zf : 0;
  const betrag = r2(epMinderung * kostenJeEp);

  return {
    art,
    zuFrueh,
    monateVorzeitig: monate,
    abschlagProzent: Math.round(monate * 0.3 * 10) / 10,
    zugangsfaktor: zf,
    epOhne: Math.round(epOhne * 10000) / 10000,
    epLuecke: Math.round(epLuecke * 10000) / 10000,
    epMit: Math.round(epMit * 10000) / 10000,
    renteOhne,
    renteMit,
    abschlagEuro,
    lueckeEuro,
    vorsprung,
    breakEvenMonate,
    breakEvenAlter,
    ausgleich: {
      jahr,
      epMinderung: Math.round(epMinderung * 10000) / 10000,
      kostenJeEp: r2(kostenJeEp),
      betrag,
      amortisationMonate: abschlagEuro > 0 ? Math.ceil(betrag / abschlagEuro) : null,
    },
  };
}

/** Abschlag in Prozent und Break-even (ohne Beitragslücke) je Monate vorzeitig. */
export function abschlagTabelle(monateListe: number[]): { monate: number; prozent: number; breakEvenJahre: number }[] {
  return monateListe.map((m) => {
    const zf = 1 - 0.003 * m;
    return { monate: m, prozent: Math.round(m * 0.3 * 10) / 10, breakEvenJahre: m > 0 ? Math.round(((m * zf) / (1 - zf) / 12) * 10) / 10 : 0 };
  });
}

/** „mit 90 Jahren und 10 Monaten“ — Dativ für Sätze wie „mit … aufgebraucht“. */
export function formatAlterDativ(a: Alter): string {
  return a.monate ? `${a.jahre} Jahren und ${a.monate} ${a.monate === 1 ? "Monat" : "Monaten"}` : `${a.jahre} Jahren`;
}
