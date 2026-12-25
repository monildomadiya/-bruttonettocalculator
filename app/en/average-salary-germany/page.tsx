import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, BarChart3 } from "lucide-react";
import { calculateNetto } from "@/lib/taxCalculator";
import { DESTATIS_JAHR_2025, WAGE_STATS_2026 } from "@/data/wage-stats";
import { branchenNachVerdienst } from "@/data/branchen";
import AccordionFaq from "@/components/AccordionFaq";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR } from "@/lib/seitenjahr";
import { pageStand } from "@/lib/pageDates";

/*
 * English average-salary page for expats. Semrush backlog (18.12.2026):
 * "average salary germany" ~1.6k/month, no English page targeted it.
 * Same Destatis 2025 data as /durchschnittsgehalt-deutschland (averages vs
 * medians kept apart — see data/wage-stats.ts), net pay as from January 2027.
 */

const BASE = "https://bruttonettocalculator.com";
const PATH = "/en/average-salary-germany";
const URL = `${BASE}${PATH}`;
const d = DESTATIS_JAHR_2025;

const eur = (n: number) => "€" + Math.round(n).toLocaleString("en-US");
const net = (grossYear: number) =>
  calculateNetto({ bruttoMonat: grossYear / 12, jahr: SEITENJAHR, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });

const NET_AVG = net(d.durchschnittJahr);
const NET_MEDIAN = net(d.medianJahr);
const NET_WEST = net(d.medianWest);
const NET_EAST = net(d.medianOst);

const TITLE = `Average Salary in Germany 2027: ${eur(d.durchschnittJahr)}, ${eur(NET_AVG.nettoMonat)} Net a Month`;
const DESCRIPTION = `Average salary in Germany: ${eur(d.durchschnittJahr)} gross a year (median ${eur(d.medianJahr)}), about ${eur(NET_AVG.nettoMonat)} net a month. Latest Destatis figures by sector and percentile.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "average salary germany",
    "average salary in germany",
    "median salary germany",
    "average net salary germany",
    "average income germany",
    "good salary in germany",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "en_US",
    type: "article",
    siteName: "BruttoNettoCalculator.com",
  },
};

const SECTOR_EN: Record<string, string> = {
  it: "IT & software",
  industrie: "Manufacturing / industry",
  pflege: "Health & nursing care",
  handel: "Retail & wholesale",
  "oeffentlicher-dienst": "Public sector",
  handwerk: "Skilled trades (Handwerk)",
  logistik: "Logistics & transport",
  gastronomie: "Hospitality",
};

const DISTRIBUTION = [
  { label: "Bottom 10% earn up to", gross: d.unten10Bis },
  { label: "Median (middle earner)", gross: d.medianJahr, hl: true },
  { label: "Average (mean)", gross: d.durchschnittJahr, hl: true },
  { label: "Top 10% from", gross: d.top10Ab },
  { label: "Top 1% from", gross: d.top1Ab },
].map((r) => ({ ...r, netMonth: net(r.gross).nettoMonat }));

const sectors = branchenNachVerdienst().map((b) => ({
  slug: b.slug,
  name: SECTOR_EN[b.slug] ?? b.name,
  gross: b.durchschnittJahr,
  netMonth: net(b.durchschnittJahr).nettoMonat,
}));

const faqs = [
  {
    q: "What is the average salary in Germany?",
    a: `Full-time employees in Germany earned ${eur(d.durchschnittJahr)} gross on average in 2025, including bonuses such as holiday and Christmas pay (Federal Statistical Office, Destatis, published 22 April 2026). That is about ${eur(d.durchschnittJahr / 12)} gross a month. The median, the salary in the middle of the distribution, was ${eur(d.medianJahr)}.`,
  },
  {
    q: "What is the average net salary in Germany?",
    a: `For a single employee in tax class I without children or church tax, ${eur(d.durchschnittJahr)} gross leaves about ${eur(NET_AVG.nettoMonat)} net a month from January 2027. The median salary of ${eur(d.medianJahr)} leaves about ${eur(NET_MEDIAN.nettoMonat)} net a month. Income tax, solidarity surcharge and social security (pension, health, care and unemployment insurance) take the rest.`,
  },
  {
    q: "Why is the median lower than the average?",
    a: `A small number of very high earners pull the average up: the top 1% earn from ${eur(d.top1Ab)} a year. The median splits all full-time employees into two equal halves, so it describes a typical salary better. In Germany the gap is ${eur(d.durchschnittJahr - d.medianJahr)} a year.`,
  },
  {
    q: "What is a good salary in Germany?",
    a: `Above the median of ${eur(d.medianJahr)} you earn more than half of all full-time employees. From ${eur(d.top10Ab)} you are in the top 10%. What counts as good also depends on the sector (from ${eur(sectors[sectors.length - 1].gross)} in ${sectors[sectors.length - 1].name.toLowerCase()} to ${eur(sectors[0].gross)} in ${sectors[0].name}) and on rents where you live.`,
  },
  {
    q: "How big is the gap between East and West Germany?",
    a: `The median full-time salary was ${eur(d.medianWest)} in western Germany and ${eur(d.medianOst)} in the eastern states (excluding Berlin) in 2025. After tax and social security that is roughly ${eur(NET_WEST.nettoMonat - NET_EAST.nettoMonat)} a month difference in net pay.`,
  },
  {
    q: "What is the average hourly wage in Germany?",
    a: `Full-time employees earned ${"€" + d.stundenverdienst.toFixed(2)} gross per hour on average in April 2025, with ${d.wochenstunden} paid hours a week. The statutory minimum wage is €14.60 an hour from 1 January 2027 (2026: €13.90).`,
  },
  {
    q: "Are these figures for 2027?",
    a: `They are the latest official figures. German earnings statistics are published with about a year's delay: the 2025 data came out on 22 April 2026, and 2026 figures are expected in spring 2027. The net pay on this page already uses the tax and social security values that apply from January 2027.`,
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};
const pageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  isPartOf: { "@id": `${BASE}/#website` },
  name: TITLE,
  url: URL,
  inLanguage: "en",
  description: DESCRIPTION,
  dateModified: pageStand(PATH).iso,
};

