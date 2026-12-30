import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Landmark, Info, ArrowRight } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { NETTO_2027 } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { werteNetto } from "@/lib/ratgeberWerte";
import { TVL_EINIGUNG_URL } from "@/data/tvl";
import {
  TVOED_VKA_2026,
  spanne,
  ENTGELTTABELLE_STAND,
  GUELTIG_AB,
  GUELTIG_BIS,
  TARIFERHOEHUNG_PROZENT,
  JAHRESSONDERZAHLUNG_VKA_PROZENT,
  URLAUBSTAGE_AB_2027,
} from "@/data/tvoed";
import ReviewerByline from "@/components/ReviewerByline";
import Tvoed2027Ausblick from "@/components/Tvoed2027Ausblick";
import TvoedNettoRechner from "./TvoedNettoRechner";
import { pageImageUrl } from "@/lib/pageImage";

/**
 * TVöD-Hub: komplette Entgelttabelle (alle Stufen) mit Netto ab Januar 2027.
 *
 * Zielt auf "tvöd rechner 2027" und "tvöd entgelttabelle 2027". Bis 25.12.2026
 * stand 2027 nur im Titel: Netto und Rechner liefen noch mit 2026, und die
 * Tabelle zeigte je Gruppe nur die unterste und oberste Stufe.
 */

const BASE = "https://bruttonettocalculator.com";
const CANONICAL = `${BASE}/tvoed-rechner`;

export const metadata: Metadata = {
  /*
   * GSC 8.11.–5.12.2026: 13.290 Impressionen, 99 Klicks (0,7 %) auf Pos. 7,6.
   * Gesucht wird fast nur mit Jahreszahl 2027 und dem Wort Rechner:
   * "tvöd rechner 2027" (4.280 Impr., 0,6 %), "tvöd gehaltsrechner 2027" (935),
   * "tvöd vka rechner 2027" (857), "tvöd tabelle 2027 rechner" (501). Der alte
   * Titel begann mit "Entgelttabelle 2026" und beantwortete die Frage nach 2027
   * nicht. Sie ist beantwortbar: Es gibt für 2027 keine neue Tabelle (die
   * Tarifrunde beginnt erst am 9.4.2027), aber ein anderes Netto — wegen
   * Steuerreform und neuer Beitragsbemessungsgrenzen.
   */
  title: "TVöD Rechner 2027: Entgelttabelle, Stufen & Netto (VKA)",
  description:
    `TVöD 2027: Die Entgelttabelle vom ${GUELTIG_AB} gilt weiter, mindestens bis ${GUELTIG_BIS}. Rechner und Tabelle E 1 bis E 15Ü mit Netto ab Januar 2027.`,
  keywords: [
    "tvöd rechner 2027",
    "tvöd gehaltsrechner 2027",
    "tvöd vka rechner 2027",
    "tvöd tabelle 2027",
    "tvöd entgelttabelle 2027",
    "tvöd tabelle 2026",
    "tvöd entgelttabelle 2026",
    "tvöd vka",
    "tvöd netto rechner",
    "tvöd pflege rechner",
    "entgeltgruppe tvöd",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "TVöD Rechner 2027: Entgelttabelle mit Netto",
    description: "Alle TVöD-VKA Entgeltgruppen und Stufen mit dem Netto ab Januar 2027.",
    url: CANONICAL,
    type: "website",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
    images: [pageImageUrl("/tvoed-rechner")],
  },
  twitter: {
    card: "summary",
    title: "TVöD Rechner 2027 mit Netto",
    description: "Alle Gruppen und Stufen, brutto und netto 2027.",
  },
};

const netto = (brutto: number) => werteNetto(brutto).nettoMonat;
const zahl = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TVH_EINIGUNG_URL = "https://innen.hessen.de/sites/innen.hessen.de/files/2026-03/tarifeinigung_2026-03-27.pdf";

