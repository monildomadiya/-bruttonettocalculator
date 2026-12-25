/**
 * Rentenbesteuerung — Einkommensteuer auf die gesetzliche Rente, optional mit
 * Arbeitslohn (Teilrente + Gehalt), weiteren Einkünften und Splitting.
 *
 * 1. Besteuerungsanteil nach Jahr des Rentenbeginns (renteNetto.ts, § 22 Nr. 1
 *    Satz 3 Buchst. a Doppelbuchst. aa EStG; seit 2023 +0,5 Pp. je Jahrgang).
 * 2. Rentenfreibetrag: Ist die Rente im ersten vollen Rentenjahr bekannt, wird
 *    der steuerfreie Teil daraus als fester Euro-Betrag festgeschrieben — jede
 *    spätere Rentenerhöhung ist dann voll steuerpflichtig. Sonst: Anteil auf die
 *    heutige Rente (exakt im ersten vollen Rentenjahr).
 * 3. Abzüge: Werbungskosten-Pauschbetrag 102 € (Renten), Arbeitnehmer-
 *    Pauschbetrag (Lohn), KV/PV der Rentner voll, Vorsorge aus dem Lohn
 *    vereinfacht (RV 9,3 % + KV-Anteil × 96 % + PV 1,8 %), Sonderausgaben-
 *    Pauschbetrag 36 € (72 € zusammen veranlagt).
 * 4. Tarif 2026 amtlich bzw. 2027 nach Regierungsentwurf, Soli, Kirchensteuer.
 */
import { estTarif, AN_PAUSCHBETRAG } from "@/lib/grenzsteuersatz";
import { resolveSteuerkontext, soliBerechnen, type Steuerjahr } from "@/lib/taxCalculator";
import {
  RENTNER_SV_2026,
  SONDERAUSGABEN_PAUSCHBETRAG,
  WK_PAUSCHBETRAG_RENTE,
  besteuerungsanteilProzent,
  calculateRentenNetto,
  pvSatzRentner,
  pvZuschlagRentner,
} from "@/lib/renteNetto";

export interface RentenSteuerInput {
  jahr: Steuerjahr;
  bruttoRenteMonat: number;
  rentenbeginn: number;
  /** Jahresrente im ersten vollen Rentenjahr (optional) — fixiert den Freibetrag. */
  ersteJahresrente?: number;
  /** Bruttoarbeitslohn im Jahr (z. B. neben einer Teilrente). */
  arbeitslohnJahr?: number;
  /** Weitere Einkünfte nach Abzug der Kosten (Miete, Betriebsrente nach Freibeträgen …). */
  weitereEinkuenfteJahr?: number;
  verheiratet?: boolean;
  /** zu versteuerndes Einkommen des Partners (nur bei verheiratet). */
  partnerZvEJahr?: number;
  kinderlos?: boolean;
  zusatzbeitrag?: number;
  kirchensteuer?: number;
}

export function rentenbesteuerungRechnen(input: RentenSteuerInput) {
  const brutto = Math.max(0, input.bruttoRenteMonat);
  const jahresrente = brutto * 12;
  const anteil = besteuerungsanteilProzent(input.rentenbeginn);
  const basisFreibetrag = input.ersteJahresrente && input.ersteJahresrente > 0 ? input.ersteJahresrente : jahresrente;
  const rentenfreibetrag = Math.min(jahresrente, Math.round(basisFreibetrag * (1 - anteil / 100)));
  const steuerpflichtigeRente = jahresrente - rentenfreibetrag;
  const einkuenfteRente = Math.max(0, steuerpflichtigeRente - (jahresrente > 0 ? WK_PAUSCHBETRAG_RENTE : 0));

  const zb = input.zusatzbeitrag ?? RENTNER_SV_2026.zusatzbeitragDurchschnitt;
  const kvPvRenteJahr =
    jahresrente * (RENTNER_SV_2026.kvAllgemein / 2 + zb / 2 + pvSatzRentner(input.jahr, !!input.kinderlos));

  const lohn = Math.max(0, input.arbeitslohnJahr ?? 0);
  const einkuenfteLohn = Math.max(0, lohn - (lohn > 0 ? AN_PAUSCHBETRAG[input.jahr] : 0));
  const vorsorgeLohn = lohn * (0.093 + (RENTNER_SV_2026.kvAllgemein / 2 + zb / 2) * 0.96 + 0.018 + (input.kinderlos ? pvZuschlagRentner(input.jahr) : 0));

  const weitere = Math.max(0, input.weitereEinkuenfteJahr ?? 0);
  const verheiratet = !!input.verheiratet;
  const summeEinkuenfte = einkuenfteRente + einkuenfteLohn + weitere;
  const sonderausgaben = SONDERAUSGABEN_PAUSCHBETRAG * (verheiratet ? 2 : 1);
  const zvEEigen = Math.max(0, summeEinkuenfte - kvPvRenteJahr - vorsorgeLohn - sonderausgaben / (verheiratet ? 2 : 1));
  const zvE = verheiratet ? zvEEigen + Math.max(0, input.partnerZvEJahr ?? 0) : zvEEigen;

  const ctx = resolveSteuerkontext(input.jahr, "entwurf2027"); // Jahressteuer, siehe renteNetto.ts
  const est = Math.floor(estTarif(input.jahr, zvE, verheiratet));
  const soli = soliBerechnen(est, verheiratet, ctx.soliFaktor);
  const kist = est * (input.kirchensteuer ?? 0);
  const steuerJahr = est + soli + kist;

  // Anteil der Steuer, der auf die Rente entfällt (Differenzmethode).
  const ohneRente = rentenbesteuerungRechnenOhneRente(input, zb);
  const steuerAufRenteJahr = Math.max(0, steuerJahr - ohneRente);

  return {
    jahresrente,
    besteuerungsanteilProzent: anteil,
    rentenfreibetrag,
    steuerpflichtigeRente,
    einkuenfteRente,
    einkuenfteLohn,
    kvPvRenteJahr,
    vorsorgeLohn,
    summeEinkuenfte,
    zvE,
    est,
    soli,
    kist,
    steuerJahr,
    steuerMonat: steuerJahr / 12,
    steuerAufRenteJahr,
    grundfreibetrag: ctx.grundfreibetrag * (verheiratet ? 2 : 1),
    /**
     * Abgabepflicht, vereinfacht: ohne Arbeitslohn, wenn der Gesamtbetrag der
     * Einkünfte den Grundfreibetrag übersteigt (§ 56 EStDV); mit Arbeitslohn,
     * wenn Einkünfte ohne Lohnsteuerabzug (Rente, Miete …) über 410 € liegen
     * (§ 46 Abs. 2 Nr. 1 EStG).
     */
    erklaerungPflichtig:
      lohn > 0 ? einkuenfteRente + weitere > 410 : summeEinkuenfte > ctx.grundfreibetrag * (verheiratet ? 2 : 1),
    istEntwurf: ctx.istEntwurf,
  };
}

