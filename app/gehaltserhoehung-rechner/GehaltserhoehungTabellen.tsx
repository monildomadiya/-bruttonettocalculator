import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, netto, pct } from "@/data/tool-content-shared";
import type { Steuerklasse } from "@/lib/taxCalculator";

const GEHAELTER = [2500, 3000, 3500, 4000, 4500, 5000, 6000];
const PROZENT = [3, 5, 8, 10];
const NAMEN: Record<Steuerklasse, string> = { 1: "I", 2: "II (ein Kind)", 3: "III", 4: "IV", 5: "V", 6: "VI" };

const plus = (b: number, e: number, sk: Steuerklasse = 1) =>
  netto(b + e, { steuerklasse: sk }).nettoMonat - netto(b, { steuerklasse: sk }).nettoMonat;

export default function GehaltserhoehungTabellen() {
  return (
    <>
      <Abschnitt
        id="prozent-tabelle"
        titel="3, 5, 8 oder 10 Prozent mehr Gehalt: Netto-Plus im Monat"
        intro="So viel mehr kommt 2027 monatlich auf dem Konto an. Steuerklasse I, kinderlos, ohne Kirchensteuer."
      >
        <Tabelle
          kopf={["Brutto bisher", ...PROZENT.map((p) => `+${p} %`)]}
          minBreite={560}
          zeilen={GEHAELTER.map((b) => [eur(b), ...PROZENT.map((p) => `+${eur(plus(b, (b * p) / 100))}`)])}
        />
        <p className="mt-3 text-sm text-black/60">
          Beispiel: 5 % auf 3.500 € sind 175 € brutto mehr, davon bleiben {eur(plus(3500, 175))} netto. Eine Erhöhung unter
          der Inflationsrate ist real ein Minus, auch wenn das Netto steigt.
        </p>
      </Abschnitt>

      <Abschnitt
        id="steuerklassen"
        titel="200 € mehr brutto: Vergleich nach Steuerklasse"
        intro={
          <>
            Ausgangspunkt sind 3.500 € brutto im Monat. In Klasse V und VI ist der Abzug am höchsten, in Klasse III am
            niedrigsten. Ihren persönlichen Satz zeigt der{" "}
            <Link href="/grenzsteuersatz-rechner" className={linkKlasse}>Grenzsteuersatz-Rechner</Link>.
          </>
        }
      >
        <Tabelle
          kopf={["Steuerklasse", "Netto-Plus", "Netto vorher", "Netto nachher", "Anteil netto"]}
          minBreite={600}
          zeilen={([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => {
            const p = plus(3500, 200, sk);
            return [
              NAMEN[sk],
              `+${eur(p)}`,
              eur(netto(3500, { steuerklasse: sk }).nettoMonat),
              eur(netto(3700, { steuerklasse: sk }).nettoMonat),
              pct((p / 200) * 100, 0),
            ];
          })}
        />
      </Abschnitt>
    </>
  );
}
