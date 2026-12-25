import type { Metadata } from "next";
import BavRechner from "./BavRechner";
import { BAV_FAQS } from "./bavData";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const TITLE = "bAV-Rechner 2027: Entgeltumwandlung & Netto-Aufwand";
const DESCRIPTION =
  "bAV-Rechner 2027: Was kostet die Entgeltumwandlung netto? Steuerfrei bis 708 €, sozialabgabenfrei bis 354 € im Monat, dazu 15 % Arbeitgeberzuschuss.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "bav rechner",
    "entgeltumwandlung rechner",
    "betriebliche altersvorsorge rechner",
    "bav netto berechnen",
    "entgeltumwandlung netto",
    "bav 2027",
    "entgeltumwandlung 2027",
    "gehaltsumwandlung rechner",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/bav-rechner" },
  openGraph: {
    images: [pageImageUrl("/bav-rechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: "https://bruttonettocalculator.com/bav-rechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: BAV_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "bAV-Rechner", item: "https://bruttonettocalculator.com/bav-rechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "bAV-Rechner 2027",
  url: "https://bruttonettocalculator.com/bav-rechner",
  description: DESCRIPTION,
};

export default function BavRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <BavRechner />
      <ToolContent config={TOOL_CONTENT["/bav-rechner"]} />
    </>
  );
}
