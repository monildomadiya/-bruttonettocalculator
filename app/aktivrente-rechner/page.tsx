import type { Metadata } from "next";
import AktivrenteRechner from "./AktivrenteRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const TITLE = "Aktivrente-Rechner 2027 & 2026 — 2.000 € steuerfrei";
const DESC =
  "Aktivrente-Rechner: Wer nach der Regelaltersgrenze weiterarbeitet, verdient bis 2.000 € im Monat steuerfrei (§ 3 Nr. 21 EStG). Steuerersparnis und Netto aus Lohn und Rente berechnen — für 2026 und 2027.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "aktivrente rechner",
    "aktivrente 2027",
    "aktivrente berechnen",
    "2000 euro steuerfrei rente",
    "weiterarbeiten als rentner steuerfrei",
    "aktivrente netto",
    "aktivrente steuerersparnis",
    "arbeiten nach der regelaltersgrenze",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/aktivrente-rechner" },
  openGraph: {
    images: [pageImageUrl("/aktivrente-rechner")],
    title: TITLE,
    description:
      "Bis 2.000 € im Monat steuerfrei weiterarbeiten: Steuerersparnis und Netto aus Lohn und Rente berechnen. Kostenlos, mit den Werten 2026 und 2027.",
    url: "https://bruttonettocalculator.com/aktivrente-rechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Wie viel ist bei der Aktivrente steuerfrei?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Bis zu 2.000 € Arbeitslohn pro Monat sind steuerfrei (§ 3 Nr. 21 EStG, seit 1. Januar 2026). Der Freibetrag ist monatsbezogen: Wer in einem Monat weniger verdient, verliert den Rest — ein Vortrag in andere Monate oder eine Jahressumme von 24.000 € ist nicht vorgesehen.",
      },
    },
    {
      "@type": "Question",
      name: "Wer bekommt die Aktivrente?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Arbeitnehmer, die die Regelaltersgrenze erreicht haben und weiter in einem Beschäftigungsverhältnis arbeiten, für das der Arbeitgeber Rentenversicherungsbeiträge zahlt (§§ 168, 172, 172a SGB VI). Eine Rente muss nicht bezogen werden. Ausgeschlossen sind Selbständige, Beamte, Minijobber und Abgeordnete; der Freibetrag gilt nur in einem Dienstverhältnis.",
      },
    },
    {
      "@type": "Question",
      name: "Ist die Aktivrente sozialabgabenfrei?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nein. Die Aktivrente befreit nur von der Steuer. Kranken- und Pflegebeiträge fallen auf den gesamten Arbeitslohn weiter an. Wer eine Vollrente nach der Regelaltersgrenze bezieht, zahlt allerdings keine eigenen Beiträge mehr zur Renten- und Arbeitslosenversicherung; der Arbeitgeber zahlt seinen Anteil trotzdem.",
      },
    },
    {
      "@type": "Question",
      name: "Wie viel Steuer spart die Aktivrente im Jahr?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Bei 1.500 € Bruttorente und 2.000 € Monatslohn sind es 2026 rund 5.040 € im Jahr. Die Ersparnis ist höher als der Freibetrag vermuten lässt, weil bis zu 24.000 € Jahreslohn an der Spitze des progressiv besteuerten Einkommens entfallen.",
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
      name: "Aktivrente-Rechner",
      item: "https://bruttonettocalculator.com/aktivrente-rechner",
    },
  ],
};

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Aktivrente-Rechner Deutschland",
  url: "https://bruttonettocalculator.com/aktivrente-rechner",
  description: DESC,
};

export default function AktivrenteRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <AktivrenteRechner />
      <ToolContent config={TOOL_CONTENT["/aktivrente-rechner"]} />
    </>
  );
}
