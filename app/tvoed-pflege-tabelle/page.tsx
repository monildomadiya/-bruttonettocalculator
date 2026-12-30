import type { Metadata } from "next";
import Link from "next/link";
import CalculatorSchema from "@/components/CalculatorSchema";
import { nettoVon, sonderzahlung, teilzeitSatz } from "@/components/TarifTabellen";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { GUELTIG_BIS, TARIFRUNDE_2027, URLAUBSTAGE_AB_2027 } from "@/data/tvoed";
import {
  PFLEGEZULAGE,
  PFLEGE_GUELTIG_AB,
  PFLEGE_QUELLE,
  PFLEGE_STAND,
  SCHICHTZULAGE,
  TVOED_P_2026,
  WECHSELSCHICHTZULAGE,
  pflegeJszProzent,
} from "@/data/tvoedPflege";
import { NETTO_2027 } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";
import { tarifPfad } from "@/lib/tarifGruppen";
import { formatEUR } from "@/lib/taxCalculator";
import PflegeRechner from "./PflegeRechner";

const PATH = "/tvoed-pflege-tabelle";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "TVöD Pflege Tabelle 2027: P 5 bis P 16 mit Netto-Rechner";
const DESCRIPTION =
  "TVöD Pflege 2027: Entgelttabelle P 5 bis P 16 mit Netto für alle Stufen, Pflegezulage 141,82 €, Schichtzulagen und Jahressonderzahlung. Mit Rechner.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["tvöd pflege", "tvöd pflege tabelle 2027", "tvöd p tabelle", "tvöd pflege rechner", "p tabelle 2027", "tvöd p8", "pflege gehalt netto"],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const eur0 = (n: number) => `${Math.round(n).toLocaleString("de-DE")} €`;
const zahl = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const gruppe = (slug: string) => TVOED_P_2026.find((g) => g.slug === slug)!;
const wert = (slug: string, stufe: number) => gruppe(slug).stufen[stufe - 1]!;

