import type { Metadata } from "next";
import Link from "next/link";
import { grossAmountHref } from "@/data/wage-stats";
import {
  Calculator as CalcIcon, ArrowRight, ChevronRight, Sparkles,
  Wallet, TrendingUp, ShieldCheck, BarChart3,
} from "lucide-react";
import { calculateNetto, formatEUR } from "@/lib/taxCalculator";
import Calculator from "@/components/Calculator";
import AccordionFaq from "@/components/AccordionFaq";
import TableOfContents from "@/components/TableOfContents";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR as J, VORJAHR as V } from "@/lib/seitenjahr";
import { NETTO_2027 } from "@/lib/config2027";
import { PAP_PRUEFUNG } from "@/lib/papPruefung";
import { eur2, werteNetto } from "@/lib/ratgeberWerte";

// GSC 25.11.–22.12.2026: „gehaltsrechner 2027“ 7.679 Impressionen auf Position 6,9 —
// Titel, H1, Tabelle und Rechner stehen deshalb auf 2027, das Vorjahr daneben.
const TITLE = `Gehaltsrechner ${J}: Netto-Gehalt berechnen (+ ${V})`;
const DESCRIPTION = `Gehaltsrechner ${J}: Von 3.000 € brutto bleiben ${eur2(werteNetto(3000, J).nettoMonat)} netto. Alle Steuerklassen, Krankenkassen und der Vergleich mit ${V}, ohne Anmeldung.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "gehaltsrechner",
    "gehaltsrechner 2027",
    "gehaltsrechner 2026",
    "gehaltsrechner 2027 brutto netto",
    "gehalt rechner",
    "gehaltsrechner brutto netto",
    "netto gehaltsrechner",
    "gehalt brutto netto rechner",
    "brutto netto gehaltsrechner",
    "gehalt berechnen",
    "nettogehalt berechnen",
    "gehaltsrechner deutschland",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/gehaltsrechner" },
  openGraph: {
    images: [pageImageUrl("/gehaltsrechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: "https://bruttonettocalculator.com/gehaltsrechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

/* Reference salaries computed server-side for a genuinely useful comparison table */
const REFERENCE_SALARIES = [2500, 3000, 3500, 4000, 4500, 5000, 6000];

const faqs = [
  {
    q: "Was macht ein Gehaltsrechner?",
    a: "Ein Gehaltsrechner ermittelt aus Ihrem Bruttogehalt das tatsächliche Nettogehalt, das nach allen Abzügen auf Ihrem Konto landet. Abgezogen werden die Lohnsteuer (Einkommensteuer nach § 32a EStG), der Solidaritätszuschlag, ggf. die Kirchensteuer sowie die Arbeitnehmeranteile zur Renten-, Kranken-, Pflege- und Arbeitslosenversicherung. Der Gehaltsrechner rechnet mit den Werten, die ab Januar 2027 auf der Abrechnung gelten; das Steuerjahr 2026 lässt sich umschalten.",
  },
  {
    q: "Wie berechne ich mein Nettogehalt aus dem Brutto?",
    a: "Geben Sie im Gehaltsrechner Ihr monatliches Bruttogehalt ein und wählen Sie Steuerklasse, Bundesland, Kirchensteuer-Pflicht und Kinderfreibeträge. Der Rechner zieht zunächst die Sozialabgaben ab, ermittelt das zu versteuernde Einkommen und berechnet daraus die Lohnsteuer. Das Ergebnis ist Ihr Nettogehalt pro Monat und Jahr.",
  },
  {
    q: "Welches Nettogehalt bleibt bei 3.000 € brutto?",
    a: `Bei 3.000 € brutto im Monat bleiben ab Januar 2027 in Steuerklasse I (kinderlos, ohne Kirchensteuer) ${eur2(werteNetto(3000, J).nettoMonat)} netto, 2026 waren es ${eur2(werteNetto(3000, V).nettoMonat)}. In Steuerklasse III sind es ${eur2(werteNetto(3000, J, { steuerklasse: 3 }).nettoMonat)}. Der genaue Betrag hängt von Steuerklasse, Kindern, Kirchensteuer und dem Zusatzbeitrag Ihrer Krankenkasse ab.`,
  },
  {
    q: "Rechnet der Gehaltsrechner schon mit den Werten für 2027?",
    a: `Ja. ${NETTO_2027.satz} Die geplante Steuerreform ist noch nicht beschlossen; der Rechner zeigt sie auf Wunsch als Vergleich.`,
  },
  {
    q: "Warum ist mein Netto im Januar 2027 niedriger als im Dezember 2026?",
    a: `Weil zwei Abzüge steigen: Kinderlose ab 23 zahlen in der Pflegeversicherung 0,9 statt 0,6 Prozentpunkte Zuschlag, und die Beitragsbemessungsgrenzen klettern auf 6.375 € (Kranken- und Pflegeversicherung) und 8.850 € (Rente und Arbeitslosigkeit). Bei 4.000 € brutto sind das kinderlos ${eur2(werteNetto(4000, V).nettoMonat - werteNetto(4000, J).nettoMonat)} im Monat weniger, bei 7.000 € ${eur2(werteNetto(7000, V).nettoMonat - werteNetto(7000, J).nettoMonat)}. Hinzu kommt eine Änderung, wenn Ihre Krankenkasse den Zusatzbeitrag anhebt oder senkt.`,
  },
  {
    q: "Berücksichtigt der Gehaltsrechner den Krankenkassen-Zusatzbeitrag?",
    a: "Ja. Voreingestellt ist der durchschnittliche Zusatzbeitrag von 2,9 %, er gilt 2026 und 2027. Im Rechner können Sie Ihre Kasse auswählen, etwa AOK, TK, Barmer, DAK oder eine BKK. Der Unterschied macht je nach Gehalt meist wenige Euro im Monat aus.",
  },
  {
    q: "Ist der Netto-Gehaltsrechner kostenlos und anonym?",
    a: "Ja, der Gehaltsrechner ist zu 100 % kostenlos, erfordert keine Anmeldung und speichert keine persönlichen Daten. Alle Berechnungen laufen direkt in Ihrem Browser — DSGVO-konform und ohne Weitergabe an Dritte.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Gehaltsrechner", item: "https://bruttonettocalculator.com/gehaltsrechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: `Gehaltsrechner ${J} Deutschland`,
  url: "https://bruttonettocalculator.com/gehaltsrechner",
  description:
    "Kostenloser Netto-Gehaltsrechner für Deutschland — Bruttogehalt in Nettogehalt umrechnen, für 2027 und 2026, mit allen 6 Steuerklassen.",
};

export default function GehaltsrechnerPage() {
  const rows = REFERENCE_SALARIES.map((brutto) => {
    const netto = (jahr: typeof J | typeof V, steuerklasse: 1 | 3) =>
      calculateNetto({ bruttoMonat: brutto, jahr, verheiratet: steuerklasse === 3, kinderlosUeber23: true, kirche: false, steuerklasse }).nettoMonat;
    const netto1 = netto(J, 1);
    return { brutto, netto1, netto3: netto(J, 3), vorjahr: netto(V, 1), quote: (netto1 / brutto) * 100 };
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Gehaltsrechner</span>
      </div>

      {/* Hero */}
      <div className="mb-4 sm:mb-6 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-5">
          <CalcIcon size={14} /> Gehaltsrechner · {NETTO_2027.kurz}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3 sm:mb-5 max-w-4xl">
          <span className="text-gradient-accent">Gehaltsrechner</span> {J}: Netto vom Brutto berechnen
        </h1>
        <p className="text-base sm:text-xl text-black/80 max-w-3xl leading-relaxed mb-2 sm:mb-4">
          Der <strong className="text-[#16181D]">Gehaltsrechner</strong> zeigt, was ab Januar {J} von Ihrem
          Bruttogehalt übrig bleibt: Von 3.000 € sind es in Steuerklasse I{" "}
          <strong className="text-[#16181D]">{eur2(werteNetto(3000, J).nettoMonat)} netto</strong>. Mit allen 6 Steuerklassen,
          Kindern, Kirchensteuer und Ihrer Krankenkasse; {V} lässt sich umschalten.
        </p>
      </div>

      <TableOfContents
        centered
        className="mb-4 sm:mb-6"
        items={[
          { id: "ueberblick", label: "Netto-Tabelle" },
          { id: "so-funktioniert", label: "So wird gerechnet" },
          { id: "faq", label: "Häufige Fragen" },
          { id: "tool-content-heading", label: "Ratgeber" },
        ]}
      />

      {/* Calculator */}
      <section id="rechner" className="mb-14 scroll-mt-24">
        <Calculator />
        <p className="mt-4 text-xs sm:text-sm text-black/60 leading-relaxed">
          Lohnsteuer geprüft am {PAP_PRUEFUNG.display} gegen den{" "}
          <a href={PAP_PRUEFUNG.quelle} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] font-semibold hover:underline">
            amtlichen Programmablaufplan des BMF
          </a>
          : {PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} Testfälle ohne Abweichung.
        </p>
      </section>

      {/* Reference salary table */}
      <section data-section="" className="mb-16">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E60A1C] font-semibold bg-[#E60A1C]/10 border border-[#E60A1C]/20 px-3 py-1 rounded-full mb-2">
            <BarChart3 size={13} /> Gehaltstabelle {J}
          </div>
          <h2 id="ueberblick" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Gehaltsrechner-Tabelle {J}: Netto für gängige Gehälter
          </h2>
          <p className="text-sm sm:text-base text-black/70 mt-1">
            So viel Nettogehalt bleibt ab Januar {J} im Monat (kinderlos, ohne Kirchensteuer), daneben der Wert für {V}.
            Mehr Beträge und alle Klassen stehen in der{" "}
            <Link href="/brutto-netto-gehaltstabelle" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Tabelle</Link>.
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-4 px-5">Brutto / Monat</th>
                <th className="py-4 px-5 text-right">Steuerklasse I {J}</th>
                <th className="py-4 px-5 text-right">Steuerklasse I {V}</th>
                <th className="py-4 px-5 text-right">Steuerklasse III {J}</th>
                <th className="py-4 px-5 text-right">Netto-Quote</th>
                <th className="py-4 px-5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {rows.map((r) => (
                <tr key={r.brutto} className="hover:bg-black/[0.04] transition-colors">
                  <td className="py-4 px-5 font-bold text-[#16181D] font-mono">{formatEUR(r.brutto)}</td>
                  <td className="py-4 px-5 text-right font-mono text-[#16181D] font-semibold">{formatEUR(r.netto1)}</td>
                  <td className="py-4 px-5 text-right font-mono text-black/60">{formatEUR(r.vorjahr)}</td>
                  <td className="py-4 px-5 text-right font-mono text-emerald-600 font-semibold">{formatEUR(r.netto3)}</td>
                  <td className="py-4 px-5 text-right font-mono text-black/70">{r.quote.toFixed(1).replace(".", ",")} %</td>
                  <td className="py-4 px-5 text-right">
                    {grossAmountHref(r.brutto) && (
                      <Link href={grossAmountHref(r.brutto)!} className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1">
                        Details <ArrowRight size={13} />
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-black/55 leading-relaxed">{NETTO_2027.fussnote}</p>
      </section>

      {/* SEO content */}
      <section data-section="" className="mb-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { Icon: Wallet, title: "Netto aus Brutto", text: "Der Gehaltsrechner zieht Sozialabgaben und Lohnsteuer vom Bruttogehalt ab und zeigt Ihr Netto pro Monat und Jahr — nach dem Programmablaufplan, mit dem auch Lohnbüros rechnen." },
          { Icon: TrendingUp, title: "Alle 6 Steuerklassen", text: "Vergleichen Sie das Nettogehalt in Steuerklasse I bis VI. Besonders für Verheiratete lohnt der Wechsel zwischen III/V und IV/IV." },
          { Icon: ShieldCheck, title: "Amtliche Werte", text: "Grundfreibetrag, Beitragsbemessungsgrenzen und Beitragssätze entsprechen den offiziellen Rechengrößen 2027, dazu der Zusatzbeitrag Ihrer Krankenkasse." },
        ].map(({ Icon, title, text }) => (
          <div key={title} className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-7 shadow-lg">
            <div className="w-12 h-12 rounded-2xl bg-[#E60A1C]/15 border border-[#E60A1C]/30 flex items-center justify-center mb-4">
              <Icon size={22} className="text-[#E60A1C]" />
            </div>
            <h3 className="font-display font-extrabold text-lg text-[#16181D] mb-2">{title}</h3>
            <p className="text-sm text-black/75 leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      <section data-section="" className="mb-16 bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/75 text-sm sm:text-base leading-relaxed space-y-5">
        <h2 id="so-funktioniert" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
          Gehaltsrechner {J}: So wird das Netto berechnet
        </h2>
        <p>
          Vom <strong className="text-[#16181D]">Bruttogehalt zum Nettogehalt</strong> führt ein klarer Weg: Zunächst
          werden die <strong className="text-[#16181D]">Sozialabgaben</strong> abgezogen — der Arbeitnehmeranteil zur
          Rentenversicherung (9,3 %), Krankenversicherung (8,75 % mit durchschnittlichem Zusatzbeitrag), Pflegeversicherung
          (1,8 %, für Kinderlose ab 23 Jahren 2,7 %) und Arbeitslosenversicherung (1,3 %). Auf das verbleibende zu versteuernde Einkommen
          berechnet der Gehaltsrechner die <strong className="text-[#16181D]">Lohnsteuer</strong> nach dem
          Einkommensteuertarif § 32a EStG, zuzüglich Solidaritätszuschlag und ggf. Kirchensteuer.
        </p>
        <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Warum das Nettogehalt bei gleichem Brutto unterschiedlich ist</h3>
        <p>
          Zwei Personen mit identischem Bruttogehalt können sehr unterschiedliche Nettogehälter haben. Entscheidend sind
          die <strong className="text-[#16181D]">Steuerklasse</strong>, die Kirchensteuer-Pflicht, das Bundesland (wegen
          unterschiedlicher Kirchensteuersätze und des Pflegeversicherungs-Sonderfalls Sachsen), Kinderfreibeträge sowie
          der individuelle Zusatzbeitrag der Krankenkasse. Unser <strong className="text-[#16181D]">Netto-Gehaltsrechner</strong>{" "}
          berücksichtigt all diese Faktoren.
        </p>
        <p>
          Sie möchten wissen, wie viel netto bei einem konkreten Betrag übrig bleibt? Nutzen Sie unsere Detailseiten wie{" "}
          <Link href="/rechner/3000-euro-brutto-netto" className="text-[#E60A1C] font-semibold hover:underline">3.000 € brutto in netto</Link>,{" "}
          <Link href="/rechner/4000-euro-brutto-netto" className="text-[#E60A1C] font-semibold hover:underline">4.000 € brutto in netto</Link> oder{" "}
          <Link href="/rechner/5000-euro-brutto-netto" className="text-[#E60A1C] font-semibold hover:underline">5.000 € brutto in netto</Link>.
        </p>
      </section>

      {/* Related tools */}
      <section data-section="" className="mb-16">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
          <Sparkles className="text-[#E60A1C]" size={20} /> Weitere Rechner
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { href: "/lohnsteuerrechner", label: "Lohnsteuerrechner", desc: "Lohnsteuer & Nettolohn berechnen" },
            { href: "/einkommensteuer-rechner", label: "Einkommensteuer-Rechner", desc: "Jahressteuer nach § 32a EStG" },
            { href: "/steuerklassen", label: "Steuerklassen-Vergleich", desc: "Alle 6 Klassen im Detail" },
            { href: "/stundenlohn-rechner", label: "Stundenlohn-Rechner", desc: "Netto pro Stunde" },
            { href: "/firmenwagenrechner", label: "Firmenwagenrechner", desc: "1%-Regelung & Dienstwagen" },
            { href: "/rentenrechner", label: "Rentenrechner", desc: "Rente & Beitrag berechnen" },
          ].map((t) => (
            <Link key={t.href} href={t.href} className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-5 hover:border-[#E60A1C]/50 transition-all group">
              <div className="font-bold text-[#16181D] mb-1 group-hover:text-[#E60A1C] transition-colors">{t.label}</div>
              <div className="text-xs text-black/60">{t.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mb-4">
        <h2 id="faq" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8 text-center">
          Häufige Fragen zum Gehaltsrechner
        </h2>
        <AccordionFaq faqs={faqs} />
      </section>
      <ToolContent config={TOOL_CONTENT["/gehaltsrechner"]} />
    </div>
  );
}
