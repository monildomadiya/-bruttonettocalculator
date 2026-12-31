import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import TvlRechner from "./TvlRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { formatEUR } from "@/lib/taxCalculator";
import { NETTO_2027 } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { ZV_QUELLE, nettoMitZv, zvNetto } from "@/lib/zusatzversorgung";
import { JSZ_TARIFE } from "@/data/jahressonderzahlung";
import {
  TVL_2026,
  TVL_2027,
  TVL_2027_GUELTIG_AB,
  TVL_2027_GUELTIG_BIS,
  TVL_2027_QUELLE,
  TVL_EINIGUNG_URL,
  TVL_GUELTIG_AB,
  TVL_GUELTIG_BIS,
  TVL_QUELLE,
  type TvlGruppe,
} from "@/data/tvl";
import { pageImageUrl } from "@/lib/pageImage";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { tarifPfad } from "@/lib/tarifGruppen";

const PATH = "/tv-l-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "TV-L Rechner 2027: Netto mit VBL, auch für NRW";
const DESCRIPTION =
  "TV-L-Rechner 2027 mit VBL-Abzug: Netto für alle Entgeltgruppen, für Januar und ab 1. März (+2,0 %). Gilt für NRW, Bayern und alle Länder außer Hessen.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["tv-l rechner", "tv-l rechner 2027", "tvl rechner", "tvl rechner 2027", "tvl rechner nrw 2027", "tvl rechner nrw", "tv-l entgelttabelle 2027", "tv-l tabelle 2027", "tv-l netto", "tv-l tabelle"],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

