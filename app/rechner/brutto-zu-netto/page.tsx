import type { Metadata } from "next";
import { Calculator as CalcIcon, ListChecks, ChevronDown } from "lucide-react";
import Calculator from "@/components/Calculator";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR as J } from "@/lib/seitenjahr";
import { eur2, werteNetto } from "@/lib/ratgeberWerte";

const TITLE = `Brutto zu Netto Rechner ${J}: Brutto in Netto umrechnen`;
const beispiel = werteNetto(3500, J);

export const metadata: Metadata = {
  title: TITLE,
  description: `Brutto in Netto umrechnen für ${J} und 2026: Von 3.500 € brutto bleiben ${eur2(beispiel.nettoMonat)} netto (Steuerklasse I). Alle Steuerklassen und Krankenkassen, ohne Anmeldung.`,
  keywords: [
    "brutto zu netto rechner",
    "brutto in netto umrechnen",
    "bruttogehalt in nettogehalt",
    "was bleibt vom brutto übrig",
    "nettogehalt berechnen 2027",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/rechner/brutto-zu-netto" },
  openGraph: {
    title: TITLE,
    description: "Bruttogehalt in Nettogehalt umrechnen, für 2027 und 2026, mit Lohnsteuer, Soli und Sozialabgaben.",
    url: "https://bruttonettocalculator.com/rechner/brutto-zu-netto",
    locale: "de_DE",
    type: "website",
    images: [{ url: pageImageUrl("/rechner/brutto-zu-netto"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: "Bruttogehalt sofort in Nettogehalt umrechnen.",
    images: [pageImageUrl("/rechner/brutto-zu-netto")],
  },
};

const faqs = [
  {
    q: "In welcher Reihenfolge werden die Abzüge vom Brutto berechnet?",
    a: "Sozialabgaben und Lohnsteuer werden beide vom Bruttogehalt berechnet, nicht nacheinander. Für die Lohnsteuer zieht der Arbeitgeber vorher Pauschalen ab: den Arbeitnehmer-Pauschbetrag von 1.230 €, den Sonderausgaben-Pauschbetrag von 36 € und die Vorsorgepauschale für die Sozialbeiträge. Auf den Rest kommt der Steuertarif, dazu je nach Fall Solidaritätszuschlag und Kirchensteuer.",
  },
  {
    q: "Warum bleibt bei gleichem Brutto nicht immer das gleiche Netto übrig?",
    a: "Steuerklasse, Kinder, Kirchensteuer, der Zusatzbeitrag der Krankenkasse und eingetragene Freibeträge verändern das Ergebnis. In Sachsen tragen Beschäftigte außerdem einen höheren Anteil an der Pflegeversicherung. Zwei Personen mit gleichem Brutto können deshalb ein deutlich unterschiedliches Netto bekommen.",
  },
  {
    q: "Wie viel netto bleiben von 3.500 € brutto?",
    a: `Ab Januar ${J} bleiben in Steuerklasse I ${eur2(beispiel.nettoMonat)} netto (kinderlos, ohne Kirchensteuer). Abgezogen werden ${eur2(beispiel.sv.summeMonat)} Sozialabgaben und ${eur2(beispiel.steuer.summeMonat)} Lohnsteuer. In Steuerklasse III sind es ${eur2(werteNetto(3500, J, { steuerklasse: 3 }).nettoMonat)} netto.`,
  },
  {
    q: "Zählt das 13. Monatsgehalt oder Weihnachtsgeld mit in die Brutto-Netto-Rechnung?",
    a: "Nein, dieser Rechner bildet Ihr reguläres Monatsgehalt ab. Einmalzahlungen wie Weihnachts- oder Urlaubsgeld werden steuerlich anders behandelt (als „sonstige Bezüge”) — nutzen Sie dafür unseren separaten Bonus-Steuerrechner.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function BruttoZuNettoPage() {
  return (
    <section className="w-full max-w-6xl mx-auto px-5 pt-6 sm:pt-20 pb-10 min-h-[80vh]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="mb-6 sm:mb-14">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-4">
          <CalcIcon size={14} /> Abrechnung ab Januar {J}
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#16181D] mb-3 sm:mb-4 tracking-tight">
          Brutto zu <span className="text-gradient-accent">Netto</span> Rechner {J}
        </h1>
        <p className="text-base sm:text-xl text-black/80 w-full max-w-6xl leading-relaxed">
          Geben Sie Ihr Bruttogehalt ein und sehen Sie sofort, wie viel davon netto bleibt. Lohnsteuer,
          Solidaritätszuschlag und Sozialabgaben sind auf den Cent gerechnet, für {J} und für 2026.
        </p>
      </div>

      <div className="w-full max-w-6xl mx-auto mb-16">
        <Calculator />
      </div>

      {/* Erklärung: So wird gerechnet */}
      <div className="w-full max-w-6xl mx-auto mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6 flex items-center gap-2">
          <ListChecks size={24} className="text-[#E60A1C]" />
          So wird Ihr Brutto zu Netto berechnet
        </h2>
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 space-y-4 text-black/80 text-base sm:text-lg leading-relaxed">
          <p>
            Vom Brutto gehen zwei Abzüge ab, die unabhängig voneinander berechnet werden. Der erste sind die
            Sozialabgaben: 9,3 % für die Rentenversicherung, 1,3 % für die Arbeitslosenversicherung, 8,75 % für die
            Krankenversicherung (mit durchschnittlichem Zusatzbeitrag) und 1,8 % für die Pflegeversicherung, für
            Kinderlose ab 23 Jahren 2,7 %. Das ist jeweils Ihr Anteil; der Arbeitgeber zahlt etwa dasselbe noch einmal.
          </p>
          <p>
            Der zweite Abzug ist die Lohnsteuer. Dafür rechnet der Arbeitgeber Ihr Gehalt auf das Jahr hoch und zieht
            Pauschalen ab: 1.230 € für Werbungskosten, 36 € für Sonderausgaben und die Vorsorgepauschale. Auf den Rest
            wendet er den Tarif nach § 32a EStG an, je nach Steuerklasse. Der Solidaritätszuschlag kommt erst bei hohen
            Einkommen dazu, die Kirchensteuer (8 % oder 9 % der Lohnsteuer) nur bei Kirchenmitgliedern.
          </p>
          <p>
            Das Ergebnis: Bei niedrigen Gehältern bleibt dank Grundfreibetrag prozentual mehr vom
            Brutto übrig, während bei höheren Gehältern die Steuerprogression stärker zuschlägt.
            Deshalb steigt Ihr Netto nie proportional zu Ihrem Brutto.
          </p>
        </div>
      </div>

      {/* FAQ */}
      <div className="w-full max-w-6xl mx-auto pb-10">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zur Brutto-Netto-Berechnung
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
