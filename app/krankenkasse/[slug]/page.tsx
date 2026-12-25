import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { SV_RECHENGROESSEN_2027_ENTWURF, formatEUR } from "@/lib/taxCalculator";
import {
  KRANKENKASSEN_2026,
  ALLGEMEINER_BEITRAGSSATZ,
  ZUSATZBEITRAG_2027_FESTLEGUNG,
  findKrankenkasse,
  kurzName,
  satz2027,
  planHerkunft,
  planTermin,
  gesamtbeitragssatz,
  arbeitnehmeranteilProzent,
} from "@/data/krankenkassen";
import { DURCHSCHNITT, KASSENLISTE, KASSENLISTE_STAND, findKasse, guenstigsteKasse, wahlgebiet } from "@/data/kassenliste";
import KrankenkassenRechner from "@/components/KrankenkassenRechner";
import AccordionFaq from "@/components/AccordionFaq";
import ReviewerByline from "@/components/ReviewerByline";
import Section from "@/components/ui/Section";
import { pageImageFromCanonical } from "@/lib/pageImage";
import { KRANKENKASSE_SEITEN_STAND, formatDatumDe } from "@/lib/pageDates";
import { eurDeSigned, nettoFuerJahr, nettoJanuar2027 } from "@/lib/vergleich2027";

/**
 * Eine Seite je Krankenkasse für "<kasse> zusatzbeitrag 2027": Satz, Quelle,
 * Netto-Wirkung und Vergleich. Die Liste aller Kassen steht auf
 * /zusatzbeitrag-2027, der allgemeine Rechner auf /brutto-netto-rechner-krankenkasse.
 *
 * Sätze und Belege aus data/krankenkassen.ts, Wahlgebiet und Fusionen aus
 * data/kassenliste.ts, alle Euro-Beträge aus der Engine. Jede Kasse mit eigener
 * Seite hat einen Satz 2027 (geprüft in scripts/kassen.test.mts).
 */

const BASE = "https://bruttonettocalculator.com";
const STUFEN = [2000, 2500, 3000, 3500, 4000, 5000, 6000];
const BBG = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgMonat;
const BUND = guenstigsteKasse(2027);

export async function generateStaticParams() {
  return KRANKENKASSEN_2026.map((k) => ({ slug: k.slug }));
}

