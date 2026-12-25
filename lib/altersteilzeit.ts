/**
 * Altersteilzeit — Netto, Aufstockung, Rentenbeiträge, Progressionsvorbehalt.
 *
 * Rechtsgrundlagen (Altersteilzeitgesetz, AltTZG):
 * - § 2: Arbeitszeit auf die Hälfte der bisherigen wöchentlichen Arbeitszeit
 *   verringert, ab 55 Jahren; im Gleichverteilungs- oder im Blockmodell
 *   (Arbeits- und Freistellungsphase). Das Gehalt ist in beiden Phasen gleich.
 * - § 3 Abs. 1 Nr. 1 Buchst. a: Aufstockung des Regelarbeitsentgelts um
 *   mindestens 20 % (Tarifverträge sehen oft mehr vor).
 * - § 3 Abs. 1 Nr. 1 Buchst. b: zusätzliche Rentenbeiträge mindestens auf
 *   80 % des Regelarbeitsentgelts, begrenzt auf den Unterschiedsbetrag zwischen
 *   90 % der monatlichen Beitragsbemessungsgrenze und dem Regelarbeitsentgelt.
 *   Diese Beiträge trägt der Arbeitgeber allein.
 *
 * Steuer: Die Aufstockung ist steuerfrei (§ 3 Nr. 28 EStG) und beitragsfrei,
 * unterliegt aber dem Progressionsvorbehalt (§ 32b Abs. 1 Satz 1 Nr. 1
 * Buchst. g EStG). Die Lohnsteuer berücksichtigt das nicht — die Nachzahlung
 * kommt mit der Steuererklärung, die dann Pflicht ist (§ 46 Abs. 2 Nr. 1 EStG,
 * Leistungen über 410 €). Die zusätzlichen Rentenbeiträge sind ebenfalls
 * steuerfrei, unterliegen aber nicht dem Progressionsvorbehalt.
 *
 * Gerechnet mit `calculateNetto` (Werte ab Januar 2027) für das
 * Altersteilzeit-Brutto, damit Steuerklasse, Sozialabgaben und BBG exakt
 * stimmen; der Progressionsvorbehalt über `progressionsvorbehalt` aus
 * lib/grenzsteuersatz mit dem geltenden Tarif 2026, der bis zur Reform bleibt.
 */
import { BBG_2026, calculateNetto, SV_RECHENGROESSEN_2027_ENTWURF, type Steuerklasse } from "@/lib/taxCalculator";
import { progressionsvorbehalt } from "@/lib/grenzsteuersatz";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";

export interface AltersteilzeitInput {
  /** Bisheriges Vollzeit-Brutto pro Monat. */
  vollzeitBrutto: number;
  /** Anteil der bisherigen Arbeitszeit in der Altersteilzeit, Standard 50 %. */
  arbeitszeitPct?: number;
  /** Aufstockung in Prozent des Regelarbeitsentgelts, mindestens 20. */
  aufstockungPct: number;
  /** Zusätzliche RV-Bemessung in Prozent des Regelarbeitsentgelts, mindestens 80. */
  rvAufstockungPct?: number;
  steuerklasse: Steuerklasse;
  kirche: boolean;
  kinderlosUeber23: boolean;
}

export interface AltersteilzeitResult {
  regelarbeitsentgelt: number;
  nettoVollzeit: number;
  nettoTeilzeit: number;
  aufstockung: number;
  nettoAltersteilzeit: number;
  /** Netto in Altersteilzeit in Prozent des bisherigen Vollzeit-Netto. */
  nettoQuotePct: number;
  /** Zusätzliche RV-Bemessungsgrundlage (Monat), Beitrag trägt der Arbeitgeber. */
  rvZusatzBasis: number;
  rvZusatzBeitragAg: number;
  /** Entgeltpunkte pro Jahr. */
  epVollzeit: number;
  epAltersteilzeit: number;
  /** Monatsrente aus einem Jahr Altersteilzeit gegenüber einem Jahr Vollzeit (Rentenwert seit 1.7.2026). */
  renteJeJahrVollzeit: number;
  renteJeJahrAltersteilzeit: number;
  /** Geschätzte Steuernachzahlung pro Jahr durch den Progressionsvorbehalt (nur ESt). */
  progressionNachzahlungJahr: number;
  besondererSatzPct: number;
}

export function altersteilzeitRechnen(input: AltersteilzeitInput): AltersteilzeitResult {
  const voll = Math.max(0, input.vollzeitBrutto);
  const quote = Math.min(100, Math.max(1, input.arbeitszeitPct ?? 50)) / 100;
  const rae = voll * quote;
  const aufPct = Math.max(0, input.aufstockungPct) / 100;
  const rvPct = Math.max(0, input.rvAufstockungPct ?? 80) / 100;
  const sk = input.steuerklasse;
  const basis = {
    jahr: 2027 as const,
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: input.kinderlosUeber23,
    kirche: input.kirche,
  };
  const vz = calculateNetto({ ...basis, bruttoMonat: voll });
  const tz = calculateNetto({ ...basis, bruttoMonat: rae });
  const aufstockung = rae * aufPct;
  const nettoAtz = tz.nettoMonat + aufstockung;

  const bbgRvMonat = SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgMonat;
  const rvZusatzBasis = Math.max(0, Math.min(rae * rvPct, 0.9 * bbgRvMonat - rae));
  const rvSatzGesamt = BBG_2026.anSatzRv * 2;
  const rvZusatzBeitragAg = rvZusatzBasis * rvSatzGesamt;

  const epJahr = (entgeltMonat: number) => (Math.min(entgeltMonat, bbgRvMonat) * 12) / DURCHSCHNITTSENTGELT_2027;
  const epVollzeit = epJahr(voll);
  const epAltersteilzeit = epJahr(rae + rvZusatzBasis);

  // Progressionsvorbehalt: zvE wie in der Engine (Lohn − SV − Pauschbeträge),
  // Aufstockung als Jahressumme. Splitting nur bei Klasse III (Näherung für IV/V).
  const pv = progressionsvorbehalt(2026, tz.steuer.zvE, aufstockung * 12, sk === 3);

  return {
    regelarbeitsentgelt: rae,
    nettoVollzeit: vz.nettoMonat,
    nettoTeilzeit: tz.nettoMonat,
    aufstockung,
    nettoAltersteilzeit: nettoAtz,
    nettoQuotePct: vz.nettoMonat > 0 ? (nettoAtz / vz.nettoMonat) * 100 : 0,
    rvZusatzBasis,
    rvZusatzBeitragAg,
    epVollzeit,
    epAltersteilzeit,
    renteJeJahrVollzeit: epVollzeit * AKTUELLER_RENTENWERT_2026,
    renteJeJahrAltersteilzeit: epAltersteilzeit * AKTUELLER_RENTENWERT_2026,
    progressionNachzahlungJahr: pv.mehrsteuer,
    besondererSatzPct: pv.besondererSatzPct,
  };
}
