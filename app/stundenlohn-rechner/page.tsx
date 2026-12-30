import type { Metadata } from "next";
import StundenlohnRechner from "./StundenlohnRechner";
import StundenlohnContent from "./StundenlohnContent";
import StundenlohnTabellen from "./StundenlohnTabellen";
import { STUNDENLOHN_FAQS } from "./faqs";
import RelatedCalculators from "@/components/RelatedCalculators";
import { pageImageUrl } from "@/lib/pageImage";

export const metadata: Metadata = {
  title: "Stundenlohn berechnen: Stundenlohn-Rechner 2027",
  description:
    "Stundenlohn berechnen — in beide Richtungen: Stundenlohn in Monatsgehalt umrechnen oder Stundengehalt aus dem Gehalt ermitteln. Inkl. Netto-Stundenlohn 2027.",
  keywords: [
    "Stundenlohn berechnen",
    "Stundenlohn Rechner",
    "Stundengehalt berechnen",
    "Stundenlohn brutto netto rechner",
    "Netto Stundenlohn Rechner",
    "Stundenlohn in Monatslohn umrechnen",
    "Monatslohn in Stundenlohn umrechnen",
    "Stundenlohn aus Gehalt berechnen",
    "Gehalt pro Stunde berechnen",
    "Bruttolohn aus Stundenlohn berechnen",
    "Lohnrechner Stundenlohn",
    "Brutto Stundenlohn",
    "Netto Stundenlohn 2027",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/stundenlohn-rechner" },
  openGraph: {
    images: [pageImageUrl("/stundenlohn-rechner")],
    title: "Stundenlohn berechnen: Stundenlohn-Rechner 2027",
    description: "Stundenlohn in Monatsgehalt umrechnen oder Stundengehalt aus dem Gehalt berechnen — inkl. Netto pro Stunde.",
    url: "https://bruttonettocalculator.com/stundenlohn-rechner",
    locale: "de_DE",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: STUNDENLOHN_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function StundenlohnRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StundenlohnRechner faqs={STUNDENLOHN_FAQS} content={<><StundenlohnContent /><StundenlohnTabellen /></>} />
      <RelatedCalculators
        links={[
          { href: "/", label: "Brutto-Netto-Rechner", desc: "Vollständiges Nettogehalt 2027" },
          { href: "/mindestlohn", label: "Mindestlohn-Rechner", desc: "14,60 € (2027) / 13,90 € (2026)" },
          { href: "/teilzeitrechner", label: "Teilzeitrechner", desc: "Netto bei reduzierter Stundenzahl" },
          { href: "/minijob-rechner", label: "Minijob-Rechner", desc: "Verdienstgrenze & Stunden" },
        ]}
      />
    </>
  );
}
