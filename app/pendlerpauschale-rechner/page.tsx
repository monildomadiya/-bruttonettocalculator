import type { Metadata } from "next";
import PendlerpauschaleRechner from "./PendlerpauschaleRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const URL = "https://bruttonettocalculator.com/pendlerpauschale-rechner";

export const metadata: Metadata = {
  title: "Pendlerpauschale-Rechner 2027 & 2026: 0,38 € pro km",
  description:
    "Entfernungspauschale für 2027 und die Steuererklärung 2026: 0,38 € je km ab dem ersten Kilometer. Strecke und Arbeitstage eingeben, Steuerersparnis ablesen.",
  keywords: [
    "pendlerpauschale rechner",
    "entfernungspauschale rechner",
    "pendlerpauschale 2027",
    "pendlerpauschale 2026",
    "pendlerpauschale rechner 2027",
    "pendlerpauschale berechnen",
    "fahrtkosten rechner",
    "km pauschale rechner",
    "entfernungspauschale berechnen",
    "pendlerpauschale steuer rechner",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/pendlerpauschale-rechner")],
    title: "Pendlerpauschale-Rechner 2027 & 2026: 0,38 € pro km",
    description: "Entfernungspauschale und Steuerersparnis für 2027 und 2026 berechnen: 0,38 € je km ab dem ersten Kilometer.",
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const faqs = [
  { q: "Wie hoch ist die Pendlerpauschale 2027?", a: "0,38 € je Entfernungskilometer ab dem ersten Kilometer, für die einfache Strecke und je Arbeitstag. Der Satz gilt seit dem 1. Januar 2026 und bleibt 2027 gleich. In der Steuererklärung für 2026 setzen Sie also schon die vollen 0,38 € an. Nur bis 2025 galten für die ersten 20 km 0,30 €." },
  { q: "Ändert die Steuerreform 2027 etwas an der Pendlerpauschale?", a: "Am Satz nicht. Geplant ist ein höherer Arbeitnehmer-Pauschbetrag von 1.430 € statt 1.230 €, beschlossen ist das noch nicht. Dann würde sich der Arbeitsweg bei 220 Arbeitstagen erst ab 18 statt ab 15 Kilometern zusätzlich auswirken." },
  { q: "Zählt die einfache Strecke oder Hin- und Rückfahrt?", a: "Nur die einfache Entfernung zwischen Wohnung und erster Tätigkeitsstätte. Auch mit dem eigenen Auto wird nur eine Strecke pro Arbeitstag angerechnet." },
  { q: "Wirkt sich die Pendlerpauschale immer steuermindernd aus?", a: "Nur der Teil der Werbungskosten über dem Arbeitnehmer-Pauschbetrag von 1.230 € senkt zusätzlich die Steuer. Die ersten 1.230 € werden automatisch berücksichtigt." },
  { q: "Welche Entfernung darf ich ansetzen?", a: "Grundsätzlich die kürzeste Straßenverbindung. Eine längere Strecke ist nur zulässig, wenn sie offensichtlich verkehrsgünstiger ist und regelmäßig genutzt wird." },
  { q: "Gibt es die Pendlerpauschale auch mit Firmenwagen?", a: "Ja. Die Entfernungspauschale gilt unabhängig vom Verkehrsmittel, also auch, wenn Sie mit dem Dienstwagen zur Arbeit fahren: 0,38 € je Entfernungskilometer und Arbeitstag. Im Gegenzug versteuern Sie für die Fahrten zur Arbeit einen geldwerten Vorteil von monatlich 0,03 % des Listenpreises je Entfernungskilometer zusätzlich zur 1-%-Regelung (beim E-Auto vom geviertelten oder halbierten Listenpreis). Was das netto kostet, zeigt der Firmenwagenrechner." },
  { q: "Gilt die Pendlerpauschale auch, wenn ich mit dem Zug fahre?", a: "Ja, auch für Bahn, Bus, Fahrrad oder zu Fuß gibt es 0,38 € je Entfernungskilometer. Ohne eigenes Auto oder Dienstwagen ist sie allerdings auf 4.500 € im Jahr begrenzt. Sind Ihre tatsächlichen Ticketkosten höher als die Pauschale, dürfen Sie stattdessen diese ansetzen. Ein steuerfreies Jobticket des Arbeitgebers wird auf die Pauschale angerechnet, ein pauschal mit 25 % versteuertes nicht." },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema name="Pendlerpauschale-Rechner 2027" url={URL}
        breadcrumbLabel="Pendlerpauschale-Rechner"
        description="Kostenloser Pendlerpauschale-Rechner für 2027 und 2026: Entfernungspauschale mit 0,38 € je km ab dem ersten Kilometer und Steuerersparnis."
        faqs={faqs} />
      <PendlerpauschaleRechner />
      <ToolContent config={TOOL_CONTENT["/pendlerpauschale-rechner"]} />
    </>
  );
}