const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 3 }) + " %";
/** Differenz zweier Sätze in Prozentpunkten, nicht in Prozent. */
const punkte = (n: number) => `${Math.abs(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Prozentpunkte`;
const runde = (n: number) => Math.round(n * 100) / 100;
/** Eigener Anteil am Zusatzbeitrag: Brutto × Satz ÷ 2. */
const anteil = (brutto: number, satz: number) => (brutto * satz) / 200;
/** Längste Fassung, die in die Suchergebnisse passt. */
const kuerze = (texte: string[], max: number) => texte.find((t) => t.length <= max) ?? texte[texte.length - 1];

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const kasse = findKrankenkasse((await props.params).slug);
  if (!kasse) return {};

  const canonical = `${BASE}/krankenkasse/${kasse.slug}`;
  const kurz = kurzName(kasse);
  const { satz, fest } = satz2027(kasse)!;
  const alt = kasse.zusatzbeitrag;
  const d = runde(satz - alt);
  const euro = formatEUR(Math.abs(anteil(4000, d)));

  // Gesucht wird "<kasse> zusatzbeitrag 2027"; der Satz steht deshalb im Titel.
  // Ein angekündigter Satz trägt "geplant", solange der Beschluss fehlt.
  const kopf = `${kurz} Zusatzbeitrag 2027: ${pct(satz)}${fest ? "" : " geplant"}`;
  const title = kuerze([`${kopf} – Brutto Netto Rechner`, `${kopf} – Netto-Rechner`, `${kopf} – Rechner`, kopf], 60);
  const description = !fest
    ? kuerze([`${kasse.name}: Für 2027 sind ${pct(satz)} geplant (2026: ${pct(alt)}). Mit Netto-Rechner und Vergleich zu allen Krankenkassen.`, `${kasse.name}: Für 2027 sind ${pct(satz)} geplant (2026: ${pct(alt)}).`], 160)
    : d > 0
      ? kuerze(
          [
            `${kasse.name}: Der Zusatzbeitrag steigt 2027 von ${pct(alt)} auf ${pct(satz)}. Bei 4.000 € brutto sind das ${euro} im Monat. Kündigung bis 31. Januar möglich.`,
            `${kurz}: Der Zusatzbeitrag steigt 2027 von ${pct(alt)} auf ${pct(satz)}, bei 4.000 € brutto ${euro} im Monat. Kündigung bis 31. Januar möglich.`,
          ],
          160
        )
      : d < 0
        ? kuerze(
            [
              `${kasse.name}: Der Zusatzbeitrag sinkt 2027 von ${pct(alt)} auf ${pct(satz)}. Bei 4.000 € brutto sparen Sie ${euro} im Monat. Mit Rechner und Vergleich.`,
              `${kurz}: Der Zusatzbeitrag sinkt 2027 von ${pct(alt)} auf ${pct(satz)}. Bei 4.000 € brutto sparen Sie ${euro} im Monat. Mit Rechner.`,
            ],
            160
          )
        : kuerze(
            [
              `${kasse.name}: Der Zusatzbeitrag bleibt 2027 bei ${pct(satz)}. Mit Gesamtbeitrag, Ihrem Anteil in Euro, Netto-Rechner und Vergleich zu allen Kassen.`,
              `${kasse.name}: Der Zusatzbeitrag bleibt 2027 bei ${pct(satz)}. Mit Ihrem Anteil in Euro und Netto-Rechner.`,
            ],
            160
          );

  return {
    title,
    description,
    keywords: [
      `${kurz} zusatzbeitrag 2027`,
      `zusatzbeitrag ${kurz} 2027`,
      `${kurz} beitragssatz 2027`,
      `${kurz} zusatzbeitrag 2026`,
      `brutto netto rechner ${kurz}`,
    ],
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      locale: "de_DE",
      siteName: "BruttoNettoCalculator.com",
      images: [pageImageFromCanonical(canonical)],
    },
    twitter: { card: "summary", title, description },
  };
}

const linkCls = "text-[#E60A1C] font-semibold hover:underline";
const thCls = "px-1.5 first:pl-3 last:pr-3 sm:px-5 sm:first:pl-5 sm:last:pr-5 py-3 font-bold text-[#16181D]";
const tdCls = "px-1.5 last:pr-3 sm:px-5 sm:last:pr-5 py-3 text-right font-mono whitespace-nowrap";
const ton = (n: number) => (n >= 0.005 ? "text-emerald-700" : n <= -0.005 ? "text-[#E60A1C]" : "text-black/60");

