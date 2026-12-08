import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, ArrowRight, Info } from "lucide-react";
import {
  BUNDESWEITE_FEIERTAGE,
  FEIERTAGE_JAHR,
  alleStatistiken,
} from "@/lib/feiertageSeiten";
import { WT_LANG, feiertage, fmt, istWochenende, wochentag } from "@/lib/feiertage";
import { pageImageUrl } from "@/lib/pageImage";

/*
 * Statisch, wie die übrigen Rechnerseiten: Der Inhalt kommt vollständig aus
 * lib/feiertage.ts, zwei gleiche Anfragen können gar kein unterschiedliches
 * Ergebnis liefern. Siehe die Begründung in app/rechner/[betrag]/page.tsx.
 */

const PATH = "/feiertage-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Feiertage 2027: alle Termine nach Bundesland";
const DESCRIPTION =
  "Feiertage 2027 für alle 16 Bundesländer mit Wochentag und Datum. Vier bundesweite Feiertage fallen 2027 auf ein Wochenende — die Übersicht zeigt, welches Land wie viele nutzbare Feiertage behält.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "feiertage 2027",
    "gesetzliche feiertage 2027",
    "feiertage 2027 nach bundesland",
    "wie viele feiertage 2027",
    "feiertage 2027 wochentag",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const alle = alleStatistiken(FEIERTAGE_JAHR);
