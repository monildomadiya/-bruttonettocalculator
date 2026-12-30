import Link from "next/link";
import { Table2, Users, HelpCircle, Home } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import ErbschaftRechnerAT from "./ErbschaftRechnerAT";
import { formatEURat as eur } from "@/lib/oesterreich";
import { immobilienkostenErbe } from "@/lib/erbschaftAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * "erbschaftssteuer österreich": keine Erbschaftssteuer seit 2008. Der Rechner
 * zeigt gesetzliche Erbteile, Pflichtteile und die Kosten einer geerbten
 * Immobilie. Rechenkern lib/erbschaftAT.ts (npm run test:erbschaft-at).
 */

const PATH = "/erbschaftssteuer-rechner-oesterreich";
const TITLE = "Erbschaftssteuer Österreich 2027: Rechner für Erbteil & Haus";
const DESCRIPTION =
  "Keine Erbschaftssteuer seit 2008: Rechner für gesetzliche Erbteile, Pflichtteil und die Grunderwerbsteuer (Stufentarif) auf eine geerbte Wohnung oder ein Haus.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "erbschaftssteuer österreich",
    "erbschaftssteuer österreich 2027",
    "erbschaftssteuer rechner österreich",
    "erbrecht österreich rechner",
    "pflichtteil rechner österreich",
    "gesetzliche erbfolge österreich",
    "grunderwerbsteuer erbschaft",
    "haus erben kosten österreich",
  ],
});

const WERTE = [150_000, 250_000, 300_000, 400_000, 500_000, 750_000, 1_000_000];
const ZEILEN = WERTE.map((w) => {
  const allein = immobilienkostenErbe(1, { grundstueckswert: w }, { rolle: "kind", familienkreis: true });
  const zwei = immobilienkostenErbe(0.5, { grundstueckswert: w }, { rolle: "kind", familienkreis: true });
  return { w, allein: allein.grest, zwei: 2 * zwei.grest, eintragung: allein.eintragung };
});
const Z500 = ZEILEN.find((z) => z.w === 500_000)!;

const ERBFOLGE: { fall: string; ehegatte: string; andere: string }[] = [
  { fall: "Ehegatte und Kinder", ehegatte: "1/3", andere: "Kinder teilen 2/3" },
  { fall: "Nur Kinder", ehegatte: "–", andere: "Kinder zu gleichen Teilen" },
  { fall: "Ehegatte und beide Eltern", ehegatte: "2/3", andere: "Eltern je 1/6" },
  { fall: "Ehegatte und ein Elternteil", ehegatte: "5/6", andere: "Elternteil 1/6" },
  { fall: "Ehegatte, keine Kinder und Eltern", ehegatte: "alles", andere: "Geschwister erben nichts" },
  { fall: "Keine Kinder, kein Ehegatte", ehegatte: "–", andere: "Eltern je 1/2, für Verstorbene deren Kinder (Geschwister)" },
];

