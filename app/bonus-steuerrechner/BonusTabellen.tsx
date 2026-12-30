import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, pct } from "@/data/tool-content-shared";
import { bonusNetto } from "./bonusBeispiel";

const BOENI = [500, 1000, 2000, 3000, 5000, 10000];
const KLASSEN = [1, 3, 4, 5] as const;
const ROEMISCH = { 1: "I", 3: "III", 4: "IV", 5: "V" } as const;

export default function BonusTabellen() {
  return (
    <>
      <Abschnitt
        id="bonus-hoehe"
        titel="Bonus netto nach Höhe und Steuerklasse 2027"
        intro="Netto vom Bonus bei 4.000 € Monatsgehalt, ausgezahlt im Dezember. Kinderlos, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %."
      >
        <Tabelle
          kopf={["Bonus brutto", ...KLASSEN.map((k) => `Klasse ${ROEMISCH[k]}`), "Anteil netto (I)"]}
          minBreite={640}
          zeilen={BOENI.map((b) => [
            eur(b),
            ...KLASSEN.map((k) => eur(bonusNetto(4000, b, k))),
            pct((bonusNetto(4000, b, 1) / b) * 100, 0),
          ])}
        />
        <p className="mt-3 text-sm text-black/60">
          Zu viel abgezogene Lohnsteuer holen Sie über die Steuererklärung zurück, zum Beispiel wenn Sie nicht das ganze Jahr
          gearbeitet haben. Wie viel das sein kann, schätzt der{" "}
          <Link href="/steuerrueckerstattung-rechner" className={linkKlasse}>Steuerrückerstattung-Rechner</Link>.
        </p>
      </Abschnitt>
    </>
  );
}
