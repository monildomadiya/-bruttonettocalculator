import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { schutzfristen } from "@/lib/mutterschutz";

const d = (x: Date) =>
  `${String(x.getDate()).padStart(2, "0")}.${String(x.getMonth() + 1).padStart(2, "0")}.${x.getFullYear()}`;

/** Je Monat 2027 der 1. und der 15. als errechneter Termin. */
const TERMINE = Array.from({ length: 12 }, (_, m) => [1, 15].map((t) => new Date(2027, m, t))).flat();

export default function FristenTabelle() {
  return (
    <Abschnitt
      id="fristen-2027"
      titel="Mutterschutz 2027: Beginn und Ende nach Geburtstermin"
      intro="Errechneter Entbindungstermin am 1. oder 15. eines Monats. Liegt Ihr Termin dazwischen, verschieben sich alle Daten um dieselbe Zahl von Tagen."
    >
      <Tabelle
        kopf={["Termin", "Mutterschutz ab", "Ende (8 Wochen)", "Ende (12 Wochen)"]}
        minBreite={560}
        zeilen={TERMINE.map((t) => {
          const f = schutzfristen(t, false);
          return [d(t), d(f.beginn), d(f.ende), d(schutzfristen(t, true).ende)];
        })}
      />
      <p className="mt-3 text-sm text-black/60">
        Zwölf Wochen gelten bei Früh- und Mehrlingsgeburten. Kommt das Kind früher als errechnet, werden die Tage, die vor der
        Geburt fehlen, hinten angehängt. Bis zum Ende der Schutzfrist und vier Monate nach der Entbindung besteht{" "}
        <Link href="/kuendigungsfrist-rechner" className={linkKlasse}>Kündigungsschutz</Link> (§ 17 MuSchG).
      </p>
    </Abschnitt>
  );
}
