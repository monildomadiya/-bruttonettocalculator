import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, netto } from "@/data/tool-content-shared";

const SOLL = 3000;
const AUSFALL = [10, 20, 30, 40, 60, 80, 100];

/** Wie der Rechner: 60 bzw. 67 % der Differenz aus Netto (Soll) und Netto (Ist). */
const kug = (soll: number, ausfall: number, satz: number) => {
  const voll = netto(soll).nettoMonat;
  const ist = netto(soll * (1 - ausfall / 100)).nettoMonat;
  const k = Math.max(0, voll - ist) * satz;
  return { voll, ist, k, gesamt: ist + k };
};

export default function KugTabellen() {
  return (
    <>
      <Abschnitt
        id="arbeitsausfall"
        titel="Kurzarbeitergeld nach Arbeitsausfall: Tabelle bei 3.000 € brutto"
        intro={`Steuerklasse I, ohne Kirchensteuer, Werte 2027. Ohne Kurzarbeit bleiben ${eur(netto(SOLL).nettoMonat)} netto im Monat.`}
      >
        <Tabelle
          kopf={["Arbeitsausfall", "Gesamt netto (60 %)", "Netto vom Lohn", "KUG 60 %", "Gesamt netto (67 %)"]}
          minBreite={660}
          zeilen={AUSFALL.map((a) => {
            const r = kug(SOLL, a, 0.6);
            return [`${a} %`, eur(r.gesamt), eur(r.ist), eur(r.k), eur(kug(SOLL, a, 0.67).gesamt)];
          })}
        />
        <p className="mt-3 text-sm text-black/60">
          100 % Ausfall heißt „Kurzarbeit null“: Es gibt keinen Lohn mehr, nur das Kurzarbeitergeld. 67 % gelten mit
          mindestens einem Kind.
        </p>
      </Abschnitt>

      <Abschnitt
        id="kurzarbeit-null"
        titel="Kurzarbeit null: So viel Kurzarbeitergeld gibt es nach Gehalt"
        intro={
          <>
            Der Betrag entspricht 60 % oder 67 % des bisherigen Nettos. Fällt die Stelle später ganz weg, gilt der{" "}
            <Link href="/arbeitslosengeld-rechner" className={linkKlasse}>Arbeitslosengeld-Rechner</Link>; dabei zählt
            das Entgelt, das Sie ohne Kurzarbeit bekommen hätten (§ 151 Abs. 3 SGB III).
          </>
        }
      >
        <Tabelle
          kopf={["Brutto / Monat", "KUG 60 %", "KUG 67 %", "Netto ohne Kurzarbeit"]}
          minBreite={540}
          zeilen={[2000, 2500, 3000, 3500, 4000, 5000].map((b) => [
            eur(b), eur(kug(b, 100, 0.6).k), eur(kug(b, 100, 0.67).k), eur(netto(b).nettoMonat),
          ])}
        />
      </Abschnitt>
    </>
  );
}
