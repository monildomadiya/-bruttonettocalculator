import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarRange, ArrowRight, MapPin, Sparkles } from "lucide-react";
import {
  FEIERTAGE_JAHR,
  LAND_SEITEN,
  landSeiteBySlug,
  statistik,
} from "@/lib/feiertageSeiten";
import { WT_LANG, brueckentage, fmt, planen, wochentag } from "@/lib/feiertage";
import { pageImageFromCanonical } from "@/lib/pageImage";

/*
 * Landesseiten zum Brückentage-Rechner. Die Elternseite
 * /brueckentage-rechner bleibt der interaktive Planer und der Hub; diese
 * Seiten bedienen die Suche "brückentage 2027 <land>" mit fertigen Zahlen
 * statt eines Formulars. Deshalb tragen sie bewusst einen anderen Titel als
 * der Hub (dort: "Rechner & Urlaubsplaner", hier: die konkreten Tage).
 *
 * Alles gerechnet aus lib/feiertage.ts — statisch, keine Anfragedaten.
 */

interface PageProps {
  params: Promise<{ bundesland: string }>;
}

/** Urlaubsbudget für die Beispielplanung — der gesetzliche Mindesturlaub bei Fünftagewoche. */
const BUDGET = 20;

export async function generateStaticParams() {
  return LAND_SEITEN.map((l) => ({ bundesland: l.bl.slug }));
}

function daten(slug: string) {
  const l = landSeiteBySlug(slug);
  if (!l) return null;
  const s = statistik(l.code);
  const opts = brueckentage(FEIERTAGE_JAHR, l.code);
  const beste = [...opts].sort((a, b) => b.freieTage / b.urlaub.length - a.freieTage / a.urlaub.length)[0];
  const plan = planen(FEIERTAGE_JAHR, l.code, BUDGET);
  return { l, s, opts, beste, plan };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { bundesland } = await params;
  const d = daten(bundesland);
  if (!d) return {};
  const url = `https://bruttonettocalculator.com/brueckentage-rechner/${bundesland}`;
  const lang = `Brückentage ${FEIERTAGE_JAHR} ${d.l.bl.name}: ${d.plan.frei} Tage frei mit ${BUDGET} Urlaubstagen`;
  const title = lang.length <= 62 ? lang : `Brückentage ${FEIERTAGE_JAHR} ${d.l.bl.name}: ${d.plan.frei} Tage frei`;
  const description = d.beste
    ? `Brückentage ${FEIERTAGE_JAHR} ${d.l.bl.praep}: ${d.beste.urlaub.length} Urlaubstage für ${d.beste.freieTage} freie Tage am Stück (${d.beste.anlass}). ${BUDGET} Urlaubstage ergeben ${d.plan.frei} freie Tage.`
    : `Brückentage ${FEIERTAGE_JAHR} ${d.l.bl.praep} mit allen Feiertagen, Urlaubstagen und freien Tagen am Stück.`;
  return {
    title,
    description,
    keywords: [
      `brückentage ${FEIERTAGE_JAHR} ${d.l.bl.name.toLowerCase()}`,
      `brückentage ${d.l.bl.name.toLowerCase()}`,
      `urlaub planen ${d.l.bl.name.toLowerCase()} ${FEIERTAGE_JAHR}`,
      `urlaubsplaner ${FEIERTAGE_JAHR} ${d.l.bl.name.toLowerCase()}`,
    ],
    alternates: { canonical: url },
    openGraph: {
      images: [pageImageFromCanonical(url)],
      title,
      description,
      url,
      locale: "de_DE",
      type: "website",
      siteName: "BruttoNettoCalculator.com",
    },
  };
}

