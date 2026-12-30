import { arbeitslosengeldMonat } from "@/lib/arbeitslosengeld";
import { eur } from "@/data/tool-content-shared";

const a3000 = arbeitslosengeldMonat(3000);
const a4000 = arbeitslosengeldMonat(4000);

/** Sichtbare FAQ (über Props an den Rechner) und FAQPage-Schema kommen aus dieser Liste. */
export const ALG_FAQS = [
  {
    q: "Wie viel Arbeitslosengeld (ALG I) bekomme ich?",
    a: "Das Arbeitslosengeld I beträgt 60 % Ihres pauschalierten Leistungsentgelts, mit mindestens einem Kind 67 %. Grundlage ist das Bemessungsentgelt, also Ihr Brutto der letzten 12 Monate bis zur Beitragsbemessungsgrenze, abzüglich einer 20-%-Sozialpauschale und der fiktiven Lohnsteuer.",
  },
  {
    q: "Wie hoch ist das Arbeitslosengeld bei 3.000 € brutto?",
    a: `In Steuerklasse I sind es 2027 rund ${eur(a3000.ohneKind)} im Monat ohne Kind und rund ${eur(a3000.mitKind)} mit Kind. Bei 4.000 € brutto sind es rund ${eur(a4000.ohneKind)} beziehungsweise ${eur(a4000.mitKind)}.`,
  },
  {
    q: "Wie lange bekomme ich Arbeitslosengeld?",
    a: "Unter 50 Jahren höchstens 12 Monate, ab 50 bis zu 15, ab 55 bis zu 18 und ab 58 bis zu 24 Monate (§ 147 SGB III). Wie viel davon Ihnen zusteht, hängt von den versicherten Monaten der letzten fünf Jahre ab: 12 Monate Beschäftigung ergeben 6 Monate Anspruch, 24 Monate ergeben 12.",
  },
  {
    q: "Darf ich neben dem Arbeitslosengeld arbeiten?",
    a: "Ja, aber weniger als 15 Stunden pro Woche. Ab 15 Stunden gelten Sie nicht mehr als arbeitslos und der Anspruch entfällt. Vom Netto-Nebenverdienst bleiben 165 € im Monat anrechnungsfrei, der Rest wird vom Arbeitslosengeld abgezogen (§ 155 SGB III). Beispiel: Bei 300 € netto werden 135 € angerechnet. Jede Nebentätigkeit müssen Sie der Agentur für Arbeit vorher melden.",
  },
  {
    q: "Wann bekomme ich eine Sperrzeit?",
    a: "Wenn Sie ohne wichtigen Grund selbst kündigen oder einen Aufhebungsvertrag unterschreiben, ruht das Arbeitslosengeld in der Regel zwölf Wochen, und die Anspruchsdauer verkürzt sich (§§ 148, 159 SGB III). Wer sich zu spät arbeitsuchend meldet, bekommt eine Woche Sperrzeit. Melden müssen Sie sich drei Monate vor dem Ende des Arbeitsverhältnisses, bei kürzerer Frist innerhalb von drei Tagen (§ 38 SGB III).",
  },
  {
    q: "Wann überweist die Arbeitsagentur das Arbeitslosengeld?",
    a: "Arbeitslosengeld wird monatlich nachträglich gezahlt (§ 337 Abs. 2 SGB III): Das Geld für einen Monat überweist die Agentur für Arbeit zum Monatsende, auf dem Konto ist es meist am letzten Bankarbeitstag des Monats oder in den ersten Tagen des Folgemonats. Die erste Zahlung kommt erst, wenn der Antrag bewilligt ist; Zeiten davor werden nachgezahlt. Ruht der Anspruch, etwa wegen einer Sperrzeit, beginnt die Zahlung entsprechend später.",
  },
  {
    q: "Wird eine Abfindung auf das Arbeitslosengeld angerechnet?",
    a: "Nein, die Abfindung selbst kürzt das Arbeitslosengeld nicht und erhöht auch nicht das Bemessungsentgelt. Endet das Arbeitsverhältnis aber vor Ablauf der ordentlichen Kündigungsfrist, ruht der Anspruch für eine gewisse Zeit (§ 158 SGB III), und wer ohne wichtigen Grund einen Aufhebungsvertrag unterschreibt, riskiert eine Sperrzeit von bis zu zwölf Wochen (§ 159 SGB III). Was von der Abfindung netto bleibt, zeigt der Abfindungsrechner.",
  },
  {
    q: "Ist dieser Rechner rechtsverbindlich?",
    a: "Nein. Dieser Rechner liefert einen Näherungswert. Die tatsächliche Höhe des Arbeitslosengeldes wird von der Agentur für Arbeit anhand des pauschalierten Nettoentgelts verbindlich festgestellt.",
  },
];
