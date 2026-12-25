import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Gavel, ArrowRight } from "lucide-react";
import SozialabgabenRechner2027 from "./SozialabgabenRechner2027";
import ReviewerByline from "@/components/ReviewerByline";
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF as E } from "@/lib/taxCalculator";
import { SV_2026, sv2027, berechneSv } from "@/lib/sozialabgaben2027";
import { pageImageUrl } from "@/lib/pageImage";
import { pageStand } from "@/lib/pageDates";
import { BBG_2027_FINAL, BBG_2027_STATUS } from "@/lib/config2027";
import { eurDe, eurDeSigned } from "@/lib/vergleich2027";
import { KASSENLISTE, aenderung2027 } from "@/data/kassenliste";

/**
 * Sozialabgaben-Rechner 2027 — "Wie viel mehr zahle ich 2027?"
 *
 * Ergänzt /beitragsbemessungsgrenze-2027 (Referenzseite zu den Grenzwerten)
 * um die interaktive Frage, die Suchende eigentlich stellen: Was kostet mich
 * das bei MEINEM Gehalt? Alle Werte 2027 stehen fest (Stand 25.12.2026).
 */

const BASE = "https://bruttonettocalculator.com";
const CANONICAL = `${BASE}/sozialabgaben-rechner-2027`;

const STAND = pageStand("/sozialabgaben-rechner-2027");

// „sozialabgaben rechner 2027“ (Pos. 2–2,7) bleibt im Titel vorn; dazu
// „beitragsbemessungsgrenze 2027 rechner“ (Pos. 3,4).
// GSC (DE, 28 Tage bis 24.10.2026): "höhere sozialabgaben 2027" 1.342 Impressionen auf
// Pos. 9,2, "höhere sozialabgaben für gutverdiener rechner" Pos. 7,8. Die BBG hat eine
// eigene Seite (/beitragsbemessungsgrenze-2027), der Titel überlässt ihr das Wort.
const TITLE = "Höhere Sozialabgaben 2027: Rechner für Gutverdiener";
const DESCRIPTION = `Sozialabgaben 2027 berechnen: neue Beitragsbemessungsgrenzen (KV ${E.kvPvBbgMonat.toLocaleString("de-DE")} €, RV ${E.rvAlvBbgMonat.toLocaleString("de-DE")} €), Zusatzbeitrag 2,9 %, Pflege 0,9 % für Kinderlose.`;

/*
 * Beitragsbemessungsgrenzen 2026 ↔ 2027, Monat und Jahr — direkt aus der
 * Engine-Konfiguration (BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF).
 */
const BBG_ZEILEN = [
  { label: "Kranken- und Pflegeversicherung (KV/PV)", jahr26: BBG_2026.kvPvJahr, jahr27: E.kvPvBbgJahr, monat27: E.kvPvBbgMonat },
  { label: "Renten- und Arbeitslosenversicherung (RV/AV)", jahr26: BBG_2026.rvAlvJahr, jahr27: E.rvAlvBbgJahr, monat27: E.rvAlvBbgMonat },
];

/*
 * „Wer zahlt 2027 mehr?“ — Arbeitnehmeranteil 2026 und 2027 im Monat, kinderlos
 * ab 23 und mit einem Kind, jeweils mit 2,9 % Zusatzbeitrag.
 */
const anteil = (monat: number, kinder: number) => {
  const person = { bruttoJahr: monat * 12, kinder, ueber23: true, sachsen: false };
  const a = berechneSv(SV_2026, person).an.summe / 12;
  const b = berechneSv(sv2027(), person).an.summe / 12;
  return { a, b, diff: b - a };
};
const ZEILEN = [2500, 3000, 4000, 5000, 5812.5, 6500, 7000, 8000, 8850, 10000].map((monat) => ({
  monat,
  ...anteil(monat, 0),
  mitKind: anteil(monat, 1).diff,
}));
const zeile = (monat: number) => ZEILEN.find((z) => z.monat === monat)!;
const HOECHST = zeile(10000);
const BEISPIEL_3000 = zeile(3000);
const BEISPIEL_4000 = zeile(4000);

const TEURER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) > 0).length;
const GUENSTIGER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) < 0).length;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "sozialabgaben 2027",
    "sozialabgaben rechner 2027",
    "sozialversicherungsbeiträge 2027",
    "rentenbeitrag 2027",
    "zusatzbeitrag 2027",
    "beitragsbemessungsgrenze 2027 rechner",
    "mehrbelastung 2027",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
    images: [pageImageUrl("/sozialabgaben-rechner-2027")],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** Ganze Euro ohne ",00", sonst mit Cent (5.812,50 €). */