export default async function BrueckentageLandPage({ params }: PageProps) {
  const { bundesland } = await params;
  const d = daten(bundesland);
  if (!d) notFound();
  const { l, s, opts, beste, plan } = d;
  const url = `https://bruttonettocalculator.com/brueckentage-rechner/${bundesland}`;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Wann sind ${FEIERTAGE_JAHR} die Brückentage ${l.bl.praep}?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: beste
            ? `Die effizienteste Kombination ${FEIERTAGE_JAHR} ${l.bl.praep} ist ${beste.anlass}: ${beste.urlaub.length} Urlaubstage ergeben ${beste.freieTage} freie Tage am Stück, vom ${fmt(beste.von)} bis zum ${fmt(beste.bis)}. Insgesamt gibt es ${opts.length} sinnvolle Brückentag-Kombinationen.`
            : `${FEIERTAGE_JAHR} ergeben sich ${l.bl.praep} keine klassischen Brückentage, weil zu viele Feiertage auf ein Wochenende fallen.`,
        },
      },
      {
        "@type": "Question",
        name: `Wie viele freie Tage sind ${FEIERTAGE_JAHR} ${l.bl.praep} möglich?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Mit ${BUDGET} Urlaubstagen — dem gesetzlichen Mindesturlaub bei einer Fünftagewoche — lassen sich ${FEIERTAGE_JAHR} ${l.bl.praep} ${plan.frei} freie Tage am Stück erreichen, verteilt auf ${plan.bloecke.length} Blöcke. Dafür werden ${plan.urlaub} der ${BUDGET} Urlaubstage gebraucht.`,
        },
      },
      {
        "@type": "Question",
        name: `Wie viele Feiertage fallen ${FEIERTAGE_JAHR} ${l.bl.praep} auf ein Wochenende?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${s.amWochenende} der ${s.anzahl} gesetzlichen Feiertage. Übrig bleiben ${s.unterDerWoche} Feiertage unter der Woche — und nur um die herum lassen sich Brückentage bilden.`,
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
        name: "Brückentage-Rechner",
        item: "https://bruttonettocalculator.com/brueckentage-rechner",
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
              <Link href="/brueckentage-rechner" className="hover:underline">
                Brückentage-Rechner
              </Link>{" "}
              / {l.bl.name}
            </nav>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
              <MapPin size={14} /> {l.bl.name} · {opts.length} Kombinationen
            </div>
            <h1 className="font-extrabold text-3xl sm:text-5xl tracking-tight mb-3 sm:mb-6 leading-tight">
              Brückentage {FEIERTAGE_JAHR}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
                {l.bl.name}
              </span>
            </h1>
            <p className="text-base sm:text-xl text-black/70 max-w-3xl leading-relaxed">
              {beste ? (
                <>
                  Beste Ausbeute {FEIERTAGE_JAHR} {l.bl.praep}:{" "}
                  <strong className="text-[#16181D]">
                    {beste.urlaub.length} Urlaubstage für {beste.freieTage} freie Tage
                  </strong>{" "}
                  am Stück rund um {beste.anlass}. Mit {BUDGET} Urlaubstagen sind insgesamt{" "}
                  <strong className="text-[#16181D]">{plan.frei} freie Tage</strong> erreichbar.
                </>
              ) : (
                <>
                  {FEIERTAGE_JAHR} fallen {l.bl.praep} {s.amWochenende} von {s.anzahl} Feiertagen auf ein
                  Wochenende — für klassische Brückentage bleibt wenig übrig.
                </>
              )}
            </p>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 py-10 sm:py-14">
          <h2 className="font-display text-display-md font-extrabold mb-4">
            Alle Brückentage {FEIERTAGE_JAHR} {l.bl.praep}
          </h2>
          <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-6">
            Jede Zeile ist ein zusammenhängender freier Zeitraum: die Urlaubstage, die Sie dafür einreichen
            müssen, und die Tage, die Sie am Stück freihaben — Wochenenden und Feiertage eingerechnet.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-7">
            <table className="w-full text-sm border-collapse">
              <caption className="sr-only">
                Brückentage {FEIERTAGE_JAHR} {l.bl.praep}: Urlaubstage und freie Tage je Feiertag
              </caption>
              <thead>
                <tr className="text-left border-b border-black/10">
                  <th scope="col" className="py-2.5 pr-4 font-bold">Anlass</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Urlaub nehmen</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">Urlaubstage</th>
                  <th scope="col" className="py-2.5 pr-4 font-bold">frei am Stück</th>
                  <th scope="col" className="py-2.5 font-bold">Zeitraum</th>
                </tr>
              </thead>
              <tbody>
                {opts.map((b) => (
                  <tr key={`${b.von}-${b.bis}-${b.urlaub.length}`} className="border-b border-black/[0.06]">
                    <td className="py-2.5 pr-4 font-semibold">{b.anlass}</td>
                    <td className="py-2.5 pr-4 text-black/70">
                      {b.urlaub.map((t) => `${WT_LANG[wochentag(t)].slice(0, 2)} ${fmt(t, false)}`).join(", ")}
                    </td>
                    <td className="py-2.5 pr-4">{b.urlaub.length}</td>
                    <td className="py-2.5 pr-4 font-bold text-[#E60A1C]">{b.freieTage}</td>
                    <td className="py-2.5 text-black/70">
                      {fmt(b.von, false)} – {fmt(b.bis)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-xs text-black/50 mt-4">
              Gezeigt werden nur Kombinationen mit mindestens vier freien Tagen, bei denen sich die Zahl der
              freien Tage gegenüber der nächstkleineren Variante deutlich erhöht. Regional begrenzte
              Feiertage sind nicht berücksichtigt.
            </p>
          </div>
        </section>

        {plan.bloecke.length > 0 && (
          <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
            <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
              <h2 className="font-display text-display-md font-extrabold mb-4 flex items-center gap-2">
                <Sparkles size={22} className="text-[#E60A1C]" /> Das ganze Jahr mit {BUDGET} Urlaubstagen
              </h2>
              <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-6">
                So lässt sich der gesetzliche Mindesturlaub von {BUDGET} Tagen {FEIERTAGE_JAHR}{" "}
                {l.bl.praep} verteilen: {plan.urlaub} Urlaubstage ergeben {plan.frei} freie Tage in{" "}
                {plan.bloecke.length} Blöcken. Haben Sie mehr Urlaub, rechnet der{" "}
                <Link href="/brueckentage-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Urlaubsplaner
                </Link>{" "}
                Ihr eigenes Kontingent durch.
              </p>
              <ol className="space-y-3">
                {plan.bloecke.map((b, i) => (
                  <li
                    key={`${b.von}-${b.bis}`}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl border border-black/[0.07] px-4 py-3"
                  >
                    <span className="font-mono text-xs text-black/40">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-bold">
                      {fmt(b.von, false)} – {fmt(b.bis)}
                    </span>
                    <span className="text-black/45">·</span>
                    <span className="text-sm">
                      {b.urlaub.length} Urlaubstage → <strong>{b.freieTage} Tage frei</strong>
                    </span>
                    {b.feiertage.length > 0 && (
                      <span className="text-sm text-black/55">({b.feiertage.join(", ")})</span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-10 sm:pb-14">
          <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
            <h2 className="font-display text-display-md font-extrabold mb-4">
              Warum {FEIERTAGE_JAHR} {l.bl.praep} weniger zu holen ist
            </h2>
            <div className="space-y-4 text-base text-black/75 leading-relaxed max-w-3xl">
              <p>
                {l.bl.name} hat {FEIERTAGE_JAHR} <strong>{s.anzahl} gesetzliche Feiertage</strong>, aber{" "}
                {s.amWochenende} davon fallen auf Samstag oder Sonntag. Brückentage lassen sich nur um die{" "}
                <strong>{s.unterDerWoche} Feiertage unter der Woche</strong> herum bilden — alle Termine
                stehen auf der Seite{" "}
                <Link
                  href={`/feiertage-2027/${l.bl.slug}`}
                  className="text-[#E60A1C] font-semibold hover:underline"
                >
                  Feiertage {FEIERTAGE_JAHR} {l.bl.name}
                </Link>
                .
              </p>
              <p>
                Wie viele Urlaubstage Ihnen überhaupt zustehen, hängt an Arbeitsvertrag und Wochenarbeitstagen;
                der gesetzliche Mindestanspruch sind 20 Tage bei einer Fünftagewoche (§ 3 BUrlG). Der{" "}
                <Link href="/urlaubsanspruch-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                  Urlaubsanspruch-Rechner
                </Link>{" "}
                rechnet Ihren Anspruch aus, auch anteilig bei Ein- oder Austritt im laufenden Jahr.
              </p>
            </div>
          </div>
        </section>

        <section data-section="" className="max-w-6xl mx-auto px-5 pb-16">
          <h2 className="font-display text-display-md font-extrabold mb-5">Brückentage in anderen Ländern</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {LAND_SEITEN.filter((x) => x.code !== l.code).map((x) => (
              <Link
                key={x.code}
                href={`/brueckentage-rechner/${x.bl.slug}`}
                className="rounded-2xl border border-black/[0.08] bg-white px-4 py-3 text-sm font-semibold hover:border-[#E60A1C] transition-colors"
              >
                {x.bl.name}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/brueckentage-rechner"
              className="inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
            >
              <CalendarRange size={16} /> Urlaubsplaner für Ihr Kontingent
            </Link>
            <Link
              href="/feiertage-2027"
              className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
            >
              Feiertage {FEIERTAGE_JAHR} aller Länder <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
