import type { Metadata } from "next";
import JahresgehaltRechner from "./JahresgehaltRechner";
import JahresgehaltTabellen from "./JahresgehaltTabellen";
import { JAHRESGEHALT_FAQS } from "./faqs";
import CalculatorSchema from "@/components/CalculatorSchema";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const URL = "https://bruttonettocalculator.com/jahresgehalt-rechner";

export const metadata: Metadata = {
  title: "Jahresgehalt-Rechner 2027: Brutto & Netto im Jahr",
  description:
    "Jahresgehalt-Rechner 2027: Berechnen Sie Ihr Brutto- und Nettojahresgehalt aus dem Monatsgehalt — inklusive 13. und 14. Monatsgehalt. Kostenlos & sofort.",
  keywords: [
    "jahresgehalt rechner",
    "jahresgehalt berechnen",
    "bruttojahresgehalt berechnen",
    "nettojahresgehalt rechner",
    "jahresbruttogehalt rechner",
    "brutto jahresgehalt rechner",
    "jahresgehalt netto",
    "13 monatsgehalt rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/jahresgehalt-rechner")],
    title: "Jahresgehalt-Rechner 2027: Brutto & Netto im Jahr",
    description: "Brutto- und Nettojahresgehalt aus dem Monatsgehalt berechnen — inkl. 13./14. Gehalt.",
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Jahresgehalt-Rechner 2027" url={URL}
        breadcrumbLabel="Jahresgehalt-Rechner"
        description="Kostenloser Jahresgehalt-Rechner — Brutto- und Nettojahresgehalt aus dem Monatsgehalt berechnen, inkl. 13./14. Gehalt (2027)."
        faqs={JAHRESGEHALT_FAQS} />
      <JahresgehaltRechner faqs={JAHRESGEHALT_FAQS} />
      <JahresgehaltTabellen />
      <ToolContent config={TOOL_CONTENT["/jahresgehalt-rechner"]} />
    </>
  );
}
