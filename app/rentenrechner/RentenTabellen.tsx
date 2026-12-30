import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur } from "@/data/tool-content-shared";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { AKTUELLER_RENTENWERT_2026 as RENTENWERT } from "@/lib/renteNetto";
import { SV_RECHENGROESSEN_2027_ENTWURF as SV_2027 } from "@/lib/taxCalculator";

const JAHRE = [30, 35, 40, 45];
const ZIELE = [1000, 1250, 1500, 1750, 2000, 2500];

/** Nötiges Monatsbrutto für eine Zielrente; über der Beitragsbemessungsgrenze nicht erreichbar. */
function noetigesBrutto(rente: number, jahre: number): string {
  const brutto = ((rente / (RENTENWERT * jahre)) * DURCHSCHNITTSENTGELT_2027) / 12;
  return brutto > SV_2027.rvAlvBbgMonat ? "nicht erreichbar" : eur(brutto);
}

export default function RentenTabellen() {
  return (
    <>
      <Abschnitt
        id="rente-nach-jahren"
        titel="Wie viel Rente bei welchem Gehalt? Tabelle nach Beitragsjahren"
        intro="Monatliche Bruttorente mit den Werten 2027, wenn Ihr Gehalt im Verhältnis zum Durchschnitt über alle Jahre gleich bleibt."
      >
        <Tabelle
          kopf={["Brutto / Monat", ...JAHRE.map((j) => `${j} Jahre`)]}
          minBreite={560}
          zeilen={[2000, 2500, 3000, 3500, 4000, 5000, 6000, SV_2027.rvAlvBbgMonat].map((b) => [
            eur(b),
            ...JAHRE.map((j) => eur(((b * 12) / DURCHSCHNITTSENTGELT_2027) * j * RENTENWERT)),
          ])}
        />
        <p className="mt-3 text-sm text-black/60">
          Mehr als {eur(SV_2027.rvAlvBbgMonat)} im Monat erhöhen die gesetzliche Rente nicht. Was nach Krankenkasse und
          Steuer übrig bleibt, zeigt der{" "}
          <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>, den Abzug bei
          früherem Beginn der <Link href="/rentenabschlag-rechner" className={linkKlasse}>Rentenabschlag-Rechner</Link>.
        </p>
      </Abschnitt>

      <Abschnitt
        id="zielrente"
        titel="Wie viel muss ich verdienen für 1.500 € Rente?"
        intro="Umgekehrt gerechnet: das monatliche Bruttogehalt in heutigen Werten, das Sie im Schnitt brauchen, um diese Bruttorente zu erreichen."
      >
        <Tabelle
          kopf={["Bruttorente", ...JAHRE.map((j) => `${j} Beitragsjahre`)]}
          minBreite={620}
          zeilen={ZIELE.map((z) => [eur(z), ...JAHRE.map((j) => noetigesBrutto(z, j))])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Durchschnittsentgelt {eur(DURCHSCHNITTSENTGELT_2027)} (vorläufig 2027), Rentenwert{" "}
          {RENTENWERT.toLocaleString("de-DE")} € (seit 1. Juli 2026). Kindererziehung, Pflege und Grundrente sind nicht
          eingerechnet.
        </p>
      </Abschnitt>
    </>
  );
}
