import Link from "next/link";
import { Table2, ListOrdered, HelpCircle, Bell } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import SchenkungRechnerAT from "./SchenkungRechnerAT";
import { formatEURat as eur } from "@/lib/oesterreich";
import { SCHENKUNG_AT, immobilieSchenken } from "@/lib/schenkungAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * "schenkungssteuer österreich": Österreich hat keine Schenkungssteuer; der
 * Rechner zeigt, was tatsächlich anfällt (GrESt, Eintragungsgebühr,
 * Schenkungsmeldung). Rechenkern lib/schenkungAT.ts (npm run test:schenkung-at).
 */

const PATH = "/schenkungssteuer-rechner-oesterreich";
const TITLE = "Schenkungssteuer Österreich 2027: Rechner für Haus & Geld";
const DESCRIPTION =
  "Keine Schenkungssteuer seit 2008, aber Grunderwerbsteuer (Stufentarif 0,5–3,5 %) und Eintragungsgebühr bei Immobilien sowie die Meldepflicht ab 50.000 €.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "schenkungssteuer österreich",
    "schenkungssteuer österreich 2027",
    "schenkungssteuer rechner österreich",
    "schenkung österreich",
    "wohnung schenken kosten österreich",
    "haus an kinder überschreiben kosten",
    "grunderwerbsteuer schenkung",
    "schenkungsmeldung",
  ],
});

const WERTE = [100_000, 200_000, 250_000, 300_000, 400_000, 500_000, 750_000, 1_000_000];
const ZEILEN = WERTE.map((w) => {
  const f = immobilieSchenken({ grundstueckswert: w, verhaeltnis: "familie" });
  return { w, grest: f.grest, eintragung: f.eintragung, gesamt: f.gesamt, kauf: f.kaufVergleich };
});
const W300 = ZEILEN.find((z) => z.w === 300_000)!;

