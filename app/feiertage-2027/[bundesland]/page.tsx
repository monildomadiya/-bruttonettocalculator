import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, ArrowRight, MapPin } from "lucide-react";
import {
  BUNDESWEITE_FEIERTAGE,
  FEIERTAGE_JAHR,
  LAND_SEITEN,
  einordnung,
  landSeiteBySlug,
  nachMonat,
  statistik,
} from "@/lib/feiertageSeiten";
import { brueckentage, fmt } from "@/lib/feiertage";
import { pageImageFromCanonical } from "@/lib/pageImage";

/*
 * Statisch, wie app/brutto-netto-rechner/[bundesland]: der ganze Inhalt kommt
 * aus lib/feiertage.ts, es gibt keine Anfrage-abhängigen Daten.
 */

interface PageProps {
  params: Promise<{ bundesland: string }>;
}

export async function generateStaticParams() {
  return LAND_SEITEN.map((l) => ({ bundesland: l.bl.slug }));
}

/**
 * Titel und Description je Land unterschiedlich halten — 16 fast gleiche
 * Seiten sind sonst genau der Fall, den `npm run check:seo` abfängt. Beide
 * tragen deshalb die Zahlen des Landes, die sich wirklich unterscheiden.
 */
function meta(slug: string) {
  const l = landSeiteBySlug(slug);
  if (!l) return null;
  const s = statistik(l.code);
  const title = `Feiertage ${FEIERTAGE_JAHR} ${l.bl.name}: ${s.anzahl} Termine mit Wochentag`;
  const description =
    `Alle ${s.anzahl} gesetzlichen Feiertage ${FEIERTAGE_JAHR} ${l.bl.praep} mit Datum und Wochentag. ` +
    `${s.amWochenende} fallen auf ein Wochenende, ${s.unterDerWoche} bleiben als freier Tag unter der Woche — ` +
    `macht ${s.arbeitstage} Arbeitstage im Jahr.`;
  return { l, s, title, description };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bundesland } = await params;
  const m = meta(bundesland);
  if (!m) return {};
  const url = `https://bruttonettocalculator.com/feiertage-2027/${bundesland}`;
  return {
    title: m.title,
    description: m.description,
    keywords: [
      `feiertage ${FEIERTAGE_JAHR} ${m.l.bl.name.toLowerCase()}`,
      `gesetzliche feiertage ${m.l.bl.name.toLowerCase()}`,
      `feiertage ${m.l.bl.name.toLowerCase()} ${FEIERTAGE_JAHR}`,
      `wie viele feiertage ${m.l.bl.name.toLowerCase()}`,
      `brückentage ${m.l.bl.name.toLowerCase()} ${FEIERTAGE_JAHR}`,
    ],
    alternates: { canonical: url },
    openGraph: {
      images: [pageImageFromCanonical(url)],
      title: m.title,
      description: m.description,
      url,
      locale: "de_DE",
      type: "website",
      siteName: "BruttoNettoCalculator.com",
    },
  };
}

