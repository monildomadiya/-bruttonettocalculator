/**
 * Netto 2026 / 2027 / 2028 für Tabellen — eine dünne Hülle um `calculateNetto`,
 * damit jede Tabelle der Site die Jahre gleich auflöst und genau die Zahl zeigt,
 * die der Rechner für dieselben Eingaben liefert.
 *
 *   2026 → amtlicher Tarif und Rechengrößen 2026
 *   2027 → Steuerjahr 2027, Szenario "entwurf2027" (Art. 1 EStRefG 2027, BT-Drs. 21/8235)
 *   2028 → Steuerjahr 2027, Szenario "stufe2028"   (Art. 2 EStRefG 2027)
 *
 * Die Abrechnung nach geltendem Recht (Januar 2027) liefert `nettoJanuar2027`.
 *
 * Sozialabgaben 2027/2028 (`sv`):
 *   "entwurf"     → die Werte 2027 (Voreinstellung): Beitragsbemessungsgrenzen
 *                   (Bundesrat 20.11.2026) und Pflegezuschlag 0,9 % (Bundesrat
 *                   18.12.2026); für 2028 gibt es noch keine Werte, die Tabellen
 *                   nehmen dann die Werte 2027 an.
 *   "beschlossen" → Rechengrößen 2026 fortgeschrieben, nur um den Effekt des
 *                   Steuertarifs allein zu zeigen.
 */
import {
  calculateNetto,
  estFormel2026,
  estFuerTarif,
  grenzsteuersatz2026,
  grenzsteuersatzFuerTarif,
  soliBerechnen,
  TARIF_2027_ENTWURF,
  TARIF_2028_ENTWURF,
  type CalculatorResult,
  type Steuerklasse,
  type Sv2027,
} from "@/lib/taxCalculator";

export type VergleichsJahr = 2026 | 2027 | 2028;

export interface NettoOptionen {
  steuerklasse?: Steuerklasse;
  kirche?: boolean;
  kirchensteuerSatz?: number;
  kinderlosUeber23?: boolean;
  kvZusatzbeitrag?: number;
  sv?: Sv2027;
}

export function nettoFuerJahr(bruttoMonat: number, jahr: VergleichsJahr, o: NettoOptionen = {}): CalculatorResult {
  const sk = o.steuerklasse ?? 1;
  return calculateNetto({
    bruttoMonat,
    jahr: jahr === 2026 ? 2026 : 2027,
    szenario: jahr === 2028 ? "stufe2028" : "entwurf2027",
    sv2027: o.sv ?? "entwurf",
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: o.kinderlosUeber23 ?? true,
    kirche: o.kirche ?? false,
    kirchensteuerSatz: o.kirchensteuerSatz,
    kvZusatzbeitrag: o.kvZusatzbeitrag,
  });
}

/**
 * Was die Steuerreform selbst im Monat bringt: gleiches Brutto, gleiche
 * Sozialabgaben, nur der neue Tarif samt Arbeitnehmer-Pauschbetrag.
 *
 * Bewusst nicht „Netto mit Reform minus Netto ab Januar“: Der Programmablaufplan
 * 2027 zieht auch die höheren Sozialabgaben 2027 steuerlich ab. Dieser Teil
 * (bei 9.000 € brutto über 50 € im Monat) käme auch ohne die Reform und ist
 * keine Entlastung durch sie.
 */
export function reformEntlastung(bruttoMonat: number, jahr: 2027 | 2028 = 2027, o: NettoOptionen = {}): number {
  const heute = nettoFuerJahr(bruttoMonat, 2026, o).steuer.summeMonat;
  return heute - nettoFuerJahr(bruttoMonat, jahr, { ...o, sv: "beschlossen" }).steuer.summeMonat;
}

/**
 * Die Gehaltsabrechnung für Januar 2027, solange die Steuerreform nicht
 * beschlossen ist: Nach dem BMF-Schreiben vom 4.12.2026 (IV C 5 -
 * S 2361/00025/017/034) rechnen Arbeitgeber die Lohnsteuer ab Januar 2027
 * vorerst mit dem Programmablaufplan 2026 weiter; die Sozialabgaben laufen
 * dagegen schon nach den Werten 2027. Das ist das Szenario "ohneReform" der
 * Engine (STANDARD_SZENARIO_2027) und die Voreinstellung aller Rechner für 2027.
 */
