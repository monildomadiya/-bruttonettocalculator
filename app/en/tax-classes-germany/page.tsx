import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Layers } from "lucide-react";
import { calculateNetto, formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { vergleichePaar } from "@/lib/steuerklassenPaar";
import AccordionFaq from "@/components/AccordionFaq";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR } from "@/lib/seitenjahr";

/*
 * English tax-class explainer for expats. Semrush DE (18.12.2026):
 * "tax class germany" 1.000/Monat (KD 22), "tax classes germany" 590 (KD 10) —
 * no English page targeted them. All figures come from the engine (January 2027 payroll).
 */

const BASE = "https://bruttonettocalculator.com";
const URL = `${BASE}/en/tax-classes-germany`;
const TITLE = "Tax Classes Germany 2027: All 6 Explained (with Net Pay)";
const DESCRIPTION =
  "German tax classes (Steuerklassen) I–VI explained in English: who gets which class, how much net pay each leaves, and when married couples should switch.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["tax class germany", "tax classes germany", "german tax classes", "steuerklasse english", "tax class 3 germany", "tax class 1 germany"],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/en/tax-classes-germany")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "en_US",
    type: "article",
    siteName: "BruttoNettoCalculator.com",
  },
};

const CLASSES: { k: Steuerklasse; who: string; note: string }[] = [
  { k: 1, who: "Single, divorced or widowed (from the 2nd year), or married but living apart", note: "The default class for single employees." },
  { k: 2, who: "Single parents living with at least one child who qualifies for child benefit", note: "Includes the single-parent allowance (€4,260 a year for the first child)." },
  { k: 3, who: "Married, the higher earner, when the partner is in class V or not working", note: "Lowest deductions; must be requested from the tax office." },
  { k: 4, who: "Married, both partners earning similar amounts", note: "Automatic after the wedding; each partner is taxed like class I." },
  { k: 5, who: "Married, the lower earner, when the partner is in class III", note: "Highest deductions among the married classes." },
  { k: 6, who: "Your second and every further job", note: "No allowances at all, so the highest withholding." },
];

const GROSS = [2500, 3500, 4500, 6000];
const net = (gross: number, k: Steuerklasse) =>
  calculateNetto({ bruttoMonat: gross, jahr: SEITENJAHR, steuerklasse: k, verheiratet: k === 3 || k === 4 || k === 5, kinderlosUeber23: k !== 2, kirche: false }).nettoMonat;
const table = GROSS.map((g) => ({ g, nets: CLASSES.map((c) => net(g, c.k)) }));

const couple = vergleichePaar({ bruttoA: 4500, bruttoB: 2500, kirche: false, kinderlosUeber23: true });
const combo = Object.fromEntries(couple.kombinationen.map((x) => [x.key, x]));
const eurEn = (n: number) => formatEUR(n);

