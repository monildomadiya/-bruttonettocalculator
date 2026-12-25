/**
 * bAV: Fördergrenzen 2027 und FAQ — eine Quelle für die sichtbaren Fragen
 * (BavRechner, "use client") und das FAQ-Schema der Seite (Server).
 *
 * § 3 Nr. 63 EStG: steuerfrei bis 8 % der Beitragsbemessungsgrenze RV;
 * § 1 Abs. 1 Satz 1 Nr. 9 SvEV: beitragsfrei bis 4 %; § 1a Abs. 1a BetrAVG:
 * 15 % Arbeitgeberzuschuss.
 */
import { BAV_2026, RECHENGROESSEN_2026, SV_RECHENGROESSEN_2027_ENTWURF as SV27 } from "@/lib/taxCalculator";
import { eur0, eur2, werteNetto } from "@/lib/ratgeberWerte";

const monat = (bbgJahr: number, satz: number) => (bbgJahr * satz) / 12;
export const SV_FREI_MONAT = monat(SV27.rvAlvBbgJahr, BAV_2026.svFreiProzent); // 354 €
export const STEUER_FREI_MONAT = monat(SV27.rvAlvBbgJahr, BAV_2026.steuerFreiProzent); // 708 €
const SV_FREI_2026 = monat(RECHENGROESSEN_2026.rvAlvBbgJahr, BAV_2026.svFreiProzent); // 338 €
const STEUER_FREI_2026 = monat(RECHENGROESSEN_2026.rvAlvBbgJahr, BAV_2026.steuerFreiProzent); // 676 €

/** Netto-Aufwand für 100 € Beitrag bei 3.500 € brutto, Steuerklasse I. */
export const AUFWAND_100 = werteNetto(3500).nettoMonat - werteNetto(3400).nettoMonat;

export const BAV_FAQS = [
  {
    q: "Was ist eine Entgeltumwandlung (bAV)?",
    a: `Bei der Entgeltumwandlung wandeln Sie einen Teil Ihres Bruttogehalts in einen Beitrag zur betrieblichen Altersvorsorge um. Der Teil bleibt in den Grenzen steuer- und beitragsfrei, deshalb sinkt Ihr Netto deutlich weniger als der eingezahlte Betrag. Bei 3.500 € brutto in Steuerklasse I kosten 100 € Beitrag ${eur2(AUFWAND_100)} netto.`,
  },
  {
    q: "Wie viel darf ich 2027 steuer- und abgabenfrei einzahlen?",
    a: `2027 sind Beiträge bis 8 % der Beitragsbemessungsgrenze der Rentenversicherung (${eur0(SV27.rvAlvBbgJahr)}) steuerfrei, das sind ${eur0(STEUER_FREI_MONAT)} im Monat. Sozialabgabenfrei sind 4 %, also ${eur0(SV_FREI_MONAT)} im Monat. 2026 waren es ${eur0(STEUER_FREI_2026)} und ${eur0(SV_FREI_2026)}. Bis ${eur0(SV_FREI_MONAT)} sparen Sie Steuern und Sozialabgaben; in diesem Bereich rechnet der Rechner.`,
  },
  {
    q: "Muss mein Arbeitgeber etwas dazugeben?",
    a: "Ja. Für jede Entgeltumwandlung muss der Arbeitgeber 15 % Zuschuss zahlen, soweit er dadurch Sozialabgaben spart; seit 2022 gilt das auch für ältere Verträge. Auf einen Beitrag von 100 € kommen also in der Regel mindestens 15 € obendrauf. Ein Tarifvertrag kann davon abweichen.",
  },
  {
    q: "Hat die bAV auch Nachteile?",
    a: "Ihr beitragspflichtiges Brutto sinkt, deshalb fallen die gesetzliche Rente und Leistungen wie Kranken- oder Arbeitslosengeld etwas geringer aus. In der Auszahlungsphase sind bAV-Renten steuerpflichtig und kranken- und pflegeversicherungspflichtig. Das schmälert den Vorteil, hebt ihn mit Arbeitgeberzuschuss aber meist nicht auf.",
  },
];
