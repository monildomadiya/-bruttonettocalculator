/**
 * Netto einer Einmalzahlung (sonstiger Bezug): Jahressonderzahlung,
 * Weihnachtsgeld, Urlaubsgeld, Bonus.
 *
 * Sozialversicherung — § 23a Abs. 3 SGB IV: Einmalig gezahltes Arbeitsentgelt
 * ist beitragspflichtig, soweit es zusammen mit dem bisher im Kalenderjahr
 * gezahlten beitragspflichtigen Entgelt die ANTEILIGE Jahres-
 * Beitragsbemessungsgrenze bis zum Ende des Auszahlungsmonats nicht
 * übersteigt. Bei einer Zahlung im November und ganzjähriger Beschäftigung:
 * BBG × 11/12 minus 11 Monatsgehälter.
 *
 * Lohnsteuer — § 39b Abs. 3 EStG: Jahreslohnsteuer auf (voraussichtlicher
 * Jahresarbeitslohn + sonstiger Bezug) minus Jahreslohnsteuer auf den
 * Jahresarbeitslohn allein, exakt nach dem amtlichen Programmablaufplan
 * (`lohnsteuerSonstigerBezug`, geprüft mit `npm run test:pap`).
 *
 * Optional (alle mit Standardwerten, die das bisherige Verhalten erhalten):
 *  - `beschaeftigtAbMonat`: Beschäftigung erst ab Monat X (Eintritt im Lauf des
 *    Jahres). Jahresarbeitslohn = Monatsbrutto × Beschäftigungsmonate; die
 *    anteilige BBG zählt nur die Monate von X bis zur Auszahlung (§ 23a Abs. 3
 *    SGB IV: Dauer der Beschäftigung beim selben Arbeitgeber im Kalenderjahr).
 *  - `bisherigeEinmalzahlungen`: im selben Jahr schon gezahlte Sonderzahlungen
 *    (z. B. Urlaubsgeld). Sie verbrauchen BBG-Spielraum und erhöhen den
 *    Jahresarbeitslohn — beides "mit" und "ohne" die neue Zahlung. Ihre eigenen
 *    Sozialabgaben werden vereinfacht so gerechnet, als wären sie im
 *    Auszahlungszeitraum der neuen Zahlung angefallen.
 *  - `kinderfreibetraege` (Zähler laut ELStAM, nur Klasse I–IV): entscheiden bei
 *    sonstigen Bezügen nur darüber, ob die Jahressteuer über der Soli-Freigrenze
 *    liegt (PAP: MSOLZSTS). Lohnsteuer und Kirchensteuer auf die Einmalzahlung
 *    ändern sie nicht — der Ausgleich kommt mit der Steuererklärung.
 *  - `jahr: 2027`: Beitragsbemessungsgrenzen und Kinderlosenzuschlag 2027, die
 *    Lohnsteuer weiter nach dem PAP 2026 (BMF-Schreiben vom 4.12.2026).
 *  - `kirchensteuerSatz` (8 % BY/BW, sonst 9 %) und `sachsen` (PV-AN-Anteil).
 *
 * Bewusst NICHT abgebildet: Midijob-Sonderregeln für Einmalzahlungen
 * (Übergangsbereich bis 2.000 €) — `naeherung` ist dann true und die Seite
 * sagt das. Ebenso nicht: die Märzklausel (§ 23a Abs. 4 SGB IV) für Zahlungen
 * von Januar bis März.
 */
import {
  BBG_2026,
  SV_RECHENGROESSEN_2027_ENTWURF,
  calculateNetto,
  isMidijob,
  lohnsteuerSonstigerBezug,
  rundeCent,
  type Steuerjahr,
  type Steuerklasse,
} from "@/lib/taxCalculator";

export const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export interface EinmalzahlungInput {
  /** Jahr der Auszahlung, Standard 2026. */
  jahr?: Steuerjahr;
  bruttoMonat: number;
  einmal: number;
  steuerklasse: Steuerklasse;
  kirche: boolean;
  kinderlosUeber23: boolean;
  /** 1–12; Jahressonderzahlung TVöD/TV-L: November = 11. */
  auszahlungsMonat?: number;
  kvZusatzbeitrag?: number;
  /** 1–12, Standard 1 (ganzjährig beschäftigt). */
  beschaeftigtAbMonat?: number;
  /**
   * 1–12, Standard 12: letzter Beschäftigungsmonat beim Arbeitgeber (Austritt im
   * Lauf des Jahres, z. B. Urlaubsabgeltung). Der voraussichtliche
   * Jahresarbeitslohn umfasst dann nur die Monate bis zum Austritt — künftiger
   * Arbeitslohn aus diesem Dienstverhältnis fällt nicht mehr an; die Auszahlung
   * wird höchstens diesem Monat zugeordnet (§ 23a Abs. 2 SGB IV).
   */
  beschaeftigtBisMonat?: number;
  /** Im selben Kalenderjahr bereits gezahlte Einmalzahlungen (brutto), Standard 0. */
  bisherigeEinmalzahlungen?: number;
  /** Kinderfreibetrags-Zähler (0, 0,5, 1, 1,5 …), nur Klasse I–IV wirksam. */
  kinderfreibetraege?: number;
  /** 0,08 (Bayern, Baden-Württemberg) oder 0,09; Standard 0,09. */
  kirchensteuerSatz?: number;
  /** Sachsen: höherer PV-Arbeitnehmeranteil. */
  sachsen?: boolean;
}

