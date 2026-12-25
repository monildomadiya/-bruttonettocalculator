import type { Metadata } from "next";
import Link from "next/link";
import RiesterRechner from "./RiesterRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

export const metadata: Metadata = {
  title: "Riester-Rechner 2027: Zulagen & Eigenbeitrag berechnen",
  description:
    "Riester-Zulagen 2027 für bestehende Verträge: 175 € Grundzulage, bis 300 € je Kind und der nötige Eigenbeitrag. Neue Verträge gibt es nur bis 31.12.2026.",
  keywords: [
    "riester rechner",
    "riester rente rechner",
    "riester zulage berechnen",
    "riester eigenbeitrag",
    "riester förderung 2027",
    "riester vertrag 2027",
    "grundzulage kinderzulage",
    "riester mindesteigenbeitrag",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/riester-rechner" },
  openGraph: {
    images: [pageImageUrl("/riester-rechner")],
    title: "Riester-Rechner 2027: Zulagen & Eigenbeitrag berechnen",
    description:
      "Staatliche Riester-Zulagen und den Mindest-Eigenbeitrag für die volle Förderung berechnen (Grundzulage 175 €, Kinderzulage bis 300 €).",
    url: "https://bruttonettocalculator.com/riester-rechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Wie hoch ist die Riester-Zulage 2027?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Für Verträge, die bis Ende 2026 abgeschlossen wurden, bleibt alles beim Alten: 175 € Grundzulage im Jahr, je Kind 300 € (geboren ab 2008) oder 185 € (vor 2008). Wer beim Abschluss unter 25 war, bekommt einmalig 200 € Berufseinsteiger-Bonus.",
      },
    },
    {
      "@type": "Question",
      name: "Kann ich noch einen Riester-Vertrag abschließen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Nur bis zum 31. Dezember 2026. Ab 2027 gibt es keine neuen Riester-Verträge mehr, an ihre Stelle tritt das Altersvorsorgedepot. Bestehende Verträge laufen mit der bisherigen Förderung weiter, eine automatische Kündigung oder Umwandlung gibt es nicht. Wer 2027 zusätzlich einen neuen geförderten Vertrag abschließt, für den gilt die neue Förderung auch beim alten Vertrag.",
      },
    },
    {
      "@type": "Question",
      name: "Wie viel muss ich für die volle Riester-Förderung selbst einzahlen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Für die volle Förderung müssen Sie insgesamt 4 % Ihres rentenversicherungspflichtigen Vorjahres-Bruttoeinkommens einzahlen (maximal 2.100 € pro Jahr, inklusive Zulagen). Ihr Mindest-Eigenbeitrag ist dieser Gesamtbetrag abzüglich der Zulagen, mindestens jedoch der Sockelbetrag von 60 € pro Jahr.",
      },
    },
    {
      "@type": "Question",
      name: "Was passiert, wenn ich weniger als den Mindest-Eigenbeitrag einzahle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Zahlen Sie weniger als den Mindest-Eigenbeitrag, werden die staatlichen Zulagen anteilig gekürzt. Deshalb lohnt es sich, mindestens den ermittelten Eigenbeitrag einzuzahlen, um die volle Förderung mitzunehmen.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Riester-Rechner", item: "https://bruttonettocalculator.com/riester-rechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Riester-Rechner 2027",
  url: "https://bruttonettocalculator.com/riester-rechner",
  description:
    "Kostenloser Riester-Rechner 2027 für bestehende Verträge: staatliche Zulagen und Mindest-Eigenbeitrag für die volle Förderung.",
};

export default function RiesterRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <RiesterRechner />
      {/* Reform-Hinweis: Ab 2027 löst das Altersvorsorgedepot Riester für neue
          Verträge ab (BGBl. 2026 I Nr. 156). Ohne diesen Hinweis wirkt die Seite
          auf einem Thema mit laufender Gesetzgebung veraltet. */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-4">
        <div className="bg-[#FFFFFF] border border-[#E60A1C]/30 rounded-2xl p-5 sm:p-6 text-sm sm:text-base text-black/75 leading-relaxed">
          <strong className="text-[#16181D]">Neu ab 2027: das Altersvorsorgedepot.</strong> Mit dem
          Altersvorsorgereformgesetz (BGBl. 2026 I Nr. 156) gibt es ab dem 1. Januar 2027 eine neue Förderung:
          50 % Zulage auf die ersten 360 € und 25 % bis 1.800 € Eigenbeitrag (bis 540 € im Jahr), 300 €
          Kinderzulage je Kind. Riester-Verträge nach altem Modell können{" "}
          <a href="https://www.bundesregierung.de/breg-de/suche/reform-private-altersvorsorge-2400072" className="text-[#E60A1C] font-semibold hover:underline" rel="noopener noreferrer" target="_blank">
            ab 2027 nicht mehr abgeschlossen werden
          </a>
          , bestehende laufen mit der bisherigen Förderung weiter. Ein Wechsel in einen Neuvertrag ist laut BMF ohne
          Rückzahlung der Förderung möglich. Was Sie im neuen Modell bekommen,
          zeigt der{" "}
          <Link href="/altersvorsorgedepot-rechner" className="text-[#E60A1C] font-semibold hover:underline">
            Altersvorsorgedepot-Rechner 2027
          </Link>
          .
        </div>
      </section>
      <ToolContent config={TOOL_CONTENT["/riester-rechner"]} />
    </>
  );
}
