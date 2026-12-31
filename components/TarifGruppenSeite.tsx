import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronRight, Landmark } from "lucide-react";
import CalculatorSchema from "@/components/CalculatorSchema";
import ReviewerByline from "@/components/ReviewerByline";
import { Abschnitt, FaqListe, Tabelle, Textblock, linkKlasse } from "@/components/ToolKit";
import { JahresTabelle, TeilzeitTabelle, jahresbrutto, nettoVon, sonderzahlung, teilzeitSatz } from "@/components/TarifTabellen";
import { NETTO_2027 } from "@/lib/config2027";
import { TARIF_SEITEN_STAND, formatDatumDe } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { ZV_QUELLE, type ZvKasse } from "@/lib/zusatzversorgung";
import { tarifGruppe, tarifSlugs, type TarifGruppenDaten, type TarifKey } from "@/lib/tarifGruppen";

/**
 * Seite je Entgeltgruppe für TV-L, TVöD SuE und TVöD Pflege. Die Portale dieses
 * Themas zeigen fast nur Bruttotabellen; hier steht je Stufe das Netto, dazu
 * Jahresgehalt mit Sonderzahlung und Teilzeit.
 */

const BASE = "https://bruttonettocalculator.com";
const eur0 = (n: number) => `${Math.round(n).toLocaleString("de-DE")} €`;
const jahre = (n: number) => (n === 1 ? "einem Jahr" : `${["", "", "zwei", "drei", "vier", "fünf"][n]} Jahren`);

const TITEL: Record<TarifKey, (l: string) => string> = {
  tvl: (l) => `TV-L ${l} Gehalt 2027: Tabelle mit Netto & Teilzeit`,
  sue: (l) => `${l} Gehalt 2027: TVöD SuE Tabelle mit Netto`,
  pflege: (l) => `${l} Gehalt 2027: TVöD Pflege Tabelle mit Netto`,
};

/** TV-L mit VBL West (Pflichtversicherung), TVöD ohne die örtliche Kasse. */
const rechnung = (g: TarifGruppenDaten) => {
  const kasse: ZvKasse = g.tarif === "tvl" ? "west" : "ohne";
  return { kasse, netto: (brutto: number, sk: 1 | 3 = 1) => nettoVon(brutto, sk, kasse) };
};

export function tarifMetadata(tarif: TarifKey, slug: string): Metadata {
  const g = tarifGruppe(tarif, slug);
  if (!g) return {};
  const { netto } = rechnung(g);
  const [min, max] = [g.stufen[0], g.stufen[g.stufen.length - 1]];
  const title = TITEL[tarif](g.label);
  const description =
    `${g.name} 2027: ${eur0(min.brutto)} bis ${eur0(max.brutto)} brutto, netto ${eur0(netto(min.brutto))} bis ${eur0(netto(max.brutto))} ` +
    `in Steuerklasse I. Alle Stufen, Teilzeit und Jahresgehalt.`;
  const url = `${BASE}${g.pfad}`;
  const kurz = g.label.toLowerCase().replace(/\s/g, "");
  return {
    title,
    description,
    keywords: [`${g.name.toLowerCase()}`, `${kurz} gehalt`, `${kurz} netto`, `${kurz} gehalt 2027`],
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", locale: "de_DE", siteName: "BruttoNettoCalculator.com", images: [pageImageUrl(g.pfad)] },
  };
}

