import { eur, netto } from "@/data/tool-content-shared";

const plus = (b: number, e: number) => netto(b + e).nettoMonat - netto(b).nettoMonat;

/** Sichtbare FAQ (über Props an den Rechner) und FAQPage-Schema kommen aus dieser Liste. */
export const GEHALTSERHOEHUNG_FAQS = [
  {
    q: "Wie viel von der Gehaltserhöhung bleibt netto übrig?",
    a: "Das hängt vom Grenzsteuersatz ab: Auf jeden zusätzlichen Euro fallen Lohnsteuer und Sozialabgaben an. Bei mittleren Einkommen bleiben von einer Bruttoerhöhung oft nur etwa 50–60 % netto übrig.",
  },
  {
    q: "Wie viel netto sind 5 % Gehaltserhöhung?",
    a: `Bei 3.000 € brutto sind 5 % genau 150 € mehr brutto; in Steuerklasse I kommen davon 2027 rund ${eur(plus(3000, 150))} netto an. Bei 4.000 € werden aus 200 € brutto rund ${eur(plus(4000, 200))} netto, bei 5.000 € aus 250 € brutto rund ${eur(plus(5000, 250))} (kinderlos, ohne Kirchensteuer).`,
  },
  {
    q: "Wie viel netto bleiben von 100 € brutto mehr?",
    a: `In Steuerklasse I bleiben 2027 bei 2.500 € Gehalt rund ${eur(plus(2500, 100))}, bei 3.500 € rund ${eur(plus(3500, 100))} und bei 5.000 € rund ${eur(plus(5000, 100))} netto im Monat (kinderlos, ohne Kirchensteuer).`,
  },
  {
    q: "Warum bleibt so wenig von der Gehaltserhöhung übrig?",
    a: "Weil die Erhöhung „oben drauf“ kommt und mit dem persönlichen Grenzsteuersatz besteuert wird — nicht mit dem niedrigeren Durchschnittssteuersatz. Zusätzlich fallen Sozialabgaben an, solange die Beitragsbemessungsgrenzen nicht überschritten sind.",
  },
  {
    q: "Lohnt sich eine Gehaltserhöhung trotzdem?",
    a: "Ja. Auch wenn netto weniger ankommt als brutto draufkommt, steigt Ihr Nettoeinkommen dauerhaft. Zudem erhöhen sich Ansprüche wie Renten- und Arbeitslosengeld, die sich am Bruttoentgelt orientieren.",
  },
  {
    q: "Kann eine Gehaltserhöhung sich negativ auswirken?",
    a: "In seltenen Fällen an Schwellen, etwa beim Wechsel vom Minijob in eine versicherungspflichtige Beschäftigung oder beim Wegfall einkommensabhängiger Leistungen. Für die reine Lohnsteuer gibt es keinen Nachteil — es bleibt immer netto mehr übrig als vorher.",
  },
];
