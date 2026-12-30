import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Info, TrendingUp, Gavel, Wallet2 } from "lucide-react";
import { calculateNetto, formatEUR, SV_RECHENGROESSEN_2027_ENTWURF as E, BBG_2026 } from "@/lib/taxCalculator";
import ReviewerByline from "@/components/ReviewerByline";
import { Tabelle } from "@/components/ToolKit";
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
 * Die Arbeitnehmersätze sind 2027 dieselben wie 2026 (KV 7,3 % + halber Ø
 * Zusatzbeitrag 1,45 %, PV 1,8 %, RV 9,3 %, ALV 1,3 %); nur der Pflegezuschlag
 * für Kinderlose steigt um 0,3 Punkte.
 */

const BASE = "https://bruttonettocalculator.com";
const CANONICAL = `${BASE}/beitragsbemessungsgrenze-2027`;

const eur = (v: number) => v.toLocaleString("de-DE") + " €";

const STAND = pageStand("/beitragsbemessungsgrenze-2027");

export const metadata: Metadata = {
  title: "Beitragsbemessungsgrenze 2027: Rente 106.200 €, KV 76.500 €",
  description:
    "Beitragsbemessungsgrenze 2027 (Bundesrat 20.11.2026): 76.500 € für Kranken- und Pflegeversicherung, 106.200 € für Rente und Arbeitslosenversicherung.",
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
    description: "Alle beschlossenen Werte 2027 inkl. Versicherungspflichtgrenze und Mehrbelastung.",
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
   * Bemessungsgrundlage mal dem Arbeitnehmeranteil (mit Kind, Ø Zusatzbeitrag).
   */
  const deltaKvPv = E.kvPvBbgJahr - BBG_2026.kvPvJahr;
  const deltaRvAlv = E.rvAlvBbgJahr - BBG_2026.rvAlvJahr;
  const mehrKvPv = deltaKvPv * (BBG_2026.anSatzKv + BBG_2026.anSatzPv);
  const mehrRvAlv = deltaRvAlv * (BBG_2026.anSatzRv + BBG_2026.anSatzAlv);
  const mehrGesamt = mehrKvPv + mehrRvAlv;

  /*
   * Mehrbelastung nach Gehalt, direkt aus der Engine: Arbeitnehmeranteil 2027
   * minus 2026, einmal mit Kind (nur die Grenzen) und einmal kinderlos ab 23
   * (Grenzen plus 0,3 Punkte höherer Pflegezuschlag). Weil die Lohnsteuer ab
   * Januar vorerst gleich bleibt, sinkt das Netto um genau diesen Betrag.
   */
  const mehrNachGehalt = [4000, 5000, 6000, 7000, 8000, 9000].map((brutto) => {
    const sv = (jahr: 2026 | 2027, kinderlosUeber23: boolean) =>
      calculateNetto({ bruttoMonat: brutto, steuerklasse: 1, verheiratet: false, kinderlosUeber23, kirche: false, jahr }).sv.summeMonat;
    return { brutto, mitKind: sv(2027, false) - sv(2026, false), kinderlos: sv(2027, true) - sv(2026, true) };
  });

  /** Höchster Arbeitnehmerbeitrag je Zweig und Monat; der Arbeitgeber zahlt dasselbe. */
  const hoechst = [
    { name: "Krankenversicherung", satz: BBG_2026.anSatzKv, neu: E.kvPvBbgMonat, alt: BBG_2026.kvPvJahr / 12 },
    { name: "Pflegeversicherung", satz: BBG_2026.anSatzPv, neu: E.kvPvBbgMonat, alt: BBG_2026.kvPvJahr / 12 },
    { name: "Rentenversicherung", satz: BBG_2026.anSatzRv, neu: E.rvAlvBbgMonat, alt: BBG_2026.rvAlvJahr / 12 },
    { name: "Arbeitslosenversicherung", satz: BBG_2026.anSatzAlv, neu: E.rvAlvBbgMonat, alt: BBG_2026.rvAlvJahr / 12 },
  ].map((h) => ({ name: h.name, neu: h.neu * h.satz, alt: h.alt * h.satz }));
  hoechst.push({ name: "Zusammen", neu: hoechst.reduce((s, h) => s + h.neu, 0), alt: hoechst.reduce((s, h) => s + h.alt, 0) });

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
        eur(E.kvPvBbgJahr) +
        " im Jahr (" +
        formatEUR(E.kvPvBbgMonat) +
        " im Monat) für die Kranken- und Pflegeversicherung und " +
        eur(E.rvAlvBbgJahr) +
        " im Jahr (" +
        formatEUR(E.rvAlvBbgMonat) +
        " im Monat) für die Renten- und Arbeitslosenversicherung. Die Werte gelten bundesweit ab dem 1. Januar 2027.",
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
        " mehr bei RV/ALV Beiträge. Das sind mit Kind " +
        formatEUR(mehrGesamt) +
        " mehr Arbeitnehmerbeitrag im Jahr, also " +
        formatEUR(mehrGesamt / 12) +
        " im Monat (Zusatzbeitrag 2,9 %). Der Arbeitgeber zahlt denselben Betrag noch einmal. Kinderlose ab 23 zahlen durch den höheren Pflegezuschlag etwas mehr.",
    },
    {
      q: "Was ist der Unterschied zwischen Beitragsbemessungsgrenze und Versicherungspflichtgrenze?",
      a:
        "Die Beitragsbemessungsgrenze begrenzt die Höhe der Beiträge, die Versicherungspflichtgrenze (Jahresarbeitsentgeltgrenze) entscheidet, ob Sie die gesetzliche Krankenversicherung überhaupt verlassen dürfen. 2027 liegt die Versicherungspflichtgrenze bei " +
        eur(E.versicherungspflichtgrenzeJahr) +
        " im Jahr, also " +
        formatEUR(E.versicherungspflichtgrenzeMonat) +
        " im Monat. Erst wer regelmäßig darüber verdient, kann in die private Krankenversicherung wechseln. Wer am 31.12.2026 schon privat versichert war, bleibt es mit mehr als 80.550 € im Jahr.",
    },
    {
      q: "Wie hoch ist der Höchstbeitrag zur Krankenversicherung 2027?",
      a:
        "Mit dem durchschnittlichen Zusatzbeitrag von 2,9 % zahlen Arbeitnehmer höchstens " +
        formatEUR(hoechst[0].neu) +
        " im Monat, 2026 waren es " +
        formatEUR(hoechst[0].alt) +
        ". Dazu kommen bis zu " +
        formatEUR(hoechst[1].neu) +
        " für die Pflegeversicherung, kinderlos ab 23 bis zu " +
        formatEUR(hoechst[1].neu + E.kvPvBbgMonat * 0.009) +
        ". Privat Versicherte bekommen vom Arbeitgeber die Hälfte ihres Beitrags, höchstens ebenfalls " +
        formatEUR(hoechst[0].neu) +
        " für die Krankenversicherung.",
    },
    {
      q: "Rechnet der Brutto-Netto-Rechner schon mit den Werten 2027?",
      a:
        "Ja. Für 2027 rechnet er mit 6.375 € und 8.850 € im Monat und mit dem höheren Pflegezuschlag für Kinderlose. Die Lohnsteuer berechnet er so, wie es Arbeitgeber ab Januar tun: vorerst weiter nach den Regeln 2026. Die geplante Steuerreform können Sie zum Vergleich dazuschalten.",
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
      name: "Sozialversicherungsrechengrößen-Verordnung 2027 (Bundesrat 20.11.2026)",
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
            Beschlossen: {BBG_2027_STATUS.kurz}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#16181D] leading-tight mb-3">
            Beitragsbemessungsgrenze 2027: {eur(E.kvPvBbgJahr)} und {eur(E.rvAlvBbgJahr)}
          </h1>
          <p className="text-base sm:text-lg text-black/70 leading-relaxed max-w-3xl">
            Der Bundesrat hat der Sozialversicherungsrechengrößen-Verordnung 2027 am 20. November 2026
            zugestimmt, die Werte gelten ab dem 1. Januar 2027. Bis zu diesen Beträgen zahlen Sie Beiträge zur
            Sozialversicherung, vom Gehalt darüber nicht. Grundlage ist die Lohnentwicklung 2025 von{" "}
            {(E.lohnentwicklung2025 * 100).toLocaleString("de-DE", { minimumFractionDigits: 2 })} %.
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
              Betroffen ist nur, wer mehr als 5.812,50 € brutto im Monat verdient. Für alle anderen ändert sich
              durch die Anhebung nichts. Oberhalb beider Grenzen wächst die Bemessungsgrundlage um{" "}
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
              Arbeitnehmeranteil mit Kind: Krankenversicherung 8,75 % (Zusatzbeitrag 2,9 %), Pflege 1,8 %,
              Rente 9,3 %, Arbeitslosenversicherung 1,3 %. Der Arbeitgeber trägt noch einmal denselben Betrag.
            </p>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-[#16181D] mt-8 mb-3">Mehrbelastung nach Bruttogehalt</h3>
          <div className="bg-white border border-black/[0.10] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                  <th className="py-3 px-4">Brutto / Monat</th>
                  <th className="py-3 px-4 text-right">Mit Kind</th>
                  <th className="py-3 px-4 text-right">Kinderlos ab 23</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {mehrNachGehalt.map((z) => (
                  <tr key={z.brutto}>
                    <td className="py-3 px-4 font-mono font-bold text-[#16181D]">{formatEUR(z.brutto)}</td>
                    <td className="py-3 px-4 text-right font-mono">{z.mitKind < 0.005 ? "0 €" : `+${formatEUR(z.mitKind)}`}</td>
                    <td className="py-3 px-4 text-right font-mono">+{formatEUR(z.kinderlos)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/45 mt-3">
            Mehr Sozialabgaben pro Monat gegenüber 2026 (Arbeitnehmeranteil, Zusatzbeitrag 2,9 %). Um genau diesen Betrag sinkt
            Ihr Netto ab Januar, denn die Lohnsteuer bleibt vorerst gleich. Einen Teil holen Sie sich über die Steuererklärung
            zurück, weil die Beiträge absetzbar sind. Kinderlose zahlen zusätzlich 0,3 Punkte mehr Pflegezuschlag.
            Mit Ihrem eigenen Gehalt rechnet der{" "}
            <Link href="/sozialabgaben-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">Sozialabgaben-Rechner 2027</Link>.
          </p>
        </section>

        <section data-section="" className="mb-12" id="hoechstbeitraege">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Höchstbeiträge 2027 im Monat</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            So viel zahlen Sie höchstens, wenn Ihr Gehalt an oder über der jeweiligen Grenze liegt. Jeder Euro darüber kostet keine
            weiteren Beiträge. Gerechnet mit 2,9 % Zusatzbeitrag und Kind; Kinderlose zahlen {formatEUR(E.kvPvBbgMonat * 0.009)} mehr
            für die Pflege.
          </p>
          <Tabelle
            minBreite={620}
            kopf={["Versicherung", "Arbeitnehmer", "Arbeitgeber", "Zusammen", "Arbeitnehmer 2026"]}
            zeilen={hoechst.map((h) => [h.name, formatEUR(h.neu), formatEUR(h.neu), formatEUR(2 * h.neu), formatEUR(h.alt)])}
          />
        </section>

        <section data-section="" className="mb-12" id="versicherungspflichtgrenze">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">
            Versicherungspflichtgrenze 2027: Wer in die PKV wechseln darf
          </h2>
          <div className="text-sm sm:text-base text-black/75 leading-relaxed space-y-4 mb-4">
            <p>
              Die Jahresarbeitsentgeltgrenze steigt von 77.400 € auf {eur(E.versicherungspflichtgrenzeJahr)}. Zum Jahresarbeitsentgelt
              zählen das regelmäßige Gehalt und feste Sonderzahlungen wie Weihnachts- und Urlaubsgeld, nicht aber Überstunden und
              Boni, die nicht zugesagt sind.
            </p>
            <p>
              Wechseln können Sie, wenn Ihr Gehalt die Grenze im laufenden Jahr überschreitet und voraussichtlich auch die des
              nächsten Jahres. Wer 2026 knapp über 77.400 € lag und 2027 unter {eur(E.versicherungspflichtgrenzeJahr)} bleibt, wird
              zum Jahreswechsel wieder versicherungspflichtig. Privat Versicherte können sich davon innerhalb von drei Monaten
              befreien lassen (§ 8 SGB V), diese Entscheidung gilt aber dauerhaft.
            </p>
          </div>
          <Tabelle
            minBreite={620}
            kopf={["Regelmäßiges Entgelt 2027", "Im Monat bei 12 Gehältern", "Status"]}
            zeilen={[
              [`bis ${eur(E.kvPvBbgJahr)}`, `bis ${formatEUR(E.kvPvBbgMonat)}`, "pflichtversichert, Beitrag auf das ganze Gehalt"],
              [`bis ${eur(E.versicherungspflichtgrenzeJahr)}`, `bis ${formatEUR(E.versicherungspflichtgrenzeMonat)}`, "pflichtversichert, Beitrag gedeckelt"],
              [`über ${eur(E.versicherungspflichtgrenzeJahr)}`, `über ${formatEUR(E.versicherungspflichtgrenzeMonat)}`, "freiwillig gesetzlich oder privat"],
            ]}
          />
        </section>

        <section data-section="" className="mb-12" id="verlauf">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Beitragsbemessungsgrenzen seit 2022</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            Jahreswerte. Für Rente und Arbeitslosenversicherung gelten bis 2024 die Werte für Westdeutschland, seit 2025 ist die
            Grenze bundeseinheitlich.
          </p>
          <Tabelle
            minBreite={620}
            kopf={["Jahr", "Kranken/Pflege", "Rente/Arbeitslose", "Versicherungspflichtgrenze"]}
            zeilen={[
              [2027, eur(E.kvPvBbgJahr), eur(E.rvAlvBbgJahr), eur(E.versicherungspflichtgrenzeJahr)],
              [2026, eur(BBG_2026.kvPvJahr), eur(BBG_2026.rvAlvJahr), "77.400 €"],
              [2025, "66.150 €", "96.600 €", "73.800 €"],
              [2024, "62.100 €", "90.600 €", "69.300 €"],
              [2023, "59.850 €", "87.600 €", "66.600 €"],
              [2022, "58.050 €", "84.600 €", "64.350 €"],
            ]}
          />
        </section>

        <section data-section="" className="mb-12">
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-4">Passende Rechner</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { href: "/sozialabgaben-rechner-2027", label: "Sozialabgaben-Rechner 2027", desc: "Ihre Mehrbelastung mit eigenem Gehalt" },
              { href: "/brutto-netto-rechner-2027", label: "Steuerreform-Rechner 2027", desc: "Wie viel mehr Netto bringt die Reform?" },
              { href: "/beitragsbemessungsgrenze-2026", label: "Beitragsbemessungsgrenze 2026", desc: "Die Werte für das laufende Jahr" },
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
