import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Info, TrendingUp, Gavel, Wallet2 } from "lucide-react";
import { calculateNetto, formatEUR, SV_RECHENGROESSEN_2027_ENTWURF as E, BBG_2026 } from "@/lib/taxCalculator";
import ReviewerByline from "@/components/ReviewerByline";
import { pageImageUrl } from "@/lib/pageImage";
import { pageStand } from "@/lib/pageDates";
import { BBG_2027_STATUS } from "@/lib/config2027";

/**
 * Beitragsbemessungsgrenze 2027.
 *
 * Gegenstück zu `/beitragsbemessungsgrenze-2026`, aber mit einem wesentlichen
 * Unterschied: Die Werte 2027 sind den ganzen Herbst über ein Entwurf gewesen
 * (Referentenentwurf BMAS 21.09.2026, Kabinettsbeschluss 07.10.2026) und
 * stehen seit der Zustimmung des Bundesrats am 20.11.2026 fest. Der
 * Verfahrensstand (`BBG_2027_STATUS`) steht deshalb in der Description, im
 * Badge, im ersten Absatz und in den FAQ — eine Seite, die im Dezember noch
 * „Bundesrat steht aus“ sagt, ist genauso falsch wie eine, die einen Entwurf
 * als geltendes Recht ausgibt.
 *
 * Die Beitragssätze für 2027 regelt die Verordnung nicht; alle Euro-Angaben zur
 * Mehrbelastung setzen daher die Sätze 2026 fort und sagen das auch.
 */

const BASE = "https://bruttonettocalculator.com";
const CANONICAL = `${BASE}/beitragsbemessungsgrenze-2027`;

const eur = (v: number) => v.toLocaleString("de-DE") + " €";

const STAND = pageStand("/beitragsbemessungsgrenze-2027");

export const metadata: Metadata = {
  title: "Beitragsbemessungsgrenze 2027: Rente 106.200 €, KV 76.500 €",
  description:
    "Beitragsbemessungsgrenze 2027 (Kabinett 7.10.2026): 76.500 € für Kranken- und Pflegeversicherung, 106.200 € für Rente und Arbeitslosenversicherung.",
  keywords: [
    "beitragsbemessungsgrenze 2027",
    "beitragsbemessungsgrenze krankenversicherung 2027",
    "beitragsbemessungsgrenze rentenversicherung 2027",
    "versicherungspflichtgrenze 2027",
    "jahresarbeitsentgeltgrenze 2027",
    "bbg 2027",
    "sozialversicherung rechengrößen 2027",
    "bezugsgröße 2027",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Beitragsbemessungsgrenze 2027 — alle Werte auf einen Blick",
    description:
      "76.500 € für KV/PV, 106.200 € für RV/ALV, Versicherungspflichtgrenze 84.150 €. Vom Bundesrat am 20.11.2026 beschlossen, gültig ab 1.1.2027.",
    url: CANONICAL,
    type: "article",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
    images: [pageImageUrl("/beitragsbemessungsgrenze-2027")],
  },
  twitter: {
    card: "summary",
    title: "Beitragsbemessungsgrenze 2027: Rente 106.200 €, KV 76.500 €",
    description: "Alle Werte 2027 laut Kabinettsbeschluss inkl. Versicherungspflichtgrenze und Mehrbelastung.",
  },
};