function fragen(g: TarifGruppenDaten) {
  const { netto, kasse } = rechnung(g);
  const tvl = g.tarif === "tvl";
  const min = g.stufen[0];
  const max = g.stufen[g.stufen.length - 1];
  const mitte = g.stufen.find((s) => s.stufe === 3)!;
  const jsz = sonderzahlung(mitte.brutto, g.jsz, kasse);
  return [
    {
      q: `Wie viel verdient man in ${g.name} 2027?`,
      a: `${formatEUR(min.brutto)} brutto im Monat in Stufe ${min.stufe} bis ${formatEUR(max.brutto)} in Stufe ${max.stufe}, jeweils in Vollzeit${g.tarif === "tvl" ? " ab März 2027" : ""}. Das Jahresbrutto liegt mit Jahressonderzahlung zwischen ${eur0(jahresbrutto(min, g.jsz))} und ${eur0(jahresbrutto(max, g.jsz))}.`,
    },
    {
      q: `Wie viel netto bleibt in ${g.label}?`,
      a: `In Steuerklasse I rund ${eur0(netto(min.brutto))} in Stufe ${min.stufe}, ${eur0(netto(mitte.brutto))} in Stufe 3 und ${eur0(netto(max.brutto))} in Stufe ${max.stufe}. In Steuerklasse III sind es in Stufe 3 rund ${eur0(netto(mitte.brutto, 3))}. Gerechnet ist für Kinderlose ohne Kirchensteuer${tvl ? ", nach Abzug des VBL-Eigenanteils von 1,81 % (VBL West)" : ", vor dem Eigenanteil zur örtlichen Zusatzversorgungskasse"}.`,
    },
    {
      q: `Was verdient man in ${g.label} in Teilzeit?`,
      a: `${teilzeitSatz(mitte, 50, kasse)}. ${teilzeitSatz(mitte, 75, kasse)}. Netto sinkt weniger stark als brutto, weil bei kleinerem Gehalt weniger Lohnsteuer anfällt.`,
    },
    {
      q: `Wie hoch ist die Jahressonderzahlung in ${g.label}?`,
      a: `${g.jsz.toLocaleString("de-DE")} % des Durchschnittsgehalts von Juli bis September, ausgezahlt im November. In Stufe 3 sind das ${formatEUR(jsz.brutto)} brutto und rund ${eur0(jsz.netto)} netto in Steuerklasse I.`,
    },
    ...(g.zulage
      ? [
          {
            q: `Wie hoch ist die ${g.zulage.name} in ${g.label}?`,
            a: `${formatEUR(g.zulage.betrag)} brutto im Monat zusätzlich zum Tabellenentgelt. In Stufe 3 bleiben davon in Steuerklasse I rund ${eur0(netto(mitte.brutto + g.zulage.betrag) - netto(mitte.brutto))} netto. ${g.zulage.hinweis}`,
          },
        ]
      : []),
    {
      q: `Wann steigt das Gehalt in ${g.label} wieder?`,
      a: g.gueltig,
    },
  ];
}

