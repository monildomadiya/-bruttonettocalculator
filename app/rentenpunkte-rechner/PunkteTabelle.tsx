import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, eur2 } from "@/data/tool-content-shared";
import { RENTENWERT } from "./faqs";

const PUNKTE = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60];

export default function PunkteTabelle() {
  return (
    <Abschnitt
      id="rente-nach-punkten"
      titel="Wie viel Rente bei wie vielen Rentenpunkten? Tabelle"
      intro={
        <>
          Bruttorente im Monat mit dem Rentenwert von {eur2(RENTENWERT)}, gültig bis 30. Juni 2027. Rechts die Rente mit
          63 und dem höchsten Abschlag von 14,4 % (<Link href="/renteneintrittsalter-rechner" className={linkKlasse}>Jahrgang 1964 und jünger</Link>).
        </>
      }
    >
      <Tabelle
        kopf={["Rentenpunkte", "Rente / Monat", "Rente / Jahr", "mit 14,4 % Abschlag"]}
        minBreite={540}
        zeilen={PUNKTE.map((p) => [p, eur2(p * RENTENWERT), eur(p * RENTENWERT * 12), eur2(p * RENTENWERT * 0.856)])}
      />
      <p className="mt-3 text-sm text-black/60">
        Davon gehen noch Kranken- und Pflegeversicherung und eventuell Steuern ab. Das Netto rechnet der{" "}
        <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>.
      </p>
    </Abschnitt>
  );
}
