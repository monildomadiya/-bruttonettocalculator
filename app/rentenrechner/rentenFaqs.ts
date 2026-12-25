import { BBG_2026, formatEUR, SV_RECHENGROESSEN_2027_ENTWURF as SV_2027 } from "@/lib/taxCalculator";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";

/** Arbeitnehmeranteil zur Rentenversicherung (9,3 %), 2027 unverändert. */
export const RV_ANTEIL_AN: number = BBG_2026.anSatzRv;

/** Sichtbare FAQ und JSON-LD der Seite kommen aus dieser Liste. */
export const rentenFaqs = [
  {
    q: "Wie viel zahle ich in die gesetzliche Rentenversicherung ein?",
    a: `Der Beitrag beträgt 18,6 % des Bruttogehalts bis zur Beitragsbemessungsgrenze, 2027 sind das ${formatEUR(SV_2027.rvAlvBbgMonat)} im Monat. Sie und Ihr Arbeitgeber zahlen je 9,3 %. Bei 4.000 € brutto sind das für Sie ${formatEUR(4000 * RV_ANTEIL_AN)} im Monat.`,
  },
  {
    q: "Wie wird meine spätere gesetzliche Rente berechnet?",
    a: `Für jedes Jahr wird Ihr Bruttojahresgehalt durch das Durchschnittsentgelt aller Versicherten geteilt, 2027 vorläufig ${DURCHSCHNITTSENTGELT_2027.toLocaleString("de-DE")} €. Das ergibt Ihre Entgeltpunkte. Alle Punkte zusammen mal dem aktuellen Rentenwert (${formatEUR(AKTUELLER_RENTENWERT_2026)}) ergeben die monatliche Bruttorente.`,
  },
  {
    q: "Wo finde ich meine bisherigen Rentenpunkte?",
    a: "In der jährlichen Renteninformation der Deutschen Rentenversicherung und im Online-Konto. Tragen Sie die Summe oben ein, dann rechnet der Rechner nur die kommenden Jahre dazu.",
  },
  {
    q: "Ändern sich Durchschnittsentgelt und Rentenwert?",
    a: "Ja. Das Durchschnittsentgelt wird jedes Jahr zum 1. Januar neu festgelegt, der Rentenwert zum 1. Juli. Der Rechner nutzt die heutigen Werte. Steigen die Löhne, steigt in der Regel auch der Rentenwert.",
  },
];
