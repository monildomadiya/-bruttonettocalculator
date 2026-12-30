import { Tabelle } from "@/components/ToolKit";
import { formatEUR } from "@/lib/taxCalculator";
import { nettoEinmalzahlung } from "@/lib/einmalzahlung";
import { werteNetto } from "@/lib/ratgeberWerte";
import type { TarifStufe } from "@/lib/tarifGruppen";

/**
 * Tabellen, die jede Seite einer Entgeltgruppe zeigt (TVöD, TV-L, SuE, Pflege).
 * Server-Komponenten: Die Engine läuft beim Build, nicht im Browser.
 */

const eur0 = (n: number) => `${Math.round(n).toLocaleString("de-DE")} €`;
export const TEILZEIT_STUFEN = [50, 65, 75, 80, 90] as const;

export const nettoVon = (brutto: number, steuerklasse: 1 | 3 = 1) => werteNetto(brutto, 2027, { steuerklasse }).nettoMonat;

export function sonderzahlung(brutto: number, prozent: number) {
  const einmal = brutto * (prozent / 100);
  const r = nettoEinmalzahlung({ jahr: 2027, bruttoMonat: brutto, einmal, steuerklasse: 1, kirche: false, kinderlosUeber23: true, auszahlungsMonat: 11 });
  return { brutto: einmal, netto: r.netto };
}

/** Jahresbrutto mit Sonderzahlung; im TV-L zwei Monate alte, zehn Monate neue Tabelle. */
export const jahresbrutto = (s: TarifStufe, prozent: number) =>
  (s.bruttoBisher ?? s.brutto) * 2 + s.brutto * 10 + s.brutto * (prozent / 100);

export function JahresTabelle({ stufen, jsz }: { stufen: TarifStufe[]; jsz: number }) {
  return (
    <Tabelle
      minBreite={600}
      kopf={["Stufe", "Jahresbrutto 2027", "davon Sonderzahlung", "Sonderzahlung netto"]}
      zeilen={stufen.map((s) => {
        const e = sonderzahlung(s.brutto, jsz);
        return [`Stufe ${s.stufe}`, eur0(jahresbrutto(s, jsz)), eur0(e.brutto), eur0(e.netto)];
      })}
    />
  );
}

export function TeilzeitTabelle({ stufen }: { stufen: TarifStufe[] }) {
  return (
    <Tabelle
      minBreite={640}
      kopf={["Stufe", ...TEILZEIT_STUFEN.map((p) => `${p} %`)]}
      zeilen={stufen.map((s) => [`Stufe ${s.stufe}`, ...TEILZEIT_STUFEN.map((p) => eur0(nettoVon(s.brutto * (p / 100))))])}
    />
  );
}

/** Beispiel für den Text zur Teilzeittabelle. */
export function teilzeitSatz(s: TarifStufe, prozent: number): string {
  const b = Math.round(s.brutto * prozent) / 100;
  return `${prozent} % in Stufe ${s.stufe} sind ${formatEUR(b)} brutto und rund ${eur0(nettoVon(b))} netto`;
}
