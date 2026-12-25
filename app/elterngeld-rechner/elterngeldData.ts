/**
 * Elterngeld-FAQ — eine Quelle für die sichtbaren Fragen (ElterngeldRechner,
 * "use client") und das FAQ-Schema der Seite (Server). Aus einer
 * "use client"-Datei könnte die Seite die Werte nicht lesen.
 *
 * Beträge kommen aus lib/elterngeld.ts (BEEG §§ 2, 2a, 2c, 2e, 2f).
 *
 * Reform 2027: Kabinettsbeschluss 12.11.2026, BT-Drs. 21/9748 vom 11.12.2026.
 * Die für den 17.12. geplante erste Lesung wurde abgesetzt, der Bundesrat hat am
 * 18.12. Stellung genommen (BR-Drs. 675/26 Beschluss). Bei jedem Verfahrens-
 * schritt hier und im Abschnitt auf der Seite (page.tsx) nachziehen.
 */
import { elterngeld, elterngeldEntwurf, elterngeldNetto } from "@/lib/elterngeld";
import { eur2, werteNetto } from "@/lib/ratgeberWerte";
import type { Steuerklasse } from "@/lib/taxCalculator";

export const ELTERNGELD_REFORM_STAND = "25. Dezember 2026";

const fuer = (bruttoMonat: number, steuerklasse: Steuerklasse) => {
  const netto = elterngeldNetto({ bruttoMonat, steuerklasse }).netto;
  return { netto, ...elterngeld(netto) };
};

/** Beispiel der Seite: 3.000 € brutto. */
export const BEISPIEL = {
  brutto: 3000,
  sk1: fuer(3000, 1),
  sk3: fuer(3000, 3),
  sk5: fuer(3000, 5),
  entwurf: elterngeldEntwurf(fuer(3000, 1).netto),
};

/** Kleinstes Brutto (in 10-€-Schritten), das den Höchstbetrag bringt. */
export function bruttoFuerHoechstbetrag(steuerklasse: Steuerklasse): number {
  let b = 2500;
  while (b < 9000 && fuer(b, steuerklasse).grundbetrag < 1800) b += 10;
  return b;
}
const AB_SK1 = bruttoFuerHoechstbetrag(1);

