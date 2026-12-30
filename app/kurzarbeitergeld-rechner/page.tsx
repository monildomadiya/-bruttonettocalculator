import type { Metadata } from "next";
import KurzarbeitergeldRechner from "./KurzarbeitergeldRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import KugTabellen from "./KugTabellen";
import { KUG_FAQS as faqs } from "./kugData";

const URL = "https://bruttonettocalculator.com/kurzarbeitergeld-rechner";

export const metadata: Metadata = {
  title: "Kurzarbeitergeld-Rechner 2027: KUG netto berechnen",
  description:
    "Kurzarbeitergeld-Rechner 2027: 60 % oder 67 % der Nettoentgeltdifferenz und Ihr gesamtes Monatseinkommen bei Kurzarbeit. Ab Januar wieder höchstens 12 Monate.",
  keywords: [
    "kurzarbeitergeld rechner",
    "kurzarbeitergeld rechner 2027",
    "kurzarbeitergeld bezugsdauer 2027",
    "kurzarbeit rechner",
    "kug rechner",
    "kurzarbeitergeld berechnen",
    "wie viel kurzarbeitergeld",
    "kurzarbeit netto rechner",
    "kurzarbeitergeld höhe",
    "nettoentgeltdifferenz rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/kurzarbeitergeld-rechner")],
    title: "Kurzarbeitergeld-Rechner 2027: KUG netto berechnen",
    description: "Kurzarbeitergeld (60 %/67 %) und Gesamteinkommen bei Kurzarbeit berechnen, mit den Werten 2027.",
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Kurzarbeitergeld-Rechner 2027" url={URL}
        breadcrumbLabel="Kurzarbeitergeld-Rechner"
        description="Kostenloser Kurzarbeitergeld-Rechner — KUG (60 %/67 % der Nettoentgeltdifferenz) und Gesamteinkommen bei Kurzarbeit berechnen (2027)."
        faqs={faqs} />
      <KurzarbeitergeldRechner />
      <KugTabellen />
      <ToolContent config={TOOL_CONTENT["/kurzarbeitergeld-rechner"]} />
    </>
  );
}
