/**
 * Aktivrente — Steuerfreibetrag für Arbeitslohn nach der Regelaltersgrenze.
 *
 * Rechtsgrundlage: § 3 Nr. 21 EStG, eingefügt durch das Aktivrentengesetz
 * (Bundestag 5.12.2025, Bundesrat 19.12.2025, verkündet am 23.12.2025). Die
 * Regel gilt seit dem 1. Januar 2026 — anders als die Werte der
 * Einkommensteuerreform 2027 ist sie also kein Entwurf, sondern geltendes
 * Recht.
 *
 * Inhaltliche Regeln (BMF, "Fragen und Antworten zur Aktivrente", geprüft
 * 05.10.2026; DRV-FAQ):
 *  - bis 2.000 € Arbeitslohn pro Monat steuerfrei, monatsbezogen, kein Vor-
 *    oder Rücktrag eines nicht genutzten Rests,
 *  - erst ab Erreichen der Regelaltersgrenze; eine Rente muss nicht bezogen
 *    werden,
 *  - nur nichtselbständige Arbeit, für die der Arbeitgeber Beiträge zur
 *    gesetzlichen Rentenversicherung zahlt (§§ 168, 172, 172a SGB VI);
 *    ausgeschlossen sind Selbständige, Beamte, Minijobber und Abgeordnete,
 *  - nur in einem Dienstverhältnis,
 *  - kein Progressionsvorbehalt,
 *  - die Beiträge auf den steuerfreien Teil des Lohns sind nicht als
 *    Sonderausgaben abziehbar (§ 10 Abs. 2 EStG),
 *  - Kranken- und Pflegebeiträge fallen auf den gesamten Lohn weiter an.
 *
 * Sozialversicherung des arbeitenden Vollrentners:
 *  - KV: ermäßigter Beitragssatz 14,0 % statt 14,6 %, weil kein Anspruch auf
 *    Krankengeld besteht (§ 243 SGB V) → AN-Anteil 7,0 % + halber
 *    Zusatzbeitrag,
 *  - PV: Grundbeitrag paritätisch (AN 1,8 %), der Kinderlosenzuschlag allein
 *    zulasten des Arbeitnehmers,
 *  - RV/ALV: kein Arbeitnehmerbeitrag, wer die Regelaltersgrenze erreicht hat
 *    und Vollrente bezieht (§ 5 Abs. 4 SGB VI, § 28 Abs. 1 Nr. 1 SGB III);
 *    der Arbeitgeber zahlt seinen Anteil trotzdem,
 *  - Beitragsbemessungsgrenze: Rente und Arbeitsentgelt zählen zusammen, die
 *    Rente zuerst (Rangfolge § 238 SGB V).
 *
 * Die Zahlen selbst stehen in `lib/taxCalculator.ts` und `lib/renteNetto.ts` —
 * dieses Modul rechnet nur.
 */
import {
  PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF,
  SV_RECHENGROESSEN_2027_ENTWURF,
  BBG_2026,
  resolveSteuerkontext,
  soliBerechnen,
  type Steuerjahr,
} from "@/lib/taxCalculator";
import {
  RENTNER_SV_2026,
  SONDERAUSGABEN_PAUSCHBETRAG,
  WK_PAUSCHBETRAG_RENTE,
  besteuerungsanteilProzent,
} from "@/lib/renteNetto";

/** § 3 Nr. 21 EStG — steuerfreier Arbeitslohn pro Monat. */
export const AKTIVRENTE_FREIBETRAG_MONAT = 2000;
/** Derselbe Betrag aufs Jahr, nur zur Anzeige — der Freibetrag ist monatsbezogen. */
export const AKTIVRENTE_FREIBETRAG_JAHR = AKTIVRENTE_FREIBETRAG_MONAT * 12;

/** Quellen für die Fußnoten der Seite. */
export const AKTIVRENTE_QUELLEN = {
  paragraph: "§ 3 Nr. 21 EStG",
  gesetz: "Aktivrentengesetz, verkündet am 23. Dezember 2025, in Kraft seit 1. Januar 2026",
  bmfFaq:
    "https://www.bundesfinanzministerium.de/Content/DE/FAQ/faq-aktivrente.html",
  paragraphLink: "https://www.gesetze-im-internet.de/estg/__3.html",
} as const;

/** Ermäßigter KV-Beitragssatz, § 243 SGB V (kein Krankengeldanspruch). */
const KV_SATZ_ERMAESSIGT = 0.14;

