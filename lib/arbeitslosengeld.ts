/**
 * Arbeitslosengeld I nach der Methode der Agentur für Arbeit (§§ 149–153 SGB III):
 * Bemessungsentgelt (höchstens bis zur Beitragsbemessungsgrenze der Arbeitslosen-
 * versicherung) − 20 % Sozialversicherungspauschale − Lohnsteuer und Soli nach
 * Steuerklasse, ohne Kirchensteuer → Leistungsentgelt; davon 60 %, mit Kind 67 %.
 * Für Tabellen in Artikeln; der Rechner /arbeitslosengeld-rechner rechnet gleich.
 */
import { BBG_2026, calculateNetto, SV_RECHENGROESSEN_2027_ENTWURF, type Steuerklasse } from "@/lib/taxCalculator";

export function arbeitslosengeldMonat(bruttoMonat: number, steuerklasse: Steuerklasse = 1, jahr: 2026 | 2027 = 2027) {
  const grenze = jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgMonat : BBG_2026.rvAlvJahr / 12;
  const bemessung = Math.min(bruttoMonat, grenze);
  const steuer = calculateNetto({
    bruttoMonat: bemessung,
    jahr,
    steuerklasse,
    verheiratet: steuerklasse >= 3 && steuerklasse <= 5,
    kinderlosUeber23: false,
    kirche: false,
  }).steuer.summeMonat;
  const leistungsentgelt = Math.max(0, bemessung * 0.8 - steuer);
  return { leistungsentgelt, ohneKind: leistungsentgelt * 0.6, mitKind: leistungsentgelt * 0.67 };
}
