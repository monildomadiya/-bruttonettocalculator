import type { Metadata } from "next";
import Link from "next/link";
import { CalendarRange, ArrowRight } from "lucide-react";
import { FEIERTAGE_JAHR, kalenderwochen } from "@/lib/feiertageSeiten";
import { feiertage, fmt, isoWoche, istWochenende, ostersonntag, tag } from "@/lib/feiertage";
import { Abschnitt, FaqListe, Tabelle } from "@/components/ToolKit";
import KwRechner from "./KwRechner";
import { pageImageUrl } from "@/lib/pageImage";

/* Statisch — reine Datumsrechnung nach ISO 8601, keine Anfragedaten. */

const PATH = "/kalenderwochen-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;

const wochen = kalenderwochen(FEIERTAGE_JAHR);
const erste = wochen[0];
const letzte = wochen[wochen.length - 1];
const ostern = ostersonntag(FEIERTAGE_JAHR);
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** Erste und letzte Woche, die in den Monat hineinreicht. */
const kwJeMonat = MONATE.map((name, i) => {
  const ende = new Date(Date.UTC(FEIERTAGE_JAHR, i + 1, 0)).getUTCDate();
  const a = isoWoche(tag(FEIERTAGE_JAHR, i + 1, 1));
  const b = isoWoche(tag(FEIERTAGE_JAHR, i + 1, ende));
  return { name, von: `KW ${a.nummer}${a.jahr !== FEIERTAGE_JAHR ? ` (${a.jahr})` : ""}`, bis: `KW ${b.nummer}`, ersterMontag: fmt(a.montag >= tag(FEIERTAGE_JAHR, i + 1, 1) ? a.montag : a.montag + 7) };
});
// Bundesweite Feiertage zur Einordnung in der Tabelle (Bremen = bundesweite + Reformationstag).
const bundesweitNamen = new Set([
  "Neujahr", "Karfreitag", "Ostermontag", "Tag der Arbeit", "Christi Himmelfahrt",
  "Pfingstmontag", "Tag der Deutschen Einheit", "1. Weihnachtstag", "2. Weihnachtstag",
]);
const ftProWoche = new Map<number, string[]>();
for (const f of feiertage(FEIERTAGE_JAHR, "HB")) {
  if (!bundesweitNamen.has(f.name)) continue;
  const w = wochen.find((x) => f.t >= x.montag && f.t <= x.sonntag);
  if (!w) continue;
  const liste = ftProWoche.get(w.nummer) ?? [];
  liste.push(`${f.name}${istWochenende(f.t) ? " (Wochenende)" : ""}`);
  ftProWoche.set(w.nummer, liste);
}