// Bundesweite Feiertage einmal zentral — Bremen hat ausschließlich die
// bundesweiten plus Reformationstag, taugt also als Referenz für die Termine.
const bundesweit = feiertage(FEIERTAGE_JAHR, "HB").filter((f) => BUNDESWEITE_FEIERTAGE.includes(f.name));
const bundesweitAmWochenende = bundesweit.filter((f) => istWochenende(f.t));
const spitze = alle[0];
const schluss = alle[alle.length - 1];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Wie viele Feiertage gibt es 2027?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `Neun gesetzliche Feiertage gelten 2027 bundesweit. Je nach Bundesland kommen weitere hinzu: ${spitze.bl.name} kommt auf ${spitze.s.anzahl} Feiertage, ${schluss.bl.name} auf ${schluss.s.anzahl}. Entscheidend ist aber der Wochentag — ${bundesweitAmWochenende.length} der neun bundesweiten Feiertage fallen 2027 auf ein Wochenende.`,
      },
    },
    {
      "@type": "Question",
      name: "Welche Feiertage fallen 2027 auf ein Wochenende?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `${bundesweitAmWochenende
          .map((f) => `${f.name} am ${fmt(f.t)} (${WT_LANG[wochentag(f.t)]})`)
          .join(", ")}. Diese Tage bringen Arbeitnehmern 2027 keinen freien Tag, weil ein gesetzlicher Feiertag in Deutschland nicht nachgeholt wird.`,
      },
    },
    {
      "@type": "Question",
      name: "Welches Bundesland hat 2027 die meisten freien Feiertage?",
      acceptedAnswer: {
        "@type": "Answer",
        text: `Gezählt werden nur Feiertage, die unter der Woche liegen: ${spitze.bl.name} hat davon ${spitze.s.unterDerWoche}, ${schluss.bl.name} nur ${schluss.s.unterDerWoche}. Der Unterschied beträgt also ${spitze.s.unterDerWoche - schluss.s.unterDerWoche} Arbeitstage im Jahr.`,
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: `Feiertage ${FEIERTAGE_JAHR}`, item: URL },
  ],
};

export default function FeiertageHubPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
        <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
          <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
          <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
              <CalendarDays size={14} /> Alle 16 Bundesländer · {FEIERTAGE_JAHR}
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
              Feiertage{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
                {FEIERTAGE_JAHR}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
              {FEIERTAGE_JAHR} ist ein schlechtes Feiertagsjahr:{" "}
              <strong className="text-[#16181D]">
                {bundesweitAmWochenende.length} der neun bundesweiten Feiertage
              </strong>{" "}
              fallen auf ein Wochenende. Hier stehen alle Termine mit Wochentag — und was davon in Ihrem
              Bundesland wirklich frei bleibt.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 py-10 sm:py-14">
          <h2 className="font-display text-display-md font-extrabold mb-4">
            Die neun bundesweiten Feiertage {FEIERTAGE_JAHR}
          </h2>
          <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-6">
            Diese Tage sind in allen 16 Bundesländern gesetzliche Feiertage. Ein Feiertag, der auf einen
            Samstag oder Sonntag fällt, wird in Deutschland nicht nachgeholt — er ist für Arbeitnehmer mit
            Fünftagewoche schlicht verloren.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">Bundesweite gesetzliche Feiertage {FEIERTAGE_JAHR}</caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Feiertag</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Datum</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Wochentag</th>
                  <th scope="col" className="py-2.5 font-bold">Frei?</th>
                </tr>
              </thead>
              <tbody>
                {bundesweit.map((f) => {
                  const we = istWochenende(f.t);
                  return (
                    <tr key={f.name} className={`border-b border-black/[0.06] ${we ? "bg-black/[0.03]" : ""}`}>
                      <td className="py-2.5 pr-4 font-semibold">{f.name}</td>
                      <td className="py-2.5 pr-4">{fmt(f.t)}</td>
                      <td className="py-2.5 pr-4">{WT_LANG[wochentag(f.t)]}</td>
                      <td className="py-2.5">
                        {we ? (
                          <span className="text-black/50">fällt aufs Wochenende</span>
                        ) : (
                          <span className="font-bold text-emerald-700">freier Tag</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
          <h2 className="font-display text-display-md font-extrabold mb-4">
            Feiertage {FEIERTAGE_JAHR} nach Bundesland im Vergleich
          </h2>
          <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-6">
            Sortiert nach den Feiertagen, die tatsächlich unter der Woche liegen — die einzige Zahl, die für
            Arbeitnehmer zählt. Zwischen {spitze.bl.name} ({spitze.s.unterDerWoche}) und {schluss.bl.name} (
            {schluss.s.unterDerWoche}) liegen {spitze.s.unterDerWoche - schluss.s.unterDerWoche} freie Tage.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">
                Zahl der gesetzlichen Feiertage {FEIERTAGE_JAHR} je Bundesland
              </caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Bundesland</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Feiertage</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">davon Wochenende</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">frei unter der Woche</th>
                  <th scope="col" className="py-2.5 font-bold">Arbeitstage</th>
                </tr>
              </thead>
              <tbody>
                {alle.map((a) => (
                  <tr key={a.code} className="border-b border-black/[0.06]">
                    <td className="py-2.5 pr-4 font-semibold">
                      <Link href={`${PATH}/${a.bl.slug}`} className="text-[#E60A1C] hover:underline">
                        {a.bl.name}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">{a.s.anzahl}</td>
                    <td className="py-2.5 pr-4 text-black/60">{a.s.amWochenende}</td>
                    <td className="py-2.5 pr-4 font-bold">{a.s.unterDerWoche}</td>
                    <td className="py-2.5">{a.s.arbeitstage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-black/50 mt-4">
              Nur Feiertage, die im ganzen Land gelten. Fronleichnam in Sachsen und Thüringen sowie Mariä
              Himmelfahrt in Bayern gelten nur in einzelnen Gemeinden und sind hier nicht mitgezählt — sie
              stehen auf der jeweiligen Landesseite. Arbeitstage: Montag bis Freitag ohne gesetzliche
              Feiertage.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-12 sm:pb-16">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
            <h2 className="font-display text-display-md font-extrabold mb-4 flex items-center gap-2">
              <Info size={22} className="text-[#E60A1C]" /> Was {FEIERTAGE_JAHR} besonders macht
            </h2>
            <div className="space-y-4 text-base text-black/75 leading-relaxed max-w-3xl">
              <p>
                In einem guten Feiertagsjahr liegen fast alle festen Termine unter der Woche.{" "}
                {FEIERTAGE_JAHR} ist das Gegenteil: {bundesweitAmWochenende.map((f) => f.name).join(", ")}{" "}
                fallen auf Samstag oder Sonntag. Weil es in Deutschland — anders als etwa in Großbritannien —
                keinen Ersatzfeiertag gibt, sind diese Tage ersatzlos weg.
              </p>
              <p>
                Umso mehr zählen die Feiertage, die übrig bleiben. Ostern, Christi Himmelfahrt und Pfingsten
                liegen {FEIERTAGE_JAHR} günstig und lassen sich mit wenigen Urlaubstagen zu langen
                Auszeiten verbinden. Welche Kombination in Ihrem Bundesland am meisten bringt, rechnet der{" "}
                <Link href="/brueckentage-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Brückentage-Rechner
                </Link>
                .
              </p>
              <p>
                Für die Lohnabrechnung sind Feiertage übrigens neutral: Ein gesetzlicher Feiertag wird nach
                § 2 EntgFG wie ein Arbeitstag bezahlt. Wer an einem Feiertag arbeitet, bekommt oft einen
                Zuschlag — der ist bis 125 % des Grundlohns steuerfrei (§ 3b EStG), aber nicht
                beitragsfrei. Was unter dem Strich bleibt, zeigt der{" "}
                <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">
                  Brutto-Netto-Rechner
                </Link>
                .
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/brueckentage-rechner"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
              >
                Brückentage {FEIERTAGE_JAHR} planen <ArrowRight size={16} />
              </Link>
              <Link
                href="/arbeitstage-2027"
                className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
              >
                Arbeitstage {FEIERTAGE_JAHR} <ArrowRight size={16} />
              </Link>
              <Link
                href="/urlaubsanspruch-rechner"
                className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
              >
                Urlaubsanspruch berechnen <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-16">
          <h2 className="font-display text-display-md font-extrabold mb-5">
            Feiertage {FEIERTAGE_JAHR} in Ihrem Bundesland
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[...alle]
              .sort((a, b) => a.bl.name.localeCompare(b.bl.name, "de"))
              .map((a) => (
                <Link
                  key={a.code}
                  href={`${PATH}/${a.bl.slug}`}
                  className="rounded-2xl border border-black/[0.08] bg-white px-4 py-3 hover:border-[#E60A1C] transition-colors"
                >
                  <span className="block font-bold text-sm">{a.bl.name}</span>
                  <span className="block text-xs text-black/55 mt-0.5">
                    {a.s.anzahl} Feiertage · {a.s.unterDerWoche} unter der Woche
                  </span>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </>
  );
}
