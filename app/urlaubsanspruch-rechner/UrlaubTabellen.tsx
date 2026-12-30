import Link from "next/link";
import { Abschnitt, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { teilurlaub } from "@/lib/urlaub";

const JAHRESURLAUB = [20, 24, 25, 28, 30];
const tage = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 2 });

export default function UrlaubTabellen() {
  return (
    <>
      <Abschnitt
        id="anteiliger-urlaub"
        titel="Anteiliger Urlaub nach Monaten: Tabelle"
        intro="So viele Urlaubstage stehen Ihnen für 1 bis 12 volle Monate zu. Ein Zwölftel je Monat, ab einem halben Tag aufgerundet (§ 5 BUrlG)."
      >
        <Tabelle
          kopf={["Volle Monate", ...JAHRESURLAUB.map((j) => `${j} Tage / Jahr`)]}
          minBreite={620}
          zeilen={Array.from({ length: 12 }, (_, i) => [i + 1, ...JAHRESURLAUB.map((j) => tage(teilurlaub(j, i + 1)))])}
        />
        <p className="mt-3 text-sm text-black/60">
          Die Tabelle gilt, wenn Sie in der zweiten Jahreshälfte anfangen, vor Ablauf von sechs Monaten gehen oder bis zum
          30. Juni ausscheiden. Kleinere Bruchteile werden nicht abgerundet, viele Arbeitgeber gewähren sie als Stunden.
          Ist der Urlaub bei Austritt noch offen, wird er ausgezahlt: Den Betrag rechnet der{" "}
          <Link href="/urlaubsabgeltung-rechner" className={linkKlasse}>Urlaubsabgeltung-Rechner</Link>.
        </p>
      </Abschnitt>

      <Textblock titel="Resturlaub 2026: bis wann muss er genommen werden?">
        <p>
          Urlaub gehört in das laufende Kalenderjahr. Konnten Sie ihn aus dringenden betrieblichen oder persönlichen Gründen
          nicht nehmen, etwa wegen Krankheit, geht der Resturlaub 2026 bis zum{" "}
          <strong className="text-[#16181D]">31. März 2027</strong> mit (§ 7 Abs. 3 BUrlG). Viele Arbeits- und Tarifverträge
          erlauben die Übertragung auch ohne besonderen Grund oder länger.
        </p>
        <p>
          Von allein verfällt der gesetzliche Urlaub nicht: Der Arbeitgeber muss Sie vorher konkret auf die offenen Tage und
          den drohenden Verfall hingewiesen haben. Wer den Rest günstig einsetzen will, findet im{" "}
          <Link href="/brueckentage-rechner" className={linkKlasse}>Brückentage-Rechner</Link> die besten Termine und unter{" "}
          <Link href="/kalenderwochen-2027" className={linkKlasse}>Kalenderwochen 2027</Link> die passende KW für den
          Urlaubsantrag.
        </p>
      </Textblock>
    </>
  );
}
