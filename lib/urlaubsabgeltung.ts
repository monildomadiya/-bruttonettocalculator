/**
 * Urlaubsabgeltung und Urlaubsentgelt — Bundesurlaubsgesetz (BUrlG).
 *
 * - § 7 Abs. 4 BUrlG: Kann Urlaub wegen Beendigung des Arbeitsverhältnisses
 *   nicht mehr gewährt werden, ist er abzugelten (auszuzahlen). Im laufenden
 *   Arbeitsverhältnis ist eine Auszahlung des gesetzlichen Mindesturlaubs nicht
 *   zulässig.
 * - § 11 Abs. 1 BUrlG: Urlaubsentgelt = durchschnittlicher Arbeitsverdienst der
 *   letzten 13 Wochen vor Urlaubsbeginn, OHNE zusätzlich für Überstunden
 *   gezahlten Verdienst. Bei festem Monatsgehalt rechnet die Praxis (BAG) mit
 *   3 Monatsgehältern ÷ 13 Wochen ÷ Arbeitstage je Woche.
 * - § 5 Abs. 1 BUrlG: Teilurlaub von 1/12 je vollem Monat, u. a. wer in der
 *   ersten Jahreshälfte (bis 30.6.) ausscheidet. Wer nach erfüllter Wartezeit
 *   (6 Monate, § 4) in der zweiten Jahreshälfte ausscheidet, behält den vollen
 *   gesetzlichen Jahresurlaub. § 5 Abs. 2: Bruchteile von mindestens einem
 *   halben Tag werden auf volle Tage aufgerundet.
 * - § 3 BUrlG: Mindesturlaub 24 Werktage (6-Tage-Woche) = 20 Arbeitstage bei
 *   der 5-Tage-Woche; allgemein 4 Wochen × Arbeitstage je Woche.
 *
 * Steuer und Sozialversicherung: Die Urlaubsabgeltung ist ein sonstiger Bezug
 * (R 39b.2 Abs. 2 LStR) und einmalig gezahltes Arbeitsentgelt (§ 23a SGB IV),
 * gerechnet mit `nettoEinmalzahlung` — Jahresarbeitslohn nur bis zum
 * Austrittsmonat.
 */
import { nettoEinmalzahlung, type EinmalzahlungResult } from "@/lib/einmalzahlung";
import type { Steuerjahr, Steuerklasse } from "@/lib/taxCalculator";

/** Urlaubsentgelt je Arbeitstag nach § 11 BUrlG bei festem Monatsgehalt. */
export function tagesentgelt(bruttoMonat: number, tageWoche: number): number {
  const t = Math.min(6, Math.max(1, tageWoche));
  return (Math.max(0, bruttoMonat) * 3) / (13 * t);
}

/** Gesetzlicher Mindesturlaub in Arbeitstagen (§ 3 BUrlG: 4 Wochen). */
export function mindesturlaub(tageWoche: number): number {
  return 4 * Math.min(6, Math.max(1, Math.round(tageWoche)));
}

/**
 * Urlaubsanspruch im Austrittsjahr.
 * @param austrittsMonat 1–12, Ausscheiden zum Monatsende
 * @param anteiligVertraglich true: auch in der zweiten Jahreshälfte nur
 *   anteilig (für den vertraglichen Mehrurlaub, wenn der Vertrag das vorsieht —
 *   der gesetzliche Mindesturlaub bleibt dann trotzdem voll).
 */
export function urlaubImAustrittsjahr(
  jahresurlaub: number,
  tageWoche: number,
  austrittsMonat: number,
  anteiligVertraglich = false
): { anspruch: number; gesetzlich: number; anteilig: boolean } {
  const m = Math.min(12, Math.max(1, Math.round(austrittsMonat)));
  const voll = Math.max(0, jahresurlaub);
  const zwoelftel = (tage: number) => {
    const roh = (tage * m) / 12;
    // § 5 Abs. 2 BUrlG: ab einem halben Tag aufrunden, sonst Bruchteil bleibt (hier abgerundet angezeigt).
    return roh - Math.floor(roh) >= 0.5 ? Math.ceil(roh) : roh;
  };
  if (m <= 6) {
    const a = zwoelftel(voll);
    return { anspruch: a, gesetzlich: zwoelftel(Math.min(voll, mindesturlaub(tageWoche))), anteilig: true };
  }
  const gesetzlich = Math.min(voll, mindesturlaub(tageWoche));
  if (!anteiligVertraglich) return { anspruch: voll, gesetzlich, anteilig: false };
  return { anspruch: Math.max(gesetzlich, zwoelftel(voll)), gesetzlich, anteilig: true };
}

export interface UrlaubsabgeltungInput {
  /** Jahr des Austritts, Standard 2027 (Lohnsteuer nach PAP 2026, Sozialabgaben 2027). */
  jahr?: Steuerjahr;
  bruttoMonat: number;
  tageWoche: number;
  offeneTage: number;
  austrittsMonat: number;
  steuerklasse: Steuerklasse;
  kirche: boolean;
  kinderlosUeber23: boolean;
  kirchensteuerSatz?: number;
}

export interface UrlaubsabgeltungResult extends EinmalzahlungResult {
  tagesentgelt: number;
  brutto: number;
}

export function urlaubsabgeltungRechnen(input: UrlaubsabgeltungInput): UrlaubsabgeltungResult {
  const te = tagesentgelt(input.bruttoMonat, input.tageWoche);
  const brutto = te * Math.max(0, input.offeneTage);
  const m = Math.min(12, Math.max(1, Math.round(input.austrittsMonat)));
  const r = nettoEinmalzahlung({
    jahr: input.jahr ?? 2027,
    bruttoMonat: input.bruttoMonat,
    einmal: brutto,
    steuerklasse: input.steuerklasse,
    kirche: input.kirche,
    kinderlosUeber23: input.kinderlosUeber23,
    kirchensteuerSatz: input.kirchensteuerSatz,
    auszahlungsMonat: m,
    beschaeftigtBisMonat: m,
  });
  return { ...r, tagesentgelt: te, brutto };
}