export default function TvoedHubPage() {
  const { min, max } = spanne();
  const stand = pageStand("/tvoed-rechner");

  const zeilen = TVOED_VKA_2026.map((g) => ({
    ...g,
    werte: g.stufen.map((brutto) => (brutto === null ? null : { brutto, netto: netto(brutto) })),
  }));
  const quoten = zeilen.flatMap((z) => z.werte).filter((w) => w !== null).map((w) => (w.netto / w.brutto) * 100);
  const e9b3 = TVOED_VKA_2026.find((g) => g.slug === "e9b")!.stufen[2]!;
  const e9b3Vorjahr = werteNetto(e9b3, 2026).nettoMonat;

  const faqs = [
    {
      q: "Welche TVöD-Tabelle gilt im Januar 2027?",
      a: `Die Entgelttabelle vom ${GUELTIG_AB}. Damals sind die Entgelte um ${TARIFERHOEHUNG_PROZENT.toString().replace(".", ",")} % gestiegen, nach 3,0 % (mindestens 110 €) im April 2025. Die Tabelle gilt mindestens bis ${GUELTIG_BIS} und danach weiter, bis Bund, Kommunen und Gewerkschaften einen neuen Abschluss erzielen.`,
    },
    {
      q: "Was ändert sich 2027 beim Netto im TVöD?",
      a: `Bei Kinderlosen steigt der Pflegebeitrag von 2,4 auf 2,7 %. In E 9b Stufe 3 (${formatEUR(e9b3)}) bleiben in Steuerklasse I ab Januar 2027 ${formatEUR(netto(e9b3))} netto, ${formatEUR(e9b3Vorjahr - netto(e9b3))} weniger als 2026. Mit Kind bleibt das Netto bis 5.812,50 € brutto gleich. Darüber fallen wegen der höheren Beitragsbemessungsgrenzen auf einen größeren Teil des Entgelts Beiträge an.`,
    },
    {
      q: "Gibt es 2027 eine Gehaltserhöhung im TVöD?",
      a: `Noch nicht vereinbart. Die laufende Entgeltrunde endet frühestens am ${GUELTIG_BIS}; die Tarifrunde beginnt am 9. April 2027 in Potsdam, weitere Runden folgen am 3./4. Mai und vom 24. bis 26. Mai 2027. Bis zu einem neuen Abschluss gilt die Tabelle vom ${GUELTIG_AB} weiter.`,
    },
    {
      q: "Wie viele Urlaubstage gibt es im TVöD 2027?",
      a: `${URLAUBSTAGE_AB_2027} Tage bei einer 5-Tage-Woche — ab dem Kalenderjahr 2027 ein Tag mehr als bisher. Das wurde im Tarifabschluss vom April 2025 vereinbart.`,
    },
    {
      q: "Wie hoch ist das Weihnachtsgeld im TVöD 2027?",
      a: `Die Jahressonderzahlung beträgt bei den Kommunen seit 2026 einheitlich ${JAHRESSONDERZAHLUNG_VKA_PROZENT} % des Monatsentgelts, ausgezahlt mit dem Novembergehalt. Grundlage ist der Durchschnitt der Monate Juli bis September; ein Teil lässt sich in bis zu drei freie Tage umwandeln.`,
    },
    {
      q: "Was verdient man im TVöD 2027?",
      a: `Die Spanne der TVöD-VKA-Tabelle reicht von ${formatEUR(min)} in der untersten Gruppe und Stufe bis ${formatEUR(max)} in der höchsten. Innerhalb einer Entgeltgruppe steigt das Entgelt mit den Stufen, die sich nach der Zeit ununterbrochener Tätigkeit richten.`,
    },
    {
      q: "Was bleibt vom TVöD-Gehalt netto?",
      a: `In Steuerklasse I zwischen ${Math.round(Math.min(...quoten))} und ${Math.round(Math.max(...quoten))} % des Bruttos, je höher die Gruppe, desto weniger. Die Tabelle auf dieser Seite zeigt das Netto für jede Gruppe und Stufe, gerechnet für Kinderlose ohne Kirchensteuer und mit dem durchschnittlichen Zusatzbeitrag der Krankenkassen. Der Beitrag zur Zusatzversorgung (VBL oder ZVK) geht davon noch ab.`,
    },
    {
      q: "Gilt diese Tabelle für alle im öffentlichen Dienst?",
      a: "Nein. Dies ist der TVöD-VKA für Beschäftigte bei Kommunen und kommunalen Arbeitgebern. Für den Bund gilt der TVöD Bund, für die Länder der TV-L, und der Sozial- und Erziehungsdienst (S-Gruppen) sowie die Pflege (P-Gruppen) haben eigene Tabellen mit abweichenden Beträgen.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: "TVöD-Rechner", item: CANONICAL },
    ],
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": CANONICAL,
    url: CANONICAL,
    name: "TVöD-Rechner 2027",
    inLanguage: "de-DE",
    dateModified: stand.iso,
    isPartOf: { "@id": `${BASE}/#website` },
    publisher: { "@id": `${BASE}/#organization` },
  };

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-6">
          <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
          <ChevronRight size={14} />
          <span className="text-[#16181D] font-medium">TVöD-Rechner</span>
        </nav>

        <header className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E60A1C]/10 border border-[#E60A1C]/25 text-[#E60A1C] text-xs font-bold mb-4">
            <Landmark size={14} />
            TVöD-VKA · Netto ab Januar 2027
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16181D] leading-tight mb-3">
            TVöD-Rechner 2027: Entgelttabelle mit Netto
          </h1>
          <p className="text-base sm:text-lg text-black/70 leading-relaxed max-w-3xl">
            Im Januar 2027 gilt die <strong className="text-[#16181D]">TVöD-Tabelle vom {GUELTIG_AB} unverändert weiter</strong>,
            mindestens bis zum {GUELTIG_BIS}. Eine Erhöhung für 2027 ist noch nicht vereinbart. Der Rechner und die Tabelle zeigen,
            was von E 1 bis E 15Ü ab Januar netto bleibt.
          </p>
          <div className="mt-4">
            <ReviewerByline updatedDisplay={stand.display} />
          </div>
        </header>

        <section data-section="" id="rechner" className="mb-12 scroll-mt-24">
          <TvoedNettoRechner />
        </section>

        <section data-section="" className="mb-12">
          <h2 id="entgelttabelle" className="text-2xl font-extrabold text-[#16181D] mb-2">TVöD-VKA Entgelttabelle 2027 mit Netto</h2>
          <p className="text-sm text-black/60 mb-5 max-w-3xl">
            Monatsbrutto in Vollzeit, darunter in Grün das Netto ab Januar 2027 in Steuerklasse I, kinderlos ab 23, ohne
            Kirchensteuer. Netto in Steuerklasse III steht auf der Seite der jeweiligen Gruppe.
          </p>

          <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-white shadow-sm">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="bg-black/[0.03] text-left">
                  <th scope="col" className="px-3 py-3 font-bold text-[#16181D]">Gruppe</th>
                  {[1, 2, 3, 4, 5, 6].map((s) => (
                    <th key={s} scope="col" className="px-3 py-3 font-bold text-[#16181D] text-right">Stufe {s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {zeilen.map((z) => (
                  <tr key={z.slug} className="border-t border-black/[0.06] hover:bg-black/[0.02] transition-colors">
                    <th scope="row" className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">
                      <Link href={`/tvoed/${z.slug}`} className="text-[#16181D] hover:text-[#E60A1C] underline decoration-black/20 transition-colors">
                        {z.label}
                      </Link>
                    </th>
                    {z.werte.map((w, i) => (
                      <td key={i} className="px-3 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                        {w === null ? "—" : (
                          <>
                            <span className="text-[#16181D]">{zahl(w.brutto)}</span>
                            <span className="block text-xs text-emerald-700">{zahl(w.netto)}</span>
                          </>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2 text-xs text-black/55 mt-3">
            <Info size={13} className="flex-shrink-0 mt-0.5" />
            <span>
              Tabellenentgelte TVöD-VKA ohne Zulagen und Jahressonderzahlung, am {ENTGELTTABELLE_STAND} gegen zwei unabhängige
              Quellen geprüft. Keine verbindliche Eingruppierung, maßgeblich ist Ihr Arbeitsvertrag. {NETTO_2027.fussnote}
              Für Kitas und Sozialarbeit gilt die{" "}
              <Link href="/tvoed-sue-tabelle" className="text-[#E60A1C] font-semibold hover:underline">
                TVöD SuE Tabelle (S 2 bis S 18)
              </Link>
              , für Pflegekräfte die{" "}
              <Link href="/tvoed-pflege-tabelle" className="text-[#E60A1C] font-semibold hover:underline">
                TVöD Pflege Tabelle (P 5 bis P 16)
              </Link>
              , für Beschäftigte der Länder der{" "}
              <Link href="/tv-l-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                TV-L-Rechner
              </Link>
              .
            </span>
          </div>
        </section>

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-4">Eigenes Gehalt durchrechnen</h2>
          <p className="text-sm text-black/70 mb-5 max-w-3xl">
            Ihr Tabellenentgelt weicht ab, weil Zulagen, Teilzeit oder eine andere Steuerklasse dazukommen? Tragen Sie
            den Betrag direkt in den Hauptrechner ein.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="inline-flex items-center gap-2 bg-[#E60A1C] text-white font-bold text-sm px-5 py-3 rounded-2xl hover:bg-[#c4081a] transition-colors">
              Zum Brutto-Netto-Rechner
              <ArrowRight size={16} />
            </Link>
            <Link href="/teilzeitrechner" className="inline-flex items-center gap-2 bg-white border border-black/[0.10] text-[#16181D] font-bold text-sm px-5 py-3 rounded-2xl hover:border-[#E60A1C]/40 transition-colors">
              Teilzeit berechnen
            </Link>
            <Link href="/brutto-netto-rechner-krankenkasse" className="inline-flex items-center gap-2 bg-white border border-black/[0.10] text-[#16181D] font-bold text-sm px-5 py-3 rounded-2xl hover:border-[#E60A1C]/40 transition-colors">
              Mit eigener Krankenkasse
            </Link>
          </div>
        </section>

        <Tvoed2027Ausblick />

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Öffentlicher Dienst 2027: Wann steigt welcher Tarif?</h2>
          <div className="overflow-x-auto rounded-2xl border border-black/[0.08] bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-black/[0.03] text-left">
                  <th scope="col" className="px-3 sm:px-4 py-3 font-bold text-[#16181D]">Tarif</th>
                  <th scope="col" className="px-3 sm:px-4 py-3 font-bold text-[#16181D]">Nächste Erhöhung</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { t: "TVöD", f: "Bund und Kommunen, auch SuE", e: "Offen. Verhandelt wird ab 9. April 2027." },
                  { t: "TV-L", f: "Länder außer Hessen", e: "+2,0 % ab 1. März 2027", href: "/tv-l-rechner" },
                  { t: "TV-H", f: "Land Hessen", e: "+2,8 % ab 1. Oktober 2027" },
                ].map((z) => (
                  <tr key={z.t} className="border-t border-black/[0.06]">
                    <th scope="row" className="px-3 sm:px-4 py-3 text-left font-semibold text-[#16181D]">
                      {z.href ? <Link href={z.href} className="text-[#E60A1C] hover:underline">{z.t}</Link> : z.t}
                      <span className="block text-xs font-normal text-black/55">{z.f}</span>
                    </th>
                    <td className="px-3 sm:px-4 py-3 text-black/75">{z.e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/55 mt-3">
            Quellen:{" "}
            <a href={TVL_EINIGUNG_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#E60A1C]">Tarifeinigung der Länder vom 14. Februar 2026</a>,{" "}
            <a href={TVH_EINIGUNG_URL} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#E60A1C]">Tarifeinigung Hessen vom 27. März 2026</a>.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-5">Häufige Fragen zum TVöD 2027</h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group bg-white border border-black/[0.08] rounded-2xl overflow-hidden">
                <summary className="cursor-pointer list-none px-4 sm:px-5 py-4 font-bold text-[#16181D] text-sm sm:text-base flex items-center justify-between gap-3 hover:bg-black/[0.02]">
                  {f.q}
                  <ChevronRight size={18} className="flex-shrink-0 text-black/35 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-4 sm:px-5 pb-4 text-sm text-black/70 leading-relaxed">{f.a}</div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