export const ELTERNGELD_FAQS = [
  {
    q: "Wie hoch ist das Elterngeld 2027?",
    a: `Das Basiselterngeld beträgt 65 bis 67 % des Elterngeld-Nettos der letzten 12 Monate vor der Geburt, bei weniger als 1.000 € Netto steigt der Satz schrittweise bis auf 100 %. Mindestens gibt es 300 €, höchstens 1.800 € im Monat. Beispiel: 3.000 € brutto ergeben in Steuerklasse I oder IV ${eur2(BEISPIEL.sk1.basis)}, in Steuerklasse III ${eur2(BEISPIEL.sk3.basis)}. Für Geburten bis zum 31. Oktober 2027 ändert sich daran nichts.`,
  },
  {
    q: "Welches Netto zählt für das Elterngeld?",
    a: `Nicht das Netto der Gehaltsabrechnung. Die Elterngeldstelle nimmt das laufende Brutto und zieht 102,50 € Arbeitnehmer-Pauschbetrag, pauschal 21 % Sozialabgaben und die Steuer nach Ihrer Steuerklasse ab (§§ 2c bis 2f BEEG). Aus 3.000 € brutto werden in Klasse I so ${eur2(BEISPIEL.sk1.netto)}; ausgezahlt bekommen Kinderlose ab Januar 2027 ${eur2(werteNetto(3000).nettoMonat)}. Weihnachtsgeld, Urlaubsgeld und Boni zählen heute nicht mit.`,
  },
  // Google Trends DE (30 Tage bis 6.10.2026): „wie lange gibt es elterngeld“
  // +180 %, „elterngeld bei zwillingen“ +80 %, „elterngeld maximal“ +50 %.
  {
    q: "Wie lange gibt es Elterngeld?",
    a: "Basiselterngeld gibt es für einen Elternteil höchstens 12 Monate, zusammen 14 Monate, wenn beide Eltern Elterngeld nehmen und dafür ihr Einkommen wegfällt (zwei Partnermonate); Alleinerziehende können die 14 Monate allein nehmen. Basiselterngeld wird nur bis zum Ende des 14. Lebensmonats gezahlt. Ein Basismonat lässt sich in zwei Monate ElterngeldPlus tauschen, so verlängert sich der Bezug auf bis zu 28 Monate, dazu kommen bis zu vier Bonusmonate beim Partnerschaftsbonus. Gleichzeitig Basiselterngeld beziehen dürfen Eltern nur einen Monat lang in den ersten zwölf Lebensmonaten.",
  },
  {
    q: "Wie viel Elterngeld gibt es maximal, auch bei Zwillingen?",
    a: `Höchstens 1.800 € Basiselterngeld im Monat (ElterngeldPlus: 900 €), erreicht ab rund 2.770 € Elterngeld-Netto. In Steuerklasse I oder IV sind das etwa ${AB_SK1.toLocaleString("de-DE")} € brutto. Darüber hinaus erhöhen nur Zuschläge den Betrag: der Geschwisterbonus von 10 %, mindestens 75 €, wenn ältere kleine Geschwister im Haushalt leben, und bei Zwillingen oder Mehrlingen ein Mehrlingszuschlag von 300 € je weiterem Kind (ElterngeldPlus: 150 €). Bei Zwillingen sind so bis zu 2.100 € Basiselterngeld möglich; einen doppelten Elterngeldanspruch gibt es nicht.`,
  },
  {
    q: "Wird das Elterngeld 2027 gekürzt?",
    a: "Die Dauer nicht: Der Gesetzentwurf der Bundesregierung vom 12. November 2026 bleibt bei zusammen 14 Monaten. Für Geburten ab dem 1. November 2027 sieht er aber eine neue Staffel vor: 80 % des Nettos in den ersten vier Monaten jedes Elternteils, 50 % in jedem weiteren Monat, mindestens 330 € und höchstens 1.900 €. Bei einem Elterngeld-Netto zwischen 1.240 und 2.375 € bekäme insgesamt weniger als heute, wer länger als acht Monate Elterngeld nimmt. Beschlossen ist das nicht. Der Bundesrat lehnt die Staffel ab, der Bundestag berät voraussichtlich ab Januar 2027. Für Kinder, die vor dem 1. November 2027 geboren werden, bleibt es beim heutigen Recht.",
  },
  {
    q: "Wie wird der Elterngeld-Prozentsatz berechnet?",
    a: "Bei einem Elterngeld-Netto zwischen 1.000 € und 1.200 € gilt der Satz von 67 %. Darunter steigt er um 0,1 Prozentpunkte je volle 2 € weniger Einkommen (bis 100 % bei 340 €), darüber sinkt er um 0,1 Prozentpunkte je volle 2 € mehr (bis 65 % ab 1.240 €).",
  },
  {
    q: "Gibt es eine Einkommensgrenze für Elterngeld?",
    a: "Ja. Für Kinder, die ab dem 1. April 2025 geboren werden, besteht kein Anspruch, wenn das zu versteuernde Einkommen der Eltern im Kalenderjahr vor der Geburt mehr als 175.000 € beträgt; bei Alleinerziehenden zählt nur das eigene Einkommen. Für Geburten vom 1. April 2024 bis zum 31. März 2025 lag die Grenze bei 200.000 €. Der Reformentwurf für 2027 ändert die Grenze nicht.",
  },
  {
    q: "Bringt ein Steuerklassenwechsel mehr Elterngeld?",
    a: `Ja. Bei 3.000 € brutto sind es in Steuerklasse V ${eur2(BEISPIEL.sk5.basis)}, in Steuerklasse III ${eur2(BEISPIEL.sk3.basis)} im Monat. Es zählt die Klasse im letzten Monat des Bemessungszeitraums; eine andere gilt, wenn sie in der überwiegenden Zahl der Monate galt (§ 2c Abs. 3 BEEG). Wer sicher gehen will, hat die günstigere Klasse schon sieben Monate vor dem Monat, in dem der Mutterschutz beginnt; der Antrag wirkt erst ab dem Folgemonat. Für den anderen Elternteil endet der Zeitraum mit dem Monat vor der Geburt.`,
  },
  {
    q: "Was ist der Unterschied zwischen Basiselterngeld und ElterngeldPlus?",
    a: "Beim ElterngeldPlus erhalten Sie monatlich höchstens die Hälfte des Basiselterngeldbetrags, dafür aber doppelt so viele Monate. Das lohnt sich vor allem, wenn Sie während des Bezugs bereits in Teilzeit arbeiten.",
  },
  // Google Trends DE (30 Tage bis 25.10.2026): „elterngeld plus zuverdienst“
  // +300 %, „elterngeld bonusmonate“ +50 %. Geprüft im BEEG-Text: § 1 Abs. 6
  // (32 Wochenstunden), § 2 Abs. 3 (Unterschiedsbetrag, Deckel 2.770 €),
  // § 4a Abs. 2 (Plus höchstens halbes Basiselterngeld ohne Einkommen),
  // § 4b (Partnerschaftsbonus, 24–32 Wochenstunden, höchstens vier Monate).
  {
    q: "Wie viel darf ich beim ElterngeldPlus dazuverdienen?",
    a: "Sie dürfen bis zu 32 Wochenstunden im Durchschnitt des Monats arbeiten. Eine feste Verdienstgrenze gibt es nicht, aber der Zuverdienst wird angerechnet: Elterngeld gibt es dann auf den Unterschied zwischen dem Nettoeinkommen vor und nach der Geburt, wobei das Einkommen vor der Geburt höchstens mit 2.770 € zählt. ElterngeldPlus beträgt dabei höchstens die Hälfte des Basiselterngelds, das Ihnen ohne Zuverdienst zustünde. Wer in Teilzeit arbeitet, bekommt mit ElterngeldPlus deshalb oft fast denselben Monatsbetrag wie mit Basiselterngeld, aber doppelt so lange.",
  },
  {
    q: "Was sind die Bonusmonate beim Partnerschaftsbonus?",
    a: "Arbeiten beide Eltern gleichzeitig zwischen 24 und 32 Wochenstunden im Monatsdurchschnitt, bekommt jeder Elternteil für jeden dieser Monate einen zusätzlichen Monat ElterngeldPlus, höchstens vier. Alleinerziehende können den Partnerschaftsbonus allein nutzen, wenn sie in diesem Umfang arbeiten. Die Bonusmonate kommen zu den regulären Elterngeldmonaten hinzu. Der Reformentwurf will den Bonus für Geburten ab dem 1. November 2027 streichen.",
  },
];
