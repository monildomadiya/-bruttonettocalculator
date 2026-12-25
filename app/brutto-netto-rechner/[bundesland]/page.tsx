import type { Metadata } from "next";
import Link from "next/link";
import { grossAmountHref } from "@/data/wage-stats";
import { notFound } from "next/navigation";
import {
  Calculator as CalcIcon, ChevronRight, MapPin, BarChart3,
  Sparkles, ShieldCheck, ArrowRight, Info,
} from "lucide-react";
import { calculateNetto, formatEUR, type Steuerklasse, type Szenario } from "@/lib/taxCalculator";
import { BUNDESLAENDER, getBundeslandBySlug, Bundesland } from "@/data/bundeslaender";
import Calculator from "@/components/Calculator";
import AccordionFaq from "@/components/AccordionFaq";
import { pageImageUrl, pageImageFromCanonical } from "@/lib/pageImage";
import { NETTO_2027 } from "@/lib/config2027";
import { SEITENJAHR as J, VORJAHR as V } from "@/lib/seitenjahr";

/*
 * Statisch — kein `revalidate = 0`.
 *
 * Der Inhalt dieser Seite stammt vollständig aus der reinen Tax-Engine
 * (`lib/taxCalculator`) und statischen Datenmodulen. Keine Datenbank, kein
 * `headers()`/`cookies()`/`searchParams` — zwei gleiche Anfragen können gar
 * kein unterschiedliches Ergebnis liefern.
 *
 * `revalidate = 0` hat die Seite trotzdem bei jedem Aufruf neu gerendert und
 * `Cache-Control: private, no-store` gesendet: nicht am CDN-Edge cachebar,
 * obwohl der Origin auf einem anderen Kontinent als das deutsche Publikum
 * steht, und für Googlebot ein voller Server-Render pro Abruf. Siehe die
 * ausführliche Begründung in app/rechner/[betrag]/page.tsx.
 *
 * Aktualisierte Steuerwerte kommen mit dem nächsten Deploy — jeder Deploy baut neu.
 */

interface PageProps {
  params: Promise<{ bundesland: string }>;
}

const REFERENCE_SALARIES = [2500, 3000, 3500, 4000, 4500, 5000, 6000];

export async function generateStaticParams() {
  return BUNDESLAENDER.map((b) => ({ bundesland: b.slug }));
}

function nettoFor(
  bl: Bundesland,
  brutto: number,
  sk: Steuerklasse,
  kirche: boolean,
  jahr: 2026 | 2027 = J,
  szenario?: Szenario,
) {
  return calculateNetto({
    bruttoMonat: brutto,
    jahr,
    szenario,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: sk !== 2,
    kirche,
    kirchensteuerSatz: bl.kirchensteuerSatz,
    steuerklasse: sk,
    sachsen: bl.sachsen,
  }).nettoMonat;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const bl = getBundeslandBySlug(params.bundesland);
  if (!bl) return { title: "Bundesland nicht gefunden" };

  const netto = nettoFor(bl, 4000, 1, false);
  const nettoFmt = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(netto);
  const canonical = `https://bruttonettocalculator.com/brutto-netto-rechner/${bl.slug}`;
  const aliasPart = bl.alias ? ` (${bl.alias})` : "";

  // Der Kirchensteuersatz ist der einzige regionale Unterschied — er steht im
  // Titel, solange dieser unter 60 Zeichen bleibt; danach entfällt der Alias.
  const kurz = `Brutto-Netto-Rechner ${bl.name} ${J}`;
  const mitAlias = `Brutto-Netto-Rechner ${bl.name}${aliasPart} ${J}`;
  const satz = `: Kirchensteuer ${(bl.kirchensteuerSatz * 100).toFixed(0)} %`;
  const title = [mitAlias + satz, bl.alias ? mitAlias : kurz + satz, kurz].find((t) => t.length <= 60) ?? kurz;
  // Kurz genug, dass Google sie nicht abschneidet (~155 Zeichen): der längste
  // Ländername (Mecklenburg-Vorpommern, 22 Zeichen) ergibt 143 Zeichen.
  const description = `Brutto-Netto-Rechner ${bl.name}: Nettogehalt mit ${(bl.kirchensteuerSatz * 100).toFixed(0)} % Kirchensteuer${bl.sachsen ? " und eigener Pflegeregel" : ""} berechnen. 4.000 € brutto sind ab Januar ${J} ${nettoFmt} netto (SK I).`;

  const kwBase = [
    `brutto netto rechner ${bl.name.toLowerCase()}`,
    `${bl.name.toLowerCase()} brutto netto rechner`,
    `netto brutto rechner ${bl.name.toLowerCase()}`,
    `gehaltsrechner ${bl.name.toLowerCase()}`,
    `nettogehalt ${bl.name.toLowerCase()}`,
    `brutto netto ${bl.name.toLowerCase()}`,
  ];
  if (bl.alias) {
    const a = bl.alias.toLowerCase();
    kwBase.push(`brutto netto rechner ${a}`, `${a} brutto netto rechner`, `gehaltsrechner ${a}`);
  }

  return {
    title,
    description,
    keywords: kwBase,
    alternates: { canonical },
    openGraph: {
    images: [pageImageFromCanonical(canonical)],
      title,
      description,
      url: canonical,
      type: "website",
      locale: "de_DE",
      siteName: "BruttoNettoCalculator.com",
    },
  };
}

