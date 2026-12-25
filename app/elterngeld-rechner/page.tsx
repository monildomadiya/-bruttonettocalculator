import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Table2 } from "lucide-react";
import ElterngeldRechner from "./ElterngeldRechner";
import { BEISPIEL, bruttoFuerHoechstbetrag, ELTERNGELD_FAQS, ELTERNGELD_REFORM_STAND } from "./elterngeldData";
import { elterngeld, elterngeldNetto } from "@/lib/elterngeld";
import { eur0, eur2 } from "@/lib/ratgeberWerte";
import ToolContent from "@/components/ToolContent";
import Section from "@/components/ui/Section";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";

const PAGE_TITLE = "Elterngeld-Rechner 2027: Höhe, Tabelle & Reform";
const PAGE_DESCRIPTION =
  "Elterngeld 2027 aus dem Brutto berechnen, gerechnet wie bei der Elterngeldstelle. Mit Tabelle nach Steuerklasse und dem Reform-Entwurf (80 % und 50 %).";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    "Elterngeld Rechner",
    "Elterngeld Rechner 2027",
    "Elterngeld 2027",
    "Elterngeld Tabelle",
    "Elterngeld Tabelle 2027",
    "Elterngeld Netto berechnen",
    "Elterngeld 2027 Kürzung",
    "Elterngeld Reform 2027",
    "Elterngeld berechnen",
    "ElterngeldPlus Rechner",
    "Basiselterngeld",
    "wie viel Elterngeld bekomme ich",
    "Elterngeld Höchstbetrag",
    "Elterngeld Einkommensgrenze",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/elterngeld-rechner" },
  openGraph: {
    images: [pageImageUrl("/elterngeld-rechner")],
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: "https://bruttonettocalculator.com/elterngeld-rechner",
    locale: "de_DE",
    type: "website",
  },
};

// Aus denselben Fragen wie im Rechner — Schema und sichtbare FAQ laufen nicht auseinander.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ELTERNGELD_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const VERGLEICH = [
  ["Dauer", "bis 14 Monate (12 + 2)", "bis 14 Monate (4 + 6 + 4)"],
  ["Ersatzrate", "65 bis 67 %, bei wenig Einkommen bis 100 %", "80 % in den ersten 4 Monaten je Elternteil, danach 50 %; unter 1.000 € Netto mehr"],
  ["Mindest- und Höchstbetrag", "300 € und 1.800 €", "330 € und 1.900 €"],
  ["Grundlage", "12 Monate vor der Geburt, ohne Einmalzahlungen", "Kalenderjahr vor der Geburt, mit Weihnachtsgeld und Boni"],
  ["Gleichzeitiger Bezug", "Basiselterngeld nur 1 Monat", "ohne Beschränkung"],
  ["Geschwisterbonus", "10 %, mindestens 75 €", "5 %, mindestens 75 €, dafür bis zum Ende des Bezugs"],
  ["Partnerschaftsbonus", "bis 4 Monate ElterngeldPlus", "entfällt"],
  ["Einkommensgrenze", "175.000 € zu versteuerndes Einkommen", "unverändert"],
  ["Gilt für", "Geburten bis 31. Oktober 2027", "Geburten ab 1. November 2027"],
];

const QUELLEN = [
  { titel: "BEEG, §§ 2 bis 2f", url: "https://www.gesetze-im-internet.de/beeg/__2.html" },
  { titel: "Gesetzentwurf BT-Drs. 21/9748", url: "https://dserver.bundestag.de/btd/21/097/2109748.pdf" },
  { titel: "Stellungnahme des Bundesrates, Drs. 675/26 (Beschluss)", url: "https://www.bundesrat.de/SharedDocs/drucksachen/2026/0601-0700/675-26(B).pdf?__blob=publicationFile&v=1" },
  { titel: "Bundestag: erste Lesung abgesetzt", url: "https://www.bundestag.de/dokumente/textarchiv/2026/kw51-de-elterngeld-1244648" },
];

/** Elterngeld-Tabelle: Steuerklasse I und IV sind gleich, VI bleibt außer Betracht. */
const SPALTEN = [
  { titel: "Klasse I / IV", sk: 1 },
  { titel: "Klasse II", sk: 2 },
  { titel: "Klasse III", sk: 3 },
  { titel: "Klasse V", sk: 5 },
] as const;
const BRUTTO = [1000, 1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000];
const TABELLE = BRUTTO.map((b) => ({
  brutto: b,
  werte: SPALTEN.map(({ sk }) => {
    const netto = elterngeldNetto({ bruttoMonat: b, steuerklasse: sk }).netto;
    return { netto, basis: elterngeld(netto).basis };
  }),
}));
const MAX_AB = SPALTEN.map(({ sk }) => bruttoFuerHoechstbetrag(sk));

/** Summe für einen Elternteil über n Monate: heute und nach dem Entwurf. */
const summe = (n: number) => ({
  heute: BEISPIEL.sk1.basis * n,
  entwurf: BEISPIEL.entwurf.ersteVier * Math.min(4, n) + BEISPIEL.entwurf.weitere * Math.max(0, n - 4),
});
const BEISPIEL_MONATE = [4, 8, 10].map((n) => ({ n, ...summe(n) }));

