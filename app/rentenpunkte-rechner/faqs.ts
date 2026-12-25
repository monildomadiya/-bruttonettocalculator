import { formatEUR, SV_RECHENGROESSEN_2027_ENTWURF as SV_2027 } from "@/lib/taxCalculator";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";

/** Aktueller Rentenwert seit 1. Juli 2026; der nächste gilt ab 1. Juli 2027. */
export const RENTENWERT: number = AKTUELLER_RENTENWERT_2026;
export const DURCHSCHNITT: number = DURCHSCHNITTSENTGELT_2027;
export const BBG_RV_JAHR: number = SV_2027.rvAlvBbgJahr;
export const MAX_PUNKTE: number = BBG_RV_JAHR / DURCHSCHNITT;

const zahl = (n: number) => n.toLocaleString("de-DE");
const punkte = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Sichtbare FAQ und JSON-LD der Seite kommen aus dieser Liste. */
export const rentenpunkteFaqs = [
  {
    q: "Wie viel ist ein Rentenpunkt 2027 wert?",
    a: `Bis zum 30. Juni 2027 ist ein Rentenpunkt (Entgeltpunkt) ${formatEUR(RENTENWERT)} monatliche Bruttorente wert, bundesweit gleich. Zum 1. Juli 2027 wird der Rentenwert neu festgelegt. Die letzte Erhöhung zum 1. Juli 2026 lag bei 4,24 % (vorher 40,79 €).`,
  },
  {
    q: "Wie bekomme ich einen Rentenpunkt?",
    a: `Einen vollen Punkt gibt es für ein Kalenderjahr, in dem Ihr Bruttoeinkommen genau dem Durchschnittsentgelt aller Versicherten entspricht. 2027 sind das vorläufig ${zahl(DURCHSCHNITT)} € im Jahr, 2026 waren es 51.944 €. Wer mehr verdient, bekommt anteilig mehr Punkte, höchstens ${punkte(MAX_PUNKTE)} im Jahr (Beitragsbemessungsgrenze ${zahl(BBG_RV_JAHR)} €).`,
  },
  {
    q: "Wie berechne ich meine Rente aus Rentenpunkten?",
    a: `Summe der Rentenpunkte × ${formatEUR(RENTENWERT)}. Wer vor der Regelaltersgrenze in Rente geht, bekommt 0,3 % weniger je Monat. Bei 40 Punkten sind es ${formatEUR(40 * RENTENWERT)} brutto im Monat. Davon gehen noch Kranken- und Pflegeversicherung und je nach Höhe Steuern ab.`,
  },
  {
    q: "Warum ist das Ergebnis nur eine Prognose?",
    a: "Der Rechner nimmt an, dass Ihr Gehalt im Verhältnis zum Durchschnitt gleich bleibt, und rechnet mit den heutigen Werten. Verbindlich ist die Renteninformation der Deutschen Rentenversicherung. Sie enthält auch Kindererziehungszeiten und Lücken.",
  },
];
