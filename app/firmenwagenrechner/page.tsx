import type { Metadata } from "next";
import FirmenwagenrechnerCalculator from "./FirmenwagenrechnerCalculator";
import FirmenwagenContent from "./FirmenwagenContent";
import RelatedCalculators from "@/components/RelatedCalculators";
import { pageImageUrl } from "@/lib/pageImage";
import { FIRMENWAGEN_FAQS } from "./faqs";

export const metadata: Metadata = {
  // „brutto netto rechner mit firmenwagen" war Breakout in Google Trends DE (5.10.2026).
  title: "Firmenwagenrechner 2027: Brutto Netto mit Firmenwagen",
  description:
    "Firmenwagenrechner 2027: geldwerten Vorteil nach der 1%-Regelung berechnen — inkl. Elektro-Sätze (0,25 %/0,5 %) und 0,03 %-Zuschlag für den Arbeitsweg.",
  keywords: [
    "Firmenwagenrechner",
    "Firmenwagenrechner 2027",
    "Dienstwagenrechner",
    "Dienstwagenrechner 2027",
    "dienstwagen versteuern",
    "dienstwagen 1 prozent regelung",
    "1%-Regelung",
    "1 Prozent Regelung Firmenwagen",
    "geldwerter Vorteil",
    "geldwerter Vorteil Dienstwagen",
    "brutto netto rechner geldwerter vorteil",
    "gehaltsrechner geldwerter vorteil",
    "gehaltsrechner mit auto",
    "gehaltsrechner mit firmenwagen",
    "gehaltsrechner 2027 mit firmenwagen",
    "brutto netto rechner firmenwagen",
    "brutto netto rechner mit firmenwagen",
    "brutto netto rechner 2027 mit firmenwagen",
    "brutto netto rechner mit firmenwagen 2027",
    "Firmenwagen versteuern",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/firmenwagenrechner" },
  openGraph: {
    images: [pageImageUrl("/firmenwagenrechner")],
    title: "Firmenwagenrechner 2027: geldwerter Vorteil & 1%-Regelung",
    description:
      "Geldwerten Vorteil des Firmenwagens nach der 1%-Regelung berechnen und aufs Nettogehalt anrechnen — inkl. Elektro-Sätze und Arbeitsweg-Zuschlag.",
    url: "https://bruttonettocalculator.com/firmenwagenrechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FIRMENWAGEN_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Firmenwagenrechner", item: "https://bruttonettocalculator.com/firmenwagenrechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Firmenwagenrechner 2027: geldwerter Vorteil & 1%-Regelung",
  url: "https://bruttonettocalculator.com/firmenwagenrechner",
  description:
    "Kostenloser Firmenwagenrechner für Deutschland — geldwerten Vorteil nach der 1%-Regelung berechnen und aufs Brutto-Netto-Gehalt anrechnen (2027), inkl. Elektro-Sätze.",
};

export default function FirmenwagenrechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <FirmenwagenrechnerCalculator content={<FirmenwagenContent />} />
      <RelatedCalculators
        links={[
          { href: "/", label: "Brutto-Netto-Rechner", desc: "Nettogehalt ohne Firmenwagen" },
          { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeberrechner", desc: "Firmenwagen als Personalkosten" },
          { href: "/dienstrad-rechner", label: "Dienstrad-Rechner", desc: "Jobrad & E-Bike-Leasing netto" },
          { href: "/gehaltsrechner", label: "Gehaltsrechner", desc: "Brutto-Netto-Gehalt 2027" },
        ]}
      />
    </>
  );
}
