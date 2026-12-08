import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, ArrowRight } from "lucide-react";
import { FEIERTAGE_JAHR, alleStatistiken, arbeitstageProMonat } from "@/lib/feiertageSeiten";
import { pageImageUrl } from "@/lib/pageImage";

/* Statisch — alle Zahlen aus lib/feiertage.ts, keine Anfragedaten. */

const PATH = "/arbeitstage-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;

const alle = alleStatistiken(FEIERTAGE_JAHR);
/*
 * alleStatistiken sortiert nach Feiertagen unter der Woche, absteigend. Das
 * Land mit den MEISTEN Feiertagen hat also die WENIGSTEN Arbeitstage — darum
 * heißen die beiden hier nach den Arbeitstagen und nicht nach der Sortierung.
 */
const wenigsteArbeitstage = alle[0];
const meisteArbeitstage = alle[alle.length - 1];
const max = wenigsteArbeitstage;
const min = meisteArbeitstage;
// Monatstabelle am Beispiel eines Landes ohne Zusatzfeiertage: Niedersachsen
// hat nur die bundesweiten plus Reformationstag, taugt also als Referenz.
const monateRef = arbeitstageProMonat("NI", FEIERTAGE_JAHR);
const monateBY = arbeitstageProMonat("BY", FEIERTAGE_JAHR);
const kalendertage = 365;
const wochenenden = kalendertage - monateRef.reduce((s, m) => s + m.arbeitstage + m.feiertage, 0);

const TITLE = `Arbeitstage ${FEIERTAGE_JAHR}: ${wenigsteArbeitstage.s.arbeitstage} bis ${meisteArbeitstage.s.arbeitstage} je Bundesland`;
const DESCRIPTION = `Arbeitstage ${FEIERTAGE_JAHR} nach Bundesland und Monat: zwischen ${max.s.arbeitstage} (${max.bl.name}) und ${min.s.arbeitstage} (${min.bl.name}). Mit Monatstabelle — wichtig für Stundenlohn, Gehaltsumrechnung und Projektplanung.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    `arbeitstage ${FEIERTAGE_JAHR}`,
    `wie viele arbeitstage ${FEIERTAGE_JAHR}`,
    `arbeitstage ${FEIERTAGE_JAHR} pro monat`,
    `arbeitstage ${FEIERTAGE_JAHR} nrw`,
    `arbeitstage ${FEIERTAGE_JAHR} bayern`,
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

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: `Wie viele Arbeitstage hat ${FEIERTAGE_JAHR}?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Das hängt vom Bundesland ab. ${FEIERTAGE_JAHR} hat ${kalendertage} Kalendertage, davon ${wochenenden} Samstage und Sonntage. Nach Abzug der gesetzlichen Feiertage bleiben zwischen ${max.s.arbeitstage} Arbeitstagen (${max.bl.name}) und ${min.s.arbeitstage} Arbeitstagen (${min.bl.name}) bei einer Fünftagewoche.`,
      },
    },
    {
      "@type": "Question",
      name: `Warum unterscheiden sich die Arbeitstage ${FEIERTAGE_JAHR} je Bundesland?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `Weil neben den neun bundesweiten Feiertagen jedes Land eigene gesetzliche Feiertage hat. ${FEIERTAGE_JAHR} wirkt sich das weniger stark aus als sonst, weil vier bundesweite Feiertage auf ein Wochenende fallen und damit in allen Ländern gleichermaßen verloren gehen.`,
      },
    },
    {
      "@type": "Question",
      name: "Wozu braucht man die Zahl der Arbeitstage?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Für die Umrechnung zwischen Jahresgehalt, Monatsgehalt und Tages- oder Stundenlohn, für die Berechnung von Reisekosten und Verpflegungsmehraufwand, für anteilige Urlaubsansprüche und für Projekt- und Kapazitätsplanung. Für den Lohnsteuerabzug selbst spielt die Zahl keine Rolle — ein Monatsgehalt wird unabhängig von der Zahl der Arbeitstage im Monat gezahlt.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: `Arbeitstage ${FEIERTAGE_JAHR}`, item: URL },
  ],
};

