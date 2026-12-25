import type { Metadata } from "next";
import WerkstudentRechner from "./WerkstudentRechner";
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

const faqs = [
  { q: "Welche Abgaben zahlt ein Werkstudent?", a: "Dank Werkstudentenprivileg nur den Rentenversicherungsbeitrag (9,3 % Arbeitnehmeranteil). Kranken-, Pflege- und Arbeitslosenversicherung entfallen, solange in der Vorlesungszeit höchstens 20 Stunden pro Woche gearbeitet wird." },
  { q: "Muss ein Werkstudent Lohnsteuer zahlen?", a: "Lohnsteuer wird in Steuerklasse I erst ab rund 1.250 € Monatsbrutto einbehalten; bis dahin bleibt das zu versteuernde Jahreseinkommen unter dem Grundfreibetrag (12.348 €). Zu viel einbehaltene Lohnsteuer gibt es über die Steuererklärung zurück." },
  { q: "Was ist die 20-Stunden-Regel?", a: "Während der Vorlesungszeit dürfen Werkstudierende höchstens 20 Stunden pro Woche arbeiten, um das Werkstudentenprivileg zu behalten. In den Semesterferien ist mehr möglich." },
  { q: "Bleibt ein Werkstudent familienversichert?", a: "In der Regel ja, sofern das regelmäßige Einkommen die Grenze für die Familienversicherung nicht übersteigt. Das hängt vom Einzelfall ab." },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Werkstudent Brutto-Netto-Rechner 2027" url={URL}
        breadcrumbLabel="Werkstudent-Rechner"
        description="Kostenloser Werkstudent-Rechner — Nettogehalt mit Werkstudentenprivileg (nur 9,3 % Rentenbeitrag) berechnen (2027 und 2026)."
        faqs={faqs} />
      <WerkstudentRechner />
      <ToolContent config={TOOL_CONTENT["/werkstudent-rechner"]} />
    </>
  );
}