export interface AktivrenteInput {
  /** Monatlicher Arbeitslohn (brutto). */
  lohnMonat: number;
  /** Monatliche gesetzliche Bruttorente; 0, wenn der Rentenbeginn aufgeschoben wird. */
  renteMonat: number;
  /** Jahr des Rentenbeginns — bestimmt den Besteuerungsanteil der Rente. */
  rentenbeginn: number;
  /** Steuerjahr: 2026 amtlich, 2027 nach dem Tarifentwurf. */
  jahr: Steuerjahr;
  kinderlos: boolean;
  /** Kassenindividueller Zusatzbeitrag als Anteil (0.029 = 2,9 %). */
  zusatzbeitrag?: number;
  /** Kirchensteuersatz als Anteil (0, 0.08 oder 0.09). */
  kirchensteuer?: number;
}

export interface AktivrenteSzenario {
  steuerfreierLohnJahr: number;
  steuerpflichtigerLohnJahr: number;
  arbeitnehmerPauschbetrag: number;
  zvEJahr: number;
  einkommensteuerJahr: number;
  soliJahr: number;
  kirchensteuerJahr: number;
  steuerJahr: number;
  steuerMonat: number;
  nettoMonat: number;
}

export interface AktivrenteResult {
  /** Mit Aktivrente — so wird seit 2026 abgerechnet. */
  mit: AktivrenteSzenario;
  /** Ohne den Freibetrag — die Vergleichsrechnung. */
  ohne: AktivrenteSzenario;
  ersparnisJahr: number;
  ersparnisMonat: number;
  /** KV + PV auf den Arbeitslohn, Arbeitnehmeranteil. */
  svLohnMonat: number;
  /** KV + PV auf die gesetzliche Rente. */
  svRenteMonat: number;
  besteuerungsanteilProzent: number;
  /** Tatsächlich genutzter Teil des 2.000-€-Freibetrags. */
  freibetragGenutztMonat: number;
  /** Rest, der jeden Monat verfällt (kein Vortrag). */
  freibetragUngenutztMonat: number;
  /** Lohn über dem Freibetrag, der normal versteuert wird. */
  lohnUeberFreibetragMonat: number;
  /** true, solange der Tarif des gewählten Jahres nur ein Entwurf ist. */
  istEntwurf: boolean;
  jahr: Steuerjahr;
  kvPvBbgJahr: number;
}

function rechengroessen(jahr: Steuerjahr) {
  if (jahr === 2026) {
    return {
      kvPvBbgJahr: BBG_2026.kvPvJahr,
      pvZuschlagKinderlos: RENTNER_SV_2026.pvZuschlagKinderlos,
    };
  }
  return {
    kvPvBbgJahr: SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr,
    pvZuschlagKinderlos: PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF,
  };
}

/**
 * Rechnet ein Szenario durch. `freibetragAktiv = false` liefert die
 * Vergleichsrechnung ohne Aktivrente.
 */
function szenario(input: AktivrenteInput, freibetragAktiv: boolean): AktivrenteSzenario {
  const lohnMonat = Math.max(0, input.lohnMonat);
  const renteMonat = Math.max(0, input.renteMonat);
  const { kvPvBbgJahr, pvZuschlagKinderlos } = rechengroessen(input.jahr);
  const zb = input.zusatzbeitrag ?? RENTNER_SV_2026.zusatzbeitragDurchschnitt;
  // Jahressteuer: 2027 nach dem Regierungsentwurf, auf der Seite so ausgewiesen.
  const ctx = resolveSteuerkontext(input.jahr, "entwurf2027");

  const lohnJahr = lohnMonat * 12;
  const renteJahr = renteMonat * 12;

  // § 238 SGB V: die Rente zählt zuerst gegen die Beitragsbemessungsgrenze.
  const renteBemessung = Math.min(renteJahr, kvPvBbgJahr);
  const lohnBemessung = Math.min(lohnJahr, Math.max(0, kvPvBbgJahr - renteBemessung));

  const pvSatzAn = RENTNER_SV_2026.pv / 2 + (input.kinderlos ? pvZuschlagKinderlos : 0);
  const svLohnSatz = KV_SATZ_ERMAESSIGT / 2 + zb / 2 + pvSatzAn;
  // Rentner tragen KV und PV auf die Rente in vollem Satz selbst, den
  // KV-Grundbeitrag zur Hälfte (der Rentenversicherungsträger trägt die andere).
  const svRenteSatz = RENTNER_SV_2026.kvAllgemein / 2 + zb / 2 + RENTNER_SV_2026.pv + (input.kinderlos ? pvZuschlagKinderlos : 0);

  const svLohnJahr = lohnBemessung * svLohnSatz;
  const svRenteJahr = renteBemessung * svRenteSatz;

  const steuerfreierLohnJahr = freibetragAktiv
    ? Math.min(lohnMonat, AKTIVRENTE_FREIBETRAG_MONAT) * 12
    : 0;
  const steuerpflichtigerLohnJahr = lohnJahr - steuerfreierLohnJahr;

  // Der Arbeitnehmer-Pauschbetrag wirkt nur auf steuerpflichtigen Lohn.
  const arbeitnehmerPauschbetrag = Math.min(ctx.werbungskostenPauschale, steuerpflichtigerLohnJahr);
  // § 10 Abs. 2 EStG: Beiträge auf steuerfreien Lohn sind nicht abziehbar.
  const svLohnAbziehbar =
    lohnJahr > 0 ? svLohnJahr * (steuerpflichtigerLohnJahr / lohnJahr) : 0;

  const anteil = besteuerungsanteilProzent(input.rentenbeginn) / 100;
  const zvEJahr = Math.max(
    0,
    renteJahr * anteil -
      (renteJahr > 0 ? WK_PAUSCHBETRAG_RENTE : 0) +
      (steuerpflichtigerLohnJahr - arbeitnehmerPauschbetrag) -
      svRenteJahr -
      svLohnAbziehbar -
      SONDERAUSGABEN_PAUSCHBETRAG,
  );

  const einkommensteuerJahr = ctx.est(zvEJahr);
  const soliJahr = soliBerechnen(einkommensteuerJahr, false, ctx.soliFaktor);
  const kirchensteuerJahr = einkommensteuerJahr * (input.kirchensteuer ?? 0);
  const steuerJahr = einkommensteuerJahr + soliJahr + kirchensteuerJahr;

  const nettoMonat = (lohnJahr + renteJahr - svLohnJahr - svRenteJahr - steuerJahr) / 12;

  return {
    steuerfreierLohnJahr,
    steuerpflichtigerLohnJahr,
    arbeitnehmerPauschbetrag,
    zvEJahr,
    einkommensteuerJahr,
    soliJahr,
    kirchensteuerJahr,
    steuerJahr,
    steuerMonat: steuerJahr / 12,
    nettoMonat,
  };
}

