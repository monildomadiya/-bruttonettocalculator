import type { Metadata } from "next";
import ArbeitslosengeldRechner from "./ArbeitslosengeldRechner";
import ArbeitslosengeldContent from "./ArbeitslosengeldContent";
import AlgTabellen from "./AlgTabellen";
import { ALG_FAQS } from "./faqs";
import RelatedCalculators from "@/components/RelatedCalculators";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

export const metadata: Metadata = {
  title: "ALG-1-Rechner 2027: Arbeitslosengeld berechnen",
  description:
    "Berechnen Sie Ihr voraussichtliches Arbeitslosengeld 2027. Mit Leistungssatz, Bemessungsentgelt, Anspruchsdauer und verständlichen Beispielen.",
  keywords: [
    "ALG 1 Rechner 2027",
    "arbeitslosengeldrechner 2027",
    "arbeitslosengeld brutto netto",
    "ALG 1 berechnen",
    "arbeitslosengeld rechner",
    "arbeitslosengeld höhe",
    "leistungsentgelt bemessungsentgelt",
    "wann wird arbeitslosengeld überwiesen",
    "abfindung arbeitslosengeld angerechnet",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/arbeitslosengeld-rechner" },
  openGraph: {
    images: [pageImageUrl("/arbeitslosengeld-rechner")],
    title: "ALG-1-Rechner 2027: Arbeitslosengeld berechnen",
    description: "Voraussichtliches Arbeitslosengeld I 2027 mit Leistungssatz, Bemessungsentgelt und Beispielen.",
    url: "https://bruttonettocalculator.com/arbeitslosengeld-rechner",
    locale: "de_DE",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ALG_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function ArbeitslosengeldRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ArbeitslosengeldRechner faqs={ALG_FAQS} content={<><ArbeitslosengeldContent /><AlgTabellen /></>} />
      <RelatedCalculators
        links={[
          { href: "/", label: "Brutto-Netto-Rechner", desc: "Nettogehalt als Basis für die Schätzung" },
          { href: "/steuerklassen", label: "Steuerklassen", desc: "Einfluss auf das Leistungsentgelt" },
          { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeberrechner", desc: "Lohnkosten & SV-Beiträge" },
          { href: "/kurzarbeitergeld-rechner", label: "Kurzarbeitergeld-Rechner", desc: "KUG bei Kurzarbeit" },
        ]}
      />
      <ToolContent config={TOOL_CONTENT["/arbeitslosengeld-rechner"]} />
    </>
  );
}
