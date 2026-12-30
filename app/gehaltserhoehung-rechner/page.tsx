import type { Metadata } from "next";
import GehaltserhoehungRechner from "./GehaltserhoehungRechner";
import GehaltserhoehungTabellen from "./GehaltserhoehungTabellen";
import { GEHALTSERHOEHUNG_FAQS } from "./faqs";
import CalculatorSchema from "@/components/CalculatorSchema";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const URL = "https://bruttonettocalculator.com/gehaltserhoehung-rechner";

export const metadata: Metadata = {
  title: "Gehaltserhöhung-Rechner 2027: Was bleibt netto?",
  description:
    "Gehaltserhöhung-Rechner 2027: Wie viel von der Gehaltserhöhung nach Steuern und Sozialabgaben netto übrig bleibt — mit sofort sichtbarem Grenzsteuersatz.",
  keywords: [
    "gehaltserhöhung netto rechner",
    "gehaltserhöhung rechner",
    "was bleibt von der gehaltserhöhung",
    "gehaltserhöhung netto berechnen",
    "gehaltserhöhung brutto netto",
    "lohnerhöhung netto rechner",
    "grenzsteuersatz rechner",
    "wie viel netto von gehaltserhöhung",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/gehaltserhoehung-rechner")],
    title: "Gehaltserhöhung-Rechner 2027: Was bleibt netto?",
    description: "Wie viel Ihrer Gehaltserhöhung netto ankommt — inkl. Grenzsteuersatz. Kostenloser Rechner für 2027.",
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Gehaltserhöhung Netto-Rechner 2027" url={URL}
        breadcrumbLabel="Gehaltserhöhung-Rechner"
        description="Kostenloser Rechner, der zeigt, wie viel einer Gehaltserhöhung nach Steuern und Sozialabgaben netto übrig bleibt (2027)."
        faqs={GEHALTSERHOEHUNG_FAQS} />
      <GehaltserhoehungRechner faqs={GEHALTSERHOEHUNG_FAQS} />
      <GehaltserhoehungTabellen />
      <ToolContent config={TOOL_CONTENT["/gehaltserhoehung-rechner"]} />
    </>
  );
}
