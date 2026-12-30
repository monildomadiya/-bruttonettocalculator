import type { Metadata } from "next";
import Rentenrechner from "./Rentenrechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import CalculatorSchema from "@/components/CalculatorSchema";
import { pageImageUrl } from "@/lib/pageImage";
import RentenTabellen from "./RentenTabellen";
import { rentenFaqs } from "./rentenFaqs";

// "brutto netto rentenrechner" und "rente brutto netto" gehören /rente-brutto-netto-rechner.
// Diese Seite beantwortet: Welche gesetzliche Rente entsteht aus meinem Bruttogehalt?
const URL = "https://bruttonettocalculator.com/rentenrechner";
const TITLE = "Rentenrechner 2027: Gesetzliche Rente aus Brutto berechnen";
const DESCRIPTION =
  "Wie viel Rente bringt mein Gehalt? Rentenbeitrag, Rentenpunkte und gesetzliche Bruttorente berechnen, mit Durchschnittsentgelt 2027 und Rentenwert 42,52 €.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Rentenrechner",
    "Rentenrechner 2027",
    "Rente aus Bruttogehalt berechnen",
    "gesetzliche Rente berechnen",
    "Rentenversicherungsbeitrag berechnen",
    "Entgeltpunkte Rente",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/rentenrechner")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
  },
};

export default function RentenrechnerPage() {
  return (
    <>
      <CalculatorSchema
        name="Rentenrechner 2027"
        url={URL}
        breadcrumbLabel="Rentenrechner"
        description={DESCRIPTION}
        faqs={rentenFaqs}
        dateModified="2026-12-30"
      />
      <Rentenrechner />
      <RentenTabellen />
      <ToolContent config={TOOL_CONTENT["/rentenrechner"]} />
    </>
  );
}
