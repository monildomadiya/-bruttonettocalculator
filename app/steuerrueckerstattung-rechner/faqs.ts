import { berechneErstattung } from "@/lib/steuererstattung";
import { formatEUR } from "@/lib/taxCalculator";

/** Eine Quelle für die sichtbaren Fragen und das FAQPage-Markup. */
const halbesJahr = berechneErstattung({ bruttoMonat: 3500, monate: 6, steuerklasse: 1, werbungskosten: 0 });

export const ERSTATTUNG_FAQS: { q: string; a: string }[] = [
  {
    q: "Lohnt sich eine Steuererklärung?",
    a: "Für die meisten Arbeitnehmer ja. Laut Statistischem Bundesamt bekamen 13,2 Millionen Beschäftigte für 2022 Geld zurück, im Schnitt 1.240 €; nur 1,8 Millionen mussten nachzahlen. Sicher lohnt sie sich, wenn Ihre Werbungskosten über 1.230 € liegen (2026 ab rund 15 km Arbeitsweg bei 220 Arbeitstagen), wenn Sie nur einen Teil des Jahres gearbeitet haben, eine Abfindung bekamen oder Handwerker, Spenden oder Kirchensteuer angeben können. Wer freiwillig abgibt und nachzahlen müsste, kann den Antrag innerhalb der Einspruchsfrist zurücknehmen.",
  },
  {
    q: "Wie viel Steuern bekomme ich zurück, wenn ich nur einen Teil des Jahres gearbeitet habe?",
    a: `Oft den größten Teil. Der Arbeitgeber rechnet jeden Monat so, als liefe der Lohn das ganze Jahr. Beispiel: ${formatEUR(3500)} brutto in Steuerklasse I, 2026 sechs Monate gearbeitet und sonst kein Einkommen. Einbehalten wurden ${formatEUR(halbesJahr.einbehalten)} Lohnsteuer, fällig sind ${formatEUR(halbesJahr.festgesetzt)}, zurück kommen ${formatEUR(halbesJahr.gesamt)}. Arbeitslosengeld oder Elterngeld im selben Jahr verringert die Erstattung.`,
  },
  {
    q: "Wie hoch ist die durchschnittliche Steuererstattung?",
    a: "1.240 € für das Steuerjahr 2022, die neueste Zahl des Statistischen Bundesamts. Gut die Hälfte der Erstattungen (53 %) lag zwischen 100 und 1.000 €. Neuere Jahre folgen später, weil Erklärungen vier Jahre rückwirkend abgegeben werden dürfen.",
  },
  {
    q: "Ab wann kann ich die Steuererklärung 2026 abgeben?",
    a: "Ab Januar 2027. Bearbeitet wird sie meist erst ab März, denn Arbeitgeber, Krankenkassen und andere Stellen dürfen die Daten für 2026 bis Ende Februar 2027 übermitteln. Wer bis dahin wartet, kann die vorausgefüllte Steuererklärung in ELSTER abrufen und mit der eigenen Lohnsteuerbescheinigung vergleichen.",
  },
  {
    q: "Bis wann muss ich die Steuererklärung 2026 abgeben?",
    a: "Wenn Sie zur Abgabe verpflichtet sind, bis zum 2. August 2027 (der 31. Juli ist ein Samstag), mit Steuerberater oder Lohnsteuerhilfeverein bis zum 29. Februar 2028. Für 2025 endet die Frist mit Berater am 1. März 2027. Freiwillig haben Sie vier Jahre Zeit: für 2023 bis zum 31. Dezember 2027, für 2026 bis zum 31. Dezember 2030.",
  },
  {
    q: "Was kann ich absetzen?",
    a: "Als Werbungskosten vor allem den Arbeitsweg (0,38 € je Kilometer), Homeoffice-Tage (6 € am Tag, höchstens 1.260 €), Arbeitsmittel, Fortbildungen und Bewerbungen. Sonderausgaben sind zum Beispiel Spenden, Kirchensteuer und Riester-Beiträge. Vom Arbeitslohn der Handwerker gehen 20 % direkt von der Steuer ab, höchstens 1.200 € im Jahr.",
  },
  {
    q: "Muss ich nachzahlen, wenn ich Elterngeld oder Kurzarbeitergeld hatte?",
    a: "Möglich ist es. Lohnersatzleistungen sind steuerfrei, erhöhen aber den Steuersatz auf Ihren Lohn (Progressionsvorbehalt). Ab 410 € im Jahr müssen Sie eine Erklärung abgeben. Tragen Sie die Summe oben ein: Der Rechner zeigt dann, ob eine Erstattung oder eine Nachzahlung herauskommt.",
  },
];
