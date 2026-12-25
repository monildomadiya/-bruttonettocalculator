import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ExternalLink } from "lucide-react";
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF, calculateNetto, formatEUR } from "@/lib/taxCalculator";
import { ALLGEMEINER_BEITRAGSSATZ, KRANKENKASSEN_2026, ZUSATZBEITRAG_2027_FESTLEGUNG } from "@/data/krankenkassen";
import { DURCHSCHNITT, KASSENLISTE, KASSENLISTE_STAND, aenderung2027, findKasse, guenstigsteKasse, satzImJahr, wahlgebiet } from "@/data/kassenliste";
import KrankenkassenRechner from "@/components/KrankenkassenRechner";
import AccordionFaq from "@/components/AccordionFaq";
import ReviewerByline from "@/components/ReviewerByline";
import ToolContent from "@/components/ToolContent";
import Section from "@/components/ui/Section";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import { pageStand } from "@/lib/pageDates";
import { werteNetto } from "@/lib/ratgeberWerte";
import { ORG_ID } from "@/lib/seo";

const CANONICAL = "https://bruttonettocalculator.com/brutto-netto-rechner-krankenkasse";
const STAND = pageStand("/brutto-netto-rechner-krankenkasse");

/*
 * Rechner-Intention "krankenkassenbeitrag rechner 2027", "krankenkassenbeitrag
 * 2027 tabelle", "aok brutto netto rechner". Die Liste aller Zusatzbeiträge
 * ("zusatzbeitrag 2027") gehört /zusatzbeitrag-2027, die einzelne Kasse
 * /krankenkasse/<slug>. Den Titel deshalb nicht auf "Zusatzbeitrag 2027" umstellen.
 */
const TITLE = "Krankenkassenbeitrag-Rechner 2027: Zusatzbeitrag & Netto";
const DESCRIPTION = `Krankenkassenbeitrag 2027 berechnen: Kasse wählen, Netto ab Januar und eigenen Anteil sehen. Mit Beitragstabelle nach Gehalt und allen ${KASSENLISTE.length} gesetzlichen Kassen.`;

/** Partnerlink „Krankenkassen vergleichen“, nur mit gesetzter Umgebungsvariable. */
const CHECK24_AWIN_URL = process.env.CHECK24_AWIN_URL;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "krankenkassenbeitrag rechner 2027",
    "krankenkassenbeitrag 2027",
    "krankenkassenbeitrag 2027 tabelle",
    "brutto netto rechner krankenkasse",
    "brutto netto rechner aok",
    "brutto netto rechner tk",
    "zusatzbeitrag 2027 rechner",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    images: [pageImageUrl("/brutto-netto-rechner-krankenkasse")],
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
const pct1 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " %";
const BBG = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgMonat;
const BBG_ALT = BBG_2026.kvPvJahr / 12;
const SCHNITT = DURCHSCHNITT[2027];

/** Eigener Kranken- und Pflegebeitrag im Monat, wie ihn die Engine abrechnet. */
function beitrag(brutto: number, satz = SCHNITT) {
  const rechne = (kinderlosUeber23: boolean) =>
    calculateNetto({ bruttoMonat: brutto, jahr: 2027, steuerklasse: 1, verheiratet: false, kirche: false, kinderlosUeber23, kvZusatzbeitrag: satz / 100 }).sv;
  const mit = rechne(false), ohne = rechne(true);
  return { kv: mit.kranken / 12, pvMit: mit.pflege / 12, pvOhne: ohne.pflege / 12 };
}
const TABELLE = [2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, BBG].map((brutto) => ({ brutto, ...beitrag(brutto) }));
const HOECHST = TABELLE[TABELLE.length - 1];

const NETTO_STUFEN = [2500, 3500, 4500, 6000];
const KASSEN = KRANKENKASSEN_2026.map((k) => findKasse(k.slug)!)
  .map((k) => ({ ...k, satz: satzImJahr(k, 2027), netto: NETTO_STUFEN.map((b) => werteNetto(b, 2027, { kvZusatzbeitrag: satzImJahr(k, 2027) / 100 }).nettoMonat) }))
  .sort((a, b) => a.satz - b.satz || a.name.localeCompare(b.name, "de"));

