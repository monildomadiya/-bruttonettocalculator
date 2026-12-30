import type { Metadata } from "next";
import SteuerrueckerstattungRechner from "./SteuerrueckerstattungRechner";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { Abschnitt, Tabelle } from "@/components/ToolKit";
import { berechneErstattung } from "@/lib/steuererstattung";
import { formatEUR } from "@/lib/taxCalculator";
import { pageImageUrl } from "@/lib/pageImage";
import { ERSTATTUNG_FAQS } from "./faqs";

export const metadata: Metadata = {
  title: "Steuerrückerstattung-Rechner 2026: Lohnt sich die Erklärung?",
  description:
    "Wie viel Steuer bekomme ich für 2026 zurück? Erstattung aus Werbungskosten, Sonderausgaben und fehlenden Arbeitsmonaten berechnen. Im Schnitt sind es 1.240 €.",
  keywords: [
    "steuerrückerstattung rechner",
    "steuererklärung rechner",
    "wie viel steuer bekomme ich zurück",
    "steuererstattung berechnen",
    "steuerrückzahlung rechner",
    "steuererklärung erstattung schätzen",
    "werbungskosten steuer zurück",
    "lohnt sich steuererklärung rechner",
    "lohnt sich eine steuererklärung",
    "steuererklärung 2026 rechner",
    "steuererstattung nur halbes jahr gearbeitet",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/steuerrueckerstattung-rechner" },
  openGraph: {
    images: [pageImageUrl("/steuerrueckerstattung-rechner")],
    title: "Steuerrückerstattung-Rechner 2026: Lohnt sich die Erklärung?",
    description:
      "Steuererstattung für 2026 aus Werbungskosten, Sonderausgaben und fehlenden Arbeitsmonaten schätzen.",
    url: "https://bruttonettocalculator.com/steuerrueckerstattung-rechner",
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

// Google Trends DE (30 Tage bis 6.10.2026), Thema „steuererklärung“:
// „lohnt sich steuererklärung rechner“ +2.150 % — Title, H1 und erste FAQ tragen
// jetzt diese Frage.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ERSTATTUNG_FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "Steuerrückerstattung-Rechner", item: "https://bruttonettocalculator.com/steuerrueckerstattung-rechner" },
  ],
};

const appSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  inLanguage: "de-DE",
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  name: "Steuerrückerstattung-Rechner 2026 Deutschland",
  url: "https://bruttonettocalculator.com/steuerrueckerstattung-rechner",
  description:
    "Kostenloser Steuerrückerstattung-Rechner — mögliche Steuererstattung aus Werbungskosten und Sonderausgaben für die Steuererklärung 2026 schätzen.",
};

const GEHAELTER = [2500, 3000, 3500, 4000, 5000];
const MONATE = [3, 6, 9];
const KILOMETER = [10, 15, 20, 30, 40, 50];
/** Arbeitsweg: 0,38 € je Entfernungskilometer (§ 9 Abs. 1 Nr. 4 EStG, seit 2026) an 220 Tagen. */
const fahrtkosten = (km: number) => km * 0.38 * 220;

export default function SteuerrueckerstattungRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <SteuerrueckerstattungRechner />
      <Abschnitt
        id="teiljahr"
        titel="Nur einen Teil des Jahres gearbeitet: So viel kommt zurück"
        intro="Steuerklasse I, 2026, kein weiteres Einkommen, keine zusätzlichen Werbungskosten. Typisch nach dem Berufseinstieg, vor der Elternzeit oder bei einem späten Jobwechsel."
      >
        <Tabelle
          kopf={["Brutto / Monat", ...MONATE.map((m) => `${m} Monate`)]}
          zeilen={GEHAELTER.map((b) => [
            formatEUR(b),
            ...MONATE.map((m) => formatEUR(berechneErstattung({ bruttoMonat: b, monate: m, steuerklasse: 1, werbungskosten: 0 }).gesamt)),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Mit Arbeitslosengeld, Elterngeld oder Krankengeld in den übrigen Monaten fällt die Erstattung kleiner aus.
        </p>
      </Abschnitt>

      <Abschnitt
        id="arbeitsweg"
        titel="Erstattung durch den Arbeitsweg"
        intro="Ganzes Jahr gearbeitet, 220 Fahrten, 0,38 € je Entfernungskilometer, Steuerklasse I. Nur der Teil über 1.230 € bringt Geld."
      >
        <Tabelle
          kopf={["Einfache Strecke", "Werbungskosten", "bei 3.000 € brutto", "bei 4.500 € brutto"]}
          zeilen={KILOMETER.map((km) => [
            `${km} km`,
            formatEUR(fahrtkosten(km)),
            ...[3000, 4500].map((b) => formatEUR(berechneErstattung({ bruttoMonat: b, monate: 12, steuerklasse: 1, werbungskosten: fahrtkosten(km) }).gesamt)),
          ])}
        />
      </Abschnitt>
      <ToolContent config={TOOL_CONTENT["/steuerrueckerstattung-rechner"]} />
    </>
  );
}
