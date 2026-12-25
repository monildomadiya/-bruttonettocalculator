import type { Metadata } from "next";
import MindestlohnCalculator from "./MindestlohnCalculator";
import { MINDESTLOHN_BRUTTO_ODER_NETTO } from "./bruttoOderNetto";
import MindestlohnContent from "./MindestlohnContent";
import RelatedCalculators from "@/components/RelatedCalculators";
import { webPageSchema } from "@/lib/seo";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import { pageStand } from "@/lib/pageDates";
import { MINDESTLOHN } from "@/lib/config2027";
import { mindestlohnNetto, monatsBrutto, nettoFaq } from "./mindestlohnWerte";

const eur0 = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 0 });
const eur2 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const VZ27 = monatsBrutto(MINDESTLOHN[2027], 40);
const VZ27_NETTO = mindestlohnNetto(VZ27, 2027, 1).netto;

const URL = "https://bruttonettocalculator.com/mindestlohn";
const STAND = pageStand("/mindestlohn");

// Rechner-Intention: „mindestlohnrechner 2027“, „mindestlohn 2027 rechner“. Die URL
// bleibt /mindestlohn. „mindestlohn 2027 netto“ gehört dem Artikel
// /blog/mindestlohn-2027 (GSC 28 Tage bis 22.12.2026: 1.238 von 1.266 Impressionen,
// Pos. 10). Deshalb hier kein „Mindestlohn 2027 netto“ am Titelanfang.
const TITLE = `Mindestlohnrechner 2027: ${eur2(MINDESTLOHN[2027])} € pro Stunde in netto`;
const DESCRIPTION = `Mindestlohn 2027: ${eur2(MINDESTLOHN[2027])} € brutto je Stunde. Bei 40 Stunden bleiben ${eur0(VZ27_NETTO)} € netto im Monat (Steuerklasse I). Tabelle für 10 bis 40 Stunden und jede Steuerklasse.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "mindestlohnrechner",
    "Mindestlohn Rechner 2026",
    "Mindestlohn 2027",
    "Mindestlohn 2027 Rechner",
    "Mindestlohn 2027 netto",
    "Mindestlohn brutto netto",
    "Mindestlohn berechnen",
    "gesetzlicher Mindestlohn 2026",
    "13,90 Euro Stunde",
    "Mindestlohn monatlich",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/mindestlohn")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
  },
};

/* Mirrors the FAQs visibly rendered inside MindestlohnCalculator. */
const faqs = [
  { q: "Wie hoch ist der Mindestlohn 2027?", a: `Ab dem 1. Januar 2027 beträgt der gesetzliche Mindestlohn ${eur2(MINDESTLOHN[2027])} € brutto pro Stunde, 70 Cent mehr als 2026 (${eur2(MINDESTLOHN[2026])} €). Bei 40 Stunden pro Woche sind das ${eur2(VZ27)} € brutto im Monat. Die Erhöhung ist per Verordnung beschlossen.` },
  nettoFaq(2027),
  nettoFaq(2026),
  { q: "Gilt der Mindestlohn für alle Beschäftigten?", a: "Der gesetzliche Mindestlohn gilt grundsätzlich für alle Arbeitnehmer ab 18 Jahren. Ausnahmen gelten für Praktikanten (unter 3 Monate), Pflichtpraktika, Langzeitarbeitslose in den ersten 6 Monaten sowie Auszubildende." },
  { q: "Ist der Mindestlohn brutto oder netto?", a: MINDESTLOHN_BRUTTO_ODER_NETTO },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const pageSchema = webPageSchema({
  name: TITLE,
  url: URL,
  description: DESCRIPTION,
  breadcrumbId: `${URL}#breadcrumb`,
  dateModified: STAND.iso,
});

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "@id": `${URL}#breadcrumb`,
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Mindestlohn-Rechner", item: URL },
  ],
};

export default function MindestlohnPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <MindestlohnCalculator content={<MindestlohnContent />} stand={STAND} />
      <RelatedCalculators
        links={[
          { href: "/", label: "Brutto-Netto-Rechner", desc: "Vollständiges Nettogehalt 2027" },
          { href: "/minijob-rechner", label: "Minijob-Rechner", desc: "Verdienstgrenze 633 € (2027)" },
          { href: "/stundenlohn-rechner", label: "Stundenlohnrechner", desc: "Stundenlohn & Monatslohn" },
          // War /blog/brutto-netto-rechner-2026-mindestlohn-2027 — ein Slug aus
          // der MySQL-Ära des Ratgebers, der heute nur noch per 301 weiterleitet.
          { href: "/blog/gehalt-2027-was-sich-aendert", label: "Ratgeber: Gehalt 2027", desc: "Was sich zum 1. Januar ändert" },
        ]}
      />
      <ToolContent config={TOOL_CONTENT["/mindestlohn"]} stand={null} />
    </>
  );
}