const BUND = guenstigsteKasse(2027);
const TEUERSTE = KASSENLISTE.filter((k) => k.offen !== "betrieb" && k.z27 !== null).reduce((a, b) => (b.z27! > a.z27! ? b : a));
const nettoMit = (satz: number) => werteNetto(4000, 2027, { kvZusatzbeitrag: satz / 100 }).nettoMonat;
const SPANNE = nettoMit(BUND.z27!) - nettoMit(TEUERSTE.z27!);
const ERHOEHEN = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) > 0).length;
const AOK = KASSENLISTE.filter((k) => k.art === "AOK").sort((a, b) => satzImJahr(a, 2027) - satzImJahr(b, 2027));

const faqs = [
  {
    q: "Wie hoch ist der Krankenkassenbeitrag 2027?",
    a: `Der allgemeine Beitragssatz bleibt bei ${pct1(ALLGEMEINER_BEITRAGSSATZ)}, dazu kommt der Zusatzbeitrag Ihrer Kasse, im Durchschnitt ${pct1(SCHNITT)}. Zusammen sind das ${pct1(ALLGEMEINER_BEITRAGSSATZ + SCHNITT)}, Sie zahlen die Hälfte. Bei 4.000 € brutto macht das ${formatEUR(beitrag(4000).kv)} im Monat.`,
  },
  {
    q: "Wer zahlt 2027 mehr Kranken- und Pflegebeitrag?",
    a: `Drei Gruppen: Mitglieder der ${ERHOEHEN} Kassen, die ihren Zusatzbeitrag erhöhen. Alle mit mehr als ${formatEUR(BBG_ALT)} brutto im Monat, weil die Beitragsbemessungsgrenze auf ${formatEUR(BBG)} steigt. Und Kinderlose ab 23 Jahren, deren Pflegezuschlag von 0,6 auf 0,9 Prozentpunkte steigt.`,
  },
  {
    q: "Wie hoch ist der Höchstbeitrag zur Krankenversicherung 2027?",
    a: `Beiträge fallen bis ${formatEUR(BBG)} brutto im Monat an. Mit dem Durchschnittssatz zahlen Arbeitnehmer höchstens ${formatEUR(HOECHST.kv)} für die Krankenversicherung und ${formatEUR(HOECHST.pvMit)} für die Pflegeversicherung, Kinderlose ab 23 dort ${formatEUR(HOECHST.pvOhne)}. Der Arbeitgeber zahlt denselben Krankenversicherungsbeitrag noch einmal.`,
  },
  {
    q: "Warum zeigt ein normaler Brutto-Netto-Rechner ein anderes Netto als meine Abrechnung?",
    a: `Oft liegt es am Zusatzbeitrag: Viele Rechner nehmen den Durchschnitt von ${pct1(SCHNITT)}, Ihre Kasse verlangt aber ihren eigenen Satz. Frei wählbare Kassen liegen 2027 zwischen 2,48 % und ${pct(TEUERSTE.z27!)}. Mit der richtigen Kasse stimmt das Ergebnis, sofern Steuerklasse, Kirchensteuer und Freibeträge passen.`,
  },
  {
    q: "Wie hoch ist der Zusatzbeitrag der AOK 2027?",
    a: `Das hängt vom Bundesland ab, denn die AOK besteht aus ${AOK.length} eigenständigen Kassen: ${AOK.map((k) => `${k.name.replace("AOK ", "")} ${pct(satzImJahr(k, 2027))}`).join(", ")}.`,
  },
  {
    q: "Wie viel Netto bringt ein Wechsel der Krankenkasse?",
    a: `Bei 4.000 € brutto (Steuerklasse I, kinderlos) liegen zwischen der ${BUND.name} (${pct(BUND.z27!)}) und der ${TEUERSTE.name} (${pct(TEUERSTE.z27!)}) ${formatEUR(SPANNE)} netto im Monat, im Jahr ${formatEUR(SPANNE * 12)}. Der Unterschied im Beitrag ist etwas größer, ein Teil fließt über die Lohnsteuer zurück.`,
  },
  {
    q: "Kann ich 2027 die Krankenkasse wechseln?",
    a: "Ja, nach zwölf Monaten Mitgliedschaft jederzeit, wirksam nach zwei vollen Monaten. Erhöht Ihre Kasse zum 1. Januar 2027, geht es bis zum 31. Januar auch ohne die zwölf Monate (§ 175 Abs. 4 SGB V). Sie stellen den Antrag bei der neuen Kasse, sie meldet den Wechsel. Ihrem Arbeitgeber nennen Sie nur die neue Kasse.",
  },
  {
    q: "Gilt der Zusatzbeitrag auch für Rentner und Minijobber?",
    a: "Rentner zahlen ihn auf die gesetzliche Rente, die Hälfte übernimmt die Rentenversicherung; ein neuer Satz zum 1. Januar 2027 wirkt bei Pflichtversicherten ab der Rente für März. Für Minijobs bis 633 € zahlt der Arbeitgeber eine Pauschale von 17,5 %, Ihre Kasse spielt dort keine Rolle.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${CANONICAL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
        { "@type": "ListItem", position: 2, name: "Krankenkassenbeitrag-Rechner 2027", item: CANONICAL },
      ],
    },
    {
      "@type": "WebApplication",
      "@id": `${CANONICAL}#app`,
      name: "Krankenkassenbeitrag-Rechner 2027",
      url: CANONICAL,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      inLanguage: "de-DE",
      isAccessibleForFree: true,
      dateModified: STAND.iso,
      creator: { "@id": ORG_ID },
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      featureList: [
        `Netto ab Januar 2027 mit dem Zusatzbeitrag von ${KASSENLISTE.length} gesetzlichen Krankenkassen`,
        "Eigener Anteil an Kranken- und Pflegeversicherung",
        "Vergleich mit 2026, dem Durchschnitt und der günstigsten bundesweiten Kasse",
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${CANONICAL}#faq`,
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

const linkCls = "text-[#E60A1C] font-semibold hover:underline";
const thCls = "px-1.5 first:pl-3 last:pr-3 sm:px-5 sm:first:pl-5 sm:last:pr-5 py-3 font-bold text-[#16181D]";
const tdCls = "px-1.5 last:pr-3 sm:px-5 sm:last:pr-5 py-3 text-right font-mono whitespace-nowrap";

export default function KrankenkassePage() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <nav className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium" aria-label="Brotkrumen">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" aria-hidden="true" />
        <span className="text-black/80">Krankenkassenbeitrag-Rechner 2027</span>
      </nav>

      <header className="mb-6 sm:mb-10">
        <h1 className="font-display text-3xl sm:text-5xl font-black mb-3 sm:mb-4 tracking-tight leading-tight">
          Krankenkassenbeitrag-Rechner 2027: Was kostet Sie der Zusatzbeitrag?
        </h1>
        <p className="text-base sm:text-lg text-black/80 max-w-4xl leading-relaxed mb-4">
          Wählen Sie Ihre Krankenkasse. Der Rechner zeigt Ihr Netto ab Januar 2027, Ihren Anteil an Kranken- und Pflegeversicherung
          und was ein Wechsel bringt. Alle {KASSENLISTE.length} gesetzlichen Kassen sind mit ihrem Satz hinterlegt.
        </p>
        <ReviewerByline updatedDisplay={STAND.display} />
      </header>

      <div id="rechner" className="mb-12 sm:mb-16 scroll-mt-24">
        <KrankenkassenRechner />
      </div>

      <Section
        id="tabelle"
        title="Krankenkassenbeitrag 2027: Tabelle nach Gehalt"
        intro={`Ihr Anteil im Monat mit dem Durchschnittssatz von ${pct1(SCHNITT)}. Für die Krankenversicherung zahlt der Arbeitgeber denselben Betrag, für die Pflege den Betrag aus der Spalte „mit Kind“ (in Sachsen etwas weniger).`}
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Arbeitnehmeranteil zur Kranken- und Pflegeversicherung 2027 nach Bruttogehalt</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Brutto</th>
                <th scope="col" className={`${thCls} text-right`}>Krankenkasse</th>
                <th scope="col" className={`${thCls} text-right`}>Pflege mit Kind</th>
                <th scope="col" className={`${thCls} text-right`}>Pflege kinderlos</th>
                <th scope="col" className={`${thCls} text-right hidden sm:table-cell`}>zusammen, kinderlos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {TABELLE.map((z) => (
                <tr key={z.brutto}>
                  <th scope="row" className="pl-3 pr-1.5 sm:px-5 py-3 font-semibold font-mono whitespace-nowrap">
                    {z.brutto === BBG ? "ab " : ""}{z.brutto.toLocaleString("de-DE")} €
                  </th>
                  <td className={`${tdCls} font-bold`}>{formatEUR(z.kv)}</td>
                  <td className={tdCls}>{formatEUR(z.pvMit)}</td>
                  <td className={tdCls}>{formatEUR(z.pvOhne)}</td>
                  <td className={`${tdCls} hidden sm:table-cell`}>{formatEUR(z.kv + z.pvOhne)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-black/65 mt-3 max-w-4xl">
          Ab {formatEUR(BBG)} steigt der Beitrag nicht weiter, das ist die{" "}
          <Link href="/beitragsbemessungsgrenze-2027" className={linkCls}>Beitragsbemessungsgrenze 2027</Link>. Kinderlos zählt ab 23 Jahren,
          ab dem zweiten Kind unter 25 sinkt der Pflegebeitrag.
        </p>
      </Section>

      {CHECK24_AWIN_URL && (
        <aside className="mb-12 rounded-2xl border border-black/[0.10] bg-[#FFFFFF] p-5 sm:p-6 shadow-sm" aria-label="Anzeige">
          <p className="text-[11px] font-mono uppercase tracking-widest text-black/50 font-bold mb-2">Anzeige</p>
          <h2 className="font-display text-lg sm:text-xl font-extrabold mb-2">Krankenkassen vergleichen</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            Zusatzbeiträge und Zusatzleistungen der gesetzlichen Kassen im Vergleich beim Partnerportal.
          </p>
          <a
            href={CHECK24_AWIN_URL}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="inline-flex items-center gap-2 bg-[#16181D] hover:bg-black text-white font-bold px-5 py-3 rounded-xl text-sm transition-colors"
          >
            Krankenkassen vergleichen <ExternalLink size={15} aria-hidden="true" />
          </a>
        </aside>
      )}

      <Section
        id="netto-kassen"
        title="Netto 2027 nach Krankenkasse"
        intro={`Steuerklasse I, kinderlos, ohne Kirchensteuer. Zwischen der ${BUND.name} und der ${TEUERSTE.name} liegen bei 4.000 € brutto ${formatEUR(SPANNE * 12)} netto im Jahr.`}
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Nettogehalt ab Januar 2027 nach Krankenkasse und Bruttogehalt</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Krankenkasse</th>
                <th scope="col" className={`${thCls} text-right`}>Zusatz&shy;beitrag</th>
                {NETTO_STUFEN.map((b, i) => (
                  <th key={b} scope="col" className={`${thCls} text-right whitespace-nowrap ${i === 0 || i === 3 ? "hidden md:table-cell" : i === 2 ? "hidden sm:table-cell" : ""}`}>
                    bei {b.toLocaleString("de-DE")} €
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {KASSEN.map((k) => (
                <tr key={k.slug}>
                  <th scope="row" className="pl-3 pr-1.5 sm:px-5 py-3 font-semibold hyphens-auto">
                    <Link href={`/krankenkasse/${k.slug}`} className="hover:text-[#E60A1C] hover:underline">{k.name}</Link>
                    {k.offen !== "bund" && <span className="block text-xs font-normal text-black/60">{wahlgebiet(k)}</span>}
                  </th>
                  <td className={`${tdCls} font-bold`}>{pct(k.satz)}{k.status === "geplant" ? <span className="block text-xs font-normal text-black/60">geplant</span> : null}</td>
                  {k.netto.map((n, i) => (
                    <td key={i} className={`${tdCls} ${i === 0 || i === 3 ? "hidden md:table-cell" : i === 2 ? "hidden sm:table-cell" : ""}`}>{formatEUR(n)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-black/65 mt-3 max-w-4xl">
          Stand {KASSENLISTE_STAND.display}. Die Sätze der übrigen Kassen und die günstigste Kasse in Ihrem Bundesland stehen in der{" "}
          <Link href="/zusatzbeitrag-2027" className={linkCls}>Übersicht aller Zusatzbeiträge 2027</Link>. Den Durchschnitt hat das{" "}
          <a href={ZUSATZBEITRAG_2027_FESTLEGUNG.quelle} target="_blank" rel="noopener noreferrer" className={linkCls}>Bundesgesundheitsministerium</a>{" "}
          am {ZUSATZBEITRAG_2027_FESTLEGUNG.datum} festgelegt.
        </p>
      </Section>

      <Section id="faq" title="Häufige Fragen zum Krankenkassenbeitrag 2027" variant="plain">
        <AccordionFaq faqs={faqs} />
      </Section>

      <ToolContent config={TOOL_CONTENT["/brutto-netto-rechner-krankenkasse"]} stand={null} />
    </div>
  );
}