export default function Page() {
  const p7 = [wert("p7", 2), wert("p7", 3), wert("p7", 6)];
  const p8 = [wert("p8", 2), wert("p8", 6)];
  const p7Jsz = sonderzahlung(p7[1], pflegeJszProzent(7));
  const mitZulagen = (zulagen: number) => nettoVon(p7[1] + zulagen);

  const faqs = [
    {
      q: "Wie viel verdient eine Pflegefachkraft im TVöD 2027?",
      a: `Pflegefachkräfte mit dreijähriger Ausbildung sind meist in P 7 oder P 8. In P 7 sind es ${formatEUR(p7[0])} brutto beim Einstieg (Stufe 2) bis ${formatEUR(p7[2])} in Stufe 6, in P 8 ${formatEUR(p8[0])} bis ${formatEUR(p8[1])}. Dazu kommen ${formatEUR(PFLEGEZULAGE)} Pflegezulage. Netto bleiben in P 7 Stufe 2 mit Pflegezulage rund ${eur0(nettoVon(p7[0] + PFLEGEZULAGE))} (Steuerklasse I, kinderlos).`,
    },
    {
      q: "Wie hoch ist die Pflegezulage im TVöD?",
      a: `Seit dem ${PFLEGE_GUELTIG_AB} ${formatEUR(PFLEGEZULAGE)} brutto im Monat in Vollzeit. Sie steht allen Beschäftigten in P 5 bis P 16 in Krankenhäusern und Pflegeeinrichtungen zu, auch ohne Nacht- oder Schichtdienst. In Teilzeit gibt es sie anteilig.`,
    },
    {
      q: "Wie hoch ist die Wechselschichtzulage in der Pflege?",
      a: `Wer ständig in Wechselschicht arbeitet, bekommt in Krankenhäusern und Pflegeeinrichtungen ${WECHSELSCHICHTZULAGE} € im Monat, bei ständiger Schichtarbeit ${SCHICHTZULAGE} €. Beide Beträge gelten seit dem 1. Juli 2025 und in Teilzeit anteilig.`,
    },
    {
      q: "Wie hoch ist das Weihnachtsgeld in der Pflege im TVöD?",
      a: `Die Jahressonderzahlung beträgt in Krankenhäusern und Pflegeeinrichtungen 90 % in P 5 bis P 8 und 85 % ab P 9. In P 7 Stufe 3 sind das ${formatEUR(p7Jsz.brutto)} brutto und rund ${eur0(p7Jsz.netto)} netto in Steuerklasse I. Sie kommt mit dem Novembergehalt.`,
    },
    {
      q: "Wann steigen die Pflegegehälter im TVöD 2027?",
      a: `Eine Erhöhung für 2027 ist noch nicht vereinbart. Die Tabelle vom ${PFLEGE_GUELTIG_AB} gilt mindestens bis zum ${GUELTIG_BIS} und danach weiter, bis ein neuer Abschluss steht. Die Tarifrunde beginnt am ${TARIFRUNDE_2027[0].datum}.`,
    },
    {
      q: "Warum gibt es in P 7 keine Stufe 1?",
      a: "Ab P 7 beginnt die Tabelle mit Stufe 2, Berufsanfänger starten also direkt dort. In P 7 und P 8 folgt Stufe 3 nach drei Jahren, in den höheren Gruppen nach zwei Jahren.",
    },
  ];

  const tabelle = [...TVOED_P_2026].reverse();

  return (
    <>
      <CalculatorSchema
        name="TVöD Pflege Tabelle 2027"
        url={URL}
        breadcrumbLabel="TVöD Pflege Tabelle"
        description={DESCRIPTION}
        dateModified={pageStand(PATH).iso}
        faqs={faqs}
      />
      <PflegeRechner />

      <Abschnitt
        id="tabelle"
        titel="TVöD Pflege Entgelttabelle 2027 mit Netto"
        intro={`Monatsbrutto in Vollzeit ohne Zulagen, darunter in Grün das Netto in Steuerklasse I (kinderlos, ohne Kirchensteuer). Die Tabelle vom ${PFLEGE_GUELTIG_AB} gilt 2027 weiter.`}
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th scope="col" className="py-3 px-4">Gruppe</th>
                {[1, 2, 3, 4, 5, 6].map((s) => <th key={s} scope="col" className="py-3 px-4 text-right">Stufe {s}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {tabelle.map((g) => {
                const pfad = tarifPfad("pflege", g.slug);
                return (
                  <tr key={g.slug}>
                    <th scope="row" className="py-2.5 px-4 font-semibold whitespace-nowrap text-left">
                      {pfad ? <Link href={pfad} className={linkKlasse}>{g.label}</Link> : g.label}
                    </th>
                    {g.stufen.map((v, i) => (
                      <td key={i} className="py-2.5 px-4 text-right font-mono whitespace-nowrap">
                        {v === null ? "—" : <>{zahl(v)}<span className="block text-xs text-emerald-700">{zahl(nettoVon(v))}</span></>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Beträge in Euro, Stand {PFLEGE_STAND}. Quelle:{" "}
          <a href={PFLEGE_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{PFLEGE_QUELLE.titel}</a>, mit zwei
          weiteren Übersichten abgeglichen. {NETTO_2027.fussnote}
        </p>
      </Abschnitt>

      <Abschnitt
        id="zulagen"
        titel="Mit Pflegezulage und Schichtdienst: Was netto dazukommt"
        intro={`Beispiel P 7 Stufe 3 mit ${formatEUR(p7[1])} Tabellenentgelt, Steuerklasse I. Zulagen sind steuer- und beitragspflichtig, deshalb kommt gut die Hälfte an.`}
      >
        <Tabelle
          minBreite={620}
          kopf={["Zulagen", "Brutto / Monat", "Netto / Monat", "Mehr netto"]}
          zeilen={[
            ["nur Tabellenentgelt", 0],
            ["mit Pflegezulage", PFLEGEZULAGE],
            ["Pflegezulage + Schicht", PFLEGEZULAGE + SCHICHTZULAGE],
            ["Pflegezulage + Wechselschicht", PFLEGEZULAGE + WECHSELSCHICHTZULAGE],
          ].map(([name, z]) => [
            name as string,
            formatEUR(p7[1] + (z as number)),
            formatEUR(mitZulagen(z as number)),
            z ? `+${formatEUR(mitZulagen(z as number) - mitZulagen(0))}` : "—",
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Zuschläge für Nacht-, Sonntags- und Feiertagsarbeit sind dagegen bis zu bestimmten Sätzen steuerfrei. Das rechnet der{" "}
          <Link href="/zuschlaege-rechner" className={linkKlasse}>Zuschläge-Rechner</Link>.
        </p>
      </Abschnitt>

      <Abschnitt
        id="eingruppierung"
        titel="Welche P-Gruppe habe ich?"
        intro="Es zählt die Tätigkeit, nicht nur der Abschluss. Die Übersicht ist eine Orientierung, maßgeblich ist die Eingruppierung im Arbeitsvertrag."
      >
        <Tabelle
          minBreite={680}
          kopf={["Gruppe", "Brutto Einstieg", "Netto Einstieg", "Brutto Stufe 6", "Netto Stufe 6"]}
          zeilen={TVOED_P_2026.filter((g) => g.typisch).map((g) => {
            const start = g.stufen.find((v) => v !== null)!;
            const ende = g.stufen[5]!;
            return [`${g.label}: ${g.typisch!.replace(/\.$/, "")}`, formatEUR(start), formatEUR(nettoVon(start)), formatEUR(ende), formatEUR(nettoVon(ende))];
          })}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          P 10 bis P 16 sind überwiegend Leitungsgruppen. Alle Stufen, Teilzeit und Jahresgehalt:{" "}
          {["p5", "p6", "p7", "p8", "p9"].map((s, i) => (
            <span key={s}>{i > 0 && ", "}<Link href={tarifPfad("pflege", s)!} className={linkKlasse}>{gruppe(s).label}</Link></span>
          ))}.
        </p>
      </Abschnitt>

      <Textblock titel="Teilzeit, Urlaub und Vergleich mit anderen Tarifen">
        <p>
          Viele Pflegekräfte arbeiten in Teilzeit. In P 7 gilt zum Beispiel: {teilzeitSatz({ stufe: 3, brutto: p7[1] }, 75)}, jeweils ohne Zulagen.
          Ihre eigene Stundenzahl rechnet der <Link href="/teilzeitrechner" className={linkKlasse}>Teilzeitrechner</Link>.
        </p>
        <p>
          Ab 2027 stehen Beschäftigten im TVöD {URLAUBSTAGE_AB_2027} Urlaubstage bei einer 5-Tage-Woche zu, einer mehr als 2026.
        </p>
        <p>
          Für Verwaltung und Technik in Kliniken gilt die allgemeine Tabelle im <Link href="/tvoed-rechner" className={linkKlasse}>TVöD-Rechner</Link>, für
          Erzieher und Sozialarbeit die <Link href="/tvoed-sue-tabelle" className={linkKlasse}>TVöD SuE Tabelle</Link>. Unikliniken der Länder zahlen
          nach TV-L mit eigener Pflegetabelle, private und kirchliche Häuser nach eigenen Regeln. Gehälter außerhalb des Tarifs stehen unter{" "}
          <Link href="/brutto-netto/pflege" className={linkKlasse}>Brutto Netto Pflege</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum TVöD Pflege" faqs={faqs} />
    </>
  );
}
