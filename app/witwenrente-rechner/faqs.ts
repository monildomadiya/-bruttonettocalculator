/**
 * FAQ zur Witwenrente. Eigene Datei, weil sie im Client-Rechner sichtbar steht
 * und page.tsx (Server) daraus das FAQ-Schema baut.
 */
import type { SchemaFaq } from "@/components/CalculatorSchema";
import { formatEUR } from "@/lib/taxCalculator";
import { WITWEN_FREIBETRAG, WITWEN_FREIBETRAG_KIND, witwenAltersgrenze, witwenKinderzuschlag } from "@/lib/witwenrente";

const alter = (jahr: number) => {
  const a = witwenAltersgrenze(jahr);
  return a.monate ? `${a.jahre} Jahre und ${a.monate} Monate` : `${a.jahre} Jahre`;
};
const rund = (n: number) => `${Math.round(n)} €`;
const KIND1 = witwenKinderzuschlag("gross", 1);
const KIND2 = witwenKinderzuschlag("gross", 2) - KIND1;

export const witwenFaqs: SchemaFaq[] = [
  {
    q: "Wie hoch ist die Witwenrente 2027?",
    a: `Die große Witwenrente beträgt 55 % der Rente des verstorbenen Partners, die kleine 25 % für längstens 24 Monate. In den ersten drei Monaten nach dem Sterbemonat wird die volle Rente weitergezahlt. 60 % statt 55 % gibt es, wenn die Ehe vor 2002 geschlossen wurde und mindestens ein Partner vor dem 2. Januar 1962 geboren ist.`,
  },
  {
    q: "Wer bekommt die große, wer die kleine Witwenrente?",
    a: `Die große Witwenrente bekommt, wer ein Kind unter 18 erzieht, erwerbsgemindert ist oder die Altersgrenze erreicht hat. Die Grenze hängt vom Todesjahr ab: 2026 sind es ${alter(2026)}, 2027 ${alter(2027)}, ab 2029 ${alter(2029)}. Alle anderen erhalten die kleine Witwenrente.`,
  },
  {
    q: "Wie hoch ist der Freibetrag bei der Witwenrente?",
    a: `Bis zum 30. Juni 2027 sind ${formatEUR(WITWEN_FREIBETRAG)} im Monat frei, dazu ${formatEUR(WITWEN_FREIBETRAG_KIND)} je Kind mit Anspruch auf Waisenrente. Von dem Einkommen darüber werden 40 % auf die Witwenrente angerechnet. Der Freibetrag steigt mit jeder Rentenerhöhung, das nächste Mal am 1. Juli 2027. Im Sterbevierteljahr wird nichts angerechnet.`,
  },
  {
    q: "Welches Einkommen zählt bei der Witwenrente?",
    a: "Gehalt, eigene Renten, Betriebsrenten, private Renten, Mieten und Zinsen. Vorher zieht die Rentenversicherung Pauschalen ab, zum Beispiel 40 % vom Bruttogehalt und 14 % von einer eigenen gesetzlichen Rente. Geförderte Riester-Renten zählen nicht. Bei altem Recht (60 %) zählen nur Erwerbseinkommen und öffentlich-rechtliche Leistungen wie die eigene gesetzliche Rente, nicht aber Betriebsrenten, Mieten oder Zinsen.",
  },
  {
    q: "Gibt es mehr Witwenrente, wenn ich Kinder erzogen habe?",
    a: `Ja, nach neuem Recht (§ 78a SGB VI). Für ein Kind, das Sie bis zum dritten Geburtstag erzogen haben, steigt die große Witwenrente um rund ${rund(KIND1)} im Monat, für jedes weitere um rund ${rund(KIND2)}. Bei altem Recht mit 60 % entfällt der Zuschlag.`,
  },
  {
    q: "Bis wann muss ich die Witwenrente beantragen?",
    a: "Am besten innerhalb eines Jahres. Die Rentenversicherung zahlt höchstens zwölf Monate rückwirkend (§ 99 SGB VI). Wer später beantragt, verliert die Monate davor.",
  },
  {
    q: "Ist das Ergebnis verbindlich?",
    a: "Nein, verbindlich ist nur der Bescheid der Rentenversicherung. Ist der Partner vor dem 65. Geburtstag gestorben, kommt noch ein Abschlag von bis zu 10,8 % hinzu, den dieser Rechner nicht berücksichtigt.",
  },
];