function rentenbesteuerungRechnenOhneRente(input: RentenSteuerInput, zb: number): number {
  const lohn = Math.max(0, input.arbeitslohnJahr ?? 0);
  if (lohn === 0 && !(input.weitereEinkuenfteJahr && input.weitereEinkuenfteJahr > 0) && !(input.verheiratet && input.partnerZvEJahr)) return 0;
  const einkuenfteLohn = Math.max(0, lohn - (lohn > 0 ? AN_PAUSCHBETRAG[input.jahr] : 0));
  const vorsorgeLohn = lohn * (0.093 + (RENTNER_SV_2026.kvAllgemein / 2 + zb / 2) * 0.96 + 0.018 + (input.kinderlos ? pvZuschlagRentner(input.jahr) : 0));
  const verheiratet = !!input.verheiratet;
  const eigen = Math.max(0, einkuenfteLohn + Math.max(0, input.weitereEinkuenfteJahr ?? 0) - vorsorgeLohn - SONDERAUSGABEN_PAUSCHBETRAG);
  const zvE = verheiratet ? eigen + Math.max(0, input.partnerZvEJahr ?? 0) : eigen;
  const ctx = resolveSteuerkontext(input.jahr, "entwurf2027"); // Jahressteuer, siehe renteNetto.ts
  const est = Math.floor(estTarif(input.jahr, zvE, verheiratet));
  return est + soliBerechnen(est, verheiratet, ctx.soliFaktor) + est * (input.kirchensteuer ?? 0);
}

/**
 * Bruttorente im Monat, ab der ohne weitere Einkünfte eine Steuererklärung
 * Pflicht ist (§ 56 Satz 1 Nr. 2 Buchst. a EStDV): Gesamtbetrag der Einkünfte
 * über dem Grundfreibetrag. Anders als bei der Steuer zählen Kranken- und
 * Pflegebeiträge hier noch nicht mit — die Grenze liegt deshalb tiefer als
 * steuerfreieRenteBis(). Auf volle Euro abgerundet, erstes volles Rentenjahr.
 */
export function erklaerungspflichtAbRente(rentenbeginn: number, jahr: Steuerjahr): number {
  const { grundfreibetrag } = resolveSteuerkontext(jahr, "entwurf2027");
  return Math.floor((grundfreibetrag + WK_PAUSCHBETRAG_RENTE) / (besteuerungsanteilProzent(rentenbeginn) / 100) / 12);
}

/**
 * Höchste steuerfreie Bruttorente im Monat (5-€-Schritte) — alleinstehend,
 * keine weiteren Einkünfte, gesetzlich versichert mit Kind, erstes volles
 * Rentenjahr. Engine-gerechnet, nicht abgeschrieben.
 */
export function steuerfreieRenteBis(rentenbeginn: number, jahr: Steuerjahr): number {
  let letzte = 0;
  for (let b = 600; b <= 3000; b += 5) {
    if (calculateRentenNetto({ bruttoRenteMonat: b, rentenbeginn, jahr, kinderlos: false }).einkommensteuerJahr > 0) return letzte;
    letzte = b;
  }
  return letzte;
}
