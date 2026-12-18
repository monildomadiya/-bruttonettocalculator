import Link from "next/link";
import { Table2, Users, HelpCircle, CalendarDays } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import FamilienbeihilfeRechnerAT from "./FamilienbeihilfeRechnerAT";
import { formatEURat as eur } from "@/lib/oesterreich";
import { FBH_AT, familienbeihilfeAT, grundbetrag } from "@/lib/familienbeihilfeAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Familienbeihilfe Österreich 2026. Rechenkern lib/familienbeihilfeAT.ts
 * (npm run test:fbh-at), Beträge laut Bundeskanzleramt (2025–2027 gleich).
 */

const PATH = "/familienbeihilfe-rechner-oesterreich";
const TITLE = "Familienbeihilfe Rechner Österreich 2026: Höhe & Tabelle";
const DESCRIPTION =
  "Familienbeihilfe 2026 berechnen: 138,40 € bis 200,40 € je Kind, Geschwisterstaffel, Kinderabsetzbetrag 70,90 €, Schulstartgeld und Mehrkindzuschlag. 2027 gleich.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "familienbeihilfe rechner",
    "familienbeihilfe 2026",
    "familienbeihilfe österreich",
    "familienbeihilfe höhe",
    "familienbeihilfe tabelle",
    "kinderbeihilfe österreich",
    "familienbeihilfe 2027",
  ],
});

