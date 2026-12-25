import type { Metadata } from "next";
import GrundsicherungRechner from "./GrundsicherungRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import { GRUNDSICHERUNG_ALTER_FAQS } from "@/lib/grundsicherungAlterFaqs";

export const metadata: Metadata = {
  title: "Grundsicherung-Rechner 2027: Anspruch im Alter berechnen",
  description:
    "Grundsicherung 2027 im Alter und bei Erwerbsminderung berechnen: Regelbedarf 563 € plus Warmmiete minus Rente, mit Freibetrag für 33 Jahre Grundrentenzeiten.",
  keywords: [
    "grundsicherung rechner",
    "grundsicherung im alter berechnen",
    "grundsicherung 2027",
    "grundsicherung im alter 2027",
    "wie hoch ist die grundsicherung für rentner",
    "regelbedarf 2027",
    "grundsicherung anspruch",
    "sozialhilfe rechner",
    "grundsicherung erwerbsminderung",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/grundsicherung-rechner" },
  openGraph: {
    images: [pageImageUrl("/grundsicherung-rechner")],
    title: "Grundsicherung-Rechner 2027: Anspruch im Alter berechnen",
    description:
      "Regelbedarf 563 € plus Warmmiete minus Rente: möglichen Anspruch 2027 berechnen, mit Freibetrag für Grundrentenzeiten.",
    url: "https://bruttonettocalculator.com/grundsicherung-rechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: GRUNDSICHERUNG_ALTER_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Grundsicherung-Rechner", item: "https://bruttonettocalculator.com/grundsicherung-rechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Grundsicherung-Rechner 2027",
  url: "https://bruttonettocalculator.com/grundsicherung-rechner",
  description:
    "Kostenloser Rechner für die Grundsicherung im Alter und bei Erwerbsminderung 2027: Regelbedarf, Warmmiete, Rente und Freibetrag nach § 82a SGB XII.",
};

export default function GrundsicherungRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <GrundsicherungRechner />
      <ToolContent config={TOOL_CONTENT["/grundsicherung-rechner"]} />
    </>
  );
}
