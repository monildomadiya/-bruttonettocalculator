import { nettoKosten } from "@/lib/firmenwagen";
import { formatEUR } from "@/lib/taxCalculator";

const kosten = (typ: "verbrenner" | "elektro") => formatEUR(nettoKosten({ brutto: 4000, listenpreis: 45000, km: 15, typ }));

/** Eine Quelle für die sichtbaren Fragen und das FAQPage-Markup. */
export const FIRMENWAGEN_FAQS: { q: string; a: string }[] = [
  {
    q: "Wie viel Netto kostet mich ein Firmenwagen?",
    a: `Bei 4.000 € brutto, 45.000 € Listenpreis und 15 km Arbeitsweg sind es 2027 in Steuerklasse I ${kosten("verbrenner")} im Monat für einen Verbrenner und ${kosten("elektro")} für ein Elektroauto. Der geldwerte Vorteil selbst wird nicht ausgezahlt und nicht abgezogen, Sie zahlen nur Steuern und Sozialabgaben darauf.`,
  },
  {
    q: "Wie funktioniert die 1%-Regelung beim Firmenwagen?",
    a: "Bei der 1%-Regelung wird monatlich 1 % des Bruttolistenpreises (inkl. Sonderausstattung und MwSt.) des Firmenwagens als geldwerter Vorteil zu Ihrem Bruttogehalt hinzugerechnet. Nutzen Sie den Wagen auch für den Arbeitsweg, kommt ein Zuschlag von 0,03 % des Listenpreises je Entfernungskilometer hinzu.",
  },
  {
    q: "Wie hoch ist die 1%-Regelung bei Elektroautos?",
    a: "Für reine Elektroautos, die ab dem 1. Juli 2025 angeschafft wurden, gilt bis 100.000 € Bruttolistenpreis ein Satz von 0,25 % im Monat (für Anschaffungen 2024 bis Juni 2025: bis 70.000 €). Teurere E-Autos und Plug-in-Hybride mit höchstens 50 g CO₂/km oder mindestens 80 km elektrischer Reichweite werden mit 0,5 % versteuert. Der Zuschlag für den Arbeitsweg sinkt entsprechend auf 0,0075 % bzw. 0,015 % je Kilometer.",
  },
  {
    q: "Muss ich 0,03 % zahlen, wenn ich oft im Homeoffice arbeite?",
    a: "Nicht unbedingt. Statt der Pauschale von 0,03 % im Monat können Sie jede tatsächliche Fahrt zur Arbeit mit 0,002 % des Listenpreises je Entfernungskilometer ansetzen, für höchstens 180 Fahrten im Jahr. Das ist günstiger, wenn Sie im Schnitt an weniger als 15 Tagen im Monat ins Büro fahren. Nötig ist eine Aufstellung der Fahrten mit Datum. Macht der Arbeitgeber nicht mit, geht es über die Steuererklärung.",
  },
  {
    q: "Bekomme ich trotz Firmenwagen die Pendlerpauschale?",
    a: "Ja. Der Arbeitsweg mit dem Firmenwagen wird über den Zuschlag versteuert, deshalb dürfen Sie die Entfernungspauschale von 0,38 € je Kilometer wie mit einem eigenen Auto als Werbungskosten angeben. Versteuert der Arbeitgeber den Zuschlag pauschal mit 15 %, verringert dieser Betrag Ihre Entfernungspauschale.",
  },
  {
    q: "Mindert eine Zuzahlung den geldwerten Vorteil?",
    a: "Ja. Ein monatliches Nutzungsentgelt oder selbst bezahlte laufende Kosten wie Kraftstoff ziehen Sie vom geldwerten Vorteil ab, höchstens bis auf null. Tragen Sie den Betrag oben im Feld für die Zuzahlung ein.",
  },
  {
    q: "Lohnt sich die Fahrtenbuch-Methode statt der 1%-Regelung?",
    a: "Bei einem Fahrtenbuch werden die tatsächlichen Kosten des Fahrzeugs anteilig nach privater und dienstlicher Nutzung versteuert. Das lohnt sich meist bei geringer Privatnutzung, bei einem abgeschriebenen oder gebraucht gekauften Wagen mit hohem Listenpreis und bei niedrigen laufenden Kosten. Bei überwiegender Privatnutzung ist die 1%-Regelung in der Regel günstiger. Wechseln dürfen Sie nur zum Jahresanfang oder mit einem neuen Wagen.",
  },
  {
    q: "Erhöht der Firmenwagen mein zu versteuerndes Einkommen?",
    a: "Ja. Der geldwerte Vorteil wird wie zusätzliches Bruttogehalt behandelt. Er unterliegt der Lohnsteuer und, bis zu den Beitragsbemessungsgrenzen, auch den Sozialabgaben.",
  },
];