const ALTERSSTUFEN = [
  { label: "ab Geburt", alter: 0 },
  { label: "ab 3 Jahren", alter: 3 },
  { label: "ab 10 Jahren", alter: 10 },
  { label: "ab 19 Jahren", alter: 19 },
];
const STAFFEL = [1, 2, 3, 4, 5, 6, 7].map((n) => {
  // Beispiel: alle Kinder 3–9 Jahre
  const r = familienbeihilfeAT(Array.from({ length: n }, () => ({ alter: 5 })));
  return { n, zuschlag: r.geschwisterZuschlag, gesamt: r.monat };
});
const BSP = familienbeihilfeAT([{ alter: 2 }, { alter: 7 }]);

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist die Familienbeihilfe 2026?",
    a: `Pro Kind und Monat ${eur(grundbetrag(0))} ab Geburt, ${eur(grundbetrag(3))} ab 3 Jahren, ${eur(grundbetrag(10))} ab 10 Jahren und ${eur(grundbetrag(19))} ab 19 Jahren. Dazu kommen der Kinderabsetzbetrag von ${eur(FBH_AT.kinderabsetzbetrag)} je Kind und bei mehreren Kindern die Geschwisterstaffel. Beispiel: zwei Kinder mit 2 und 7 Jahren bekommen zusammen ${eur(BSP.monat)} im Monat.`,
  },
  {
    q: "Wird die Familienbeihilfe 2027 erhöht?",
    a: "Nein. Die Beträge für 2025, 2026 und 2027 sind laut Bundeskanzleramt gleich, eine Inflationsanpassung gibt es in diesen Jahren nicht. Das gilt auch für den Kinderabsetzbetrag.",
  },
  {
    q: "Wie funktioniert die Geschwisterstaffelung?",
    a: `Bekommen Sie für mehrere Kinder Familienbeihilfe, erhöht sie sich für jedes Kind: bei zwei Kindern um ${eur(FBH_AT.geschwister[2])}, bei drei um ${eur(FBH_AT.geschwister[3])}, bei vier um ${eur(FBH_AT.geschwister[4])}, bei fünf um ${eur(FBH_AT.geschwister[5])}, bei sechs um ${eur(FBH_AT.geschwister[6])} und ab sieben Kindern um ${eur(FBH_AT.geschwister[7])} pro Kind und Monat.`,
  },
  {
    q: "Was ist der Kinderabsetzbetrag?",
    a: `${eur(FBH_AT.kinderabsetzbetrag)} pro Kind und Monat, steuerrechtlich ein Absetzbetrag, wird aber automatisch zusammen mit der Familienbeihilfe überwiesen. Ein eigener Antrag ist nicht nötig.`,
  },
  {
    q: "Wann wird die Familienbeihilfe ausgezahlt?",
    a: `Monatlich, spätestens um den 8. des Monats auf dem Konto (2026 etwa am 8. Jänner, 6. Februar und 6. März). Im August kommt das Schulstartgeld von ${eur(FBH_AT.schulstartgeld)} dazu.`,
  },
  {
    q: "Bis wann bekommt man Familienbeihilfe?",
    a: `Bis 18 ohne weitere Bedingung, danach während einer Berufsausbildung oder eines Studiums bis zum 24. Geburtstag (bei erheblicher Behinderung bis 25). Ab dem Kalenderjahr, in dem das Kind 20 wird, darf es höchstens ${eur0(FBH_AT.zuverdienstgrenze2026)} im Jahr (2026, zu versteuerndes Einkommen) verdienen.`,
  },
  {
    q: "Was ist der Mehrkindzuschlag?",
    a: `Für das dritte und jedes weitere Kind ${eur(FBH_AT.mehrkindzuschlag)} im Monat, wenn das zu versteuernde Familieneinkommen im Vorjahr höchstens ${eur0(FBH_AT.mehrkindEinkommensgrenze)} betrug. Er wird mit der Arbeitnehmerveranlagung beantragt und im Nachhinein ausgezahlt.`,
  },
  {
    q: "Wie viel gibt es für ein Kind mit Behinderung?",
    a: `Bei erheblicher Behinderung des Kindes erhöht sich die Familienbeihilfe um ${eur(FBH_AT.behinderung)} im Monat. Der Anspruch kann bis zum 25. Geburtstag bestehen, bei dauernder Erwerbsunfähigkeit auch länger.`,
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Familienbeihilfe" faqs={FAQS} />
      <AtHero crumb="Familienbeihilfe" badge="Österreich · 2026 und 2027" title="Familienbeihilfe-Rechner" accent="Österreich">
        <p>
          Wie viel Familienbeihilfe bekommen Sie? Geben Sie das Alter Ihrer Kinder ein: Der Rechner zeigt Familienbeihilfe,
          Geschwisterstaffel, Kinderabsetzbetrag, Schulstartgeld und Mehrkindzuschlag pro Monat und im Jahr.
        </p>
      </AtHero>

      <FamilienbeihilfeRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "tabelle", label: "Familienbeihilfe-Tabelle 2026" },
            { id: "staffel", label: "Geschwisterstaffel" },
            { id: "termine", label: "Auszahlung" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="tabelle" eyebrow="Tabelle" eyebrowIcon={Table2} title="Familienbeihilfe 2026 nach Alter">
          <AtTabelle
            kopf={["Alter des Kindes", "Familienbeihilfe", "+ Kinderabsetzbetrag", "Summe / Monat"]}
            minWidth={520}
            zeilen={ALTERSSTUFEN.map((s) => ({
              label: s.label,
              werte: [grundbetrag(s.alter), FBH_AT.kinderabsetzbetrag, grundbetrag(s.alter) + FBH_AT.kinderabsetzbetrag],
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Für ein Kind, ohne Geschwisterstaffel. Gleiche Beträge 2025, 2026 und 2027. Zuschlag bei erheblicher Behinderung
            {" "}{eur(FBH_AT.behinderung)}, Schulstartgeld {eur(FBH_AT.schulstartgeld)} im August.
          </p>
        </Section>

        <Section id="staffel" eyebrow="Mehrere Kinder" eyebrowIcon={Users} title="Geschwisterstaffel: Familienbeihilfe für 2, 3 oder mehr Kinder">
          <AtTabelle
            kopf={["Kinder", "Zuschlag je Kind", "Gesamt / Monat (Kinder 3–9 J.)"]}
            minWidth={460}
            zeilen={STAFFEL.map((s) => ({ label: s.n === 7 ? "7 und mehr" : String(s.n), werte: [s.zuschlag, s.gesamt] }))}
          />
          <p className="text-sm text-black/65 mt-3">Gesamt inklusive Kinderabsetzbetrag, ohne Mehrkindzuschlag.</p>
        </Section>

        <Section id="termine" variant="muted" eyebrow="Auszahlung" eyebrowIcon={CalendarDays} title="Auszahlung der Familienbeihilfe">
          <p className="text-sm sm:text-base text-black/75 leading-relaxed">
            Die Überweisung kommt jeden Monat spätestens am 8. auf das Girokonto. Familienbeihilfe und Kinderabsetzbetrag kommen in einer Überweisung,
            im August mit dem Schulstartgeld. Neben der Familienbeihilfe senkt der Familienbonus Plus die Lohnsteuer; seine Wirkung
            zeigt der{" "}
            <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner Österreich</Link>.
            In Karenz hilft der{" "}
            <Link href="/kinderbetreuungsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kinderbetreuungsgeld-Rechner</Link>.
            Für Deutschland:{" "}
            <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld-Rechner</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Familienbeihilfe">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quelle: Bundeskanzleramt, „Familienbeihilfenbeträge“, „Allgemeine Informationen“, „Schulstartgeld“ und „Eigenes Einkommen
          des Kindes“ (Beträge 2025–2027); Familienlastenausgleichsgesetz 1967. Stand 18.12.2026,
          Angaben ohne Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