export default function ElterngeldRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ElterngeldRechner />

      <div className="max-w-6xl mx-auto px-5 pt-6">
        <Section
          id="elterngeld-tabelle"
          variant="card"
          eyebrow="Tabelle"
          eyebrowIcon={Table2}
          title="Elterngeld-Tabelle 2027 nach Brutto und Steuerklasse"
          prose
        >
          <p>
            Basiselterngeld im Monat für Geburten bis 31. Oktober 2027, darunter das Elterngeld-Netto. Gesetzlich versichert, ohne
            Kirchensteuer und ohne Zuschläge. ElterngeldPlus ist halb so hoch.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                  <th scope="col" className="py-3 pr-3">Brutto / Monat</th>
                  {SPALTEN.map((s) => <th key={s.sk} scope="col" className="py-3 px-2 text-right">{s.titel}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {TABELLE.map((z) => (
                  <tr key={z.brutto}>
                    <th scope="row" className="py-2.5 pr-3 font-semibold text-[#16181D] whitespace-nowrap text-left">{eur0(z.brutto)}</th>
                    {z.werte.map((w, i) => (
                      <td key={i} className="py-2.5 px-2 text-right font-mono whitespace-nowrap">
                        <span className="font-bold text-[#16181D]">{eur2(w.basis)}</span>
                        <span className="block text-xs text-black/55">{eur2(w.netto)}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Den Höchstbetrag von 1.800 € gibt es in Klasse I und IV ab etwa {eur0(MAX_AB[0])} brutto, in Klasse III ab {eur0(MAX_AB[2])} und
            in Klasse V erst ab {eur0(MAX_AB[3])}. Bei 3.000 € brutto liegen zwischen Klasse V und III{" "}
            {eur2(BEISPIEL.sk3.basis - BEISPIEL.sk5.basis)} im Monat. Ob sich ein Wechsel lohnt, zeigt der{" "}
            <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">Steuerklassenwechsel-Rechner</Link>.
          </p>
        </Section>

        <Section
          id="elterngeld-2027"
          variant="muted"
          eyebrow="Reform 2027"
          eyebrowIcon={CalendarClock}
          title="Elterngeld-Reform 2027: was der Entwurf ändert"
          prose
        >
          <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 sm:p-5">
            <p className="text-[#16181D]">
              <strong>Stand {ELTERNGELD_REFORM_STAND}: im Bundestag, nicht beschlossen.</strong> Die Tabelle und der Rechner oben gelten
              für alle Kinder, die vor dem 1. November 2027 geboren werden, auch wenn die Reform kommt.
            </p>
          </div>
          <p>
            Das Kabinett hat den Gesetzentwurf am 12. November 2026 beschlossen. Die Kürzung auf zwölf Monate aus dem Sommer ist
            gestrichen, es bleibt bei zusammen 14 Monaten. Neu ist die Staffel: 80 % für die ersten vier Monate jedes Elternteils, 50 %
            für jeden weiteren. Der Bundesrat hat das am 18. Dezember abgelehnt und eine einheitliche Rate verlangt. Die erste Lesung im
            Bundestag war für den 17. Dezember geplant, wurde abgesetzt und ist jetzt für den 14. Januar 2027 vorgesehen.
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-base">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                  <th scope="col" className="py-3 px-2 sm:px-4"> </th>
                  <th scope="col" className="py-3 px-2 sm:px-4">Gilt heute</th>
                  <th scope="col" className="py-3 px-2 sm:px-4">Entwurf 21/9748</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {VERGLEICH.map(([k, heute, entwurf]) => (
                  <tr key={k}>
                    <th scope="row" className="py-3 px-2 sm:px-4 font-semibold text-[#16181D] text-left">{k}</th>
                    <td className="py-3 px-2 sm:px-4">{heute}</td>
                    <td className="py-3 px-2 sm:px-4">{entwurf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Mehr oder weniger Geld? Beispiel mit 3.000 € brutto</h3>
          <p>
            In Steuerklasse I sind es heute {eur2(BEISPIEL.sk1.basis)} in jedem Monat. Nach dem Entwurf wären es{" "}
            {eur2(BEISPIEL.entwurf.ersteVier)} in den ersten vier Monaten und danach {eur2(BEISPIEL.entwurf.weitere)}. Zusammengerechnet
            für einen Elternteil:
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm sm:text-base">
              <thead>
                <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                  <th scope="col" className="py-3 px-2 sm:px-4">Dauer</th>
                  <th scope="col" className="py-3 px-2 sm:px-4 text-right">Heute</th>
                  <th scope="col" className="py-3 px-2 sm:px-4 text-right">Entwurf</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {BEISPIEL_MONATE.map((z) => (
                  <tr key={z.n}>
                    <th scope="row" className="py-3 px-2 sm:px-4 font-semibold text-[#16181D] text-left">{z.n} Monate</th>
                    <td className="py-3 px-2 sm:px-4 text-right font-mono whitespace-nowrap">{eur2(z.heute)}</td>
                    <td className="py-3 px-2 sm:px-4 text-right font-mono whitespace-nowrap">{eur2(z.entwurf)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Bei acht Monaten kommt gleich viel heraus. Wer kürzer aussetzt, hätte mehr, wer länger bleibt, weniger. Das gilt für ein
            Elterngeld-Netto zwischen 1.240 und 2.375 €.
          </p>
          <p className="text-xs text-black/60">
            Quellen:{" "}
            {QUELLEN.map((q, i) => (
              <span key={q.url}>
                {i > 0 && ", "}
                <a href={q.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-[#E60A1C]">{q.titel}</a>
              </span>
            ))}
            .
          </p>
        </Section>
      </div>

      <ToolContent config={TOOL_CONTENT["/elterngeld-rechner"]} />
    </>
  );
}