const SK_LABEL: Record<number, string> = {
  1: "Steuerklasse I",
  3: "Steuerklasse III",
};

export default async function BundeslandPage(props: PageProps) {
  const params = await props.params;
  const bl = getBundeslandBySlug(params.bundesland);
  if (!bl) notFound();

  const kirchePct = (bl.kirchensteuerSatz * 100).toFixed(0);
  const canonical = `https://bruttonettocalculator.com/brutto-netto-rechner/${bl.slug}`;

  const rows = REFERENCE_SALARIES.map((brutto) => ({
    brutto,
    nettoSK1: nettoFor(bl, brutto, 1, false),
    nettoSK1Kirche: nettoFor(bl, brutto, 1, true),
    nettoSK3: nettoFor(bl, brutto, 3, false),
    vorjahrSK1: nettoFor(bl, brutto, 1, false, V),
  }));

  const others = BUNDESLAENDER.filter((b) => b.slug !== bl.slug);

  const faqs = [
    {
      q: `Unterscheidet sich das Nettogehalt ${bl.praep} vom Rest Deutschlands?`,
      a: `Lohnsteuer, Solidaritätszuschlag und die Sozialversicherungsbeiträge sind bundeseinheitlich. Der einzige regionale Unterschied ist die Kirchensteuer: ${bl.praep} beträgt sie ${kirchePct} %${
        bl.kirchensteuerSatz === 0.08 ? " (der ermäßigte Satz, den nur Bayern und Baden-Württemberg anwenden)" : ""
      }.${bl.sachsen ? " Zusätzlich tragen Arbeitnehmer in Sachsen einen um 0,5 % höheren Eigenanteil an der Pflegeversicherung." : ""} Für Arbeitnehmer ohne Kirchensteuer ist das Nettogehalt daher praktisch identisch mit dem in anderen Bundesländern.`,
    },
    {
      q: `Wie hoch ist die Kirchensteuer ${bl.praep}?`,
      a: `${bl.praep} beträgt der Kirchensteuersatz ${kirchePct} % der Lohnsteuer. ${
        bl.kirchensteuerSatz === 0.08
          ? "Das ist der ermäßigte Satz von 8 %, der bundesweit nur in Bayern und Baden-Württemberg gilt — in allen anderen Ländern sind es 9 %."
          : "Das entspricht dem Regelsatz von 9 %, der in 14 der 16 Bundesländer gilt (nur Bayern und Baden-Württemberg haben 8 %)."
      }`,
    },
    {
      q: `Wie viel Netto bleibt ${J} von 4.000 € brutto ${bl.praep}?`,
      a: `Ab Januar ${J} bleiben bei 4.000 € brutto im Monat ${bl.praep} ${formatEUR(
        nettoFor(bl, 4000, 1, false)
      )} netto (Steuerklasse I, kinderlos, ohne Kirchensteuer). Mit Kirchensteuer (${kirchePct} %) sind es ${formatEUR(nettoFor(bl, 4000, 1, true))}, in Steuerklasse III ${formatEUR(nettoFor(bl, 4000, 3, false))}.`,
    },
    {
      q: "Was ändert sich 2027 beim Netto gegenüber 2026?",
      a: `Zuerst nur die Sozialabgaben: Kinderlose zahlen in der Pflegeversicherung 0,3 Punkte mehr, und die Beitragsbemessungsgrenzen steigen. Bei 4.000 € brutto sinkt das Netto für Kinderlose ${bl.praep} dadurch von ${formatEUR(
        nettoFor(bl, 4000, 1, false, V)
      )} (2026) auf ${formatEUR(nettoFor(bl, 4000, 1, false))}. Die Lohnsteuer läuft vorerst nach den Regeln 2026 weiter. Kommt die Steuerreform 2027 wie im Gesetzentwurf, wären es ${formatEUR(
        nettoFor(bl, 4000, 1, false, 2027, "entwurf2027")
      )}.`,
    },
    {
      q: "Ist der Brutto-Netto-Rechner kostenlos?",
      a: "Ja, der Rechner ist zu 100 % kostenlos, erfordert keine Anmeldung und speichert keine Daten. Die Lohnsteuer wird nach dem amtlichen Programmablaufplan des Bundesfinanzministeriums berechnet, die Sozialabgaben mit den Werten 2027.",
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
      { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
      { "@type": "ListItem", position: 2, name: "Brutto-Netto-Rechner nach Bundesland", item: "https://bruttonettocalculator.com/brutto-netto-rechner/bayern" },
      { "@type": "ListItem", position: 3, name: bl.name, item: canonical },
    ],
  };
  const appSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
    name: `Brutto-Netto-Rechner ${bl.name} ${J}`,
    url: canonical,
    description: `Kostenloser Brutto-Netto-Rechner für ${bl.name} — Nettogehalt ${J} mit dem regionalen Kirchensteuersatz von ${kirchePct} % berechnen.`,
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium flex-wrap">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/50">Bundesland</span>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">{bl.name}</span>
      </div>

      {/* Hero */}
      <div className="mb-6 sm:mb-10 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-5">
          <MapPin size={14} /> {bl.name} · Abrechnung ab Januar {J}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3 sm:mb-5 max-w-4xl">
          <span className="text-gradient-accent">Brutto-Netto-Rechner</span> {bl.name} {J}
        </h1>
        <p className="text-base sm:text-xl text-black/80 max-w-3xl leading-relaxed mb-2 sm:mb-6">
          Berechnen Sie Ihr <strong className="text-[#16181D]">Nettogehalt {bl.praep}</strong> für {J} und {V} —
          mit dem regional gültigen <strong className="text-[#16181D]">Kirchensteuersatz von {kirchePct} %</strong>.
          4.000 € brutto sind ab Januar {J} <strong className="text-[#16181D]">{formatEUR(nettoFor(bl, 4000, 1, false))} netto</strong>{" "}
          (Steuerklasse I, ohne Kirchensteuer).
        </p>
        {/* Keine eigene Byline mehr: <Calculator> direkt darunter zeigt sie bereits
            (mobil unter, ab sm über der Karte) — hier stand sie doppelt. */}
      </div>

      {/* Interactive calculator — direkt unter dem Hero: Die Suchanfrage lautet
          "brutto netto rechner <land>", der Rechner gehört in den ersten
          Bildschirm (mobil lag er hinter Landeskontext und Tabelle bei 1.950 px).
          Die Zwischenüberschrift ist mobil ausgeblendet, die H1 nennt Land und
          Rechner bereits. */}
      <section id="rechner" className="mb-16 scroll-mt-24">
        <div className="hidden sm:block text-center mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
            Interaktiver Brutto-Netto-Rechner {bl.name}
          </h2>
          <p className="text-black/70 text-sm sm:text-base">
            Geben Sie Ihr Bruttogehalt ein und passen Sie Steuerklasse, Kirchensteuer und Kinderfreibeträge an:
          </p>
        </div>
        <Calculator initialBrutto={4000} initialJahr={J} initialSk={1} initialLand={bl.slug} />
      </section>

      {/* State context */}
      <section className="mb-14 bg-gradient-to-br from-[#F1F3F5] via-[#FFFFFF] to-[#FFFFFF] border border-black/[0.10] rounded-3xl p-6 sm:p-9 shadow-xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#E60A1C]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2 text-[#E60A1C] font-bold text-sm sm:text-base mb-3">
          <MapPin size={18} /> {bl.name} · Landeshauptstadt {bl.hauptstadt}
        </div>
        <p className="text-base sm:text-lg text-black/85 leading-relaxed">{bl.kontext}</p>
      </section>

      {/* Reference table */}
      <section data-section="" className="mb-16">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E60A1C] font-semibold bg-[#E60A1C]/10 border border-[#E60A1C]/20 px-3 py-1 rounded-full mb-2">
            <BarChart3 size={13} /> Netto-Tabelle {bl.name} {J}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Brutto-Netto-Tabelle {J} für {bl.name}
          </h2>
          <p className="text-sm sm:text-base text-black/70 mt-1">
            Monatliches Nettogehalt bei gängigen Bruttogehältern (Steuerklasse I, Kirchensteuer {kirchePct} % {bl.praep}).
          </p>
        </div>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-4 px-5">Brutto / Monat</th>
                <th className="py-4 px-5 text-right">Netto SK I {J} (ohne Kirche)</th>
                <th className="py-4 px-5 text-right">Netto SK I (mit Kirche {kirchePct} %)</th>
                <th className="py-4 px-5 text-right">Netto SK III</th>
                <th className="py-4 px-5 text-right">Netto SK I {V}</th>
                <th className="py-4 px-5 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {rows.map((r) => (
                <tr key={r.brutto} className="hover:bg-black/[0.04] transition-colors">
                  <td className="py-4 px-5 font-bold text-[#16181D] font-mono">{formatEUR(r.brutto)}</td>
                  <td className="py-4 px-5 text-right font-mono text-[#16181D] font-semibold">{formatEUR(r.nettoSK1)}</td>
                  <td className="py-4 px-5 text-right font-mono text-black/70">{formatEUR(r.nettoSK1Kirche)}</td>
                  <td className="py-4 px-5 text-right font-mono text-emerald-600 font-semibold">{formatEUR(r.nettoSK3)}</td>
                  <td className="py-4 px-5 text-right font-mono text-black/80">{formatEUR(r.vorjahrSK1)}</td>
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
        <p className="text-xs text-black/50 mt-3 flex items-start gap-1.5">
          <Info size={13} className="flex-shrink-0 mt-0.5" />
          Kinderlos ab 23, GKV-Zusatzbeitrag Ø 2,9 %{bl.sachsen ? ", Pflegeversicherung nach der sächsischen Sonderregel" : ""}. {NETTO_2027.fussnote} Alle Angaben ohne Gewähr, keine Steuerberatung.
        </p>
      </section>

      {/* SEO explainer */}
      <section data-section="" className="mb-16 bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/75 text-sm sm:text-base leading-relaxed space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
          Nettogehalt {bl.praep}: Was das Bundesland beeinflusst
        </h2>
        <p>
          In Deutschland sind <strong className="text-[#16181D]">Lohnsteuer</strong>,{" "}
          <strong className="text-[#16181D]">Solidaritätszuschlag</strong> und die{" "}
          <strong className="text-[#16181D]">Sozialversicherungsbeiträge</strong> bundeseinheitlich geregelt.
          Der wesentliche regionale Unterschied beim Nettogehalt ist die{" "}
          <strong className="text-[#16181D]">Kirchensteuer</strong>: {bl.praep} beträgt sie{" "}
          <strong className="text-[#16181D]">{kirchePct} %</strong> der Lohnsteuer
          {bl.kirchensteuerSatz === 0.08
            ? " — der ermäßigte Satz, den bundesweit nur Bayern und Baden-Württemberg anwenden."
            : ", wie in 14 der 16 Bundesländer."}
        </p>
        {bl.sachsen && (
          <p>
            Eine Besonderheit gilt in <strong className="text-[#16181D]">Sachsen</strong>: Bei der{" "}
            <strong className="text-[#16181D]">Pflegeversicherung</strong> tragen Arbeitnehmer einen um{" "}
            <strong className="text-[#16181D]">0,5 %</strong> höheren Eigenanteil als im Rest Deutschlands, weil
            zum Ausgleich der Feiertag Buß- und Bettag erhalten blieb. Das Netto fällt dadurch minimal geringer aus.
          </p>
        )}
        <p>
          Wer keiner steuererhebenden Religionsgemeinschaft angehört, zahlt keine Kirchensteuer — für diese
          Arbeitnehmer ist das Nettogehalt {bl.praep} praktisch identisch mit dem in jedem anderen Bundesland.
          Nutzen Sie den <Link href="/gehaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Gehaltsrechner</Link>{" "}
          oder den <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner</Link>{" "}
          oben, um Ihren individuellen Wert zu ermitteln.
        </p>
      </section>

      {/* Other Bundesländer — internal link mesh */}
      <section data-section="" className="mb-16">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
          <MapPin className="text-[#E60A1C]" size={20} /> Brutto-Netto-Rechner für andere Bundesländer
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {others.map((o) => (
            <Link
              key={o.slug}
              href={`/brutto-netto-rechner/${o.slug}`}
              className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl px-4 py-3 hover:border-[#E60A1C]/50 transition-all group flex items-center gap-2"
            >
              <MapPin size={14} className="text-[#E60A1C]/70 flex-shrink-0" />
              <span className="font-semibold text-sm text-[#16181D] group-hover:text-[#E60A1C] transition-colors truncate">{o.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Related tools */}
      <section data-section="" className="mb-16">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
          <Sparkles className="text-[#E60A1C]" size={20} /> Weitere Rechner
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { href: "/gehaltsrechner", label: "Gehaltsrechner", desc: "Brutto Netto Gehalt 2026" },
            { href: "/lohnsteuerrechner", label: "Lohnsteuerrechner", desc: "Lohnsteuer & Nettolohn" },
            { href: "/steuerklassen", label: "Steuerklassen", desc: "Alle 6 Klassen im Vergleich" },
            { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeber-Rechner", desc: "Arbeitgeberkosten & -anteil" },
            { href: "/stundenlohn-rechner", label: "Stundenlohn-Rechner", desc: "Netto pro Stunde" },
            { href: "/firmenwagenrechner", label: "Firmenwagenrechner", desc: "1%-Regelung & Dienstwagen" },
          ].map((t) => (
            <Link key={t.href} href={t.href} className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-5 hover:border-[#E60A1C]/50 transition-all group">
              <div className="font-bold text-[#16181D] mb-1 group-hover:text-[#E60A1C] transition-colors">{t.label}</div>
              <div className="text-xs text-black/60">{t.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8 text-center flex items-center justify-center gap-2">
          <ShieldCheck className="text-[#E60A1C]" size={22} /> Häufige Fragen — Nettogehalt {bl.name}
        </h2>
        <AccordionFaq faqs={faqs} />
      </section>
    </div>
  );
}
