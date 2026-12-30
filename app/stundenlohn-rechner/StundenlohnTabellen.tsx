import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, eur2, netto } from "@/data/tool-content-shared";
import { MINDESTLOHN, NETTO_2027 } from "@/lib/config2027";

const monatsstunden = (wochenstunden: number) => (wochenstunden * 52) / 12;
const std = (n: number, d = 2) => n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });

const LOEHNE = [MINDESTLOHN[2027], 15, 16, 17, 18, 20, 22, 25, 30, 35, 40];
const WOCHEN = [10, 15, 20, 25, 30, 35, 37.5, 38.5, 39, 40];

/** Vom Server gerenderte Tabellen; alle Netto-Werte aus der Engine. */
export default function StundenlohnTabellen() {
  return (
    <>
      <Abschnitt
        id="stundenlohn-tabelle"
        titel="Stundenlohn in Monatslohn: Tabelle 2027"
        intro={
          <>
            40-Stunden-Woche, also rund 173,33 Stunden im Monat. Netto in Steuerklasse I, kinderlos, ohne Kirchensteuer.
            {" "}{std(MINDESTLOHN[2027])} € ist der{" "}
            <Link href="/mindestlohn" className={linkKlasse}>gesetzliche Mindestlohn ab Januar 2027</Link>.
          </>
        }
      >
        <Tabelle
          kopf={["Stundenlohn", "Brutto / Monat", "Netto / Monat", "Netto / Stunde", "Brutto / Jahr"]}
          minBreite={640}
          zeilen={LOEHNE.map((s) => {
            const b = s * monatsstunden(40);
            const n = netto(b).nettoMonat;
            return [eur2(s), eur2(b), eur2(n), eur2(n / monatsstunden(40)), eur(b * 12)];
          })}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">{NETTO_2027.fussnote}</p>
      </Abschnitt>

      <Abschnitt
        id="stunden-pro-monat"
        titel="Arbeitsstunden pro Monat nach Wochenstunden"
        intro={
          <>
            Stunden im Monat = Wochenstunden × 52 ÷ 12. Rechts der Bruttolohn im Monat bei drei Stundenlöhnen. Wie viele
            Arbeitstage ein einzelner Monat wirklich hat, steht bei den{" "}
            <Link href="/arbeitstage-2027" className={linkKlasse}>Arbeitstagen 2027</Link>.
          </>
        }
      >
        <Tabelle
          kopf={["Stunden / Woche", "Stunden / Monat", "bei 14,60 €", "bei 18 €", "bei 25 €"]}
          minBreite={620}
          zeilen={WOCHEN.map((w) => [
            `${w.toLocaleString("de-DE")} h`,
            `${std(monatsstunden(w))} h`,
            eur2(monatsstunden(w) * 14.6),
            eur2(monatsstunden(w) * 18),
            eur2(monatsstunden(w) * 25),
          ])}
        />
      </Abschnitt>
    </>
  );
}
