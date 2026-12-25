/**
 * Sozialabgaben 2026 vs. 2027 — Arbeitnehmer- und Arbeitgeberbeiträge im
 * direkten Vergleich.
 *
 * Bewusst getrennt von `calculateNetto`: Der Rechner zeigt Arbeitnehmer- und
 * Arbeitgeberanteil je Zweig und trennt den Effekt der Grenzen vom Effekt der Sätze.
 *
 * Werte 2027, alle endgültig (Stand 25.12.2026):
 *  - Beitragsbemessungsgrenzen: Rechengrößen-Verordnung 2027, vom Bundesrat am
 *    20.11.2026 beschlossen (BR-Drs. 576/26), Status in `BBG_2027_STATUS`.
 *  - Rentenversicherung: 18,6 % (BMAS-Mitteilung vom 21.12.2026). Für 2028 rechnet
 *    der Rentenversicherungsbericht 2026 mit 19,8 %.
 *  - Durchschnittlicher KV-Zusatzbeitrag: 2,9 % (BMG, 30.10.2026, § 242a SGB V).
 *    Die Sätze der einzelnen Kassen stehen in data/kassenliste.ts.
 *  - Pflegeversicherung: Grundbeitrag 3,6 %; Zuschlag für Kinderlose 0,9 statt 0,6
 *    Punkte (Pflegeneuordnungsgesetz, Bundestag 11.12., Bundesrat 18.12.2026).
 *  - Arbeitslosenversicherung: 2,6 % (§ 341 SGB III).
 *
 * Nicht abgebildet: Übergangsbereich (Midijob, bis 2.000 €), Minijobs,
 * Privatversicherte, knappschaftliche Rentenversicherung.
 */
import { BBG_2026, KV_2026, PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF, SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";

export interface SvJahresWerte {
  kvPvBbgJahr: number;
  rvAlvBbgJahr: number;
  /** Allgemeiner KV-Beitragssatz (gesamt), 14,6 %. */
  kvSatz: number;
  /** Durchschnittlicher bzw. kassenindividueller Zusatzbeitrag (gesamt). */
  kvZusatzbeitrag: number;
  /** PV-Grundbeitrag (gesamt), 3,6 %. */
  pvSatz: number;
  /** Kinderlosenzuschlag PV (allein Arbeitnehmer), 2026: 0,6 Punkte. */
  pvKinderlosenzuschlag: number;
  /** RV-Beitragssatz (gesamt). */
  rvSatz: number;
  /** ALV-Beitragssatz (gesamt). */
  alvSatz: number;
}

export const SV_2026: SvJahresWerte = {
  kvPvBbgJahr: BBG_2026.kvPvJahr,
  rvAlvBbgJahr: BBG_2026.rvAlvJahr,
  kvSatz: KV_2026.allgemeinerBeitragssatz,
  kvZusatzbeitrag: KV_2026.durchschnittlicherZusatzbeitrag,
  pvSatz: 0.036,
  pvKinderlosenzuschlag: 0.006,
  rvSatz: BBG_2026.anSatzRv * 2,
  alvSatz: BBG_2026.anSatzAlv * 2,
};

/** RV-Beitragssatz 2027, unverändert (BMAS, „Das ändert sich im neuen Jahr“, 21.12.2026). */
export const RV_SATZ_2027 = 0.186;

/** Kinderlosenzuschlag PV 2027 laut Pflegeneuordnungsgesetz (Bundestag 11.12.2026, Bundesrat 18.12.2026). */
export const PV_KINDERLOSENZUSCHLAG_2027 = PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF;

/** Alle Werte 2027; der Zusatzbeitrag hängt von der Kasse ab. */
export function sv2027(kvZusatzbeitrag: number = SV_2026.kvZusatzbeitrag): SvJahresWerte {
  return {
    kvPvBbgJahr: SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr,
    rvAlvBbgJahr: SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr,
    kvSatz: SV_2026.kvSatz,
    kvZusatzbeitrag,
    pvSatz: SV_2026.pvSatz,
    pvKinderlosenzuschlag: PV_KINDERLOSENZUSCHLAG_2027,
    rvSatz: RV_SATZ_2027,
    alvSatz: SV_2026.alvSatz,
  };
}

export interface PersonInput {
  bruttoJahr: number;
  /** Anzahl Kinder unter 25 (für PV-Abschläge); 0 = kinderlos. */
  kinder: number;
  /** Mindestens 23 Jahre alt — nur dann gilt der Kinderlosenzuschlag. */
  ueber23: boolean;
  /** Beschäftigungsort Sachsen: AN trägt 1 Prozentpunkt PV-Grundbeitrag mehr. */
  sachsen: boolean;
}

export interface Beitraege {
  kv: number;
  pv: number;
  rv: number;
  alv: number;
  summe: number;
}

export interface SvErgebnis {
  an: Beitraege;
  ag: Beitraege;
  pvSatzAn: number;
  pvSatzAg: number;
  kvPvBemessung: number;
  rvAlvBemessung: number;
}

/**
 * PV-Satz des Arbeitnehmers nach § 55 Abs. 3 SGB XI und § 58 Abs. 3 SGB XI:
 *  - Grundbeitrag hälftig (Sachsen: AG 1 Prozentpunkt weniger),
 *  - Kinderlosenzuschlag (2026: 0,6 Prozentpunkte) allein für den AN (ab 23),
 *  - Abschlag 0,25 Prozentpunkte je Kind ab dem 2. bis zum 5. Kind unter 25,
 *    ebenfalls nur auf den AN-Anteil.
 */
export function pvSaetze(werte: SvJahresWerte, p: PersonInput) {
  const agGrund = werte.pvSatz / 2 - (p.sachsen ? 0.005 : 0);
  let an = werte.pvSatz - agGrund;
  if (p.kinder === 0 && p.ueber23) an += werte.pvKinderlosenzuschlag;
  if (p.kinder >= 2) an -= 0.0025 * (Math.min(p.kinder, 5) - 1);
  return { an, ag: agGrund };
}

export function berechneSv(werte: SvJahresWerte, p: PersonInput): SvErgebnis {
  const brutto = Math.max(0, p.bruttoJahr);
  const kvPv = Math.min(brutto, werte.kvPvBbgJahr);
  const rvAlv = Math.min(brutto, werte.rvAlvBbgJahr);
  const kvHalb = (werte.kvSatz + werte.kvZusatzbeitrag) / 2;
  const pv = pvSaetze(werte, p);

  const an: Beitraege = {
    kv: kvPv * kvHalb,
    pv: kvPv * pv.an,
    rv: rvAlv * (werte.rvSatz / 2),
    alv: rvAlv * (werte.alvSatz / 2),
    summe: 0,
  };
  an.summe = an.kv + an.pv + an.rv + an.alv;

  const ag: Beitraege = {
    kv: kvPv * kvHalb,
    pv: kvPv * pv.ag,
    rv: rvAlv * (werte.rvSatz / 2),
    alv: rvAlv * (werte.alvSatz / 2),
    summe: 0,
  };
  ag.summe = ag.kv + ag.pv + ag.rv + ag.alv;

  return { an, ag, pvSatzAn: pv.an, pvSatzAg: pv.ag, kvPvBemessung: kvPv, rvAlvBemessung: rvAlv };
}

/** Untergrenze, ab der diese Vollberechnung gilt (Ende Übergangsbereich 2026). */
export const MIDIJOB_OBERGRENZE_MONAT = 2000;
