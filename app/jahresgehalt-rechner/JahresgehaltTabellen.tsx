import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, netto } from "@/data/tool-content-shared";
import { NETTO_2027 } from "@/lib/config2027";

const GEHAELTER = [30000, 35000, 40000, 45000, 50000, 55000, 60000, 70000, 80000, 90000, 100000];
const MONATE = [2500, 3000, 3500, 4000, 4500, 5000, 6000];

export default function JahresgehaltTabellen() {
  return (
    <>
      <Abschnitt
        id="jahresgehalt-steuerklassen"
        titel="Jahresgehalt netto nach Steuerklasse 2027"
        intro={
          <>
            Netto im ganzen Jahr, ohne Kirchensteuer. Steuerklasse IV rechnet monatlich wie Klasse I. Klasse II gilt für
            Alleinerziehende und ist deshalb mit einem Kind gerechnet, alle anderen kinderlos. Welche Klasse für Sie gilt,
            steht unter <Link href="/welche-steuerklasse-bin-ich" className={linkKlasse}>Welche Steuerklasse bin ich?</Link>
          </>
        }
      >
        <Tabelle
          kopf={["Brutto / Jahr", "Klasse I und IV", "Klasse II", "Klasse III", "Klasse V"]}
          minBreite={620}
          zeilen={GEHAELTER.map((b) => [
            eur(b),
            ...([1, 2, 3, 5] as const).map((sk) => eur(netto(b / 12, { steuerklasse: sk }).nettoJahr)),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          {NETTO_2027.fussnote} Wer III oder V wählt, zahlt im Jahr nicht weniger Steuern: Der Unterschied wird mit der
          Steuererklärung ausgeglichen.
        </p>
      </Abschnitt>

      <Abschnitt
        id="monatsgehaelter"
        titel="Monatsgehalt in Jahresgehalt: 12, 13 und 14 Gehälter"
        intro="So viel Bruttojahresgehalt steckt in einem Monatsgehalt, je nachdem, wie viele Gehälter der Arbeitgeber zahlt. Beim Vergleich zweier Angebote zählt immer die Jahressumme."
      >
        <Tabelle
          kopf={["Brutto / Monat", "12 Gehälter", "13 Gehälter", "14 Gehälter", "13. Gehalt entspricht"]}
          minBreite={620}
          zeilen={MONATE.map((m) => [eur(m), eur(m * 12), eur(m * 13), eur(m * 14), `+${eur(m / 12)} / Monat`])}
        />
        <p className="mt-3 text-sm text-black/60">
          Was vom 13. Gehalt im Auszahlungsmonat netto ankommt, rechnet der{" "}
          <Link href="/bonus-steuerrechner" className={linkKlasse}>Bonus-Steuerrechner</Link>.
        </p>
      </Abschnitt>
    </>
  );
}
