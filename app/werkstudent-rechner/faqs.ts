import { eur2 } from "@/data/tool-content-shared";
import { calculateWerkstudentNetto } from "@/lib/taxCalculator";

const zwanzig = (14.6 * 20 * 52) / 12;

/** Sichtbare FAQ (über Props an den Rechner) und FAQPage-Schema kommen aus dieser Liste. */
export const WERKSTUDENT_FAQS = [
  {
    q: "Welche Abgaben zahlt ein Werkstudent?",
    a: "Dank des Werkstudentenprivilegs zahlen Werkstudierende nur den Beitrag zur Rentenversicherung (9,3 % Arbeitnehmeranteil). Beiträge zur Kranken-, Pflege- und Arbeitslosenversicherung fallen auf den Lohn nicht an, solange während der Vorlesungszeit nicht mehr als 20 Stunden pro Woche gearbeitet wird.",
  },
  {
    q: "Wie viel verdient ein Werkstudent mit 20 Stunden pro Woche?",
    a: `Beim Mindestlohn von 14,60 € sind es 2027 ${eur2(zwanzig)} brutto im Monat (20 × 52 ÷ 12 Stunden). Davon bleiben ${eur2(calculateWerkstudentNetto(zwanzig, 2027).netto)} netto, bevor Sie Ihre studentische Krankenversicherung zahlen.`,
  },
  {
    q: "Muss ein Werkstudent Lohnsteuer zahlen?",
    a: "Lohnsteuer wird in Steuerklasse I erst ab rund 1.250 € Monatsbrutto einbehalten. Bis dahin bleibt das zu versteuernde Jahreseinkommen unter dem Grundfreibetrag (12.348 €). Wer nur einen Teil des Jahres arbeitet und trotzdem Lohnsteuer zahlt, bekommt sie meist über die Steuererklärung zurück.",
  },
  {
    q: "Was ist die 20-Stunden-Regel?",
    a: "Werkstudierende dürfen während der Vorlesungszeit höchstens 20 Stunden pro Woche arbeiten, um das Werkstudentenprivileg zu behalten. In den Semesterferien ist mehr möglich. Wird die Grenze dauerhaft überschritten, entfällt die Beitragsbefreiung.",
  },
  {
    q: "Was ist die 26-Wochen-Regel?",
    a: "In den Semesterferien sowie abends, nachts und am Wochenende dürfen Werkstudierende befristet mehr als 20 Stunden arbeiten, insgesamt aber höchstens 26 Wochen innerhalb eines Zeitjahres (zwölf Monate, nicht Kalenderjahr). Alle Beschäftigungen mit mehr als 20 Stunden werden zusammengezählt, auch bei verschiedenen Arbeitgebern. Darüber hinaus werden Kranken-, Pflege- und Arbeitslosenversicherung fällig.",
  },
  {
    q: "Bleibt ein Werkstudent familienversichert?",
    a: "Mit einem typischen Werkstudentenlohn meist nicht: Die beitragsfreie Familienversicherung setzt voraus, dass das regelmäßige Einkommen unter einer festen Grenze bleibt. Wer mehr verdient, versichert sich selbst zum Studententarif. Ob Sie darunter liegen, sagt Ihnen Ihre Krankenkasse.",
  },
];
