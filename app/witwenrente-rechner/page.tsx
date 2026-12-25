import type { Metadata } from "next";
import WitwenrenteRechner from "./WitwenrenteRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import CalculatorSchema from "@/components/CalculatorSchema";
import { witwenFaqs } from "./faqs";

const URL = "https://bruttonettocalculator.com/witwenrente-rechner";
const TITLE = "Witwenrente-Rechner 2027: Höhe und Freibetrag berechnen";
const DESCRIPTION =
  "Witwenrente berechnen: 55, 60 oder 25 % der Rente, Freibetrag 1.122,53 € plus 238,11 € je Kind, Zuschlag für erzogene Kinder und Anrechnung Ihres Einkommens.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "witwenrente berechnen",
    "witwenrente rechner",
    "witwenrente wie hoch",
    "wie hoch ist die witwenrente",
    "große witwenrente",
    "kleine witwenrente",
    "witwenrente 2027",
    "witwenrente freibetrag 2027",
    "witwenrente einkommensanrechnung rechner",
    "hinterbliebenenrente berechnen",
    "witwerrente rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/witwenrente-rechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

export default function WitwenrenteRechnerPage() {
  return (
    <>
      <CalculatorSchema
        name="Witwenrente-Rechner 2027"
        url={URL}
        description={DESCRIPTION}
        breadcrumbLabel="Witwenrente-Rechner"
        faqs={witwenFaqs}
        dateModified="2026-12-25"
      />
      <WitwenrenteRechner />
      <ToolContent config={TOOL_CONTENT["/witwenrente-rechner"]} />
    </>
  );
}