export default function Beitragsbemessungsgrenze2027Page() {
  const grenzen = [
    {
      titel: "Kranken- und Pflegeversicherung",
      jahr: E.kvPvBbgJahr,
      monat: E.kvPvBbgMonat,
      vorjahr: BBG_2026.kvPvJahr,
      hinweis:
        "Steigt zusätzlich zur Lohnentwicklung um 300 € im Monat — deshalb der überproportionale Sprung.",
    },
    {
      titel: "Renten- und Arbeitslosenversicherung",
      jahr: E.rvAlvBbgJahr,
      monat: E.rvAlvBbgMonat,
      vorjahr: BBG_2026.rvAlvJahr,
      hinweis: "Bundeseinheitlich — seit 2025 keine Trennung zwischen West und Ost mehr.",
    },
  ];

  /*
   * Mehrbelastung für alle, die über beiden Grenzen liegen: die Differenz der
   * Bemessungsgrundlage mal dem Arbeitnehmeranteil. Die Sätze 2027 stehen noch
   * nicht fest, deshalb wird hier ausdrücklich mit den Sätzen 2026 gerechnet.
   */
  const deltaKvPv = E.kvPvBbgJahr - BBG_2026.kvPvJahr;
  const deltaRvAlv = E.rvAlvBbgJahr - BBG_2026.rvAlvJahr;
  const mehrKvPv = deltaKvPv * (BBG_2026.anSatzKv + BBG_2026.anSatzPv);
  const mehrRvAlv = deltaRvAlv * (BBG_2026.anSatzRv + BBG_2026.anSatzAlv);
  const mehrGesamt = mehrKvPv + mehrRvAlv;

  /*
   * Mehrbelastung nach Gehalt — direkt aus der Engine: Sozialabgaben 2027 mit den
   * BBG 2027 gegen 2026; dazu das Netto inklusive Steuerreform (Lohnsteuer 2027
   * nach dem Regierungsentwurf). SK I, MIT Kind, ohne KiSt — mit Kind, damit
   * die Tabelle den reinen Effekt der Grenzen zeigt; den höheren Pflegezuschlag
   * für Kinderlose 2027 zeigt der Sozialabgaben-Rechner.
   */
  const mehrNachGehalt = [5000, 6000, 7000, 9000].map((brutto) => {
    const basis = { bruttoMonat: brutto, steuerklasse: 1 as const, verheiratet: false, kinderlosUeber23: false, kirche: false };
    const a = calculateNetto({ ...basis, jahr: 2026 });
    const b = calculateNetto({ ...basis, jahr: 2027, sv2027: "entwurf" });
    return { brutto, svMehr: b.sv.summeMonat - a.sv.summeMonat, nettoDiff: b.nettoMonat - a.nettoMonat };
  });

  const weitereWerte = [
    { label: "Bezugsgröße", jahr: E.bezugsgroesseJahr, monat: E.bezugsgroesseMonat },
    {
      label: "Versicherungspflichtgrenze (JAEG)",
      jahr: E.versicherungspflichtgrenzeJahr,
      monat: E.versicherungspflichtgrenzeMonat,
    },
    {
      label: "BBG knappschaftliche Rentenversicherung",
      jahr: E.knappschaftBbgJahr,
      monat: E.knappschaftBbgMonat,
    },
  ];

  const faqs = [
    {
      q: "Wie hoch ist die Beitragsbemessungsgrenze 2027?",
      a:
        "Nach der Sozialversicherungsrechengrößen-Verordnung 2027, die das Bundeskabinett am 7. Oktober 2026 beschlossen hat, liegt sie bei " +
        eur(E.kvPvBbgJahr) +
        " im Jahr (" +
        formatEUR(E.kvPvBbgMonat) +
        " im Monat) für die Kranken- und Pflegeversicherung und bei " +
        eur(E.rvAlvBbgJahr) +
        " im Jahr (" +
        formatEUR(E.rvAlvBbgMonat) +
        " im Monat) für die Renten- und Arbeitslosenversicherung. Gültig wird die Verordnung, wenn der Bundesrat zugestimmt hat und sie verkündet ist.",
    },
    {
      q: "Sind die Werte für 2027 schon endgültig?",
      a:
        "Ja. Der Bundesrat hat der Sozialversicherungsrechengrößen-Verordnung 2027 am 20. November 2026 zugestimmt (BR-Drucksache 576/26) — mit genau den Werten, die schon im Referentenentwurf des Bundesarbeitsministeriums vom 21. September und im Kabinettsbeschluss vom 7. Oktober standen. Geändert wurde im Verfahren nichts, weil sich die Rechengrößen rechnerisch aus der Lohnentwicklung 2025 von 4,38 % ergeben. Die Werte gelten ab dem 1. Januar 2027.",
    },
    {
      q: "Warum steigt die Grenze für die Krankenversicherung 2027 so stark?",
      a:
        "Weil zwei Effekte zusammenkommen. Die Rechengrößen folgen der Lohnentwicklung 2025 von " +
        (E.lohnentwicklung2025 * 100).toLocaleString("de-DE", { minimumFractionDigits: 2 }) +
        " %. Bei der Kranken- und Pflegeversicherung kommen darüber hinaus 300 € im Monat obendrauf. Aus " +
        eur(BBG_2026.kvPvJahr) +
        " werden dadurch " +
        eur(E.kvPvBbgJahr) +
        " — ein Plus von " +
        (((E.kvPvBbgJahr - BBG_2026.kvPvJahr) / BBG_2026.kvPvJahr) * 100).toLocaleString("de-DE", {
          maximumFractionDigits: 1,
        }) +
        " %, deutlich mehr als bei Rente und Arbeitslosenversicherung.",
    },
    {
      q: "Was kostet mich die höhere Beitragsbemessungsgrenze 2027?",
      a:
        "Wer mit seinem Bruttogehalt über beiden Grenzen liegt, zahlt 2027 auf " +
        eur(deltaKvPv) +
        " mehr Bemessungsgrundlage bei KV/PV und auf " +
        eur(deltaRvAlv) +
        " mehr bei RV/ALV Beiträge. Bei unveränderten Beitragssätzen sind das rund " +
        formatEUR(mehrGesamt) +
        " mehr Arbeitnehmerbeitrag im Jahr — etwa " +
        formatEUR(mehrGesamt / 12) +
        " im Monat. Der Arbeitgeber zahlt noch einmal ungefähr denselben Betrag. Die Beitragssätze für 2027 regelt diese Verordnung allerdings nicht.",
    },
    {
      q: "Was ist der Unterschied zwischen Beitragsbemessungsgrenze und Versicherungspflichtgrenze?",
      a:
        "Die Beitragsbemessungsgrenze begrenzt die Höhe der Beiträge, die Versicherungspflichtgrenze (Jahresarbeitsentgeltgrenze) entscheidet, ob Sie die gesetzliche Krankenversicherung überhaupt verlassen dürfen. 2027 soll die Versicherungspflichtgrenze bei " +
        eur(E.versicherungspflichtgrenzeJahr) +
        " im Jahr liegen, also " +
        formatEUR(E.versicherungspflichtgrenzeMonat) +
        " im Monat. Erst wer regelmäßig darüber verdient, kann in die private Krankenversicherung wechseln.",
    },
    {
      q: "Rechnet der Brutto-Netto-Rechner schon mit den Werten 2027?",
      a:
        "Ja. Seit dem 23. Oktober 2026 rechnet der Brutto-Netto-Rechner 2027 voreingestellt mit den Grenzen von dieser Seite (6.375 € und 8.850 € im Monat) — so wie der Lohnsteuer-Programmablaufplan 2027, den das Bundesfinanzministerium am 8. Oktober 2026 im Entwurf veröffentlicht hat. Unter „Sozialabgaben 2027“ lässt sich zum Vergleich auf die amtlichen Grenzen 2026 umschalten. Der Steuerteil folgt in beiden Fällen dem Regierungsentwurf zur Einkommensteuerreform 2027.",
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
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: "Beitragsbemessungsgrenze 2027", item: CANONICAL },
    ],
  };

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": CANONICAL,
    url: CANONICAL,
    name: "Beitragsbemessungsgrenze 2027",
    inLanguage: "de-DE",
    dateModified: STAND.iso,
    isPartOf: { "@id": `${BASE}/#website` },
    publisher: { "@id": `${BASE}/#organization` },
    citation: {
      "@type": "Legislation",
      name: "Sozialversicherungsrechengrößen-Verordnung 2027 (Kabinettsbeschluss)",
      legislationJurisdiction: "Deutschland",
      legislationDate: BBG_2027_STATUS.datum,
      url: BBG_2027_STATUS.quelle,
    },
  };

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pt-8 pb-16">
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-6 flex-wrap">
          <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
          <ChevronRight size={14} className="flex-shrink-0" />
          <span className="text-[#16181D] font-medium">Beitragsbemessungsgrenze 2027</span>
        </nav>

        <header className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E60A1C]/10 border border-[#E60A1C]/25 text-[#E60A1C] text-xs font-bold mb-4">
            <Gavel size={14} />
            {BBG_2027_STATUS.kurz} — beschlossen
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16181D] leading-tight mb-3">
            Beitragsbemessungsgrenze 2027: {eur(E.kvPvBbgJahr)} und {eur(E.rvAlvBbgJahr)}
          </h1>
          <p className="text-base sm:text-lg text-black/70 leading-relaxed max-w-3xl">
            Der Bundesrat hat der Sozialversicherungsrechengrößen-Verordnung 2027 am 20. November 2026
            zugestimmt — mit denselben Werten wie im Entwurf des Bundesarbeitsministeriums vom 21. September
            und im Kabinettsbeschluss vom 7. Oktober. Grundlage ist die Lohnentwicklung 2025 von{" "}
            {(E.lohnentwicklung2025 * 100).toLocaleString("de-DE", { minimumFractionDigits: 2 })} % —
            alle Rechengrößen steigen. Die Werte gelten ab dem 1. Januar 2027.
          </p>
          <div className="mt-4">
            <ReviewerByline updatedDisplay={STAND.display} />
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
          {grenzen.map((g) => (
            <div key={g.titel} className="bg-white border border-black/[0.08] rounded-2xl p-5 shadow-sm">
              <div className="text-[10px] font-mono uppercase tracking-widest text-black/45 mb-2">
                {g.titel}
              </div>
              <div className="text-3xl font-extrabold text-[#16181D] tabular-nums mb-1">{eur(g.jahr)}</div>
              <div className="text-sm text-black/60 mb-3">
                im Jahr · <strong className="text-[#16181D]">{formatEUR(g.monat)}</strong> im Monat
              </div>
              <div className="flex items-center gap-1.5 text-xs text-[#0E9F6E] font-semibold mb-2">
                <TrendingUp size={13} />
                von {eur(g.vorjahr)} in 2026 (+
                {(((g.jahr - g.vorjahr) / g.vorjahr) * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %)
              </div>
              <p className="text-xs text-black/55 leading-relaxed">{g.hinweis}</p>
            </div>
          ))}
        </section>

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Alle Rechengrößen 2027 im Überblick</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-black/10 text-left">
                  <th className="py-2.5 pr-4 font-bold text-[#16181D]">Rechengröße</th>
                  <th className="py-2.5 pr-4 font-bold text-[#16181D] text-right">pro Monat</th>
                  <th className="py-2.5 font-bold text-[#16181D] text-right">pro Jahr</th>
                </tr>
              </thead>
              <tbody>
                {[...grenzen.map((g) => ({ label: `BBG ${g.titel}`, monat: g.monat, jahr: g.jahr })), ...weitereWerte].map(
                  (r) => (
                    <tr key={r.label} className="border-b border-black/[0.06]">
                      <td className="py-2.5 pr-4 text-black/75">{r.label}</td>
                      <td className="py-2.5 pr-4 text-right tabular-nums text-[#16181D] font-semibold">
                        {formatEUR(r.monat)}
                      </td>
                      <td className="py-2.5 text-right tabular-nums text-[#16181D] font-semibold">{eur(r.jahr)}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/45 mt-3 flex items-start gap-1.5">
            <Info size={13} className="flex-shrink-0 mt-0.5" />
            Quelle:{" "}
            <a href={BBG_2027_STATUS.quelle} className="underline hover:text-[#16181D]" rel="noopener" target="_blank">
              {BBG_2027_STATUS.quelleName}
            </a>
            ; Werte unverändert gegenüber dem Referentenentwurf vom 21. September 2026. Vorläufiges
            Durchschnittsentgelt der Rentenversicherung 2027:{" "}
            {eur(E.durchschnittsentgeltVorlaeufig2027)}.
          </p>
        </section>

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">
            Was die höheren Grenzen kosten
          </h2>
          <div className="bg-black/[0.03] border border-black/[0.10] rounded-2xl p-5">
            <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
              Betroffen ist nur, wer über den Grenzen verdient — für alle anderen ändert sich durch
              die Anhebung nichts. Oberhalb beider Grenzen wächst die Bemessungsgrundlage um{" "}
              {eur(deltaKvPv)} bei Kranken- und Pflegeversicherung und um {eur(deltaRvAlv)} bei Rente
              und Arbeitslosenversicherung.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white border border-black/[0.08] rounded-xl p-4">
                <div className="text-xs text-black/50 mb-1">Mehrbeitrag KV/PV</div>
                <div className="text-xl font-extrabold text-[#16181D] tabular-nums">{formatEUR(mehrKvPv)}</div>
                <div className="text-xs text-black/50 mt-1">im Jahr</div>
              </div>
              <div className="bg-white border border-black/[0.08] rounded-xl p-4">
                <div className="text-xs text-black/50 mb-1">Mehrbeitrag RV/ALV</div>
                <div className="text-xl font-extrabold text-[#16181D] tabular-nums">{formatEUR(mehrRvAlv)}</div>
                <div className="text-xs text-black/50 mt-1">im Jahr</div>
              </div>
              <div className="bg-white border border-[#E60A1C]/25 rounded-xl p-4">
                <div className="text-xs text-black/50 mb-1">Zusammen</div>
                <div className="text-xl font-extrabold text-[#E60A1C] tabular-nums">{formatEUR(mehrGesamt)}</div>
                <div className="text-xs text-black/50 mt-1">{formatEUR(mehrGesamt / 12)} im Monat</div>
              </div>
            </div>
            <p className="text-xs text-black/45 mt-4 flex items-start gap-1.5">
              <Info size={13} className="flex-shrink-0 mt-0.5" />
              Arbeitnehmeranteil bei fortgeschriebenen Beitragssätzen 2026 (KV 8,75 %, PV 1,8 %,
              RV 9,3 %, ALV 1,3 %). Die Beitragssätze 2027 regelt die Verordnung nicht — steigen sie,
              fällt die Mehrbelastung höher aus. Der Arbeitgeber trägt noch einmal etwa denselben Betrag.
            </p>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-[#16181D] mt-8 mb-3">Mehrbelastung nach Bruttogehalt</h3>
          <div className="bg-white border border-black/[0.10] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm sm:text-base min-w-[480px]">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                  <th className="py-3 px-4">Brutto / Monat</th>
                  <th className="py-3 px-4 text-right">Mehr Sozialabgaben</th>
                  <th className="py-3 px-4 text-right">Netto 2027 vs. 2026</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {mehrNachGehalt.map((z) => (
                  <tr key={z.brutto}>
                    <td className="py-3 px-4 font-mono font-bold text-[#16181D]">{formatEUR(z.brutto)}</td>
                    <td className="py-3 px-4 text-right font-mono">+{formatEUR(z.svMehr)}</td>
                    <td className={`py-3 px-4 text-right font-mono font-bold ${z.nettoDiff >= 0 ? "text-emerald-700" : "text-[#E60A1C]"}`}>
                      {z.nettoDiff >= 0 ? "+" : "−"}{formatEUR(Math.abs(z.nettoDiff))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/45 mt-3">
            Arbeitnehmeranteil pro Monat, Steuerklasse I, mit einem Kind, ohne Kirchensteuer. Kinderlose ab 23 zahlen 2027
            zusätzlich 0,3 Punkte mehr Pflegezuschlag (Regierungsentwurf). „Netto 2027 vs. 2026“ enthält auch die
            Entlastung der Steuerreform 2027 (Regierungsentwurf) und zeigt, was unterm Strich bleibt. Beide Werte sind vorläufig.
            Mit Ihrem eigenen Gehalt rechnet der{" "}
            <Link href="/sozialabgaben-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">Sozialabgaben-Rechner 2027</Link>.
          </p>
        </section>

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-4">Passende Rechner</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { href: "/sozialabgaben-rechner-2027", label: "Sozialabgaben-Rechner 2027", desc: "Ihre Mehrbelastung mit eigenem Gehalt" },
              { href: "/brutto-netto-rechner-2027", label: "Steuerreform-Rechner 2027", desc: "Wie viel mehr Netto bringt die Reform?" },
              { href: "/beitragsbemessungsgrenze-2026", label: "Beitragsbemessungsgrenze 2026", desc: "Die amtlichen Werte im Vergleich" },
              { href: "/private-krankenversicherung-vs-gesetzlich", label: "PKV oder GKV", desc: "Ab der Versicherungspflichtgrenze" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="group flex items-center justify-between gap-3 bg-white border border-black/[0.08] rounded-2xl p-4 hover:border-[#E60A1C]/40 hover:shadow-md transition-all"
              >
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#16181D] group-hover:text-[#E60A1C] transition-colors">
                    {l.label}
                  </div>
                  <div className="text-xs text-black/50 mt-0.5">{l.desc}</div>
                </div>
                <Wallet2 size={16} className="text-black/30 group-hover:text-[#E60A1C] flex-shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-5">Häufige Fragen</h2>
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