export default function TarifGruppenSeite({ g }: { g: TarifGruppenDaten }) {
  const min = g.stufen[0];
  const max = g.stufen[g.stufen.length - 1];
  const mitte = g.stufen.find((s) => s.stufe === 3)!;
  const faqs = fragen(g);
  const { netto, kasse } = rechnung(g);
  const tvl = g.tarif === "tvl";
  const z = g.zulage;

  const kopf = tvl
    ? ["Stufe", "Brutto ab März", "Netto Klasse I", "Netto Klasse III", "Brutto Jan./Feb.", "Netto Jan./Feb. (I)"]
    : ["Stufe", "Brutto / Monat", "Netto Klasse I", "Netto Klasse III", ...(z ? [`mit ${z.name}`, "Netto (I) mit Zulage"] : [])];
  const zeilen = g.stufen.map((s) => [
    `Stufe ${s.stufe}`,
    formatEUR(s.brutto),
    formatEUR(netto(s.brutto)),
    formatEUR(netto(s.brutto, 3)),
    ...(tvl ? [formatEUR(s.bruttoBisher!), formatEUR(netto(s.bruttoBisher!))] : []),
    ...(z ? [formatEUR(s.brutto + z.betrag), formatEUR(netto(s.brutto + z.betrag))] : []),
  ]);

  const slugs = tarifSlugs(g.tarif);
  const i = slugs.indexOf(g.slug);
  const nachbarn = [slugs[i - 1], slugs[i + 1]].filter(Boolean).map((s) => tarifGruppe(g.tarif, s)!);

  const hoeher = slugs[i + 1] ? tarifGruppe(g.tarif, slugs[i + 1])! : undefined;
  const naechste = hoeher && { g: hoeher, brutto: hoeher.stufen.find((s) => s.stufe === 3)!.brutto };

  let summe = 0;
  const aufstieg = g.stufen.slice(1).map((s, k) => {
    const vorher = g.stufen[k];
    summe += g.laufzeit[vorher.stufe - 1];
    return [
      `Stufe ${vorher.stufe} → ${s.stufe}`,
      `nach ${jahre(g.laufzeit[vorher.stufe - 1])}`,
      `${summe}`,
      `+${formatEUR(s.brutto - vorher.brutto)}`,
      `+${formatEUR(netto(s.brutto) - netto(vorher.brutto))}`,
    ];
  });

  const v = g.vergleich;
  const vergleichZeilen = v
    ? g.stufen
        .filter((s) => v.stufen[s.stufe - 1] != null)
        .map((s) => {
          const t = v.stufen[s.stufe - 1]!;
          const d = nettoVon(s.brutto) - nettoVon(t);
          return [`Stufe ${s.stufe}`, formatEUR(s.brutto), formatEUR(t), `${d >= 0 ? "+" : "−"}${formatEUR(Math.abs(d))}`];
        })
    : [];

  return (
    <>
      <CalculatorSchema
        name={`${g.name} 2027`}
        url={`${BASE}${g.pfad}`}
        breadcrumbLabel={g.name}
        description={`Gehalt in ${g.name} 2027: Brutto und Netto je Stufe.`}
        dateModified={TARIF_SEITEN_STAND}
        faqs={faqs}
      />
      <div className="max-w-6xl mx-auto px-5 pt-8 pb-4">
        <nav aria-label="Brotkrumen" className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-6 flex-wrap">
          <Link href="/" className="hover:text-[#16181D]">Startseite</Link>
          <ChevronRight size={14} />
          <Link href={g.hub.href} className="hover:text-[#16181D]">{g.hub.label}</Link>
          <ChevronRight size={14} />
          <span className="text-[#16181D] font-medium">{g.label}</span>
        </nav>
        <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E60A1C]/10 border border-[#E60A1C]/25 text-[#E60A1C] text-xs font-bold mb-4">
          <Landmark size={14} /> {tvl ? "Tarifvertrag der Länder" : "TVöD Kommunen (VKA)"}
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#16181D] tracking-tight leading-tight mb-4">
          {g.name} 2027: Gehalt <span className="text-gradient-accent">brutto und netto</span>
        </h1>
        <p className="text-base sm:text-xl text-black/75 max-w-4xl leading-relaxed">
          In {g.label} verdienen Sie 2027 zwischen <strong className="text-[#16181D]">{formatEUR(min.brutto)}</strong> und{" "}
          <strong className="text-[#16181D]">{formatEUR(max.brutto)}</strong> brutto im Monat{tvl ? " (ab März)" : ""}. In Steuerklasse I
          bleiben davon rund {eur0(netto(min.brutto))} bis {eur0(netto(max.brutto))} netto.
          {z ? ` Dazu kommt die ${z.name} von ${formatEUR(z.betrag)} brutto.` : ""}
        </p>
        <p className="mt-3 text-sm sm:text-base text-black/60 max-w-4xl">{g.wer} Das ist eine Orientierung, entscheidend ist die Eingruppierung im Arbeitsvertrag.</p>
        <div className="mt-4"><ReviewerByline updatedDisplay={formatDatumDe(TARIF_SEITEN_STAND)} /></div>
      </div>

      <Abschnitt id="tabelle" titel={`${g.name}: Tabelle 2027 mit Netto`} intro={`Monatsbeträge in Vollzeit für Kinderlose ohne Kirchensteuer, netto ${tvl ? "nach Abzug der VBL West (1,81 %)" : "ohne Zusatzversorgung"}. ${g.gueltig}`}>
        <Tabelle minBreite={760} kopf={kopf} zeilen={zeilen} />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          {NETTO_2027.fussnote}{" "}
          {tvl ? (
            <>
              VBL-Sätze: <a href={ZV_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{ZV_QUELLE.titel}</a>.
              Bei der VBL Ost sind es 4,25 %, davon gehen aber weder Steuern noch Sozialabgaben ab.{" "}
            </>
          ) : (
            "Der Eigenanteil zur Zusatzversorgung ist nicht abgezogen, er hängt von der Kasse Ihres Arbeitgebers ab. "
          )}
          Mit Ihrer Steuerklasse, Kinderzahl und Krankenkasse rechnet der{" "}
          <Link href="/" className={linkKlasse}>Brutto-Netto-Rechner</Link>
          {tvl || g.tarif === "pflege" ? (
            <>, mit Stufe und Teilzeit der <Link href={g.hub.href} className={linkKlasse}>{tvl ? "TV-L-Rechner" : "TVöD-Pflege-Rechner"}</Link></>
          ) : null}
          .
        </p>
      </Abschnitt>

      <Abschnitt
        id="teilzeit"
        titel={`${g.label} in Teilzeit: So viel bleibt netto`}
        intro={`Netto im Monat in Steuerklasse I nach Arbeitszeit${tvl ? ", mit der Tabelle ab März 2027" : ""}. Beispiel: ${teilzeitSatz(min, 65, kasse)}.`}
      >
        <TeilzeitTabelle stufen={g.stufen} kasse={kasse} />
      </Abschnitt>

      <Abschnitt
        id="jahr"
        titel={`${g.label}: Jahresgehalt mit Sonderzahlung`}
        intro={`Zwölf Monatsgehälter und die Jahressonderzahlung von ${g.jsz.toLocaleString("de-DE")} % im November${tvl ? ". Januar und Februar sind mit der alten, die übrigen Monate mit der neuen Tabelle gerechnet" : ", solange die heutige Tabelle gilt"}. Ohne Zulagen.`}
      >
        <JahresTabelle stufen={g.stufen} jsz={g.jsz} kasse={kasse} />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Netto in Steuerklasse I. Andere Steuerklassen zeigt der{" "}
          <Link href="/jahressonderzahlung-rechner" className={linkKlasse}>Jahressonderzahlung-Rechner</Link>.
        </p>
      </Abschnitt>

      <Abschnitt id="stufen" titel={`Stufenaufstieg in ${g.label}`} intro={`Von Stufe ${min.stufe} bis Stufe ${max.stufe} dauert es ${summe} Jahre beim selben Arbeitgeber. Einschlägige Berufserfahrung kann bei der Einstellung angerechnet werden.`}>
        <Tabelle minBreite={620} kopf={["Aufstieg", "Wann", "Jahre insgesamt", "Mehr brutto", "Mehr netto (I)"]} zeilen={aufstieg} />
      </Abschnitt>

      {v && vergleichZeilen.length > 0 && (
        <Abschnitt
          id="vergleich"
          titel={`${g.name} oder ${v.name}: Wer zahlt mehr?`}
          intro={`TV-L ab März 2027 gegen die TVöD-Tabelle vom 1. Mai 2026. Im TVöD wird ab April 2027 neu verhandelt. Das Netto ist hier auf beiden Seiten ohne Zusatzversorgung gerechnet, weil die Kassen der Kommunen verschiedene Sätze haben.`}
        >
          <Tabelle minBreite={600} kopf={["Stufe", "TV-L brutto", "TVöD brutto", "TV-L netto im Vergleich"]} zeilen={vergleichZeilen} />
          <p className="mt-3 text-xs sm:text-sm text-black/55">
            Alle Stufen der kommunalen Tabelle: <Link href={v.href} className={linkKlasse}>{v.name}</Link>. Dazu kommt der Unterschied bei der
            Jahressonderzahlung: {g.jsz.toLocaleString("de-DE")} % im TV-L, 85 % bei den Kommunen.
          </p>
        </Abschnitt>
      )}

      <Textblock titel="Andere Gruppen">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 not-prose">
          {nachbarn.map((n) => (
            <Link key={n.slug} href={n.pfad} className="group flex items-center justify-between gap-3 bg-white border border-black/[0.08] rounded-2xl p-4 hover:border-[#E60A1C]/40">
              <span>
                <span className="block font-bold text-[#16181D] group-hover:text-[#E60A1C]">{n.name}</span>
                <span className="block text-xs text-black/55 mt-0.5">
                  {formatEUR(n.stufen[0].brutto)} bis {formatEUR(n.stufen[n.stufen.length - 1].brutto)} brutto
                </span>
              </span>
              <ArrowRight size={16} className="text-black/30 group-hover:text-[#E60A1C] flex-shrink-0" />
            </Link>
          ))}
        </div>
        <p>
          {naechste && (
            <>
              In Stufe 3 bringt {naechste.g.label} gegenüber {g.label} {formatEUR(naechste.brutto - mitte.brutto)} mehr brutto, netto rund{" "}
              {eur0(netto(naechste.brutto) - netto(mitte.brutto))} in Steuerklasse I.{" "}
            </>
          )}
          Alle Gruppen nebeneinander stehen unter <Link href={g.hub.href} className={linkKlasse}>{g.hub.label}</Link>.
        </p>
      </Textblock>

      <FaqListe titel={`Häufige Fragen zu ${g.name}`} faqs={faqs} />
    </>
  );
}