/** Netto nach VBL-Abzug (Abrechnungsverband West), wie auf der Abrechnung. */
const netto = (b: number) => zvNetto(b);
const wert = (tabelle: TvlGruppe[], slug: string, stufe: number) => tabelle.find((g) => g.slug === slug)!.stufen[stufe - 1]!;
const zahl = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function TvlTabelle({ tabelle }: { tabelle: TvlGruppe[] }) {
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[720px]">
        <thead>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
            <th scope="col" className="py-3 px-4">Gruppe</th>
            {[1, 2, 3, 4, 5, 6].map((s) => <th key={s} scope="col" className="py-3 px-4 text-right">Stufe {s}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10 text-sm">
          {tabelle.map((g) => (
            <tr key={g.slug}>
              <th scope="row" className="py-2.5 px-4 font-semibold whitespace-nowrap text-left">
                {tarifPfad("tvl", g.slug) ? <Link href={tarifPfad("tvl", g.slug)!} className="text-[#E60A1C] hover:underline">{g.label}</Link> : g.label}
              </th>
              {g.stufen.map((v, i) => (
                <td key={i} className="py-2.5 px-4 text-right font-mono whitespace-nowrap">
                  {v == null ? "—" : (
                    <>
                      {zahl(v)}
                      <span className="block text-xs text-emerald-700">{zahl(netto(v))}</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const tvlStaffel = JSZ_TARIFE.find((t) => t.key === "tvl")!.staffel;

export default function Page() {
  const e9b3 = wert(TVL_2027, "e9b", 3);
  const e9b3Alt = wert(TVL_2026, "e9b", 3);
  const e13s1 = wert(TVL_2027, "e13", 1);
  const west = nettoMitZv(e9b3, "west");
  const ost = nettoMitZv(e9b3, "ost");
  const ohne = nettoMitZv(e9b3, "ohne");
  const vergleich = [["e5", 3], ["e6", 3], ["e9b", 3], ["e11", 3], ["e13", 3]].map(([slug, stufe]) => {
    const b = wert(TVL_2027, slug as string, stufe as number);
    return { label: `${TVL_2027.find((g) => g.slug === slug)!.label}, Stufe ${stufe}`, b, w: zvNetto(b), o: zvNetto(b, "ost"), n: zvNetto(b, "ohne") };
  });

  const faqs = [
    {
      q: "Wann steigen die Gehälter im TV-L 2027?",
      a: `Zum ${TVL_2027_GUELTIG_AB} um 2,0 %. Bis Ende Februar gilt die Tabelle vom ${TVL_GUELTIG_AB} weiter. In E 9b Stufe 3 steigt das Entgelt von ${formatEUR(e9b3Alt)} auf ${formatEUR(e9b3)}, netto sind das in Steuerklasse I ${formatEUR(netto(e9b3) - netto(e9b3Alt))} mehr im Monat. Der letzte Schritt aus der Tarifeinigung vom 14. Februar 2026 folgt mit 1,0 % zum 1. Januar 2028.`,
    },
    {
      q: "Wie viel verdient man im TV-L 2027?",
      a: `Ab ${TVL_2027_GUELTIG_AB} zwischen ${formatEUR(wert(TVL_2027, "e1", 2))} (E 1, Stufe 2) und ${formatEUR(wert(TVL_2027, "e15ue", 5))} (E 15Ü, Stufe 5) brutto im Monat. Beispiel E 9b Stufe 3: ${formatEUR(e9b3)} brutto, in Steuerklasse I rund ${formatEUR(netto(e9b3))} netto. Einstieg mit Master (E 13 Stufe 1): ${formatEUR(e13s1)} brutto, rund ${formatEUR(netto(e13s1))} netto.`,
    },
    {
      q: "Gibt es einen eigenen TV-L-Rechner für NRW?",
      a: `Nein, das ist nicht nötig. Der TV-L gilt in Nordrhein-Westfalen mit derselben Entgelttabelle wie in Bayern, Baden-Württemberg oder Niedersachsen. In NRW gehört die Betriebsrente zum VBL-Abrechnungsverband West, das ist hier voreingestellt. E 9b Stufe 3 ergibt ab ${TVL_2027_GUELTIG_AB} brutto ${formatEUR(e9b3)} und in Steuerklasse I rund ${formatEUR(west.netto)} netto.`,
    },
    {
      q: "Wie viel wird im TV-L für die VBL abgezogen?",
      a: `Im Westen 1,81 % und im Osten 4,25 % vom Bruttoentgelt. In E 9b Stufe 3 sind das ${formatEUR(west.eigenanteil)} oder ${formatEUR(ost.eigenanteil)} im Monat. Im Westen kommen Sozialabgaben auf einen Teil der Arbeitgeberumlage dazu, deshalb sinkt das Netto um ${formatEUR(ohne.netto - west.netto)}. Im Osten ist der Beitrag steuer- und abgabenfrei und kostet netto ${formatEUR(ohne.netto - ost.netto)}.`,
    },
    {
      q: "Wie hoch ist die Jahressonderzahlung im TV-L?",
      a: `${tvlStaffel.map((s) => `${s.prozent.toLocaleString("de-DE")} % (${s.label.replace("Entgeltgruppen ", "E ")})`).join(", ")} des Durchschnittsentgelts Juli bis September, ausgezahlt mit dem Novembergehalt. Die Sätze gelten seit 2022 bundesweit einheitlich; die Einigung 2026 hat sie nicht geändert.`,
    },
    {
      q: "Für wen gilt der TV-L?",
      a: "Für Tarifbeschäftigte der Bundesländer — etwa an Landesbehörden, Universitäten, Unikliniken und in vielen Ländern an Schulen (angestellte Lehrkräfte). Hessen hat mit dem TV-H einen eigenen Tarifvertrag. Für Beschäftigte von Bund und Kommunen gilt der TVöD, für Beamte die Besoldung.",
    },
    {
      q: "Wie lange dauert es bis zur nächsten Stufe?",
      a: "In der Regel ein Jahr in Stufe 1, zwei Jahre in Stufe 2, drei Jahre in Stufe 3, vier Jahre in Stufe 4 und fünf Jahre in Stufe 5 (§ 16 TV-L). Bei Einstellung mit einschlägiger Berufserfahrung kann direkt eine höhere Stufe zugeordnet werden.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="TV-L-Rechner 2027"
        url={URL}
        breadcrumbLabel="TV-L-Rechner"
        description={DESCRIPTION}
        dateModified={pageStand(PATH).iso}
        faqs={faqs}
      />
      <TvlRechner />

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          TV-L Entgelttabelle 2027 mit Netto (ab 1. März)
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Monatsbrutto in Vollzeit, gültig vom {TVL_2027_GUELTIG_AB} bis {TVL_2027_GUELTIG_BIS}. In Grün darunter das Netto in
          Steuerklasse I nach Abzug der VBL (West, 1,81 %), kinderlos ab 23, ohne Kirchensteuer, Zusatzbeitrag 2,9 %. Ein Klick auf die Gruppe zeigt Steuerklasse III,
          Teilzeit und Jahresgehalt.
        </p>
        <TvlTabelle tabelle={TVL_2027} />
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          TV-L Tabelle für Januar und Februar 2027
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Bis {TVL_GUELTIG_BIS} gilt die Entgelttabelle vom {TVL_GUELTIG_AB}. Netto in Grün, gerechnet wie oben.
        </p>
        <TvlTabelle tabelle={TVL_2026} />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quellen:{" "}
          <a href={TVL_2027_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{TVL_2027_QUELLE.titel}</a>
          ;{" "}
          <a href={TVL_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{TVL_QUELLE.titel}</a>
          ; Erhöhungsschritte laut{" "}
          <a href={TVL_EINIGUNG_URL} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Tarifeinigung der Länder vom 14.02.2026</a>.
          Nicht enthalten: E 13Ü mit den Stufen 4a/4b sowie die Pflege- und S-Tabellen. {NETTO_2027.fussnote}
        </p>
      </section>

      <Abschnitt
        id="vbl"
        titel="TV-L Netto mit VBL: West und Ost im Vergleich"
        intro={`Monatsnetto in Steuerklasse I ab ${TVL_2027_GUELTIG_AB}. Allgemeine Brutto-Netto-Rechner lassen die Betriebsrente weg und zeigen das Netto in der letzten Spalte; auf der Abrechnung steht weniger.`}
      >
        <Tabelle
          minBreite={640}
          kopf={["Gruppe", "Brutto", "Netto VBL West", "Netto VBL Ost", "Netto ohne VBL"]}
          zeilen={vergleich.map((z) => [z.label, formatEUR(z.b), formatEUR(z.w), formatEUR(z.o), formatEUR(z.n)])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          West: 1,81 % Eigenanteil aus dem Netto. Ost: 4,25 % steuer- und sozialabgabenfrei. Hamburg und das Saarland haben eigene
          Kassen. Sätze 2027:{" "}
          <a href={ZV_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{ZV_QUELLE.titel}</a>.
        </p>
      </Abschnitt>

      <Abschnitt titel="TV-L in NRW, Bayern und den anderen Ländern">
        <p className="text-sm sm:text-base text-black/70 max-w-4xl leading-relaxed">
          Die Tabelle ist in 15 Bundesländern gleich, von Nordrhein-Westfalen über Bayern und Berlin bis Sachsen. Nur Hessen
          zahlt nach dem eigenen TV-H. Ob in NRW oder in Thüringen gearbeitet wird, ändert also das Brutto nicht, wohl aber den Abzug
          für die Betriebsrente und die Kirchensteuer. Wer bei einer Stadt oder einem Landkreis angestellt ist, rechnet mit dem{" "}
          <Link href="/tvoed-rechner" className={linkKlasse}>TVöD-Rechner</Link>.
        </p>
      </Abschnitt>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">TV-L, TVöD oder Beamte?</h2>
          <p>
            Der TV-L gilt bei den Ländern, der TVöD bei Bund und Kommunen — mit eigenen Tabellen und eigenen
            Sonderzahlungen. Im Vergleich zum{" "}
            <Link href="/tvoed-rechner" className="text-[#E60A1C] font-semibold hover:underline">TVöD-Rechner</Link> fällt
            vor allem die Jahressonderzahlung in den oberen Gruppen niedriger aus (E 14–15: 32,53 % gegenüber 85 % bei
            den Kommunen). Was davon im November netto ankommt, zeigt der{" "}
            <Link href="/jahressonderzahlung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Jahressonderzahlung-Rechner</Link>.
          </p>
          <p>
            Wer verbeamtet ist, zahlt keine Sozialabgaben und bekommt Besoldung statt Tabellenentgelt. Das Netto rechnet
            der{" "}
            <Link href="/brutto-netto-rechner-beamte" className="text-[#E60A1C] font-semibold hover:underline">Beamten-Rechner</Link>.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zum TV-L</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">{faq.a}</div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