export default function ArbeitstagePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
        <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
          <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
          <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
              <CalendarCheck size={14} /> Fünftagewoche · {FEIERTAGE_JAHR}
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
              Arbeitstage{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
                {FEIERTAGE_JAHR}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
              {FEIERTAGE_JAHR} hat {kalendertage} Kalendertage und {wochenenden} Wochenendtage. Übrig bleiben
              je nach Bundesland{" "}
              <strong className="text-[#16181D]">
                {max.s.arbeitstage} bis {min.s.arbeitstage} Arbeitstage
              </strong>{" "}
              — ungewöhnlich viele, weil vier bundesweite Feiertage aufs Wochenende fallen.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 py-10 sm:py-14">
          <h2 className="font-display text-display-md font-extrabold mb-5">
            Arbeitstage {FEIERTAGE_JAHR} je Bundesland
          </h2>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">Arbeitstage {FEIERTAGE_JAHR} je Bundesland</caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Bundesland</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Arbeitstage</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Feiertage unter der Woche</th>
                  <th scope="col" className="py-2.5 font-bold">Feiertage gesamt</th>
                </tr>
              </thead>
              <tbody>
                {[...alle]
                  .sort((a, b) => a.s.arbeitstage - b.s.arbeitstage || a.bl.name.localeCompare(b.bl.name, "de"))
                  .map((a) => (
                    <tr key={a.code} className="border-b border-black/[0.06]">
                      <td className="py-2.5 pr-4 font-semibold">
                        <Link href={`/feiertage-2027/${a.bl.slug}`} className="text-[#E60A1C] hover:underline">
                          {a.bl.name}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-4 font-bold">{a.s.arbeitstage}</td>
                      <td className="py-2.5 pr-4">{a.s.unterDerWoche}</td>
                      <td className="py-2.5 text-black/60">{a.s.anzahl}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <p className="text-xs text-black/50 mt-4">
              Montag bis Freitag ohne gesetzliche Feiertage, die im ganzen Land gelten. Nur regional geltende
              Feiertage (Fronleichnam in Teilen Sachsens und Thüringens, Mariä Himmelfahrt in katholischen
              Gemeinden Bayerns, Augsburger Friedensfest) sind nicht abgezogen.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
          <h2 className="font-display text-display-md font-extrabold mb-5">
            Arbeitstage {FEIERTAGE_JAHR} nach Monat
          </h2>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">
                Arbeitstage je Monat {FEIERTAGE_JAHR}, Niedersachsen und Bayern im Vergleich
              </caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Monat</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Kalendertage</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Arbeitstage Niedersachsen</th>
                  <th scope="col" className="py-2.5 font-bold">Arbeitstage Bayern</th>
                </tr>
              </thead>
              <tbody>
                {monateRef.map((m, i) => (
                  <tr key={m.nummer} className="border-b border-black/[0.06]">
                    <td className="py-2.5 pr-4 font-semibold">{m.name}</td>
                    <td className="py-2.5 pr-4 text-black/60">{m.tage}</td>
                    <td className="py-2.5 pr-4 font-bold">{m.arbeitstage}</td>
                    <td className="py-2.5">{monateBY[i].arbeitstage}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-black/15">
                  <td className="py-2.5 pr-4 font-extrabold">Jahr</td>
                  <td className="py-2.5 pr-4 text-black/60">{kalendertage}</td>
                  <td className="py-2.5 pr-4 font-extrabold">
                    {monateRef.reduce((s, m) => s + m.arbeitstage, 0)}
                  </td>
                  <td className="py-2.5 font-extrabold">
                    {monateBY.reduce((s, m) => s + m.arbeitstage, 0)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="text-xs text-black/50 mt-4">
              Niedersachsen steht für die Länder ohne katholische Zusatzfeiertage, Bayern für das Land mit den
              meisten. Die Monatswerte der übrigen Länder ergeben sich aus deren Feiertagen — die Termine
              stehen auf der{" "}
              <Link href="/feiertage-2027" className="text-[#E60A1C] font-semibold hover:underline">
                Feiertagsübersicht {FEIERTAGE_JAHR}
              </Link>
              .
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-16">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
            <h2 className="font-display text-display-md font-extrabold mb-4">
              Wofür die Zahl der Arbeitstage zählt — und wofür nicht
            </h2>
            <div className="space-y-4 text-base text-black/75 leading-relaxed max-w-3xl">
              <p>
                <strong>Nicht</strong> für Ihr Monatsgehalt: Ein festes Monatsgehalt wird unabhängig davon
                gezahlt, ob ein Monat 19 oder 23 Arbeitstage hat, und der Lohnsteuerabzug rechnet ohnehin mit
                Zwölfteln des Jahresbetrags. Ein Feiertag wird nach § 2 EntgFG bezahlt wie ein Arbeitstag.
              </p>
              <p>
                <strong>Sehr wohl</strong> für jede Umrechnung: Wer vom Jahresgehalt auf einen Tagessatz oder
                vom Monatsgehalt auf den{" "}
                <Link href="/stundenlohn-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Stundenlohn
                </Link>{" "}
                kommen will, teilt durch die Arbeitstage beziehungsweise die daraus folgenden Stunden. Auch
                anteilige Urlaubsansprüche und die{" "}
                <Link href="/pendlerpauschale-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Pendlerpauschale
                </Link>{" "}
                hängen an der Zahl der tatsächlichen Arbeitstage — das Finanzamt erkennt ohne Nachweis
                üblicherweise 220 bis 230 Fahrten im Jahr an.
              </p>
              <p>
                Wer in Teilzeit arbeitet, rechnet mit seinen eigenen Wochenarbeitstagen weiter — der{" "}
                <Link href="/teilzeitrechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Teilzeitrechner
                </Link>{" "}
                nimmt das auf.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/feiertage-2027"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
              >
                Feiertage {FEIERTAGE_JAHR} <ArrowRight size={16} />
              </Link>
              <Link
                href="/kalenderwochen-2027"
                className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
              >
                Kalenderwochen {FEIERTAGE_JAHR} <ArrowRight size={16} />
              </Link>
              <Link
                href="/brueckentage-rechner"
                className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
              >
                Brückentage planen <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