const eur0 = (v: number) => (Number.isInteger(v) ? v.toLocaleString("de-DE") + " €" : eurDe(v));

const FAQS = [
  {
    q: "Steigen die Sozialabgaben 2027?",
    a: `Für Gutverdiener und Kinderlose ja. Die Beitragsbemessungsgrenzen steigen auf ${eur0(E.kvPvBbgJahr)} im Jahr (Kranken- und Pflegeversicherung) und ${eur0(E.rvAlvBbgJahr)} (Renten- und Arbeitslosenversicherung). Kinderlose ab 23 zahlen in der Pflegeversicherung 0,9 statt 0,6 Prozentpunkte Zuschlag. Der Rentenbeitrag bleibt bei 18,6 %, der durchschnittliche Zusatzbeitrag der Krankenkassen bei 2,9 %.`,
  },
  {
    q: "Wie viel mehr Sozialabgaben zahle ich 2027?",
    a: `Das hängt vom Gehalt ab. Ohne Kinder sind es bei ${eur0(3000)} brutto ${eurDe(BEISPIEL_3000.diff)} mehr im Monat, bei ${eur0(4000)} ${eurDe(BEISPIEL_4000.diff)} und bei ${eur0(10000)} ${eurDe(HOECHST.diff)}. Mit Kind ändert sich bis ${eur0(BBG_2026.kvPvJahr / 12)} brutto nichts, bei ${eur0(10000)} sind es ${eurDe(HOECHST.mitKind)} mehr. Dazu kommt oder davon ab geht, was Ihre Krankenkasse am Zusatzbeitrag ändert.`,
  },
  {
    q: "Betrifft mich die höhere Beitragsbemessungsgrenze 2027?",
    a: `Nur wenn Sie mehr als ${eur0(BBG_2026.kvPvJahr / 12)} brutto im Monat verdienen (Kranken- und Pflegeversicherung) oder mehr als ${eur0(BBG_2026.rvAlvJahr / 12)} (Renten- und Arbeitslosenversicherung). Darunter ändern die neuen Grenzen nichts.`,
  },
  {
    q: "Steigt der Rentenbeitrag 2027?",
    a: "Nein. Der Beitragssatz bleibt 2027 bei 18,6 %, davon zahlen Sie die Hälfte. Der Rentenversicherungsbericht 2026 der Bundesregierung rechnet für 2028 mit einem Anstieg auf 19,8 %.",
  },
  {
    q: "Wie hoch ist der Zusatzbeitrag der Krankenkassen 2027?",
    a: `Im Durchschnitt 2,9 % wie 2026, das hat das Bundesgesundheitsministerium am 30. Oktober 2026 festgelegt. Jede Kasse beschließt ihren eigenen Satz: ${TEURER} Kassen erhöhen zum Jahreswechsel, ${GUENSTIGER} senken. Im Rechner wählen Sie Ihre Kasse aus, die Sätze 2026 und 2027 sind hinterlegt.`,
  },
  {
    q: "Zahlt der Arbeitgeber 2027 auch mehr?",
    a: "Ja, für Beschäftigte über den bisherigen Beitragsbemessungsgrenzen. Kranken-, Renten- und Arbeitslosenversicherung teilen sich beide je zur Hälfte. Den Pflegezuschlag für Kinderlose zahlt der Arbeitnehmer allein. Die Insolvenzgeldumlage sinkt für Arbeitgeber 2027 von 0,15 auf 0,12 %.",
  },
  {
    q: "Zahlen Kinderlose 2027 mehr für die Pflegeversicherung?",
    a: `Ja. Der Zuschlag für Kinderlose ab 23 steigt zum 1. Januar 2027 von 0,6 auf 0,9 Prozentpunkte, ihr Anteil damit von 2,4 auf 2,7 % (Sachsen: 3,2 %). Bei ${eur0(3000)} brutto sind das ${eurDe(BEISPIEL_3000.diff)} mehr im Monat. Das Pflegeneuordnungsgesetz haben Bundestag (11. Dezember) und Bundesrat (18. Dezember 2026) beschlossen.`,
  },
  // Google Trends DE (7 Tage bis 17.12.2026), Thema „pflegeversicherung“: Breakout.
  {
    q: "Wer gilt als kinderlos in der Pflegeversicherung?",
    a: "Wer das 23. Lebensjahr vollendet hat und nie ein leibliches, Adoptiv-, Stief- oder Pflegekind hatte. Das Alter des Kindes spielt keine Rolle: Auch wer erwachsene Kinder hat oder wessen Kind verstorben ist, zahlt den Zuschlag nicht. Ohne Kinder befreit sind vor 1940 Geborene, Wehr- und Zivildienstleistende und Bezieher von Grundsicherungsgeld (§ 55 Abs. 3 SGB XI).",
  },
  // Google Trends DE (30 Tage bis 6.10.2026), Thema „sozialabgaben“: „sozialabgaben
  // gutverdiener“, „höhere sozialabgaben 2027“ und „warum zahlen beamte keine
  // sozialabgaben“ jeweils Breakout.
  {
    q: "Zahlen Gutverdiener 2027 höhere Sozialabgaben?",
    a: `Ja. Wer über den bisherigen Beitragsbemessungsgrenzen verdient, zahlt 2027 auf einen größeren Teil des Gehalts Beiträge. Bei ${eur0(7000)} brutto sind das ohne Kinder ${eurDe(zeile(7000).diff)} mehr im Monat, bei ${eur0(8850)} ${eurDe(zeile(8850).diff)}. Darüber steigt der Betrag nicht weiter.`,
  },
  {
    q: "Warum zahlen Beamte keine Sozialabgaben?",
    a: "Beamte sind in der Renten-, Kranken- und Arbeitslosenversicherung versicherungsfrei (§ 5 SGB VI, § 6 SGB V, § 27 SGB III), weil der Dienstherr sie anders absichert: Statt Rente gibt es eine Pension aus dem Haushalt, statt gesetzlicher Krankenversicherung eine Beihilfe von meist 50 bis 80 % der Krankheitskosten, und arbeitslos werden können Beamte auf Lebenszeit praktisch nicht. Den Rest der Krankheitskosten versichern sie privat und zahlen die Beiträge selbst, ebenso die Pflegepflichtversicherung. Die steigenden Sozialabgaben 2027 treffen sie deshalb nicht; was netto bleibt, zeigt der Beamten-Rechner.",
  },
];