const faqs = [
  {
    q: "Which tax class am I in Germany?",
    a: "Single employees are in class I, single parents in class II. Married couples (and registered partners) are automatically placed in class IV/IV after the wedding and can apply to switch to III/V or to IV with factor. Any second job is taxed in class VI. You can see your class on your payslip (Steuerklasse) or in your ELSTER account.",
  },
  {
    q: "Which tax class is best for married couples?",
    a: `It depends on how far apart the two salaries are. With €4,500 and €2,500 gross a month, III/V leaves the couple ${eurEn(combo["III/V"].nettoMonat)} net a month, IV/IV ${eurEn(combo["IV/IV"].nettoMonat)}. The annual tax is the same in every combination; III/V simply withholds less during the year and often leads to a back payment of around ${eurEn(-combo["III/V"].ausgleichJahr)} with the tax return.`,
  },
  {
    q: "How do I change my tax class?",
    a: "Married couples apply jointly at their local tax office (Finanzamt) with the form “Antrag auf Steuerklassenwechsel bei Ehegatten/Lebenspartnern”, or online via ELSTER. The change applies from the following month and is sent to your employer automatically. You can switch several times a year.",
  },
  {
    q: "Does my tax class change how much tax I pay in total?",
    a: "No. The tax class only decides how much wage tax is withheld each month. Your actual annual income tax is settled in the tax return. It does, however, affect benefits that are based on net pay, such as parental allowance (Elterngeld) and unemployment benefit.",
  },
  {
    q: "What is tax class 4 with factor?",
    a: "A variant for married couples: both stay in class IV, but the tax office calculates a factor below 1 that spreads the splitting advantage fairly between both partners. It avoids most back payments. The calculation is explained on our page Steuerklasse 4 mit Faktor (in German).",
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
  dateModified: "2026-12-25",
};

export default function TaxClassesGermanyPage() {
  return (
    <div lang="en" className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <div className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium">
        <Link href="/en/tax-calculator-germany" className="hover:text-[#16181D]">Salary Calculator (English)</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Tax classes</span>
      </div>

      <div className="mb-8 sm:mb-12 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-5">
          <Layers size={14} /> Steuerklassen · 2027 · English
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3 sm:mb-5 max-w-4xl">
          Tax Classes in Germany 2027, Explained
        </h1>
        <p className="text-base sm:text-xl text-black/80 max-w-3xl leading-relaxed">
          Germany has six wage tax classes (Steuerklassen). Your class decides how much tax your employer withholds every
          month. Here is who gets which class and how much net pay each one leaves, calculated for 2027.
        </p>
      </div>

      <section className="mb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">The six tax classes at a glance</h2>
        <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
          <table className="w-full text-left border-collapse text-sm min-w-[560px]">
            <thead>
              <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Who it is for</th>
                <th className="py-3 px-4">Good to know</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {CLASSES.map((c) => (
                <tr key={c.k}>
                  <td className="py-3 px-4 font-bold whitespace-nowrap">Class {["I", "II", "III", "IV", "V", "VI"][c.k - 1]}</td>
                  <td className="py-3 px-4">{c.who}</td>
                  <td className="py-3 px-4 text-black/70">{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-14">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">Net pay by tax class (2027)</h2>
        <p className="text-sm sm:text-base text-black/75 mb-4 max-w-3xl">
          Monthly net pay for the same gross salary in each class. No children (care insurance surcharge applies), no church
          tax, average health insurance supplement. Class II assumes one child. Figures follow payroll from January 2027:
          wage tax rules unchanged for now, new social security limits. The planned 2027 tax reform has not been passed.
        </p>
        <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
          <table className="w-full text-left border-collapse text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                <th className="py-3 px-4">Gross / month</th>
                {["I", "II", "III", "IV", "V", "VI"].map((r) => (
                  <th key={r} className="py-3 px-3 text-right">Class {r}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {table.map((row) => (
                <tr key={row.g}>
                  <td className="py-3 px-4 font-semibold">{eurEn(row.g)}</td>
                  {row.nets.map((n, i) => (
                    <td key={i} className="py-3 px-3 text-right font-mono">{eurEn(n)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-black/60 mt-3">
          Calculate your exact figure with the{" "}
          <Link href="/en/tax-calculator-germany" className="text-[#E60A1C] font-semibold hover:underline">salary calculator for Germany</Link>.
        </p>
      </section>

      <section className="mb-14 max-w-3xl">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">Married? III/V, IV/IV or IV with factor</h2>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-3">
          After the wedding both partners are in class IV. If one earns much more, switching to III/V raises the monthly net
          pay. Example with €4,500 and €2,500 gross: III/V {eurEn(combo["III/V"].nettoMonat)}, IV/IV{" "}
          {eurEn(combo["IV/IV"].nettoMonat)}, IV with factor {eurEn(combo["IV/IV-Faktor"].nettoMonat)} a month for the couple.
        </p>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed">
          The yearly tax is identical; III/V just shifts it to the tax return. Compare your own salaries with the{" "}
          <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">tax class calculator for couples</Link>{" "}
          or work out the factor with{" "}
          <Link href="/steuerklasse-4-mit-faktor" className="text-[#E60A1C] font-semibold hover:underline">Steuerklasse 4 mit Faktor</Link> (German).
        </p>
      </section>

      <section className="mb-10">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">Frequently asked questions</h2>
        <AccordionFaq faqs={faqs} />
      </section>

      <p className="text-xs text-black/50 max-w-3xl">
        Wage tax follows the official calculation rules of the Federal Ministry of Finance (§ 39b EStG). For guidance only, not tax
        advice. Last updated 25 December 2026.
      </p>
    </div>
  );
}
