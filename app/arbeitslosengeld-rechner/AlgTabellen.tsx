import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur } from "@/data/tool-content-shared";
import { arbeitslosengeldMonat } from "@/lib/arbeitslosengeld";

/** § 147 Abs. 2 SGB III. */
const DAUER: [string, string, string][] = [
  ["12 Monate", "6 Monate", "jedes Alter"],
  ["16 Monate", "8 Monate", "jedes Alter"],
  ["20 Monate", "10 Monate", "jedes Alter"],
  ["24 Monate", "12 Monate", "jedes Alter"],
  ["30 Monate", "15 Monate", "ab 50 Jahren"],
  ["36 Monate", "18 Monate", "ab 55 Jahren"],
  ["48 Monate", "24 Monate", "ab 58 Jahren"],
];

export default function AlgTabellen() {
  return (
    <>
      <Abschnitt
        id="bezugsdauer"
        titel="Wie lange gibt es Arbeitslosengeld? Tabelle nach Alter"
        intro={
          <>
            Es zählen die versicherungspflichtigen Monate der letzten fünf Jahre. Zwischenstufen gibt es nicht: Wer 23 Monate
            hat, bekommt 10 Monate. Quelle:{" "}
            <a href="https://www.gesetze-im-internet.de/sgb_3/__147.html" className={linkKlasse} rel="noopener" target="_blank">§ 147 SGB III</a>.
          </>
        }
      >
        <Tabelle kopf={["Versichert mindestens", "Arbeitslosengeld", "Alter"]} minBreite={460} zeilen={DAUER} />
        <p className="mt-3 text-sm text-black/60">
          Das Alter zählt an dem Tag, an dem der Anspruch entsteht. Bis wann Ihr Arbeitsverhältnis läuft, zeigt der{" "}
          <Link href="/kuendigungsfrist-rechner" className={linkKlasse}>Kündigungsfrist-Rechner</Link>. Endet das Geld,
          kommt als Nächstes die <Link href="/buergergeld-rechner" className={linkKlasse}>Grundsicherungsgeld (früher Bürgergeld)</Link> infrage.
        </p>
      </Abschnitt>

      <Abschnitt
        id="alg-steuerklassen"
        titel="Arbeitslosengeld nach Steuerklasse 2027"
        intro="Monatlicher Betrag ohne Kind (60 %). In Klasse IV ist er so hoch wie in Klasse I. Es zählt die Steuerklasse zu Beginn des Jahres, in dem der Anspruch entsteht."
      >
        <Tabelle
          kopf={["Brutto / Monat", "Klasse I und IV", "Klasse III", "Klasse V", "mit Kind (I und IV)"]}
          minBreite={640}
          zeilen={[2000, 2500, 3000, 3500, 4000, 5000, 6000, 8850].map((b) => [
            eur(b),
            eur(arbeitslosengeldMonat(b, 1).ohneKind),
            eur(arbeitslosengeldMonat(b, 3).ohneKind),
            eur(arbeitslosengeldMonat(b, 5).ohneKind),
            eur(arbeitslosengeldMonat(b, 1).mitKind),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          8.850 € ist die Beitragsbemessungsgrenze 2027; wer mehr verdient hat, bekommt nicht mehr. Näherung, verbindlich
          rechnet die Agentur für Arbeit.
        </p>
      </Abschnitt>
    </>
  );
}
