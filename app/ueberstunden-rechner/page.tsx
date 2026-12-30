import type { Metadata } from "next";
import Link from "next/link";
import UeberstundenRechner from "./UeberstundenRechner";
import { Tabelle } from "@/components/ToolKit";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR } from "@/lib/seitenjahr";
import { calculateNetto, formatEUR } from "@/lib/taxCalculator";

export const metadata: Metadata = {
  title: "Überstunden auszahlen Rechner 2027: Was bleibt netto?",
  description:
    "Überstunden-Rechner 2027: Wie viel von ausgezahlten Überstunden netto bleibt — inklusive steuerfreier Zuschläge für Nacht-, Sonntags- und Feiertagsarbeit.",
  keywords: [
    "Überstunden auszahlen Rechner",
    "Überstunden Rechner netto",
    "Überstunden auszahlen Steuern",
    "Überstunden versteuern",
    "Überstunden auszahlen Rechner Steuerklasse 1",
    "Nachtzuschlag steuerfrei",
    "Sonntagszuschlag steuerfrei",
    "Feiertagszuschlag berechnen",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/ueberstunden-rechner" },
  openGraph: {
    images: [pageImageUrl("/ueberstunden-rechner")],
    title: "Überstunden auszahlen: Netto-Rechner 2027",
    description: "Was von ausgezahlten Überstunden netto bleibt, inklusive steuerfreier Zuschläge nach § 3b EStG.",
    url: "https://bruttonettocalculator.com/ueberstunden-rechner",
    locale: "de_DE",
    type: "website",
  },
};

const STUNDEN_MONAT = (40 * 52) / 12;
const stundenlohn = (brutto: number) => brutto / STUNDEN_MONAT;

/** Netto je ausgezahlter Überstunde ohne Zuschlag: 10 Stunden mehr im Monat, geteilt durch 10. */
function nettoJeStunde(brutto: number, sk: 1 | 3 | 4 | 5): number {
  const n = (b: number) =>
    calculateNetto({
      bruttoMonat: b, jahr: SEITENJAHR, steuerklasse: sk, verheiratet: sk !== 1, kinderlosUeber23: sk === 1, kirche: false,
    }).nettoMonat;
  return (n(brutto + 10 * stundenlohn(brutto)) - n(brutto)) / 10;
}

const BRUTTOS = [2500, 3000, 3500, 4000, 4500, 5000, 6000];

/** Eine Liste für die sichtbaren FAQ und das FAQPage-Schema. */
const faqs = [
  {
    q: "Wie werden ausgezahlte Überstunden versteuert?",
    a: "Ausgezahlte Überstunden sind normaler laufender Arbeitslohn. Sie werden zusammen mit dem Monatsgehalt versteuert und voll verbeitragt — es gibt keine Sonderregel und keinen ermäßigten Steuersatz. Weil das Monatsbrutto dadurch steigt, greift auf den zusätzlichen Betrag Ihr Grenzsteuersatz. Genau deshalb bleibt von der Auszahlung oft weniger übrig als erwartet.",
  },
  {
    q: "Sind Überstunden steuerfrei?",
    a: "Die Überstunde selbst nie. Steuerfrei sein können nur Zuschläge für Nacht-, Sonntags- und Feiertagsarbeit nach § 3b EStG — und auch nur bis zu bestimmten Prozentsätzen des Grundlohns. Wer also nachts oder sonntags Überstunden macht, bekommt den Grundlohn versteuert und den Zuschlag in den Grenzen des § 3b steuerfrei.",
  },
  {
    q: "Wie hoch sind die steuerfreien Zuschläge?",
    a: "25 % für Nachtarbeit zwischen 20 und 6 Uhr, 40 % für Nachtarbeit zwischen 0 und 4 Uhr bei vor Mitternacht begonnener Arbeit, 50 % für Sonntagsarbeit, 125 % für gesetzliche Feiertage und 150 % für den 24.12. ab 14 Uhr, den 25. und 26.12. sowie den 1. Mai. Maßgeblich ist jeweils der Grundlohn pro Stunde.",
  },
  {
    q: "Gibt es eine Obergrenze für steuerfreie Zuschläge?",
    a: "Ja, gleich zwei. Steuerfrei bleiben Zuschläge nur, soweit der Grundlohn 50 € pro Stunde nicht übersteigt (§ 3b Abs. 2 EStG). Beitragsfrei in der Sozialversicherung sind sie sogar nur bis zu einem Grundlohn von 25 € pro Stunde. Wer mehr verdient, zahlt auf den übersteigenden Teil Beiträge, obwohl der Zuschlag steuerfrei bleibt.",
  },
  {
    q: "Ist Auszahlung oder Freizeitausgleich günstiger?",
    a: "Rein finanziell fast immer der Freizeitausgleich. Bei der Auszahlung gehen je nach Steuerklasse rund 30 bis 45 Prozent an Steuern und Sozialabgaben ab. Beim Freizeitausgleich bekommen Sie die Zeit ungekürzt zurück — steuerlich passiert nichts, weil kein zusätzlicher Arbeitslohn entsteht.",
  },
  {
    q: "Muss mein Arbeitgeber Überstunden auszahlen?",
    a: "Nicht automatisch. Ob Überstunden ausgezahlt oder in Freizeit ausgeglichen werden, richtet sich nach Arbeitsvertrag, Betriebsvereinbarung oder Tarifvertrag. Pauschalklauseln wie „mit dem Gehalt sind alle Überstunden abgegolten“ sind bei normalen Gehältern häufig unwirksam — bei Besserverdienern über der Beitragsbemessungsgrenze hat die Rechtsprechung sie dagegen teilweise akzeptiert.",
  },
  {
    q: "Wie viel ist eine Überstunde netto wert?",
    a: `Bei 3.500 € brutto und 40 Stunden pro Woche liegt der Stundenlohn bei ${formatEUR(stundenlohn(3500))}. Von einer ausgezahlten Überstunde bleiben in Steuerklasse I ${formatEUR(nettoJeStunde(3500, 1))} netto, in Klasse III ${formatEUR(nettoJeStunde(3500, 3))} und in Klasse V ${formatEUR(nettoJeStunde(3500, 5))}.`,
  },
  {
    q: "Sind Überstundenzuschläge 2027 steuerfrei?",
    a: "Nein. Die im Koalitionsvertrag angekündigte Steuerfreiheit für Mehrarbeitszuschläge ist nicht umgesetzt, auch der Entwurf zur Steuerreform 2027 enthält sie nicht (Stand 30. Dezember 2026). Steuerfrei bleiben nur Zuschläge für Nacht-, Sonntags- und Feiertagsarbeit.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

function Content() {
  return (
    <div className="max-w-6xl mx-auto px-5">
      <section className="py-6" aria-labelledby="ue-kurzantwort">
        <div className="bg-[#FFFFFF] border-l-4 border-[#E60A1C] rounded-2xl p-6 sm:p-7 shadow-sm">
          <h2 id="ue-kurzantwort" className="text-lg sm:text-xl font-extrabold text-[#16181D] mb-2">
            Kurzantwort
          </h2>
          <p className="text-black/75 text-sm sm:text-base leading-relaxed">
            Ausgezahlte Überstunden sind <strong className="text-[#16181D]">normaler Arbeitslohn</strong> —
            sie werden mit dem Monatsgehalt zusammen versteuert und voll verbeitragt. Einen ermäßigten
            Steuersatz gibt es nicht. Je nach Steuerklasse bleiben typischerweise{" "}
            <strong className="text-[#16181D]">55 bis 70 Prozent</strong> netto übrig. Steuerfrei sind
            ausschließlich <strong className="text-[#16181D]">Zuschläge</strong> für Nacht-, Sonntags- und
            Feiertagsarbeit nach § 3b EStG — und auch die nur bis zu einem Grundlohn von 50 € pro Stunde.
          </p>
        </div>
      </section>

      <section className="py-6 text-black/75 text-sm sm:text-base leading-relaxed space-y-4" aria-labelledby="ue-tabelle">
        <h2 id="ue-tabelle" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
          Überstunden netto: Tabelle nach Gehalt und Steuerklasse
        </h2>
        <p>
          So viel bleibt 2027 von einer ausgezahlten Überstunde ohne Zuschlag. Gerechnet mit 40 Wochenstunden und zehn
          Überstunden im Monat, Klasse I kinderlos, III und V mit Kind, ohne Kirchensteuer.
        </p>
        <Tabelle
          minBreite={620}
          kopf={["Brutto / Monat", "Stundenlohn", "Netto Klasse I", "Netto Klasse III", "Netto Klasse V"]}
          zeilen={BRUTTOS.map((b) => [
            formatEUR(b), formatEUR(stundenlohn(b)), formatEUR(nettoJeStunde(b, 1)), formatEUR(nettoJeStunde(b, 3)), formatEUR(nettoJeStunde(b, 5)),
          ])}
        />
        <h3 className="text-lg sm:text-xl font-bold text-[#16181D] pt-2">10, 20 oder 40 Überstunden auf einmal auszahlen</h3>
        <p>
          Viele Stunden in einem Monat drücken den Betrag je Stunde nur leicht, weil der Steuersatz auf das Monatsgehalt steigt.
          Über das Jahr gleicht die Steuererklärung das wieder aus. Beispiel: Steuerklasse I, kinderlos.
        </p>
        <Tabelle
          minBreite={560}
          kopf={["Brutto / Monat", "10 Stunden", "20 Stunden", "40 Stunden"]}
          zeilen={[2500, 3500, 4500].map((b) => {
            const n = (x: number) =>
              calculateNetto({ bruttoMonat: x, jahr: SEITENJAHR, steuerklasse: 1, verheiratet: false, kinderlosUeber23: true, kirche: false }).nettoMonat;
            return [formatEUR(b), ...[10, 20, 40].map((h) => formatEUR(n(b + h * stundenlohn(b)) - n(b)))];
          })}
        />
      </section>

      <section
        className="py-6 text-black/75 text-sm sm:text-base leading-relaxed space-y-4"
        aria-labelledby="ue-zuschlaege"
      >
        <h2 id="ue-zuschlaege" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
          Die steuerfreien Zuschläge nach § 3b EStG
        </h2>
        <p>
          Hier liegt der einzige echte Steuervorteil bei Überstunden — und er wird oft übersehen. Nicht die
          Überstunde ist begünstigt, sondern der <strong className="text-[#16181D]">Zuschlag</strong>, der
          für ungünstige Arbeitszeiten obendrauf gezahlt wird.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-4 px-5">Arbeitszeit</th>
                <th className="py-4 px-5 text-right">Steuerfrei bis</th>
                <th className="py-4 px-5">Hinweis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              <tr className="hover:bg-black/[0.03] transition-colors">
                <td className="py-4 px-5 font-bold text-[#16181D]">Nacht 20–6 Uhr</td>
                <td className="py-4 px-5 text-right font-mono font-bold text-emerald-600">25 %</td>
                <td className="py-4 px-5 text-black/65">Grundsatz für Nachtarbeit</td>
              </tr>
              <tr className="hover:bg-black/[0.03] transition-colors">
                <td className="py-4 px-5 font-bold text-[#16181D]">Nacht 0–4 Uhr</td>
                <td className="py-4 px-5 text-right font-mono font-bold text-emerald-600">40 %</td>
                <td className="py-4 px-5 text-black/65">nur wenn die Arbeit vor 0 Uhr begann</td>
              </tr>
              <tr className="hover:bg-black/[0.03] transition-colors">
                <td className="py-4 px-5 font-bold text-[#16181D]">Sonntag</td>
                <td className="py-4 px-5 text-right font-mono font-bold text-emerald-600">50 %</td>
                <td className="py-4 px-5 text-black/65">0–24 Uhr</td>
              </tr>
              <tr className="hover:bg-black/[0.03] transition-colors">
                <td className="py-4 px-5 font-bold text-[#16181D]">Gesetzlicher Feiertag</td>
                <td className="py-4 px-5 text-right font-mono font-bold text-emerald-600">125 %</td>
                <td className="py-4 px-5 text-black/65">am Ort der Arbeitsstätte</td>
              </tr>
              <tr className="hover:bg-black/[0.03] transition-colors">
                <td className="py-4 px-5 font-bold text-[#16181D]">24.12. ab 14 Uhr, 25./26.12., 1.5.</td>
                <td className="py-4 px-5 text-right font-mono font-bold text-emerald-600">150 %</td>
                <td className="py-4 px-5 text-black/65">höchster Satz</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-black/50">
          Die Prozentsätze beziehen sich auf den Grundlohn pro Stunde. Zahlt der Arbeitgeber mehr, ist nur
          der übersteigende Teil steuerpflichtig.
        </p>

        <h3 className="text-lg sm:text-xl font-bold text-[#16181D] pt-2">Zwei Grenzen, die verwechselt werden</h3>
        <p>
          Für die <strong className="text-[#16181D]">Steuerfreiheit</strong> gilt eine Obergrenze von 50 €
          Grundlohn pro Stunde. Für die <strong className="text-[#16181D]">Beitragsfreiheit</strong> in der
          Sozialversicherung liegt sie deutlich niedriger bei 25 €. Wer 40 € Grundlohn hat, bekommt seinen
          Zuschlag also steuerfrei, zahlt darauf aber Sozialabgaben. Der Rechner oben berücksichtigt beide
          Grenzen getrennt. Für einen ganzen Schichtplan mit Nacht-, Sonntags- und Feiertagsstunden zugleich gibt es den{" "}
          <Link href="/zuschlaege-rechner" className="text-[#E60A1C] font-semibold hover:underline">Zuschläge-Rechner</Link>.
        </p>
      </section>

      <section
        className="py-6 text-black/75 text-sm sm:text-base leading-relaxed space-y-4"
        aria-labelledby="ue-freizeit"
      >
        <h2 id="ue-freizeit" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
          Auszahlen oder abfeiern?
        </h2>
        <p>
          Rein rechnerisch gewinnt fast immer der <strong className="text-[#16181D]">Freizeitausgleich</strong>.
          Der Grund ist einfach: Eine ausgezahlte Überstunde wird mit Ihrem Grenzsteuersatz belastet, eine
          abgefeierte gar nicht. Bei 3.500 € Brutto in Steuerklasse I kommen von einer Überstunde rund
          zwei Drittel an — die andere Stunde bekämen Sie vollständig als freie Zeit zurück.
        </p>
        <p>
          Für die Auszahlung sprechen trotzdem gute Gründe: laufende Anschaffungen, ein Arbeitgeber, der
          Freizeitausgleich praktisch nicht zulässt, oder ein drohender Verfall der Stunden zum Jahresende.
          Prüfen Sie in dem Fall Ihren Arbeitsvertrag auf Verfallklauseln — viele Regelungen lassen
          Überstunden nach drei bis zwölf Monaten verfallen.
        </p>
      </section>

      <section
        className="py-6 text-black/75 text-sm sm:text-base leading-relaxed space-y-3"
        aria-labelledby="ue-links"
      >
        <h2 id="ue-links" className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Passende Rechner</h2>
        <p>
          Ihren Stundenlohn und den Netto-Wert einer Arbeitsstunde ermitteln Sie mit dem{" "}
          <Link href="/stundenlohn-rechner" className="text-[#E60A1C] font-semibold hover:underline">
            Stundenlohnrechner
          </Link>
          . Wie sich eine dauerhafte Gehaltserhöhung statt Überstunden auswirkt, zeigt der{" "}
          <Link href="/gehaltserhoehung-rechner" className="text-[#E60A1C] font-semibold hover:underline">
            Gehaltserhöhungs-Rechner
          </Link>
          . Einmalzahlungen wie Boni werden dagegen anders besteuert — dafür gibt es den{" "}
          <Link href="/bonus-steuerrechner" className="text-[#E60A1C] font-semibold hover:underline">
            Bonus-Steuerrechner
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export default function UeberstundenRechnerPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <UeberstundenRechner content={<Content />} faqs={faqs} />
    </>
  );
}
