import { BBG_2026, formatEUR, SV_RECHENGROESSEN_2027_ENTWURF as SV_2027 } from "@/lib/taxCalculator";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";

/** Arbeitnehmeranteil zur Rentenversicherung (9,3 %), 2027 unverändert. */
export const RV_ANTEIL_AN: number = BBG_2026.anSatzRv;

const rente = (brutto: number, jahre: number) =>
  `${Math.round(((brutto * 12) / DURCHSCHNITTSENTGELT_2027) * jahre * AKTUELLER_RENTENWERT_2026).toLocaleString("de-DE")} €`;

/** Sichtbare FAQ und JSON-LD der Seite kommen aus dieser Liste. */
export const rentenFaqs = [
  {
    q: "Wie viel Rente bekomme ich bei 3.000 € brutto?",
    a: `Nach 40 Jahren mit 3.000 € brutto im Monat sind es nach heutigen Werten rund ${rente(3000, 40)} Bruttorente, nach 45 Jahren rund ${rente(3000, 45)}. Bei 4.000 € sind es rund ${rente(4000, 40)} beziehungsweise ${rente(4000, 45)}. Kranken- und Pflegeversicherung und eventuell Steuern gehen davon noch ab.`,
  },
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