const FAQS: AtFaq[] = [
  {
    q: "Gibt es in Österreich eine Erbschaftssteuer?",
    a: "Nein. Die Erbschafts- und Schenkungssteuer wurde mit 1. August 2008 abgeschafft. Geld, Sparbücher, Wertpapiere, Autos oder Schmuck erben Sie steuerfrei. Kosten entstehen bei Immobilien (Grunderwerbsteuer und Eintragungsgebühr) und durch das Verlassenschaftsverfahren beim Notar.",
  },
  {
    q: "Kommt 2027 eine Erbschaftssteuer in Österreich?",
    a: "Danach sieht es nicht aus. Ein Gesetz gibt es nicht, und im Regierungsprogramm steht sie nicht. Einen Antrag der Grünen auf Wiedereinführung für hohe Vermögen hat der Nationalrat am 25. Februar 2026 mit den Stimmen von ÖVP, SPÖ, NEOS und FPÖ abgelehnt.",
  },
  {
    q: "Wie viel Grunderwerbsteuer zahlt man beim Erben einer Wohnung?",
    a: `Das Erben gilt als unentgeltlicher Erwerb, also Stufentarif vom Grundstückswert: 0,5 % bis 250.000 €, 2 % für die nächsten 150.000 €, darüber 3,5 %. Jeder Erbe zahlt auf seinen Anteil. Erbt ein Kind eine Wohnung mit 500.000 € Grundstückswert allein, sind das ${eur(Z500.allein)}; teilen sich zwei Kinder, zusammen nur ${eur(Z500.zwei)}.`,
  },
  {
    q: "Muss der Ehepartner für die gemeinsame Wohnung Grunderwerbsteuer zahlen?",
    a: "Nein, wenn die Wohnung beim Tod sein Hauptwohnsitz war: Der Erwerb durch den Ehegatten oder eingetragenen Partner ist bis 150 m² Wohnnutzfläche befreit (§ 3 Abs. 1 Z 7a GrEStG). Für eine größere Wohnfläche fällt die Steuer anteilig an. Lebensgefährten sind davon nicht erfasst.",
  },
  {
    q: "Wer erbt ohne Testament in Österreich?",
    a: "Neben Kindern erbt der Ehegatte ein Drittel, die Kinder teilen sich zwei Drittel. Ohne Kinder bekommt der Ehegatte zwei Drittel neben den Eltern, sonst alles; Geschwister erben neben einem Ehegatten nichts. Ohne Ehegatten und Kinder erben die Eltern, für einen verstorbenen Elternteil dessen Kinder, also die Geschwister.",
  },
  {
    q: "Wie hoch ist der Pflichtteil in Österreich?",
    a: "Die Hälfte des gesetzlichen Erbteils. Pflichtteilsberechtigt sind seit 2017 nur noch Kinder (und deren Nachkommen) und der Ehegatte bzw. eingetragene Partner, nicht mehr die Eltern. Beispiel: Ehegatte und zwei Kinder haben je ein Drittel gesetzlichen Erbteil, ihr Pflichtteil beträgt je ein Sechstel.",
  },
  {
    q: "Erbt der Lebensgefährte in Österreich?",
    a: "Nur, wenn es keine gesetzlichen Erben gibt und das Paar mindestens drei Jahre zusammengelebt hat (§ 748 ABGB). Unabhängig davon darf der Lebensgefährte noch ein Jahr in der gemeinsamen Wohnung bleiben. Einen Pflichtteil hat er nicht; absichern lässt er sich nur mit einem Testament.",
  },
  {
    q: "Welche Kosten fallen beim Erben sonst noch an?",
    a: "Die Gebühren des Gerichtskommissärs (Notar) im Verlassenschaftsverfahren, die nach dem Wert des Nachlasses gestaffelt sind, die Eintragungsgebühr von 1,1 % für das Grundbuch (in der Familie vom dreifachen Einheitswert, höchstens 30 % des Werts) und eventuell Kosten für ein Bewertungsgutachten. Auf Erträge aus geerbten Wertpapieren fällt wie bisher Kapitalertragsteuer an.",
  },
  {
    q: "Muss ich in Österreich eine Erbschaft melden?",
    a: "Nicht beim Finanzamt als Schenkungsmeldung: Das Verlassenschaftsverfahren läuft automatisch über das Gericht und den Notar. Eine geerbte Immobilie wird im Zuge des Verfahrens für die Grunderwerbsteuer dem Finanzamt angezeigt; meist übernimmt das der Notar.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Erbschaftssteuer" faqs={FAQS} />
      <AtHero crumb="Erbschaftssteuer" badge="Österreich · Erbschaft 2027" title="Erbschaftssteuer-Rechner" accent="Österreich">
        <p>
          Eine Erbschaftssteuer gibt es in Österreich seit 2008 nicht mehr. Der Rechner zeigt, wer ohne Testament wie viel erbt,
          wie hoch die Pflichtteile sind und was eine geerbte Wohnung oder ein Haus an Grunderwerbsteuer und Eintragungsgebühr kostet.
        </p>
      </AtHero>

      <ErbschaftRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "immobilie", label: "Grunderwerbsteuer beim Erben" },
            { id: "erbfolge", label: "Gesetzliche Erbfolge" },
            { id: "pflichtteil", label: "Pflichtteil" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="immobilie" eyebrow="Immobilie" eyebrowIcon={Table2} title="Haus oder Wohnung erben: Grunderwerbsteuer nach Wert">
          <AtTabelle
            kopf={["Grundstückswert", "Ein Erbe", "Zwei Erben (zusammen)", "Eintragung (max.)"]}
            minWidth={540}
            zeilen={ZEILEN.map((z) => ({ label: eur0(z.w), werte: [z.allein, z.zwei, z.eintragung], hervorheben: z.w === 500_000 }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Erben im Familienkreis, ohne Hauptwohnsitzbefreiung. Weil jeder Erbe den Stufentarif auf seinen Anteil bekommt, zahlen
            mehrere Erben zusammen oft weniger. Die Eintragungsgebühr ist mit der Obergrenze von 30 % des Werts gerechnet; mit dem
            dreifachen Einheitswert ist sie meist niedriger.
          </p>
        </Section>

        <Section id="erbfolge" eyebrow="Ohne Testament" eyebrowIcon={Users} title="Gesetzliche Erbfolge in Österreich">
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th className="px-4 py-3 font-bold">Familie</th>
                  <th className="px-4 py-3 font-bold">Ehegatte/Partner</th>
                  <th className="px-4 py-3 font-bold">Übrige Erben</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {ERBFOLGE.map((z) => (
                  <tr key={z.fall}>
                    <td className="px-4 py-2.5 font-semibold">{z.fall}</td>
                    <td className="px-4 py-2.5">{z.ehegatte}</td>
                    <td className="px-4 py-2.5">{z.andere}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Nach §§ 732–748 ABGB. Ist ein Kind schon verstorben, treten seine Kinder (die Enkel) an seine Stelle.
          </p>
        </Section>

        <Section id="pflichtteil" variant="muted" eyebrow="Pflichtteil" eyebrowIcon={Home} title="Pflichtteil: die Hälfte des gesetzlichen Erbteils">
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-black/75 leading-relaxed">
            <li>Berechtigt sind Kinder und deren Nachkommen sowie Ehegatte oder eingetragener Partner. Eltern und Geschwister nicht.</li>
            <li>Ehegatte und zwei Kinder: gesetzlich je 1/3, Pflichtteil je 1/6.</li>
            <li>Nur ein Kind: gesetzlich alles, Pflichtteil 1/2.</li>
            <li>Der Pflichtteil ist ein Geldanspruch gegen die Erben; Schenkungen zu Lebzeiten können angerechnet werden.</li>
          </ul>
          <p className="text-sm text-black/65 mt-4">
            Schenken statt vererben? Der{" "}
            <Link href="/schenkungssteuer-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Schenkungssteuer-Rechner Österreich</Link>{" "}
            zeigt die Kosten einer Übergabe zu Lebzeiten. Für Erbschaften in Deutschland gilt dagegen weiterhin Erbschaftsteuer:{" "}
            <Link href="/erbschaftssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Erbschaftsteuer-Rechner Deutschland</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Erben in Österreich">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: ABGB §§ 732, 735, 736, 744, 745, 748, 757, 759 (Fassung seit 1.1.2017); § 3 Abs. 1 Z 7a und § 7
          Grunderwerbsteuergesetz 1987; § 26a und TP 9 Gerichtsgebührengesetz; BMF „Grunderwerbsteuer – Steuersatz“;
          Parlamentskorrespondenz Nr. 135 vom 25.2.2026. Ohne Notar- und Gerichtskommissärsgebühren. Stand 30.12.2026, Angaben
          ohne Gewähr, keine Rechtsberatung.
        </AtQuellen>
      </div>
    </div>
  );
}