export default async function KrankenkassenDetailSeite(props: { params: Promise<{ slug: string }> }) {
  const kasse = findKrankenkasse((await props.params).slug);
  if (!kasse) notFound();

  const canonical = `${BASE}/krankenkasse/${kasse.slug}`;
  const kurz = kurzName(kasse);
  const eintrag = findKasse(kasse.slug)!;
  const { satz, fest } = satz2027(kasse)!;
  const alt = kasse.zusatzbeitrag;
  const plan = kasse.zusatzbeitrag2027Plan;
  const d = runde(satz - alt);
  const gesamt = gesamtbeitragssatz(satz);
  const eigenerAnteil = arbeitnehmeranteilProzent(satz);
  const zuSchnitt = runde(satz - DURCHSCHNITT[2027]);
  const istBund = kasse.slug === BUND.slug;

  const opts = { kinderlosUeber23: false };
  const zeilen = STUFEN.map((brutto) => {
    const alt26 = nettoFuerJahr(brutto, 2026, { ...opts, kvZusatzbeitrag: alt / 100 }).nettoMonat;
    const neu = nettoJanuar2027(brutto, { ...opts, kvZusatzbeitrag: satz / 100 }).netto;
    const mit = (z: number) => nettoJanuar2027(brutto, { ...opts, kvZusatzbeitrag: z / 100 }).netto;
    return {
      brutto,
      alt26,
      neu,
      diff: neu - alt26,
      kv: (Math.min(brutto, BBG) * gesamt) / 200,
      jahrSchnitt: (neu - mit(DURCHSCHNITT[2027])) * 12,
      jahrBund: (neu - mit(BUND.z27!)) * 12,
    };
  });
  const bei4000 = zeilen.find((z) => z.brutto === 4000)!;

  const sortiert = [...KRANKENKASSEN_2026].sort((a, b) => satz2027(a)!.satz - satz2027(b)!.satz || a.name.localeCompare(b.name, "de"));
  const i = sortiert.findIndex((k) => k.slug === kasse.slug);
  const nachbarn = [...sortiert.slice(Math.max(0, i - 3), i), ...sortiert.slice(i + 1, i + 4)];

  const veraenderung =
    d > 0
      ? `Das sind ${punkte(d)} mehr als 2026 (${pct(alt)}).`
      : d < 0
        ? `Das sind ${punkte(d)} weniger als 2026 (${pct(alt)}).`
        : `Der Satz ${fest ? "bleibt" : "bliebe"} damit gleich wie 2026.`;
  const vergleichSatz =
    zuSchnitt === 0
      ? `Der Satz entspricht genau dem amtlichen Durchschnitt von ${pct(DURCHSCHNITT[2027])}.`
      : `Der Satz liegt ${punkte(zuSchnitt)} ${zuSchnitt < 0 ? "unter" : "über"} dem amtlichen Durchschnitt von ${pct(DURCHSCHNITT[2027])}. Bei 4.000 € brutto (Steuerklasse I) haben Sie dadurch ${formatEUR(Math.abs(bei4000.jahrSchnitt))} ${zuSchnitt < 0 ? "mehr" : "weniger"} netto im Jahr.`;

  const faqs = [
    {
      q: `Wie hoch ist der Zusatzbeitrag der ${kasse.name} 2027?`,
      a: fest
        ? `Ab dem 1. Januar 2027 gilt bei der ${kasse.name} ein Zusatzbeitrag von ${pct(satz)}. ${veraenderung}${kasse.zusatzbeitrag2027Vorbehalt ? ` Der Beschluss ist gefasst und ${kasse.zusatzbeitrag2027Vorbehalt}.` : ""}`
        : `Voraussichtlich ${pct(satz)} (2026: ${pct(alt)}). ${plan ? `${planHerkunft(plan)} ${planTermin(plan)}` : ""}`.trim(),
    },
    {
      q: `Wie hoch ist der Krankenkassenbeitrag der ${kasse.name} insgesamt?`,
      a: `${pct(gesamt)}: ${pct(ALLGEMEINER_BEITRAGSSATZ)} allgemeiner Beitragssatz, der bei allen Kassen gleich ist, plus ${pct(satz)} Zusatzbeitrag. Sie und Ihr Arbeitgeber zahlen je die Hälfte, also ${pct(eigenerAnteil)}. Beiträge fallen 2027 bis ${formatEUR(BBG)} brutto im Monat an. Ihr Anteil beträgt damit höchstens ${formatEUR((BBG * gesamt) / 200)} im Monat, dazu kommt die Pflegeversicherung.`,
    },
    { q: `Ist die ${kasse.name} teurer als andere Krankenkassen?`, a: `${vergleichSatz}${istBund ? ` Die ${kasse.name} ist 2027 die günstigste Kasse, die in allen Bundesländern offen ist.` : ` Die günstigste bundesweit geöffnete Kasse ist 2027 die ${BUND.name} mit ${pct(BUND.z27!)}.`}` },
    {
      q: `Kann ich die ${kasse.name} kündigen?`,
      a:
        d > 0
          ? `Ja, wegen der Erhöhung haben Sie bis zum 31. Januar 2027 ein Sonderkündigungsrecht, auch wenn Sie noch keine zwölf Monate Mitglied sind (§ 175 Abs. 4 SGB V). Sie stellen nur den Antrag bei der neuen Kasse, sie erledigt den Rest. Wer im Januar wechselt, ist ab dem 1. April 2027 dort versichert und zahlt bis dahin den neuen Satz.`
          : `Ja, nach zwölf Monaten Mitgliedschaft jederzeit. Der Wechsel wird nach zwei vollen Monaten wirksam: Antrag im Januar 2027, neue Kasse ab 1. April 2027. Sie stellen nur den Antrag bei der neuen Kasse, sie erledigt den Rest. Ein Sonderkündigungsrecht gibt es 2027 nicht, weil der Zusatzbeitrag nicht steigt.`,
    },
    {
      q: `Was zahlen Rentner bei der ${kasse.name}?`,
      a: `Auf die gesetzliche Rente fallen ebenfalls ${pct(gesamt)} an, die Hälfte übernimmt die Rentenversicherung. ${d === 0 ? "Weil der Zusatzbeitrag gleich bleibt, ändert sich am Krankenkassenbeitrag der Rente 2027 nichts." : `Der neue Zusatzbeitrag wirkt bei Pflichtversicherten erst ab der Rente für März 2027, bis dahin gilt der Satz von 2026 (§ 247 SGB V).`}`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": canonical,
        url: canonical,
        name: `${kasse.name}: Zusatzbeitrag 2027`,
        inLanguage: "de-DE",
        dateModified: KRANKENKASSE_SEITEN_STAND,
        isPartOf: { "@id": `${BASE}/#website` },
        publisher: { "@id": `${BASE}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Startseite", item: BASE },
          { "@type": "ListItem", position: 2, name: "Zusatzbeitrag 2027", item: `${BASE}/zusatzbeitrag-2027` },
          { "@type": "ListItem", position: 3, name: kasse.name, item: canonical },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  const kennzahlen = [
    { label: "Zusatzbeitrag 2027", wert: pct(satz), hinweis: fest ? "ab 1. Januar" : "geplant", cls: d < 0 ? "text-emerald-700" : d > 0 ? "text-[#E60A1C]" : "" },
    { label: "Zusatzbeitrag 2026", wert: pct(alt), hinweis: d === 0 ? "unverändert" : "bis 31. Dezember", cls: "" },
    { label: "Beitrag insgesamt 2027", wert: pct(gesamt), hinweis: `mit ${pct(ALLGEMEINER_BEITRAGSSATZ)} allgemeinem Satz`, cls: "" },
    { label: "Ihr Anteil 2027", wert: pct(eigenerAnteil), hinweis: `${formatEUR(bei4000.kv)} bei 4.000 € brutto`, cls: "" },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 pb-20 text-[#16181D] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-5 flex-wrap font-medium" aria-label="Brotkrumen">
        <Link href="/" className="hover:text-[#16181D]">Startseite</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <Link href="/zusatzbeitrag-2027" className="hover:text-[#16181D]">Zusatzbeitrag 2027</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span className="text-black/80">{kasse.name}</span>
      </nav>

      <header className="mb-7">
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-tight mb-4">
          {kasse.name}: Zusatzbeitrag 2027 <span className="whitespace-nowrap">({pct(satz)}{fest ? "" : " geplant"})</span> und Netto-Rechner
        </h1>
        <p className="text-base sm:text-lg text-black/80 leading-relaxed max-w-3xl mb-3">
          {fest ? (
            <>
              Ab 1. Januar 2027 beträgt der Zusatzbeitrag der {kasse.name} <strong>{pct(satz)}</strong>. {veraenderung}{" "}
              {kasse.zusatzbeitrag2027Vorbehalt ? `Der Beschluss ist gefasst und ${kasse.zusatzbeitrag2027Vorbehalt}. ` : ""}
            </>
          ) : (
            <>
              Für 2027 {plan?.ueberPortal ? "ist bei der" : "plant die"} {kasse.name} {plan?.ueberPortal ? "ein" : "einen"} Zusatzbeitrag von{" "}
              <strong>{pct(satz)}</strong>{plan?.ueberPortal ? " zu erwarten" : ""}. {veraenderung} Ein Beschluss ist noch nicht veröffentlicht.{" "}
            </>
          )}
          Zusammen mit dem allgemeinen Beitragssatz sind es <strong>{pct(gesamt)}</strong>. Davon zahlen Sie die Hälfte, bei 4.000 €
          brutto {formatEUR(bei4000.kv)} im Monat.
        </p>
        <p className="text-sm text-black/65 mb-4">
          Quelle:{" "}
          <a href={kasse.zusatzbeitrag2027Quelle ?? plan?.quelle} target="_blank" rel="noopener nofollow" className={linkCls}>
            {kasse.zusatzbeitrag2027Quelle ? `Mitteilung der ${kasse.name}` : plan?.quelleName}
          </a>
          {kasse.zusatzbeitrag2027Bekanntgabe ? ` vom ${formatDatumDe(kasse.zusatzbeitrag2027Bekanntgabe)}` : ""}, geprüft am {KASSENLISTE_STAND.display}
        </p>
        <ReviewerByline updatedDisplay={formatDatumDe(KRANKENKASSE_SEITEN_STAND)} />
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {kennzahlen.map((k) => (
          <div key={k.label} className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 shadow-sm">
            <p className="text-xs sm:text-sm text-black/65 mb-1">{k.label}</p>
            <p className={`text-xl sm:text-2xl font-extrabold tabular-nums ${k.cls}`}>{k.wert}</p>
            <p className="text-xs text-black/60 mt-1">{k.hinweis}</p>
          </div>
        ))}
      </div>
      <p className="text-base text-black/80 leading-relaxed max-w-3xl mb-10">
        {vergleichSatz} Wahlgebiet: {wahlgebiet(eintrag)}.{eintrag.hinweis ? ` ${eintrag.hinweis}.` : ""}
      </p>

      <Section
        id="rechner"
        title={`${kurz} Brutto-Netto-Rechner 2027`}
        intro={`Voreingestellt ist der Satz der ${kasse.name}. Wählen Sie eine andere Kasse, um zu vergleichen.`}
      >
        <KrankenkassenRechner initialSlug={kasse.slug} />
      </Section>

      <Section
        id="netto-2027"
        title={`${kurz}: Netto 2026 und ab Januar 2027`}
        intro="Steuerklasse I, mit Kind, ohne Kirchensteuer. Kinderlose ab 23 zahlen ab 2027 zusätzlich 0,3 Prozentpunkte mehr für die Pflegeversicherung, bei 4.000 € brutto 12 € im Monat."
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Nettogehalt mit dem Zusatzbeitrag der {kasse.name} 2026 und ab Januar 2027</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Brutto</th>
                <th scope="col" className={`${thCls} text-right`}>2026</th>
                <th scope="col" className={`${thCls} text-right`}>Januar 2027</th>
                <th scope="col" className={`${thCls} text-right`}>Unterschied</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {zeilen.map((z) => (
                <tr key={z.brutto}>
                  <th scope="row" className="pl-3 pr-1.5 sm:px-5 py-3 font-semibold font-mono whitespace-nowrap">{z.brutto.toLocaleString("de-DE")} €</th>
                  <td className={`${tdCls} text-black/75`}>{formatEUR(z.alt26)}</td>
                  <td className={`${tdCls} font-bold`}>{formatEUR(z.neu)}</td>
                  <td className={`${tdCls} ${ton(z.diff)}`}>{eurDeSigned(z.diff)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-black/65 mt-3">
          Die Lohnsteuer ist wie 2026 gerechnet, weil die Steuerreform 2027 noch nicht beschlossen ist. Bei 6.000 € wirkt zusätzlich die
          höhere <Link href="/beitragsbemessungsgrenze-2027" className={linkCls}>Beitragsbemessungsgrenze</Link> von {formatEUR(BBG)}.
        </p>
      </Section>

      <Section
        id="vergleich"
        title={`Was die ${kurz} im Vergleich kostet`}
        intro={`Ihr Krankenversicherungsbeitrag im Monat und der Unterschied im Netto pro Jahr, verglichen mit dem Durchschnittssatz${istBund ? "" : ` und mit der ${BUND.name}, der günstigsten bundesweiten Kasse`}.`}
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px] sm:text-base">
            <caption className="sr-only">Krankenversicherungsbeitrag der {kasse.name} 2027 und Unterschied zu anderen Kassen</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs sm:text-sm">
                <th scope="col" className={thCls}>Brutto</th>
                <th scope="col" className={`${thCls} text-right`}>Beitrag im Monat</th>
                <th scope="col" className={`${thCls} text-right`}>Netto im Jahr zum Durchschnitt</th>
                {!istBund && <th scope="col" className={`${thCls} text-right`}>Netto im Jahr zur {BUND.name.replace(" Krankenkasse", "")}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.07]">
              {zeilen.map((z) => (
                <tr key={z.brutto}>
                  <th scope="row" className="pl-3 pr-1.5 sm:px-5 py-3 font-semibold font-mono whitespace-nowrap">{z.brutto.toLocaleString("de-DE")} €</th>
                  <td className={tdCls}>{formatEUR(z.kv)}</td>
                  <td className={`${tdCls} ${ton(z.jahrSchnitt)}`}>{eurDeSigned(z.jahrSchnitt)}</td>
                  {!istBund && <td className={`${tdCls} ${ton(z.jahrBund)}`}>{eurDeSigned(z.jahrBund)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="aehnliche" title="Kassen mit ähnlichem Zusatzbeitrag 2027">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
          {nachbarn.map((n) => (
            <Link
              key={n.slug}
              href={`/krankenkasse/${n.slug}`}
              className="group flex items-center justify-between gap-3 bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 hover:border-[#E60A1C]/40 transition-colors"
            >
              <span className="min-w-0">
                <span className="block font-bold text-sm group-hover:text-[#E60A1C]">{n.name}</span>
                <span className="block text-sm text-black/65 mt-0.5">
                  {pct(satz2027(n)!.satz)}{satz2027(n)!.fest ? "" : " geplant"} (2026: {pct(n.zusatzbeitrag)})
                </span>
              </span>
              <ArrowRight size={16} className="text-black/30 group-hover:text-[#E60A1C] flex-shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="text-base text-black/80">
          Alle Sätze mit Filter nach Bundesland:{" "}
          <Link href="/zusatzbeitrag-2027" className={linkCls}>Zusatzbeitrag 2027 aller {KASSENLISTE.length} Krankenkassen</Link>. Was neben der
          Krankenkasse noch abgeht, zeigt der{" "}
          <Link href="/sozialabgaben-rechner-2027" className={linkCls}>Sozialabgaben-Rechner 2027</Link>.
        </p>
      </Section>

      <Section id="faq" title={`Häufige Fragen zur ${kasse.name}`} variant="plain">
        <AccordionFaq faqs={faqs} />
        <p className="text-sm text-black/60 mt-5">
          Den Durchschnittssatz hat das{" "}
          <a href={ZUSATZBEITRAG_2027_FESTLEGUNG.quelle} target="_blank" rel="noopener noreferrer" className={linkCls}>Bundesgesundheitsministerium</a>{" "}
          am {ZUSATZBEITRAG_2027_FESTLEGUNG.datum} festgelegt. Regeln zum Kassenwechsel:{" "}
          <a href="https://www.gesetze-im-internet.de/sgb_5/__175.html" target="_blank" rel="noopener noreferrer" className={linkCls}>§ 175 SGB V</a>. Alle
          Angaben ohne Gewähr, verbindlich ist die Satzung der Kasse.
        </p>
      </Section>
    </div>
  );
}