export function calculateAktivrente(input: AktivrenteInput): AktivrenteResult {
  const mit = szenario(input, true);
  const ohne = szenario(input, false);

  const lohnMonat = Math.max(0, input.lohnMonat);
  const renteMonat = Math.max(0, input.renteMonat);
  const { kvPvBbgJahr, pvZuschlagKinderlos } = rechengroessen(input.jahr);
  const zb = input.zusatzbeitrag ?? RENTNER_SV_2026.zusatzbeitragDurchschnitt;

  const renteBemessungMonat = Math.min(renteMonat, kvPvBbgJahr / 12);
  const lohnBemessungMonat = Math.min(lohnMonat, Math.max(0, kvPvBbgJahr / 12 - renteBemessungMonat));
  const pvSatzAn = RENTNER_SV_2026.pv / 2 + (input.kinderlos ? pvZuschlagKinderlos : 0);
  const svLohnMonat = lohnBemessungMonat * (KV_SATZ_ERMAESSIGT / 2 + zb / 2 + pvSatzAn);
  const svRenteMonat =
    renteBemessungMonat *
    (RENTNER_SV_2026.kvAllgemein / 2 + zb / 2 + RENTNER_SV_2026.pv + (input.kinderlos ? pvZuschlagKinderlos : 0));

  const genutzt = Math.min(lohnMonat, AKTIVRENTE_FREIBETRAG_MONAT);

  return {
    mit,
    ohne,
    ersparnisJahr: ohne.steuerJahr - mit.steuerJahr,
    ersparnisMonat: (ohne.steuerJahr - mit.steuerJahr) / 12,
    svLohnMonat,
    svRenteMonat,
    besteuerungsanteilProzent: besteuerungsanteilProzent(input.rentenbeginn),
    freibetragGenutztMonat: genutzt,
    freibetragUngenutztMonat: AKTIVRENTE_FREIBETRAG_MONAT - genutzt,
    lohnUeberFreibetragMonat: Math.max(0, lohnMonat - AKTIVRENTE_FREIBETRAG_MONAT),
    istEntwurf: resolveSteuerkontext(input.jahr, "entwurf2027").istEntwurf,
    jahr: input.jahr,
    kvPvBbgJahr,
  };
}

/** Zeilen für die Vergleichstabelle auf der Seite. */
export function aktivrenteTabelle(
  basis: Omit<AktivrenteInput, "lohnMonat">,
  loehne: number[] = [500, 1000, 1500, 2000, 2500, 3000],
) {
  return loehne.map((lohnMonat) => {
    const r = calculateAktivrente({ ...basis, lohnMonat });
    return {
      lohnMonat,
      steuerfreiMonat: r.freibetragGenutztMonat,
      steuerOhne: r.ohne.steuerJahr,
      steuerMit: r.mit.steuerJahr,
      ersparnisJahr: r.ersparnisJahr,
      nettoMitMonat: r.mit.nettoMonat,
    };
  });
}
