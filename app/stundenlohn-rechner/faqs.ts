import { eur, eur2, netto } from "@/data/tool-content-shared";

const monat = (stundenlohn: number, wochenstunden = 40) => (stundenlohn * wochenstunden * 52) / 12;

/** Sichtbare FAQ (über Props an den Rechner) und FAQPage-Schema kommen aus dieser Liste. */
export const STUNDENLOHN_FAQS = [
  {
    q: "Wie rechne ich Stundenlohn in Monatsgehalt um?",
    a: "Monatsbrutto = Stundenlohn × Wochenstunden × 52 ÷ 12. Bei einer 40-Stunden-Woche entsprechen das rechnerisch rund 173,33 Stunden pro Monat.",
  },
  {
    q: "Wie viel sind 20 € Stundenlohn im Monat?",
    a: `Bei 40 Stunden pro Woche ${eur2(monat(20))} brutto im Monat und ${eur(monat(20) * 12)} im Jahr. In Steuerklasse I bleiben davon 2027 rund ${eur(netto(monat(20)).nettoMonat)} netto im Monat (kinderlos, ohne Kirchensteuer). Bei 30 Wochenstunden sind es ${eur2(monat(20, 30))} brutto und rund ${eur(netto(monat(20, 30)).nettoMonat)} netto.`,
  },
  {
    q: "Wie viel verdient man mit Mindestlohn im Monat 2027?",
    a: `Der Mindestlohn beträgt ab Januar 2027 14,60 € pro Stunde. Bei einer 40-Stunden-Woche sind das ${eur2(monat(14.6))} brutto im Monat, in Steuerklasse I rund ${eur(netto(monat(14.6)).nettoMonat)} netto (kinderlos, ohne Kirchensteuer).`,
  },
  {
    q: "Wie hoch ist mein Netto-Stundenlohn?",
    a: "Der Netto-Stundenlohn ergibt sich, indem Sie Ihr monatliches Nettogehalt durch die monatlichen Arbeitsstunden teilen. Er liegt je nach Steuerklasse und Abzügen meist 25–35 % unter dem Brutto-Stundenlohn.",
  },
  {
    q: "Ändert sich mein Netto-Stundenlohn mit der Stundenzahl?",
    a: "Der Netto-Stundenlohn kann bei mehr Wochenstunden leicht sinken, da ein höheres Monatsgehalt in eine höhere Steuerprogression rutschen kann. Bei geringen Stundenzahlen fällt wegen des Grundfreibetrags kaum oder keine Lohnsteuer an.",
  },
  {
    q: "Wie berechne ich meinen Stundenlohn aus dem Gehalt?",
    a: "Stundenlohn = Monatsgehalt × 12 ÷ (Wochenstunden × 52). Bei 3.500 € Brutto und einer 40-Stunden-Woche sind das 3.500 × 12 ÷ 2.080 = 20,19 € pro Stunde. Stellen Sie den Rechner oben auf „Gehalt → Stundenlohn“, um Brutto- und Netto-Stundenlohn direkt zu sehen.",
  },
  {
    q: "Was ist der Unterschied zwischen Stundenlohn und Stundengehalt?",
    a: "Die Begriffe meinen dasselbe: den Betrag, den Sie pro geleisteter Arbeitsstunde verdienen. „Stundenlohn“ ist im gewerblichen Bereich üblich, „Stundengehalt“ wird häufiger verwendet, wenn ein festes Monatsgehalt auf die Stunde heruntergerechnet wird.",
  },
  {
    q: "Wie viele Arbeitsstunden hat ein Monat?",
    a: "Rechnerisch hat ein Monat bei einer 40-Stunden-Woche rund 173,33 Stunden (40 × 52 ÷ 12). Bei 38,5 Stunden sind es 166,83, bei 35 Stunden 151,67 und bei 30 Stunden 130 Stunden. Der Wert ist ein Durchschnitt über das Jahr — einzelne Monate haben je nach Kalender mehr oder weniger Arbeitstage.",
  },
];