export default function SozialabgabenRechner2027Page() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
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
      { "@type": "ListItem", position: 2, name: "Sozialabgaben-Rechner 2027", item: CANONICAL },
    ],
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": CANONICAL,
    url: CANONICAL,
    name: TITLE,
    description: DESCRIPTION,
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

      <section className="tool-hero relative border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 sm:pt-10 pb-14 sm:pb-20">
          <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-6 flex-wrap" aria-label="Brotkrumen">
            <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
            <ChevronRight size={14} className="flex-shrink-0" />
            <span className="text-[#16181D] font-medium">Sozialabgaben-Rechner 2027</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E60A1C]/10 border border-[#E60A1C]/25 text-[#E60A1C] text-xs font-bold mb-4">
            <Gavel size={14} />
            Grenzen 2027: {BBG_2027_STATUS.kurz}
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight mb-4 max-w-4xl">
            Höhere Sozialabgaben 2027: <span className="text-gradient-accent">Rechner für Ihr Gehalt</span>
          </h1>
          <p className="text-base sm:text-lg text-black/75 max-w-3xl leading-relaxed">
            Ab Januar 2027 steigen die Beitragsbemessungsgrenzen und der Pflegezuschlag für Kinderlose, viele
            Krankenkassen ändern ihren Zusatzbeitrag. Geben Sie Ihr Bruttogehalt ein und wählen Sie Ihre Kasse.
            Der Rechner zeigt Ihre Beiträge 2026 und 2027 nebeneinander. Ohne Kinder zahlen Sie bei{" "}
            {eur0(4000)} brutto <strong>{eurDe(BEISPIEL_4000.diff)} mehr im Monat</strong>, bei {eur0(10000)}{" "}
            <strong>{eurDe(HOECHST.diff)}</strong>.
          </p>
          <div className="mt-5">
            <ReviewerByline updatedDisplay={STAND.display} />
          </div>
        </div>
      </section>

      <SozialabgabenRechner2027 />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16 space-y-12">
        <section aria-labelledby="bbg-2027">
          <h2 id="bbg-2027" className="text-2xl font-extrabold text-[#16181D] mb-3">Beitragsbemessungsgrenze 2027: alle Werte</h2>
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[620px]">
              <caption className="sr-only">Beitragsbemessungsgrenzen 2026 und 2027 je Monat und Jahr</caption>
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th scope="col" className="px-4 py-3 font-bold">Versicherungszweig</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2026 / Monat</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2027 / Monat</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2026 / Jahr</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2027 / Jahr</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {BBG_ZEILEN.map((z) => (
                  <tr key={z.label} className="border-b border-black/[0.05] last:border-0">
                    <th scope="row" className="px-4 py-3 font-semibold text-left">{z.label}</th>
                    <td className="px-4 py-3 text-right whitespace-nowrap">{eurDe(z.jahr26 / 12)}</td>
                    <td className="px-4 py-3 text-right font-bold whitespace-nowrap">{eurDe(z.monat27)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">{eurDe(z.jahr26)}</td>
                    <td className="px-4 py-3 text-right font-bold whitespace-nowrap">{eurDe(z.jahr27)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!BBG_2027_FINAL && (
            <p className="text-sm text-black/60 mt-3">
              Stand: Rechengrößen-Verordnung 2027, {BBG_2027_STATUS.satz}.
            </p>
          )}
        </section>

        <section aria-labelledby="wer-zahlt-mehr">
          <h2 id="wer-zahlt-mehr" className="text-2xl font-extrabold text-[#16181D] mb-3">Wer zahlt 2027 mehr?</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            Die neuen Grenzen treffen nur Gehälter über {eur0(BBG_2026.kvPvJahr / 12)} im Monat. Den höheren
            Pflegezuschlag zahlen alle Kinderlosen ab 23. Die Tabelle zeigt den Arbeitnehmeranteil pro Monat mit
            2,9 % Zusatzbeitrag.
          </p>
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[560px]">
              <caption className="sr-only">Arbeitnehmeranteil Sozialversicherung 2026 und 2027 nach Monatsbrutto</caption>
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th scope="col" className="px-4 py-3 font-bold">Brutto / Monat</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2026, kinderlos</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">2027, kinderlos</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">Mehr, kinderlos</th>
                  <th scope="col" className="px-4 py-3 font-bold text-right">Mehr, mit Kind</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {ZEILEN.map((z) => (
                  <tr key={z.monat} className="border-b border-black/[0.05] last:border-0">
                    <th scope="row" className="px-4 py-3 font-semibold text-left whitespace-nowrap">{eurDe(z.monat)}</th>
                    <td className="px-4 py-3 text-right whitespace-nowrap">{eurDe(z.a)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">{eurDe(z.b)}</td>
                    <td className="px-4 py-3 text-right font-bold whitespace-nowrap text-[#E60A1C]">{eurDeSigned(z.diff)}</td>
                    <td className={`px-4 py-3 text-right font-bold whitespace-nowrap ${z.mitKind > 0.005 ? "text-[#E60A1C]" : "text-black/60"}`}>
                      {eurDeSigned(z.mitKind)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/60 mt-3">
            Ab {eur0(E.rvAlvBbgMonat)} brutto ist der Höchstbeitrag erreicht. Welche Kasse teurer oder günstiger wird,
            steht in der{" "}
            <Link href="/zusatzbeitrag-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Liste der Zusatzbeiträge aller Krankenkassen
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Was sich 2027 bei den Sozialabgaben ändert</h2>
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th className="px-4 py-3 font-bold">Wert</th>
                  <th className="px-4 py-3 font-bold text-right">2026</th>
                  <th className="px-4 py-3 font-bold text-right">2027</th>
                  <th className="px-4 py-3 font-bold">Stand</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">BBG Kranken- und Pflegeversicherung</td>
                  <td className="px-4 py-3 text-right">{eur0(SV_2026.kvPvBbgJahr)}</td>
                  <td className="px-4 py-3 text-right font-bold">{eur0(E.kvPvBbgJahr)}</td>
                  <td className="px-4 py-3 text-black/60">{BBG_2027_STATUS.kurz}</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">BBG Renten- und Arbeitslosenversicherung</td>
                  <td className="px-4 py-3 text-right">{eur0(SV_2026.rvAlvBbgJahr)}</td>
                  <td className="px-4 py-3 text-right font-bold">{eur0(E.rvAlvBbgJahr)}</td>
                  <td className="px-4 py-3 text-black/60">{BBG_2027_STATUS.kurz}</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">Versicherungspflichtgrenze</td>
                  <td className="px-4 py-3 text-right">77.400 €</td>
                  <td className="px-4 py-3 text-right font-bold">{eur0(E.versicherungspflichtgrenzeJahr)}</td>
                  <td className="px-4 py-3 text-black/60">{BBG_2027_STATUS.kurz}</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">Rentenversicherung</td>
                  <td className="px-4 py-3 text-right">18,6 %</td>
                  <td className="px-4 py-3 text-right font-bold">18,6 %</td>
                  <td className="px-4 py-3 text-black/60">unverändert (BMAS, 21.12.2026)</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">Ø Zusatzbeitrag Krankenversicherung</td>
                  <td className="px-4 py-3 text-right">2,9 %</td>
                  <td className="px-4 py-3 text-right font-bold">2,9 %</td>
                  <td className="px-4 py-3 text-black/60">BMG-Festlegung vom 30.10.2026</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <td className="px-4 py-3">
                    Pflegeversicherung: Zuschlag für{" "}
                    <Link href="/blog/pflegeversicherung-kinderlos" className="text-[#E60A1C] font-semibold hover:underline">Kinderlose</Link>
                  </td>
                  <td className="px-4 py-3 text-right">0,6 Pp.</td>
                  <td className="px-4 py-3 text-right font-bold">0,9 Pp.</td>
                  <td className="px-4 py-3 text-black/60">Bundestag 11.12.2026, Bundesrat 18.12.2026</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Pflege-Grundbeitrag / Arbeitslosenversicherung</td>
                  <td className="px-4 py-3 text-right">3,6 % / 2,6 %</td>
                  <td className="px-4 py-3 text-right font-bold">3,6 % / 2,6 %</td>
                  <td className="px-4 py-3 text-black/60">unverändert</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/60 mt-3">
            Details zu allen Grenzwerten auf der Seite{" "}
            <Link href="/beitragsbemessungsgrenze-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Beitragsbemessungsgrenze 2027
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">So rechnet der Rechner</h2>
          <div className="space-y-3 text-sm sm:text-base text-black/75 leading-relaxed">
            <p>
              Jeder Beitrag ist Bruttogehalt × Beitragssatz, aber nur bis zur jeweiligen
              Beitragsbemessungsgrenze. Kranken-, Renten- und Arbeitslosenversicherung teilen sich
              Arbeitnehmer und Arbeitgeber je zur Hälfte, den Zusatzbeitrag der Krankenkasse eingeschlossen.
            </p>
            <p>
              In der Pflegeversicherung zahlen Kinderlose ab 23 Jahren 2027 0,9 Prozentpunkte zusätzlich (2026: 0,6).
              Eltern mit mehreren Kindern unter 25 bekommen für das zweite bis fünfte Kind je 0,25 Prozentpunkte
              Abschlag. In Sachsen trägt der Arbeitnehmer einen halben Prozentpunkt mehr, weil dort der
              Buß- und Bettag Feiertag geblieben ist.
            </p>
            <p>
              Die Mehrbelastung teilt der Rechner in zwei Teile: den Effekt der höheren Grenzen (neue Grenzen
              mit alten Sätzen) und den Effekt der geänderten Sätze. Für Gehälter bis {eur0(2000)} im Monat gilt der
              Übergangsbereich, dafür gibt es den{" "}
              <Link href="/midijob-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                Midijob-Rechner
              </Link>
              .
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-4">Passende Rechner</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              { href: "/brutto-netto-rechner-2027", label: "Steuerreform-Rechner 2027", text: "Was die geplante Reform bringen würde" },
              { href: "/beitragsbemessungsgrenze-2027", label: "Beitragsbemessungsgrenze 2027", text: "Alle Grenzwerte im Detail" },
              { href: "/brutto-netto-rechner-krankenkasse", label: "Rechner mit Krankenkasse", text: "Netto mit Ihrer Kasse, Wechsel vergleichen" },
              { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeber-Rechner", text: "Gesamtkosten einer Stelle" },
              { href: "/private-krankenversicherung-vs-gesetzlich", label: "PKV oder GKV?", text: "Lohnt sich der Wechsel?" },
              { href: "/", label: "Brutto-Netto-Rechner 2027", text: "Netto ab Januar ausrechnen" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="group flex items-center justify-between gap-2 bg-white hover:bg-[#F1F3F5] border border-black/[0.10] hover:border-[#E60A1C]/50 rounded-2xl px-4 py-3.5 transition-all"
              >
                <span>
                  <span className="block text-sm font-bold text-[#16181D]">{l.label}</span>
                  <span className="block text-xs text-black/50">{l.text}</span>
                </span>
                <ArrowRight size={16} className="text-[#E60A1C] flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-5">Häufige Fragen</h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group bg-white border border-black/[0.08] rounded-2xl p-5">
                <summary className="font-bold text-[#16181D] cursor-pointer list-none flex items-start justify-between gap-3">
                  {f.q}
                  <ChevronRight size={18} className="flex-shrink-0 mt-0.5 text-black/40 transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-sm sm:text-base text-black/75 leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
