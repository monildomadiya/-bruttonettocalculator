import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import AccordionFaq from "@/components/AccordionFaq";
import { pageImageUrl } from "@/lib/pageImage";

export const metadata: Metadata = {
  title: "Häufige Fragen zu Brutto und Netto 2027 (FAQ)",
  description: "Alle wichtigen Antworten rund um Brutto, Netto, Lohnsteuer, Steuerklassen und Abgaben in Deutschland.",
  alternates: { canonical: "https://bruttonettocalculator.com/faq" },
  openGraph: {
    title: "Häufige Fragen zu Brutto und Netto 2027 (FAQ)",
    description: "Alle wichtigen Antworten rund um Brutto, Netto, Lohnsteuer, Steuerklassen und Abgaben in Deutschland.",
    url: "https://bruttonettocalculator.com/faq",
    locale: "de_DE",
    type: "website",
    images: [{ url: pageImageUrl("/faq"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ zu Brutto und Netto 2027",
    description: "Antworten zu Brutto, Netto, Steuerklassen & Abgaben in Deutschland.",
    images: [pageImageUrl("/faq")],
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Wie berechnet man Netto aus Brutto?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Vom Bruttogehalt werden Sozialabgaben (Renten-, Kranken-, Pflege-, Arbeitslosenversicherung) sowie Lohnsteuer, Solidaritätszuschlag und ggf. Kirchensteuer abgezogen. Der Rest ist das Nettogehalt.",
      },
    },
    {
      "@type": "Question",
      name: "Was ist der Unterschied zwischen Brutto und Netto?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Brutto ist das vereinbarte Gehalt vor Abzügen, Netto ist der Betrag, der tatsächlich auf dem Konto ankommt.",
      },
    },
    {
      "@type": "Question",
      name: "Wie hoch ist der Grundfreibetrag 2026 und 2027?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Der Grundfreibetrag liegt bei 12.348 € für Alleinstehende und 24.696 € für gemeinsam veranlagte Ehepaare. Diese Werte gelten 2026 und beim Lohnsteuerabzug auch ab Januar 2027. Die geplante Steuerreform sieht 12.564 € für 2027 vor, ist aber noch nicht beschlossen.",
      },
    },
    {
      "@type": "Question",
      name: "Welche Abzüge hat man vom Brutto zum Netto?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Die Hauptabzüge sind: Lohnsteuer (Einkommensteuer), Solidaritätszuschlag, ggf. Kirchensteuer sowie die Arbeitnehmeranteile zur Renten- (9,3 %), Kranken- (ca. 8,75 %), Pflege- (1,8 % oder ab 2027 2,7 % ohne Kinder) und Arbeitslosenversicherung (1,3 %).",
      },
    },
    {
      "@type": "Question",
      name: "Was ist der Unterschied zwischen den Steuerklassen?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Deutschland hat 6 Steuerklassen: I (ledig), II (Alleinerziehende), III (Verheiratete, höheres Einkommen), IV (Verheiratete, gleiches Einkommen), V (Verheiratete, geringeres Einkommen), VI (Zweiter Job). Steuerklasse III zahlt am wenigsten, VI am meisten Lohnsteuer.",
      },
    },
  ],
};

const faqs = [
  {
    q: "Wie berechnet man Netto aus Brutto?",
    a: "Vom Bruttogehalt werden Sozialabgaben (Renten-, Kranken-, Pflege-, Arbeitslosenversicherung) sowie Lohnsteuer, Solidaritätszuschlag und ggf. Kirchensteuer abgezogen. Der Rest ist das Nettogehalt.",
  },
  {
    q: "Was ist der Unterschied zwischen Brutto und Netto?",
    a: "Brutto ist das vereinbarte Gehalt vor Abzügen, Netto ist der Betrag, der tatsächlich auf dem Konto ankommt.",
  },
  {
    q: "Ändert sich mein Nettogehalt jedes Jahr?",
    a: "Meistens ja, auch bei gleichem Brutto. 2027 steigen die Beitragsbemessungsgrenzen und der Pflegezuschlag für Kinderlose, viele Krankenkassen ändern ihren Zusatzbeitrag. Die Lohnsteuer bleibt ab Januar 2027 vorerst wie 2026.",
  },
  {
    q: "Wie hoch ist der Grundfreibetrag 2026 und 2027?",
    a: "Der Grundfreibetrag liegt bei 12.348 € für Alleinstehende und 24.696 € für gemeinsam veranlagte Ehepaare. Diese Werte gelten 2026 und beim Lohnsteuerabzug auch ab Januar 2027. Die geplante Steuerreform sieht 12.564 € für 2027 vor, ist aber noch nicht beschlossen.",
  },
  {
    q: "Welche Abzüge hat man vom Brutto zum Netto?",
    a: "Die Hauptabzüge sind: Lohnsteuer (Einkommensteuer), Solidaritätszuschlag, ggf. Kirchensteuer sowie die Arbeitnehmeranteile zur Renten- (9,3 %), Kranken- (ca. 8,75 %), Pflege- (1,8 % oder ab 2027 2,7 % ohne Kinder) und Arbeitslosenversicherung (1,3 %).",
  },
  {
    q: "Was ist der Unterschied zwischen den Steuerklassen?",
    a: "Deutschland hat 6 Steuerklassen: I (ledig), II (Alleinerziehende), III (Verheiratete, höheres Einkommen), IV (Verheiratete, gleiches Einkommen), V (Verheiratete, geringeres Einkommen), VI (Zweiter Job). Steuerklasse III zahlt am wenigsten, VI am meisten Lohnsteuer.",
  },
];

export default function FaqPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <section className="w-full max-w-6xl mx-auto px-5 py-24 min-h-[70vh]">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <HelpCircle size={14} /> Wissensdatenbank
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#16181D] mb-4 tracking-tight">
            Häufige Fragen <span className="text-gradient-accent">(FAQ)</span>
          </h1>
          <p className="text-lg sm:text-xl text-black/80 max-w-3xl mx-auto leading-relaxed">
            Hier finden Sie verständliche Antworten auf alle Fragen bezüglich Ihrer Gehaltsabrechnung, Abzüge und Steuerklassen.
          </p>
        </div>

        <div className="w-full max-w-6xl mx-auto">
          <AccordionFaq faqs={faqs} />
        </div>

      </section>
    </>
  );
}