const FAQS: AtFaq[] = [
  {
    q: "Gibt es in Österreich eine Schenkungssteuer?",
    a: "Nein. Die Schenkungssteuer (und die Erbschaftssteuer) wurde mit 1. August 2008 abgeschafft. Geld, Wertpapiere, Autos oder Schmuck können Sie steuerfrei verschenken. Bei Immobilien fallen aber Grunderwerbsteuer und Eintragungsgebühr an, und größere Schenkungen müssen dem Finanzamt gemeldet werden.",
  },
  {
    q: "Kommt die Schenkungssteuer 2027 zurück?",
    a: "Danach sieht es nicht aus. Ein Gesetz gibt es nicht, und im Regierungsprogramm steht sie nicht. Der Nationalrat hat die Wiedereinführung von Erbschafts- und Schenkungssteuer für hohe Vermögen am 25. Februar 2026 mehrheitlich abgelehnt.",
  },
  {
    q: "Was kostet es, eine Wohnung oder ein Haus an die Kinder zu schenken?",
    a: `Grunderwerbsteuer im Stufentarif vom Grundstückswert: 0,5 % bis 250.000 €, 2 % für die nächsten 150.000 €, darüber 3,5 %. Dazu kommt die Eintragungsgebühr von 1,1 %, in der Familie nur vom dreifachen Einheitswert, höchstens von 30 % des Werts. Bei 300.000 € Grundstückswert sind das ${eur(W300.grest)} Grunderwerbsteuer und höchstens ${eur(W300.eintragung)} Eintragungsgebühr. Beim Kauf wären es rund ${eur0(W300.kauf)}.`,
  },
  {
    q: "Wer gehört zur Familie (Familienkreis)?",
    a: "Ehegatten und eingetragene Partner, Lebensgefährten mit gemeinsamem Hauptwohnsitz, Verwandte und Verschwägerte in gerader Linie (Kinder, Enkel, Eltern, Großeltern, Schwiegerkinder), Stief-, Wahl- und Pflegekinder sowie Geschwister, Nichten und Neffen (§ 26a GGG). Innerhalb dieses Kreises gilt jede Übertragung als unentgeltlich, auch wenn der Beschenkte einen Kredit übernimmt.",
  },
  {
    q: "Ab wann muss eine Schenkung gemeldet werden?",
    a: `Unter Angehörigen, wenn der Wert von derselben Person innerhalb eines Jahres ${eur0(SCHENKUNG_AT.meldegrenzeAngehoerige)} übersteigt; zwischen anderen Personen, wenn innerhalb von fünf Jahren mehr als ${eur0(SCHENKUNG_AT.meldegrenzeAndere)} zusammenkommen (§ 121a BAO). Die Meldung erfolgt binnen drei Monaten über FinanzOnline. Ausgenommen sind Immobilien, Hausrat und übliche Gelegenheitsgeschenke bis ${eur0(SCHENKUNG_AT.gelegenheitsgeschenk)}. Ab 2027 bleiben die Grenzen gleich, gemeldet wird nur noch mit dem amtlichen FinanzOnline-Formular.`,
  },
  {
    q: "Was passiert, wenn ich eine Schenkung nicht melde?",
    a: "Steuer fällt trotzdem keine an. Eine vorsätzlich unterlassene Meldung ist aber eine Finanzordnungswidrigkeit, die mit bis zu 10 % des Werts bestraft werden kann. Außerdem trägt bei späteren Fragen des Finanzamts (etwa zur Herkunft von Geld) der Empfänger die Beweislast.",
  },
  {
    q: "Wie werden mehrere Schenkungen zusammengerechnet?",
    a: "Für die Grunderwerbsteuer werden Immobilien-Schenkungen derselben Person an denselben Empfänger in den letzten fünf Jahren zusammengerechnet, damit der Stufentarif nicht mehrfach genutzt werden kann. Beispiel des Finanzministeriums: 250.000 € im Jahr 2022, 600.000 € im Jahr 2023 an dieselbe Tochter ergibt 2023 eine Grunderwerbsteuer von 18.750 €.",
  },
  {
    q: "Was ist eine gemischte Schenkung?",
    a: "Außerhalb der Familie zählt die Gegenleistung, etwa ein übernommener Kredit oder ein vorbehaltenes Wohnrecht. Bis 30 % des Grundstückswerts bleibt es unentgeltlich (Stufentarif), über 70 % gilt es als Kauf (3,5 %), dazwischen wird aufgeteilt. Für den Schenkenden kann beim entgeltlichen Teil Immobilienertragsteuer (30 %) anfallen.",
  },
  {
    q: "Gibt es noch die Befreiung von der Eintragungsgebühr?",
    a: "Nein. Die befristete Befreiung für den ersten Wohnsitz (bis 500.000 €) galt nur für Anträge bis 30. Juni 2026 und wurde nicht verlängert. Für Schenkungen in der Familie bleibt die günstigere Bemessung vom dreifachen Einheitswert.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Schenkungssteuer" faqs={FAQS} />
      <AtHero crumb="Schenkungssteuer" badge="Österreich · Schenkung 2027" title="Schenkungssteuer-Rechner" accent="Österreich">
        <p>
          Eine Schenkungssteuer gibt es in Österreich nicht mehr. Was trotzdem kostet: Grunderwerbsteuer und Eintragungsgebühr,
          wenn Sie eine Wohnung, ein Haus oder ein Grundstück verschenken. Der Rechner zeigt beides und prüft, ob Sie eine
          Geldschenkung melden müssen.
        </p>
      </AtHero>

      <SchenkungRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "tabelle", label: "Kosten nach Wert" },
            { id: "stufentarif", label: "So funktioniert der Stufentarif" },
            { id: "meldung", label: "Schenkungsmeldung" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="tabelle" eyebrow="Tabelle" eyebrowIcon={Table2} title="Immobilie an Kinder schenken: Kosten nach Grundstückswert">
          <AtTabelle
            kopf={["Grundstückswert", "Grunderwerbsteuer", "Eintragung (max.)", "Summe", "Kauf zum Vergleich"]}
            minWidth={600}
            zeilen={ZEILEN.map((z) => ({ label: eur0(z.w), werte: [z.grest, z.eintragung, z.gesamt, z.kauf], hervorheben: z.w === 300_000 }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Schenkung innerhalb der Familie, ohne Vorschenkungen. Eintragungsgebühr mit der Obergrenze von 30 % des Werts; mit dem
            dreifachen Einheitswert ist sie meist deutlich niedriger. Kauf: 3,5 % Grunderwerbsteuer und 1,1 % Eintragung vom vollen Wert.
          </p>
        </Section>

        <Section id="stufentarif" eyebrow="Grunderwerbsteuer" eyebrowIcon={ListOrdered} title="Der Stufentarif bei Schenkungen">
          <AtTabelle
            kopf={["Teil des Grundstückswerts", "Steuersatz", "Steuer höchstens"]}
            minWidth={460}
            formats={[(v) => `${v.toLocaleString("de-AT")} %`, (v) => (Number.isNaN(v) ? "–" : eur(v))]}
            zeilen={[
              { label: "bis 250.000 €", werte: [0.5, 1250] },
              { label: "250.000 € bis 400.000 €", werte: [2, 3000] },
              { label: "über 400.000 €", werte: [3.5, NaN] },
            ]}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Grundlage ist der Grundstückswert nach der Grundstückswertverordnung (Pauschalwert oder 71,5 % des Immobilienpreisspiegels),
            nicht der Kaufpreis. Ein Gutachten kann einen niedrigeren Wert belegen. Wer die Wohnung kauft statt geschenkt bekommt,
            zahlt 3,5 % ohne Stufen. Auch beim Erben gilt der Stufentarif.
          </p>
        </Section>

        <Section id="meldung" variant="muted" eyebrow="Meldepflicht" eyebrowIcon={Bell} title="Schenkungsmeldung beim Finanzamt">
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-black/75 leading-relaxed">
            <li><strong className="text-[#16181D]">Angehörige:</strong> über {eur0(SCHENKUNG_AT.meldegrenzeAngehoerige)} von derselben Person innerhalb eines Jahres.</li>
            <li><strong className="text-[#16181D]">Andere Personen:</strong> über {eur0(SCHENKUNG_AT.meldegrenzeAndere)} innerhalb von fünf Jahren.</li>
            <li>Gilt für Geld, Sparbücher, Wertpapiere, Firmenanteile, Betriebe, Autos, Schmuck und Kunst. Nicht für Immobilien, Hausrat und Gelegenheitsgeschenke bis {eur0(SCHENKUNG_AT.gelegenheitsgeschenk)}.</li>
            <li>Frist: drei Monate ab der Schenkung, über FinanzOnline. Melden müssen Beschenkte, Schenkende und beteiligte Notare oder Anwälte.</li>
          </ul>
          <p className="text-sm text-black/65 mt-4">
            Verwandt: der{" "}
            <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner Österreich</Link>{" "}
            und, für Schenkungen nach Deutschland, der{" "}
            <Link href="/schenkungssteuer-rechner" className="text-[#E60A1C] font-semibold hover:underline">Schenkungssteuer-Rechner Deutschland</Link>{" "}
            (dort gilt die Steuer weiterhin).
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Schenkung in Österreich">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: § 7 und § 4 Grunderwerbsteuergesetz 1987 (Fassung ab 1.1.2026), Bundesministerium für Finanzen
          „Grunderwerbsteuer – Steuersatz“ (Stand 1.1.2026, inkl. Beispiel zur Zusammenrechnung), § 26a und TP 9
          Gerichtsgebührengesetz, § 121a BAO (auch in der Fassung ab 1.1.2027), Parlamentskorrespondenz Nr. 135 vom 25.2.2026.
          Ohne Notar- und Anwaltskosten. Stand 30.12.2026, Angaben ohne Gewähr, keine Steuerberatung.
        </AtQuellen>
      </div>
    </div>
  );
}
