import type { Metadata } from "next";
import WerkstudentRechner from "./WerkstudentRechner";
import WerkstudentTabellen from "./WerkstudentTabellen";
import { WERKSTUDENT_FAQS } from "./faqs";
import CalculatorSchema from "@/components/CalculatorSchema";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const URL = "https://bruttonettocalculator.com/werkstudent-rechner";

export const metadata: Metadata = {
  title: "Werkstudent Brutto-Netto-Rechner 2027: Netto berechnen",
  description:
    "Werkstudent-Rechner 2027: Nettogehalt als Werkstudent berechnen. Vom Lohn gehen nur 9,3 % Rentenbeitrag ab, Lohnsteuer erst ab rund 1.250 € im Monat.",
  keywords: [
    "werkstudent brutto netto",
    "werkstudent netto rechner",
    "werkstudent gehalt rechner",
    "werkstudent brutto netto rechner",
    "werkstudentenprivileg rechner",
    "werkstudent netto berechnen",
    "wie viel netto werkstudent",
    "student gehalt netto rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/werkstudent-rechner")],
    title: "Werkstudent Brutto-Netto-Rechner 2027",
    description: "Nettogehalt als Werkstudent berechnen — nur 9,3 % Rentenbeitrag dank Werkstudentenprivileg.",
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Werkstudent Brutto-Netto-Rechner 2027" url={URL}
        breadcrumbLabel="Werkstudent-Rechner"
        description="Kostenloser Werkstudent-Rechner — Nettogehalt mit Werkstudentenprivileg (nur 9,3 % Rentenbeitrag) berechnen (2027 und 2026)."
        faqs={WERKSTUDENT_FAQS} />
      <WerkstudentRechner faqs={WERKSTUDENT_FAQS} />
      <WerkstudentTabellen />
      <ToolContent config={TOOL_CONTENT["/werkstudent-rechner"]} />
    </>
  );
}
