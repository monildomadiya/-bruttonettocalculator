import type { Metadata } from "next";
import RentenpunkteRechner from "./RentenpunkteRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import CalculatorSchema from "@/components/CalculatorSchema";
import { pageImageUrl } from "@/lib/pageImage";
import PunkteTabelle from "./PunkteTabelle";
import { rentenpunkteFaqs } from "./faqs";

const URL = "https://bruttonettocalculator.com/rentenpunkte-rechner";
const TITLE = "Rentenpunkte-Rechner 2027: Entgeltpunkte & Rente berechnen";
const DESCRIPTION =
  "Rentenpunkte berechnen: Entgeltpunkte aus Ihrem Brutto und die Monatsrente dazu. Mit Rentenwert 42,52 €, Durchschnittsentgelt 2027 (53.452 €) und Tabelle.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "rentenpunkte rechner",
    "entgeltpunkte berechnen",
    "rentenpunkte 2027",
    "wie viel ist ein rentenpunkt wert",
    "rentenwert 2027",
    "entgeltpunkte rente",
    "rentenpunkte berechnen",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/rentenpunkte-rechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

export default function RentenpunkteRechnerPage() {
  return (
    <>
      <CalculatorSchema
        name="Rentenpunkte-Rechner 2027"
        url={URL}
        breadcrumbLabel="Rentenpunkte-Rechner"
        description={DESCRIPTION}
        faqs={rentenpunkteFaqs}
        dateModified="2026-12-30"
      />
      <RentenpunkteRechner />
      <PunkteTabelle />
      <ToolContent config={TOOL_CONTENT["/rentenpunkte-rechner"]} />
    </>
  );
}