const TITLE = `Kalenderwochen ${FEIERTAGE_JAHR}: alle ${wochen.length} KW mit Datum`;
const DESCRIPTION = `Kalenderwochen ${FEIERTAGE_JAHR} nach ISO 8601: ${wochen.length} Wochen, KW 1 beginnt am ${fmt(erste.montag)}. Alle Wochen mit Datum und Feiertagen, dazu ein Rechner für die aktuelle KW.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    `kalenderwochen ${FEIERTAGE_JAHR}`,
    `kw ${FEIERTAGE_JAHR}`,
    `wie viele kalenderwochen hat ${FEIERTAGE_JAHR}`,
    `kalenderwoche berechnen ${FEIERTAGE_JAHR}`,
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
const KW_FAQS = [
  {
    q: `Wie viele Kalenderwochen hat ${FEIERTAGE_JAHR}?`,
    a: `${FEIERTAGE_JAHR} hat ${wochen.length} Kalenderwochen. KW 1 läuft vom ${fmt(erste.montag)} bis zum ${fmt(erste.sonntag)}, KW ${letzte.nummer} vom ${fmt(letzte.montag)} bis zum ${fmt(letzte.sonntag)}.`,
  },
  {
    q: `Zu welcher Kalenderwoche gehört der 1. Januar ${FEIERTAGE_JAHR}?`,
    a: `Noch zur KW 53 des Vorjahres. Nach ISO 8601 ist Kalenderwoche 1 die Woche, die den ersten Donnerstag des Jahres enthält. Der 1. Januar ${FEIERTAGE_JAHR} ist ein Freitag, der erste Donnerstag fällt auf den 7. Januar — KW 1 beginnt deshalb erst am ${fmt(erste.montag)}.`,
  },
  {
    q: "Wie wird die Kalenderwoche in Deutschland gezählt?",
    a: "Nach ISO 8601 und DIN 1355: Die Woche beginnt am Montag und endet am Sonntag. Woche 1 ist die erste Woche mit mindestens vier Tagen im neuen Jahr, also die Woche mit dem ersten Donnerstag. Ein Jahr hat dadurch 52 oder 53 Kalenderwochen. Die in den USA übliche Zählung mit Sonntag als Wochenbeginn liefert abweichende Nummern.",
  },
  {
    q: `Welche Kalenderwoche ist Ostern ${FEIERTAGE_JAHR}?`,
    a: `Karfreitag und Ostersonntag (${fmt(ostern)}) liegen in KW ${isoWoche(ostern).nummer}, der Ostermontag (${fmt(ostern + 1)}) in KW ${isoWoche(ostern + 1).nummer}. Pfingstmontag ${FEIERTAGE_JAHR} fällt auf den ${fmt(ostern + 50)} in KW ${isoWoche(ostern + 50).nummer}, Heiligabend auf KW ${isoWoche(tag(FEIERTAGE_JAHR, 12, 24)).nummer}.`,
  },
  {
    q: `Hat ${FEIERTAGE_JAHR} eine KW 53?`,
    a: `Nein. ${FEIERTAGE_JAHR} endet mit KW ${letzte.nummer}, die bis zum ${fmt(letzte.sonntag)} reicht. Die KW 53, in der der 1. Januar ${FEIERTAGE_JAHR} liegt, zählt noch zu 2026. Ein Jahr hat nur dann 53 Kalenderwochen, wenn es an einem Donnerstag beginnt oder als Schaltjahr an einem Mittwoch.`,
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: KW_FAQS.map((f) => ({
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
    { "@type": "ListItem", position: 2, name: `Kalenderwochen ${FEIERTAGE_JAHR}`, item: URL },
  ],
};

export default function KalenderwochenPage() {
  const halb = Math.ceil(wochen.length / 2);
  const spalten = [wochen.slice(0, halb), wochen.slice(halb)];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
        <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
          <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
              <CalendarRange size={14} /> ISO 8601 · DIN 1355
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
              Kalenderwochen{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
                {FEIERTAGE_JAHR}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
              {FEIERTAGE_JAHR} hat <strong className="text-[#16181D]">{wochen.length} Kalenderwochen</strong>.
              KW 1 beginnt erst am {fmt(erste.montag)} — der 1. bis 3. Januar gehören noch zur KW 53 des
              Vorjahres.
            </p>
          </div>
        </section>

        <section className="max-w-3xl mx-auto px-5 pt-6 sm:pt-10">
          <KwRechner />
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 py-10 sm:py-14">
          <h2 className="font-display text-display-md font-extrabold mb-5">
            Alle Kalenderwochen {FEIERTAGE_JAHR}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {spalten.map((spalte, si) => (
              <div
                key={si}
                className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7"
              >
                <table className="w-full text-sm border-collapse">
                  <caption className="sr-only">
                    Kalenderwochen {FEIERTAGE_JAHR}, Teil {si + 1} von 2
                  </caption>
                  <thead>
                    <tr className="text-left border-b border-black/10">
                      <th scope="col" className="py-2.5 pr-4 font-bold">KW</th>
                      <th scope="col" className="py-2.5 pr-4 font-bold">Montag</th>
                      <th scope="col" className="py-2.5 pr-4 font-bold">Sonntag</th>
                      <th scope="col" className="py-2.5 font-bold">Feiertag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {spalte.map((w) => {
                      const ft = ftProWoche.get(w.nummer);
                      return (
                        <tr key={w.nummer} className={`border-b border-black/[0.06] ${ft ? "bg-[#E60A1C]/[5%]" : ""}`}>
                          <td className="py-2 pr-4 font-bold">{w.nummer}</td>
                          <td className="py-2 pr-4">{fmt(w.montag, false)}</td>
                          <td className="py-2 pr-4">{fmt(w.sonntag, false)}</td>
                          <td className="py-2 text-xs text-black/65">{ft ? ft.join(", ") : ""}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
          <p className="text-xs text-black/50 mt-4">
            Rot hinterlegt: Wochen mit einem bundesweiten gesetzlichen Feiertag. Landesfeiertage stehen auf
            der{" "}
            <Link href="/feiertage-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Feiertagsübersicht {FEIERTAGE_JAHR}
            </Link>
            .
          </p>
        </section>

        <Abschnitt
          id="kw-monate"
          titel={`Kalenderwochen ${FEIERTAGE_JAHR} nach Monat`}
          intro="Welche Wochen in welchen Monat fallen. Wochen am Monatswechsel gehören zu beiden Monaten."
        >
          <Tabelle
            kopf={["Monat", "erste KW", "letzte KW", "erster Montag"]}
            minBreite={460}
            zeilen={kwJeMonat.map((m) => [m.name, m.von, m.bis, m.ersterMontag])}
          />
        </Abschnitt>

        <FaqListe titel={`Häufige Fragen zu den Kalenderwochen ${FEIERTAGE_JAHR}`} faqs={KW_FAQS} />

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-16">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
            <h2 className="font-display text-display-md font-extrabold mb-4">
              Wie die Kalenderwoche gezählt wird
            </h2>
            <div className="space-y-4 text-base text-black/75 leading-relaxed max-w-3xl">
              <p>
                In Deutschland gilt <strong>ISO 8601</strong> (übernommen in DIN 1355): Die Woche beginnt am
                Montag, und Kalenderwoche 1 ist die erste Woche mit mindestens vier Tagen im neuen Jahr —
                gleichbedeutend mit der Woche, die den ersten Donnerstag enthält. Deshalb hat ein Jahr 52 oder
                53 Kalenderwochen, und deshalb kann der Jahresanfang noch zur letzten Woche des Vorjahres
                gehören, wie {FEIERTAGE_JAHR} beim 1. bis 3. Januar.
              </p>
              <p>
                In den USA und Teilen Asiens wird anders gezählt: Dort beginnt die Woche am Sonntag und Woche
                1 ist schlicht die Woche mit dem 1. Januar. Wer international plant, sollte die KW-Angabe
                deshalb nie ohne Datum weitergeben — dieselbe Nummer kann sieben Tage danebenliegen.
              </p>
              <p>
                Für die Lohnabrechnung spielt die Kalenderwoche keine Rolle; abgerechnet wird nach
                Kalendermonaten. Relevant wird sie bei Schichtplänen, Projektterminen, Lieferzusagen und bei
                der Urlaubsplanung — wofür die{" "}
                <Link href="/brueckentage-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Brückentage {FEIERTAGE_JAHR}
                </Link>{" "}
                und die{" "}
                <Link href="/arbeitstage-2027" className="text-[#E60A1C] font-semibold hover:underline">
                  Arbeitstage je Monat
                </Link>{" "}
                die passenden Zahlen liefern.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/arbeitstage-2027"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
              >
                Arbeitstage {FEIERTAGE_JAHR} <ArrowRight size={16} />
              </Link>
              <Link
                href="/feiertage-2027"
                className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
              >
                Feiertage {FEIERTAGE_JAHR} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