export default async function FeiertageLandPage({ params }: PageProps) {
  const { bundesland } = await params;
  const m = meta(bundesland);
  if (!m) notFound();
  const { l, s } = m;
  const url = `https://bruttonettocalculator.com/feiertage-2027/${bundesland}`;
  const e = einordnung(l.code);
  const monate = nachMonat(l.code).filter((mo) => mo.zeilen.length > 0);
  const brueckenBeispiele = brueckentage(FEIERTAGE_JAHR, l.code).slice(0, 3);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Wie viele Feiertage hat ${l.bl.name} ${FEIERTAGE_JAHR}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${l.bl.name} hat ${FEIERTAGE_JAHR} ${s.anzahl} gesetzliche Feiertage. Davon fallen ${s.amWochenende} auf ein Wochenende, sodass ${s.unterDerWoche} als freier Tag unter der Woche übrig bleiben. Damit liegt das Land auf Platz ${e.platz} von 16.`,
        },
      },
      {
        "@type": "Question",
        name: `Welche Feiertage gelten nur ${l.bl.praep}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text:
            s.landesspezifisch.length > 0
              ? `Zusätzlich zu den neun bundesweiten Feiertagen gelten ${l.bl.praep}: ${s.landesspezifisch.join(", ")}.`
              : `${l.bl.name} hat ${FEIERTAGE_JAHR} keine zusätzlichen Feiertage über die neun bundesweiten hinaus.`,
        },
      },
      {
        "@type": "Question",
        name: `Wie viele Arbeitstage hat ${l.bl.name} ${FEIERTAGE_JAHR}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${s.arbeitstage} Arbeitstage — alle Montage bis Freitage des Jahres ${FEIERTAGE_JAHR} abzüglich der gesetzlichen Feiertage, die auf einen Werktag fallen.`,
        },
      },
    ],
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
      {
        "@type": "ListItem",
        position: 2,
        name: `Feiertage ${FEIERTAGE_JAHR}`,
        item: "https://bruttonettocalculator.com/feiertage-2027",
      },
      { "@type": "ListItem", position: 3, name: l.bl.name, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
        <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
          <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
          <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24">
            <nav aria-label="Brotkrume" className="text-xs text-black/50 mb-4">
              <Link href="/feiertage-2027" className="hover:underline">
                Feiertage {FEIERTAGE_JAHR}
              </Link>{" "}
              / {l.bl.name}
            </nav>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
              <MapPin size={14} /> {l.bl.name} · {s.anzahl} Feiertage
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl tracking-tight mb-3 sm:mb-6 leading-tight">
              Feiertage {FEIERTAGE_JAHR}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
                {l.bl.name}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-black/70 max-w-3xl leading-relaxed">
              {s.anzahl} gesetzliche Feiertage, aber nur{" "}
              <strong className="text-[#16181D]">{s.unterDerWoche} davon liegen unter der Woche</strong> —{" "}
              {s.amWochenende} fallen {FEIERTAGE_JAHR} auf Samstag oder Sonntag und sind damit verloren.
              Bleiben {s.arbeitstage} Arbeitstage im Jahr.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 py-10 sm:py-14">
          <h2 className="font-display text-display-md font-extrabold mb-5">
            Alle Feiertage {FEIERTAGE_JAHR} {l.bl.praep}
          </h2>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">
                Gesetzliche Feiertage {FEIERTAGE_JAHR} {l.bl.praep} mit Datum und Wochentag
              </caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Feiertag</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Datum</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Wochentag</th>
                  <th scope="col" className="py-2.5 font-bold">Gilt</th>
                </tr>
              </thead>
              <tbody>
                {s.zeilen.map((z) => (
                  <tr
                    key={z.name}
                    className={`border-b border-black/[0.06] ${z.wochenende ? "bg-black/[0.03]" : ""}`}
                  >
                    <td className="py-2.5 pr-4 font-semibold">
                      {z.name}
                      {!BUNDESWEITE_FEIERTAGE.includes(z.name) && (
                        <span className="ml-2 text-[10px] uppercase tracking-wider font-bold text-[#E60A1C]">
                          Landesrecht
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4">{z.datum}</td>
                    <td className="py-2.5 pr-4">
                      {z.wochentagName}
                      {z.wochenende && <span className="text-black/45"> · Wochenende</span>}
                    </td>
                    <td className="py-2.5 text-black/65">
                      {z.regional ? z.regional : `im ganzen Land`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-black/50 mt-4">
              Grau hinterlegt: Feiertage, die {FEIERTAGE_JAHR} auf ein Wochenende fallen. Ein gesetzlicher
              Feiertag wird in Deutschland nicht nachgeholt. Regional geltende Feiertage sind in den{" "}
              {s.anzahl} Feiertagen oben nicht mitgezählt.
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
            <h2 className="font-display text-display-md font-extrabold mb-4">
              {l.bl.name} im Bundesvergleich
            </h2>
            <div className="space-y-4 text-base text-black/75 leading-relaxed max-w-3xl">
              <p>
                Mit <strong>{s.unterDerWoche} nutzbaren Feiertagen</strong> liegt {l.bl.name}{" "}
                {FEIERTAGE_JAHR} auf <strong>Platz {e.platz} von 16</strong>. An der Spitze stehen{" "}
                {e.spitze.join(" und ")} mit {e.max}, am Ende {e.schluss.join(", ")} mit {e.min}.
                {e.gleichauf.length > 0 && ` Gleichauf liegen ${e.gleichauf.join(", ")}.`}
              </p>
              <p>
                {s.landesspezifisch.length > 0 ? (
                  <>
                    Über die neun bundesweiten Feiertage hinaus gilt {l.bl.praep}:{" "}
                    <strong>{s.landesspezifisch.join(", ")}</strong>.
                  </>
                ) : (
                  <>
                    {l.bl.name} hat über die neun bundesweiten Feiertage hinaus keinen eigenen gesetzlichen
                    Feiertag — deshalb das vergleichsweise magere Jahr.
                  </>
                )}
                {s.nurRegional.length > 0 && (
                  <>
                    {" "}
                    Zusätzlich gibt es {s.nurRegional.join(" und ")} nur in Teilen des Landes; wer dort nicht
                    wohnt, arbeitet an diesem Tag normal.
                  </>
                )}
              </p>
              <p className="text-sm text-black/60">{l.bl.kontext}</p>
            </div>
          </div>
        </section>

        {monate.length > 0 && (
          <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
            <h2 className="font-display text-display-md font-extrabold mb-5">
              Feiertage {FEIERTAGE_JAHR} nach Monat
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {monate.map((mo) => (
                <div key={mo.nummer} className="rounded-2xl border border-black/[0.08] bg-white p-4">
                  <h3 className="font-bold text-sm mb-2">{mo.name}</h3>
                  <ul className="space-y-1.5 text-sm text-black/70">
                    {mo.zeilen.map((z) => (
                      <li key={z.name} className="flex justify-between gap-3">
                        <span>{z.name}</span>
                        <span className={z.wochenende ? "text-black/40" : "font-semibold"}>
                          {z.datum.slice(0, 6)} {z.wochentagName.slice(0, 2)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {brueckenBeispiele.length > 0 && (
          <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
            <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
              <h2 className="font-display text-display-md font-extrabold mb-4 flex items-center gap-2">
                <CalendarDays size={22} className="text-[#E60A1C]" /> Die besten Brückentage{" "}
                {FEIERTAGE_JAHR} {l.bl.praep}
              </h2>
              <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-6">
                Weil {FEIERTAGE_JAHR} vier bundesweite Feiertage aufs Wochenende fallen, zählt jeder
                verbliebene Feiertag unter der Woche doppelt. Diese drei Kombinationen bringen {l.bl.praep}{" "}
                am meisten:
              </p>
              <ul className="space-y-3">
                {brueckenBeispiele.map((b) => (
                  <li
                    key={`${b.von}-${b.bis}`}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl border border-black/[0.07] px-4 py-3"
                  >
                    <span className="font-bold text-[#E60A1C]">{b.urlaub.length} Urlaubstage</span>
                    <span className="text-black/45">→</span>
                    <span className="font-bold">{b.freieTage} Tage frei</span>
                    <span className="text-sm text-black/60">
                      {fmt(b.von, false)} bis {fmt(b.bis)} · {b.anlass}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                href="/brueckentage-rechner"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
              >
                Alle Brückentage und Urlaubsplaner <ArrowRight size={16} />
              </Link>
            </div>
          </section>
        )}

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-16">
          <h2 className="font-display text-display-md font-extrabold mb-5">Andere Bundesländer</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {LAND_SEITEN.filter((x) => x.code !== l.code).map((x) => (
              <Link
                key={x.code}
                href={`/feiertage-2027/${x.bl.slug}`}
                className="rounded-2xl border border-black/[0.08] bg-white px-4 py-3 text-sm font-semibold hover:border-[#E60A1C] transition-colors"
              >
                {x.bl.name}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/feiertage-2027"
              className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
            >
              Alle Bundesländer im Vergleich <ArrowRight size={16} />
            </Link>
            <Link
              href={`/brutto-netto-rechner/${l.bl.slug}`}
              className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
            >
              Brutto-Netto-Rechner {l.bl.name} <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
