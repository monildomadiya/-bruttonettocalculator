import type { Metadata } from "next";
import Link from "next/link";
import { CalendarCheck, ArrowRight } from "lucide-react";
import { FEIERTAGE_JAHR, alleStatistiken, arbeitstageProMonat } from "@/lib/feiertageSeiten";
import { LAENDER, arbeitstage, type Land } from "@/lib/feiertage";
import { pageImageUrl } from "@/lib/pageImage";
import { Abschnitt, FaqListe, Tabelle } from "@/components/ToolKit";
import ArbeitstageRechner from "./ArbeitstageRechner";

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
const monateRef = arbeitstageProMonat("NW", FEIERTAGE_JAHR);
const MONATE_KURZ = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
const jahrLand = (land: Land, jahr = FEIERTAGE_JAHR) => arbeitstage(jahr, land);
const zahl = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
const kalendertage = 365;
const wochenenden = kalendertage - monateRef.reduce((s, m) => s + m.arbeitstage + m.feiertage, 0);

const TITLE = `Arbeitstage ${FEIERTAGE_JAHR}: ${wenigsteArbeitstage.s.arbeitstage} bis ${meisteArbeitstage.s.arbeitstage} je Bundesland`;
const DESCRIPTION = `Arbeitstage ${FEIERTAGE_JAHR} nach Bundesland und Monat: zwischen ${max.s.arbeitstage} (${max.bl.name}) und ${min.s.arbeitstage} (${min.bl.name}). Mit Rechner und Monatstabelle.`;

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

/** Sichtbare FAQ und FAQPage-Schema kommen aus dieser Liste. */
const ARBEITSTAGE_FAQS = [
  {
    q: `Wie viele Arbeitstage hat ${FEIERTAGE_JAHR}?`,
    a: `Das hängt vom Bundesland ab. ${FEIERTAGE_JAHR} hat ${kalendertage} Kalendertage, davon ${wochenenden} Samstage und Sonntage. Nach Abzug der gesetzlichen Feiertage bleiben zwischen ${max.s.arbeitstage} Arbeitstagen (${max.bl.name}) und ${min.s.arbeitstage} Arbeitstagen (${min.bl.name}) bei einer Fünftagewoche.`,
  },
  {
    q: `Warum unterscheiden sich die Arbeitstage ${FEIERTAGE_JAHR} je Bundesland?`,
    a: `Weil neben den neun bundesweiten Feiertagen jedes Land eigene gesetzliche Feiertage hat. ${FEIERTAGE_JAHR} wirkt sich das weniger stark aus als sonst, weil vier bundesweite Feiertage auf ein Wochenende fallen und damit in allen Ländern gleichermaßen verloren gehen.`,
  },
  {
    q: "Wozu braucht man die Zahl der Arbeitstage?",
    a: "Für die Umrechnung zwischen Jahresgehalt, Monatsgehalt und Tages- oder Stundenlohn, für die Berechnung von Reisekosten und Verpflegungsmehraufwand, für anteilige Urlaubsansprüche und für Projekt- und Kapazitätsplanung. Für den Lohnsteuerabzug selbst spielt die Zahl keine Rolle — ein Monatsgehalt wird unabhängig von der Zahl der Arbeitstage im Monat gezahlt.",
  },
  {
    q: `Wie viele Arbeitstage hat ${FEIERTAGE_JAHR} in NRW und Bayern?`,
    a: `Nordrhein-Westfalen hat ${FEIERTAGE_JAHR} ${jahrLand("NW")} Arbeitstage, Bayern ${jahrLand("BY")}, Baden-Württemberg ${jahrLand("BW")} und Berlin ${jahrLand("BE")}, jeweils Montag bis Freitag ohne gesetzliche Feiertage.`,
  },
  {
    q: `Wie viele Arbeitsstunden hat ${FEIERTAGE_JAHR}?`,
    a: `Bei einer 40-Stunden-Woche und ${jahrLand("NW")} Arbeitstagen (Nordrhein-Westfalen) sind es ${zahl(jahrLand("NW") * 8)} Stunden, nach Abzug von 30 Urlaubstagen noch ${zahl((jahrLand("NW") - 30) * 8)}. Bei 38,5 Wochenstunden sind es ${zahl(jahrLand("NW") * 7.7)} Stunden vor Urlaub.`,
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ARBEITSTAGE_FAQS.map((f) => ({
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

        <section className="max-w-6xl mx-auto px-5 pt-6 sm:pt-10">
          <ArbeitstageRechner />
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

        <Abschnitt
          id="monate"
          titel={`Arbeitstage ${FEIERTAGE_JAHR} nach Monat und Bundesland`}
          intro="Montag bis Freitag ohne gesetzliche Feiertage, alle 16 Bundesländer. Die Tabelle lässt sich seitlich verschieben."
        >
          <Tabelle
            kopf={["Bundesland", "Jahr", ...MONATE_KURZ]}
            minBreite={1240}
            zeilen={LAENDER.map((l) => [l.name, jahrLand(l.code), ...arbeitstageProMonat(l.code).map((x) => x.arbeitstage)])}
          />
          <p className="text-xs text-black/50 mt-4">
            Die Termine stehen auf der{" "}
            <Link href="/feiertage-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Feiertagsübersicht {FEIERTAGE_JAHR}
            </Link>
            .
          </p>
        </Abschnitt>

        <Abschnitt
          id="arbeitsstunden"
          titel={`Arbeitsstunden ${FEIERTAGE_JAHR} pro Monat`}
          intro="Tatsächliche Sollstunden je Monat am Beispiel Nordrhein-Westfalen, bei gleich langen Arbeitstagen von Montag bis Freitag."
        >
          <Tabelle
            kopf={["Monat", "Arbeitstage", "40 h / Woche", "38,5 h / Woche", "35 h / Woche", "20 h / Woche"]}
            minBreite={700}
            zeilen={[
              ...monateRef.map((x) => [x.name, x.arbeitstage, ...[8, 7.7, 7, 4].map((h) => `${zahl(x.arbeitstage * h)} h`)]),
              ["Jahr", jahrLand("NW"), ...[8, 7.7, 7, 4].map((h) => `${zahl(jahrLand("NW") * h)} h`)],
            ]}
          />
        </Abschnitt>

        <Abschnitt
          id="vergleich"
          titel={`Arbeitstage ${FEIERTAGE_JAHR} im Vergleich zu 2026 und 2028`}
          intro="Je mehr Feiertage auf ein Wochenende fallen, desto mehr Arbeitstage hat das Jahr."
        >
          <Tabelle
            kopf={["Bundesland", `${FEIERTAGE_JAHR}`, "2026", "2028", "Unterschied zu 2026"]}
            minBreite={600}
            zeilen={LAENDER.map((l) => {
              const d = jahrLand(l.code) - jahrLand(l.code, 2026);
              return [l.name, jahrLand(l.code), jahrLand(l.code, 2026), jahrLand(l.code, 2028), d > 0 ? `+${d}` : d === 0 ? "±0" : `−${-d}`];
            })}
          />
        </Abschnitt>

        <FaqListe titel={`Häufige Fragen zu den Arbeitstagen ${FEIERTAGE_JAHR}`} faqs={ARBEITSTAGE_FAQS} />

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
