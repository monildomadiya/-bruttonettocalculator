/*
 * FAQs des Bonus-Steuerrechners — eigene Datei ohne "use client", weil sie
 * sowohl sichtbar (BonusSteuerrechner.tsx) als auch im FAQ-Schema (page.tsx)
 * stehen. Bewusst ohne „Weihnachtsgeld“ in den Fragen: dafür gibt es den
 * Weihnachtsgeld-Rechner (/weihnachtsgeld-rechner).
 */
import { eur } from "@/data/tool-content-shared";
import { bonusNetto } from "./bonusBeispiel";

export const BONUS_FAQS = [
  {
    q: "Wie viel bleibt von 1.000 € Bonus netto?",
    a: `Bei 4.000 € Monatsgehalt in Steuerklasse I sind es 2027 rund ${eur(bonusNetto(4000, 1000))}, in Steuerklasse III rund ${eur(bonusNetto(4000, 1000, 3))} und in Steuerklasse V rund ${eur(bonusNetto(4000, 1000, 5))} (kinderlos, ohne Kirchensteuer, Auszahlung im Dezember).`,
  },
  {
    q: "Wie viel bleibt von 5.000 € Bonus netto?",
    a: `In Steuerklasse I rund ${eur(bonusNetto(3000, 5000))} bei 3.000 € Monatsgehalt und rund ${eur(bonusNetto(5000, 5000))} bei 5.000 €. Je höher das Gehalt, desto höher der Steuersatz auf den Bonus; über den Beitragsbemessungsgrenzen fallen dafür keine Sozialabgaben mehr an.`,
  },
  {
    q: "Wie werden Bonus und Urlaubsgeld versteuert?",
    a: "Boni, Urlaubsgeld und andere Einmalzahlungen zählen steuerlich als „sonstige Bezüge“. Sie werden dem Jahresgehalt hinzugerechnet und nach der Jahreslohnsteuertabelle versteuert — die Steuerlast entspricht der Differenz zwischen der Steuer auf (Jahresgehalt + Bonus) und der Steuer auf das Jahresgehalt allein.",
  },
  {
    q: "Fallen auf einen Bonus auch Sozialabgaben an?",
    a: "Ja, anders als bei einer Abfindung sind Bonus und Urlaubsgeld normal sozialversicherungspflichtig (Renten-, Kranken-, Pflege- und Arbeitslosenversicherung), sofern die jeweilige Beitragsbemessungsgrenze noch nicht erreicht ist.",
  },
  {
    q: "Warum wirkt sich ein Bonus manchmal stärker auf die Steuer aus als erwartet?",
    a: "Da der Bonus zusätzlich zum regulären Gehalt versteuert wird, greift er in einen höheren Bereich der Steuerprogression — der Grenzsteuersatz auf den Bonus liegt daher oft über dem Durchschnittssteuersatz des regulären Gehalts.",
  },
];
