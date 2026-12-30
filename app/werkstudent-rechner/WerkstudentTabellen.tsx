import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, eur2, netto } from "@/data/tool-content-shared";
import { calculateWerkstudentNetto } from "@/lib/taxCalculator";
import { MINIJOB_GRENZE } from "@/lib/config2027";

const STUNDEN = [8, 10, 12, 15, 16, 20];
const LOEHNE = [14.6, 16, 18, 20];
const nettoWs = (b: number) => calculateWerkstudentNetto(b, 2027).netto;

export default function WerkstudentTabellen() {
  return (
    <>
      <Abschnitt
        id="stunden-lohn"
        titel="Werkstudent netto nach Stunden und Stundenlohn 2027"
        intro="Netto im Monat nach Rentenbeitrag und Lohnsteuer in Steuerklasse I (Stunden × 52 ÷ 12). Der eigene Beitrag zur studentischen Kranken- und Pflegeversicherung geht davon noch ab."
      >
        <Tabelle
          kopf={["Stunden / Woche", ...LOEHNE.map((l) => `bei ${l.toLocaleString("de-DE", { minimumFractionDigits: 2 })} €`)]}
          minBreite={580}
          zeilen={STUNDEN.map((h) => [`${h} h`, ...LOEHNE.map((l) => eur2(nettoWs((h * l * 52) / 12)))])}
        />
        <p className="mt-3 text-sm text-black/60">14,60 € ist der Mindestlohn ab Januar 2027. Er gilt auch für Werkstudierende.</p>
      </Abschnitt>

      <Abschnitt
        id="vergleich"
        titel="Werkstudent oder normaler Teilzeitjob: der Unterschied im Netto"
        intro={
          <>
            Links mit Werkstudentenprivileg, daneben derselbe Lohn mit voller Sozialversicherung (bis 2.000 € mit den
            ermäßigten Beiträgen des <Link href="/midijob-rechner" className={linkKlasse}>Midijobs</Link>), jeweils
            Steuerklasse I, kinderlos.
          </>
        }
      >
        <Tabelle
          kopf={["Brutto / Monat", "Werkstudent", "Teilzeit regulär", "Unterschied"]}
          minBreite={540}
          zeilen={[800, 1000, 1265, 1500, 1800].map((b) => {
            const w = Math.round(nettoWs(b));
            const t = Math.round(netto(b).nettoMonat);
            return [eur(b), eur(w), eur(t), `${w >= t ? "+" : "−"}${eur(Math.abs(w - t))}`];
          })}
        />
        <p className="mt-3 text-sm text-black/60">
          Beim regulären Job ist die Krankenversicherung schon bezahlt, als Werkstudent zahlen Sie sie selbst. Bis{" "}
          {eur(MINIJOB_GRENZE[2027])} im Monat ist 2027 auch ein{" "}
          <Link href="/minijob-rechner" className={linkKlasse}>Minijob</Link> möglich, dort können Sie sich zusätzlich vom
          Rentenbeitrag befreien lassen.
        </p>
      </Abschnitt>
    </>
  );
}
