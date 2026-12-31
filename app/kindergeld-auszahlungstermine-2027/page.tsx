import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import EndzifferTermine from "./EndzifferTermine";
import CalculatorSchema from "@/components/CalculatorSchema";
import ReviewerByline from "@/components/ReviewerByline";
import { Abschnitt, FaqListe, Tabelle, Textblock, ToolHero, linkKlasse } from "@/components/ToolKit";
import { KG_AUSZAHLUNG_2027 as KG, KG_AUSZAHLUNG_MONATE_2027 as MONATE, KG_AUSZAHLUNG_QUELLE, KG_AUSZAHLUNG_STAND } from "@/data/kindergeldAuszahlung";
import { WT_LANG, tag, wochentag } from "@/lib/feiertage";
import { KG_WERTE } from "@/lib/kindergeld";
import { pageStand } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/kindergeld-auszahlungstermine-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Kindergeld Auszahlungstermine 2027 nach Endziffer";
const DESCRIPTION = `Kindergeld-Auszahlungstermine 2027 für alle Endziffern 0 bis 9: Januar ab dem ${KG[0].tage[0]}.1., Februar ab dem ${KG[0].tage[1]}.2. Alle zwölf Monate als Tabelle der Familienkasse.`;
const STAND = pageStand(PATH);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "kindergeld auszahlungstermine 2027", "auszahlungstermine kindergeld 2027", "kindergeld auszahlungstermine", "kindergeld auszahlung januar 2027",
    "kindergeld endziffer 2027", "wann kommt kindergeld", "kinderzuschlag auszahlungstermine 2027",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const tagIm = (ziffer: number, monat: number) => KG[ziffer].tage[monat];
const mitTag = (ziffer: number, monat: number) =>
  `${WT_LANG[wochentag(tag(2027, monat + 1, tagIm(ziffer, monat)))]}, ${tagIm(ziffer, monat)}. ${MONATE[monat]}`;

export default function Page() {
  const jetzt = KG_WERTE[2026].kindergeld;
  const geplant = KG_WERTE[2027].kindergeld;

  const faqs = [
    {
      q: "Wann wird das Kindergeld im Januar 2027 ausgezahlt?",
      a: `Zwischen dem ${tagIm(0, 0)}. und dem ${tagIm(9, 0)}. Januar 2027. Endziffer 0 ist am ${mitTag(0, 0)} dran, Endziffer 5 am ${mitTag(5, 0)}, Endziffer 9 am ${mitTag(9, 0)}. Wegen des Jahreswechsels beginnt die Familienkasse später als in den anderen Monaten.`,
    },
    {
      q: "Wann kommt das Kindergeld im Februar 2027?",
      a: `Endziffer 0 am ${mitTag(0, 1)}, Endziffer 5 am ${mitTag(5, 1)}, Endziffer 9 am ${mitTag(9, 1)}. Danach geht es im März ab dem ${tagIm(0, 2)}. weiter.`,
    },
    {
      q: "Wo finde ich meine Endziffer?",
      a: "Es zählt die letzte Ziffer der Kindergeldnummer. Sie steht auf dem Bescheid der Familienkasse und im Verwendungszweck der Überweisung und sieht etwa so aus: 123FK456789. Die Endziffer ist hier die 9. Nicht gemeint ist die Steuer-ID des Kindes.",
    },
    {
      q: "Wie viel Kindergeld gibt es im Januar 2027?",
      a: `${jetzt} € pro Kind. Die Erhöhung auf ${geplant} € steht im Entwurf der Einkommensteuerreform 2027, ist aber noch nicht beschlossen. Kommt das Gesetz rückwirkend zum 1. Januar, zahlt die Familienkasse die Differenz von ${geplant - jetzt} € je Monat nach.`,
    },
    {
      q: "Wann wird der Kinderzuschlag 2027 ausgezahlt?",
      a: "Am selben Tag wie das Kindergeld. Auch hier entscheidet die Endziffer der Kindergeldnummer, die Tabelle gilt also für beide Leistungen.",
    },
    {
      q: "Das Kindergeld ist nicht da. Was tun?",
      a: "Der Termin ist der Tag, an dem die Familienkasse das Geld anweist. Je nach Bank kann es etwas später auf dem Konto stehen. Kommt nach einigen Bankarbeitstagen nichts, hilft die Familienkasse weiter. Häufige Gründe sind eine geänderte Bankverbindung oder ein fehlender Nachweis bei Kindern über 18. Ein Anspruch auf einen bestimmten Tag besteht nicht.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Kindergeld Auszahlungstermine 2027"
        url={URL}
        breadcrumbLabel="Kindergeld-Termine 2027"
        description={DESCRIPTION}
        dateModified={STAND.iso}
        faqs={faqs}
      />
      <ToolHero badge={<><CalendarDays size={15} /> Endziffer 0 bis 9</>} titel="Kindergeld Auszahlungstermine" akzent="2027">
        Im Januar 2027 zahlt die Familienkasse vom {tagIm(0, 0)}. bis {tagIm(9, 0)}. Januar aus, vorerst {jetzt} € pro Kind.
        Ihren Tag bestimmt die letzte Ziffer der Kindergeldnummer.
      </ToolHero>
      <EndzifferTermine />
      <div className="max-w-6xl mx-auto px-5 pb-2 flex justify-center">
        <ReviewerByline updatedDisplay={STAND.display} />
      </div>

      <Abschnitt
        id="tabelle"
        titel="Tabelle: alle Kindergeld-Termine 2027"
        intro="Tag des Monats je Endziffer der Kindergeldnummer. Die Termine gelten auch für den Kinderzuschlag."
      >
        <Tabelle
          minBreite={820}
          kopf={["Monat", ...KG.map((z) => `Ziffer ${z.endziffer}`)]}
          zeilen={MONATE.map((m, i) => [m, ...KG.map((z) => `${z.tage[i]}.`)])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quelle:{" "}
          <a href={KG_AUSZAHLUNG_QUELLE} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Familienkasse der Bundesagentur für Arbeit</a>,
          abgeglichen am {KG_AUSZAHLUNG_STAND}.
        </p>
      </Abschnitt>

      <Abschnitt
        titel="Wann beginnt und endet die Auszahlung im Monat?"
        intro="Endziffer 0 ist immer zuerst dran, Endziffer 9 zuletzt."
      >
        <Tabelle
          kopf={["Monat", "Erster Termin (0)", "Letzter Termin (9)"]}
          zeilen={MONATE.map((m, i) => [m, mitTag(0, i), mitTag(9, i)])}
        />
      </Abschnitt>

      <Textblock titel="Kindergeld 2027: Betrag und weitere Leistungen">
        <p>
          Bis zu einem Beschluss bleibt es bei {jetzt} € pro Kind und Monat, für zwei Kinder also {jetzt * 2} €. Geplant sind {geplant} €.
          Ob für Sie der Kinderfreibetrag mehr bringt, rechnet der{" "}
          <Link href="/kindergeld-rechner" className={linkKlasse}>Kindergeld-Rechner</Link> aus. Bei kleinem Einkommen kann der{" "}
          <Link href="/kinderzuschlag-rechner" className={linkKlasse}>Kinderzuschlag</Link> dazukommen.
        </p>
        <p>
          Wann Rente, Grundsicherungsgeld, Pflegegeld und Wohngeld auf dem Konto sind, steht bei den{" "}
          <Link href="/auszahlungstermine-2027" className={linkKlasse}>Auszahlungsterminen 2027 für Sozialleistungen</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zur Auszahlung" faqs={faqs} />
    </>
  );
}