export interface EinmalzahlungResult {
  einmal: number;
  svKranken: number;
  svPflege: number;
  svRente: number;
  svArbeitslosen: number;
  svSumme: number;
  lohnsteuer: number;
  soli: number;
  kirchensteuer: number;
  steuerSumme: number;
  netto: number;
  nettoQuotePct: number;
  /** Beitragspflichtiger Teil der Einmalzahlung (KV/PV bzw. RV/ALV). */
  svBasisKvPv: number;
  svBasisRvAlv: number;
  /** Monate, für die im Auszahlungsjahr Gehalt gezahlt wird (12 − Eintrittsmonat + 1). */
  beschaeftigungsMonate: number;
  /** Anteil der Zahlung, der an Steuern und Sozialabgaben geht. */
  abzugsQuotePct: number;
  naeherung: boolean;
}

export function nettoEinmalzahlung(input: EinmalzahlungInput): EinmalzahlungResult {
  const bisMonat = Math.min(12, Math.max(1, Math.round(input.beschaeftigtBisMonat ?? 12)));
  const monat = Math.min(bisMonat, Math.max(1, Math.round(input.auszahlungsMonat ?? 11)));
  const abMonat = Math.min(monat, Math.max(1, Math.round(input.beschaeftigtAbMonat ?? 1)));
  const beschaeftigungsMonate = bisMonat - abMonat + 1;
  const einmal = Math.max(0, input.einmal);
  const vorher = Math.max(0, input.bisherigeEinmalzahlungen ?? 0);
  const sk = input.steuerklasse;
  const jahr = input.jahr ?? 2026;
  const basis = {
    bruttoMonat: Math.max(0, input.bruttoMonat),
    jahr,
    szenario: "ohneReform" as const,
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: input.kinderlosUeber23,
    kirche: input.kirche,
    kirchensteuerSatz: input.kirchensteuerSatz,
    kvZusatzbeitrag: input.kvZusatzbeitrag,
    sachsen: input.sachsen,
  };
  const laufend = calculateNetto(basis);
  const kvSatz = laufend.sv.krankenSatzAnPct / 100;
  const pvSatz = laufend.sv.pflegeSatzAnPct / 100;

  // Beitragspflichtiger Teil nach der anteiligen Jahres-BBG (§ 23a Abs. 3 SGB IV):
  // BBG × (Beschäftigungsmonate bis zur Auszahlung) ÷ 12 minus das bisher im
  // Jahr beitragspflichtige Entgelt (laufendes Gehalt + frühere Einmalzahlungen).
  const monateBisAuszahlung = monat - abMonat + 1;
  const bbgKvPvJahr = jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr : BBG_2026.kvPvJahr;
  const bbgRvAlvJahr = jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr : BBG_2026.rvAlvJahr;
  const bbgKvPv = (bbgKvPvJahr * monateBisAuszahlung) / 12;
  const bbgRvAlv = (bbgRvAlvJahr * monateBisAuszahlung) / 12;
  const laufendBisher = basis.bruttoMonat * monateBisAuszahlung;
  const svFuer = (betrag: number, bisher: number) => {
    const kvPv = Math.min(betrag, Math.max(0, bbgKvPv - bisher));
    const rvAlv = Math.min(betrag, Math.max(0, bbgRvAlv - bisher));
    return {
      kvPv,
      rvAlv,
      kranken: rundeCent(kvPv * kvSatz),
      pflege: rundeCent(kvPv * pvSatz),
      rente: rundeCent(rvAlv * BBG_2026.anSatzRv),
      arbeitslosen: rundeCent(rvAlv * BBG_2026.anSatzAlv),
    };
  };
  const sv = svFuer(einmal, laufendBisher + vorher);
  const svKranken = sv.kranken;
  const svPflege = sv.pflege;
  const svRente = sv.rente;
  const svArbeitslosen = sv.arbeitslosen;
  const svSumme = rundeCent(svKranken + svPflege + svRente + svArbeitslosen);

  // Voraussichtlicher Jahresarbeitslohn (§ 39b Abs. 3 EStG) — anteilig, wenn erst
  // im Lauf des Jahres eingetreten. Die Pauschbeträge gibt es auch dann voll.
  const {
    lohnsteuer,
    soli,
    kirchensteuer,
    summe: steuerSumme,
  } = lohnsteuerSonstigerBezug({
    ...basis,
    arbeitslohnJahr: basis.bruttoMonat * beschaeftigungsMonate + vorher,
    sonstigerBezug: einmal,
    kinderfreibetraege: input.kinderfreibetraege,
  });
  const netto = rundeCent(einmal - svSumme - steuerSumme);

  return {
    einmal,
    svKranken,
    svPflege,
    svRente,
    svArbeitslosen,
    svSumme,
    lohnsteuer,
    soli,
    kirchensteuer,
    steuerSumme,
    netto,
    nettoQuotePct: einmal > 0 ? (netto / einmal) * 100 : 0,
    svBasisKvPv: sv.kvPv,
    svBasisRvAlv: sv.rvAlv,
    beschaeftigungsMonate,
    abzugsQuotePct: einmal > 0 ? ((svSumme + steuerSumme) / einmal) * 100 : 0,
    naeherung: isMidijob(basis.bruttoMonat, jahr),
  };
}