export function nettoJanuar2027(
  bruttoMonat: number,
  o: NettoOptionen = {},
): { steuer: number; sv: number; netto: number } {
  const sk = o.steuerklasse ?? 1;
  const r = calculateNetto({
    bruttoMonat,
    jahr: 2027,
    szenario: "ohneReform",
    steuerklasse: sk,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: o.kinderlosUeber23 ?? true,
    kirche: o.kirche ?? false,
    kirchensteuerSatz: o.kirchensteuerSatz,
    kvZusatzbeitrag: o.kvZusatzbeitrag,
  });
  return { steuer: r.steuer.summeMonat, sv: r.sv.summeMonat, netto: r.nettoMonat };
}

/**
 * Einkommensteuer nach § 32a EStG für 2026 / 2027 / 2028 aus dem zu
 * versteuernden Einkommen — die Tariffunktionen der Engine, nichts dupliziert:
 *   2026 → estFormel2026 / grenzsteuersatz2026
 *   2027 → TARIF_2027_ENTWURF, 2028 → TARIF_2028_ENTWURF (estFuerTarif)
 * Splitting (§ 32a Abs. 5 EStG): 2 × ESt(zvE ÷ 2), Grenzsteuersatz bei zvE ÷ 2.
 * Soli mit Freigrenze (soliBerechnen, SolzG 2026 — der Entwurf ändert es nicht),
 * Kirchensteuer als Prozentsatz der ESt.
 */
export interface EStJahresWert {
  jahr: VergleichsJahr;
  est: number;
  soli: number;
  kirchensteuer: number;
  summe: number;
  durchschnittssteuersatzPct: number;
  grenzsteuersatzPct: number;
  /** summe minus summe 2026 (negativ = Entlastung). */
  differenzZu2026: number;
}

export function einkommensteuerVergleich(zvE: number, splitting: boolean, kirchensteuerSatz = 0): EStJahresWert[] {
  const x = Math.max(0, zvE);
  const tarife: { jahr: VergleichsJahr; est: (z: number) => number; grenz: (z: number) => number }[] = [
    { jahr: 2026, est: estFormel2026, grenz: grenzsteuersatz2026 },
    { jahr: 2027, est: (z) => estFuerTarif(TARIF_2027_ENTWURF, z), grenz: (z) => grenzsteuersatzFuerTarif(TARIF_2027_ENTWURF, z) },
    { jahr: 2028, est: (z) => estFuerTarif(TARIF_2028_ENTWURF, z), grenz: (z) => grenzsteuersatzFuerTarif(TARIF_2028_ENTWURF, z) },
  ];
  const werte = tarife.map((t) => {
    // § 32a Abs. 1 letzter Satz EStG: der Steuerbetrag wird auf volle Euro abgerundet.
    const est = splitting ? 2 * Math.floor(t.est(x / 2) + 1e-7) : Math.floor(t.est(x) + 1e-7);
    const soli = soliBerechnen(est, splitting);
    const kirchensteuer = est * kirchensteuerSatz;
    return {
      jahr: t.jahr,
      est,
      soli,
      kirchensteuer,
      summe: est + soli + kirchensteuer,
      durchschnittssteuersatzPct: x > 0 ? (est / x) * 100 : 0,
      grenzsteuersatzPct: t.grenz(splitting ? x / 2 : x) * 100,
      differenzZu2026: 0,
    };
  });
  for (const w of werte) w.differenzZu2026 = w.summe - werte[0].summe;
  return werte;
}

/** Ganzzahlige Monatsbeträge von `von` bis `bis` (inklusive) in `schritt`-Schritten. */
export function bruttoReihe(von: number, bis: number, schritt: number): number[] {
  const out: number[] = [];
  for (let b = von; b <= bis; b += schritt) out.push(b);
  return out;
}

/** 1.234,56 € */
export const eurDe = (n: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

/** +1,23 € / −1,23 € / ±0,00 € */
export const eurDeSigned = (n: number) =>
  `${n >= 0.005 ? "+" : n <= -0.005 ? "−" : "±"}${eurDe(Math.abs(n) < 0.005 ? 0 : Math.abs(n))}`;
