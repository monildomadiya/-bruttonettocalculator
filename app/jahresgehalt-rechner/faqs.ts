import { eur, netto } from "@/data/tool-content-shared";

const jahr = (brutto: number, sk: 1 | 3 = 1) => netto(brutto / 12, { steuerklasse: sk });

/** Sichtbare FAQ (über Props an den Rechner) und FAQPage-Schema kommen aus dieser Liste. */
export const JAHRESGEHALT_FAQS = [
  {
    q: "Wie berechnet man das Jahresgehalt aus dem Monatsgehalt?",
    a: "Das Bruttojahresgehalt ergibt sich aus dem Monatsbrutto multipliziert mit der Anzahl der Gehälter pro Jahr. Bei 12 Monatsgehältern sind das 12 × Monatsbrutto; mit Weihnachts- und Urlaubsgeld können es 13 oder 14 Gehälter sein.",
  },
  {
    q: "Wie viel netto sind 50.000 € brutto im Jahr?",
    a: `In Steuerklasse I bleiben 2027 rund ${eur(jahr(50000).nettoJahr)} netto im Jahr, das sind ${eur(jahr(50000).nettoMonat)} im Monat (kinderlos, ohne Kirchensteuer, zwölf Gehälter). In Steuerklasse III sind es rund ${eur(jahr(50000, 3).nettoJahr)} im Jahr.`,
  },
  {
    q: "Wie viel netto sind 60.000 € brutto im Jahr?",
    a: `In Steuerklasse I rund ${eur(jahr(60000).nettoJahr)} netto im Jahr oder ${eur(jahr(60000).nettoMonat)} im Monat, in Steuerklasse III rund ${eur(jahr(60000, 3).nettoJahr)} im Jahr. Gerechnet ist ohne Kirchensteuer und mit dem durchschnittlichen Zusatzbeitrag von 2,9 %.`,
  },
  {
    q: "Was ist der Unterschied zwischen Brutto- und Nettojahresgehalt?",
    a: "Das Bruttojahresgehalt ist die Summe aller Bruttobezüge vor Abzügen. Das Nettojahresgehalt ist der Betrag, der nach Lohnsteuer, Soli, ggf. Kirchensteuer und Sozialabgaben tatsächlich ausgezahlt wird.",
  },
  {
    q: "Zählen Weihnachtsgeld und Urlaubsgeld zum Jahresgehalt?",
    a: "Ja. Weihnachts-, Urlaubsgeld und ein 13./14. Monatsgehalt sind Teil des Bruttojahresgehalts und voll steuer- und sozialversicherungspflichtig.",
  },
  {
    q: "Wie viel Netto bleibt vom Jahresgehalt?",
    a: `Das hängt von Höhe und Steuerklasse ab. In Steuerklasse I bleiben 2027 bei 30.000 € brutto rund ${Math.round((jahr(30000).nettoJahr / 30000) * 100)} %, bei 60.000 € rund ${Math.round((jahr(60000).nettoJahr / 60000) * 100)} % und bei 100.000 € rund ${Math.round((jahr(100000).nettoJahr / 100000) * 100)} % netto übrig (kinderlos, ohne Kirchensteuer).`,
  },
];