export default function AverageSalaryGermanyPage() {
  return (
    <div lang="en" className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium">
        <Link href="/en/tax-calculator-germany" className="hover:text-[#16181D]">Salary Calculator (English)</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Average salary</span>
      </div>

      <div className="mb-8 sm:mb-12 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-5">
          <BarChart3 size={14} /> Destatis · 2025 data · 2027 net pay
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3 sm:mb-5 max-w-4xl">
          Average Salary in Germany 2027
        </h1>
        <p className="text-base sm:text-xl text-black/80 max-w-3xl leading-relaxed">
          Full-time employees in Germany earn <strong>{eur(d.durchschnittJahr)}</strong> gross a year on average, and the median is{" "}
          <strong>{eur(d.medianJahr)}</strong>. After tax and social security, the average leaves about{" "}
          <strong>{eur(NET_AVG.nettoMonat)} net a month</strong> for a single person.
        </p>
      </div>

      <section className="mb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">Salary distribution in Germany</h2>
        <p className="text-sm sm:text-base text-black/75 mb-4 max-w-3xl">
          Full-time employees, annual gross pay in 2025 including bonuses (Destatis). Net pay per month from January 2027: tax class I, no
          children, no church tax, average health insurance supplement.
        </p>
        <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
          <table className="w-full text-left border-collapse text-sm min-w-[520px]">
            <thead>
              <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4 text-right">Gross / year</th>
                <th className="py-3 px-4 text-right">Gross / month</th>
                <th className="py-3 px-4 text-right">Net / month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {DISTRIBUTION.map((r) => (
                <tr key={r.label} className={r.hl ? "bg-[#E60A1C]/[0.04]" : ""}>
                  <td className="py-3 px-4 font-semibold">{r.label}</td>
                  <td className="py-3 px-4 text-right font-mono">{eur(r.gross)}</td>
                  <td className="py-3 px-4 text-right font-mono">{eur(r.gross / 12)}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold">{eur(r.netMonth)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">Average salary by sector</h2>
        <p className="text-sm sm:text-base text-black/75 mb-4 max-w-3xl">
          Average (mean) annual gross pay for full-time employees in 2025, Destatis. Net pay per month as above.
        </p>
        <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
          <table className="w-full text-left border-collapse text-sm min-w-[480px]">
            <thead>
              <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                <th className="py-3 px-4">Sector</th>
                <th className="py-3 px-4 text-right">Gross / year</th>
                <th className="py-3 px-4 text-right">Net / month</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {sectors.map((s) => (
                <tr key={s.slug}>
                  <td className="py-3 px-4 font-semibold">{s.name}</td>
                  <td className="py-3 px-4 text-right font-mono">{eur(s.gross)}</td>
                  <td className="py-3 px-4 text-right font-mono font-bold">{eur(s.netMonth)}</td>
                </tr>
              ))}
              <tr className="bg-black/[0.03]">
                <td className="py-3 px-4 font-semibold">All sectors</td>
                <td className="py-3 px-4 text-right font-mono">{eur(d.durchschnittJahr)}</td>
                <td className="py-3 px-4 text-right font-mono font-bold">{eur(NET_AVG.nettoMonat)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-14 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">East vs West, and hourly pay</h2>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-3">
          The median full-time salary is {eur(d.medianWest)} in western Germany and {eur(d.medianOst)} in the eastern states
          (excluding Berlin): {eur(NET_WEST.nettoMonat)} vs {eur(NET_EAST.nettoMonat)} net a month.
        </p>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed">
          The average hourly wage was €{d.stundenverdienst.toFixed(2)} gross in April 2025 ({d.wochenstunden} paid hours a week). Without
          bonuses, the average monthly gross pay was {eur(WAGE_STATS_2026.averageGrossMonthly)} and the median{" "}
          {eur(WAGE_STATS_2026.medianGrossMonthly)}.
        </p>
      </section>

      <section className="mb-14 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">What will you take home?</h2>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed">
          Enter your own gross salary in the{" "}
          <Link href="/en/tax-calculator-germany" className="text-[#E60A1C] font-semibold hover:underline">salary calculator for Germany</Link>{" "}
          (in English), and check which of the{" "}
          <Link href="/en/tax-classes-germany" className="text-[#E60A1C] font-semibold hover:underline">six tax classes</Link> applies to you.
          The German version of this page, with a percentile comparison, is{" "}
          <Link href="/durchschnittsgehalt-deutschland" className="text-[#E60A1C] font-semibold hover:underline">Durchschnittsgehalt Deutschland</Link>.
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">Frequently asked questions</h2>
        <AccordionFaq faqs={faqs} />
      </section>

      <p className="text-xs text-black/50 max-w-3xl">
        Source:{" "}
        <a href={d.quelleUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
          Federal Statistical Office (Destatis), press release no. 113 of 22 April 2026
        </a>
        , and Destatis sector earnings 2025. Net pay calculated with the official wage tax algorithm (§ 32a, § 39b EStG) and the social security values for 2027. For guidance only.
        Last updated 25 December 2026.
      </p>
    </div>
  );
}
