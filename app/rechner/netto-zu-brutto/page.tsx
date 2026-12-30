import type { Metadata } from "next";
import { ArrowRightLeft, Sparkles, ListChecks, ChevronDown } from "lucide-react";
import Link from "next/link";
import ReverseCalculator from "@/components/ReverseCalculator";
import { formatEUR } from "@/lib/taxCalculator";
import { getNettoInBruttoAmounts } from "@/data/wage-stats";
import { solveNetto } from "../[betrag]/NettoInBruttoPage";
import { pageImageUrl } from "@/lib/pageImage";
import { SEITENJAHR as J } from "@/lib/seitenjahr";
import { NETTO_2027 } from "@/lib/config2027";
import { eur0 } from "@/lib/ratgeberWerte";
import { Tabelle } from "@/components/ToolKit";
import type { Steuerklasse } from "@/lib/taxCalculator";

// GSC 25.11.–22.12.2026: „netto brutto rechner 2027“ 2.160 Impressionen, Position 8,5.
const TITLE = `Netto-Brutto-Rechner ${J}: Wunsch-Netto in Brutto umrechnen`;

export const metadata: Metadata = {
  title: TITLE,
  description: `Netto-Brutto-Rechner ${J}: Für 2.500 € netto brauchen Sie ${eur0(solveNetto(2500).bruttoMonat)} brutto, für 3.000 € netto ${eur0(solveNetto(3000).bruttoMonat)} (Steuerklasse I). Wunsch-Netto eingeben, Brutto ablesen.`,
  keywords: [
    "netto brutto rechner 2027",
    "netto zu brutto rechner",
    "netto in brutto umrechnen",
    "gewünschtes netto berechnen",
    "gehaltsverhandlung brutto berechnen",
    "wunschgehalt netto in brutto",
  ],
  alternates: { canonical: "https://bruttonettocalculator.com/rechner/netto-zu-brutto" },
  openGraph: {
    title: TITLE,
    description: "Wunsch-Netto in das nötige Bruttogehalt umrechnen, für 2027 und 2026.",
    url: "https://bruttonettocalculator.com/rechner/netto-zu-brutto",
    locale: "de_DE",
    type: "website",
    images: [{ url: pageImageUrl("/rechner/netto-zu-brutto"), width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: "Wunsch-Netto in das nötige Bruttogehalt umrechnen.",
    images: [pageImageUrl("/rechner/netto-zu-brutto")],
  },
};

const KLASSEN: Steuerklasse[] = [1, 2, 3, 4, 5, 6];

const faqs = [
  {
    q: "Wie viel brutto sind 2.500 € netto?",
    a: `Ab Januar ${J} brauchen Sie in Steuerklasse I ${eur0(solveNetto(2500).bruttoMonat)} brutto im Monat, in Klasse III ${eur0(solveNetto(2500, { steuerklasse: 3 }).bruttoMonat)} und in Klasse V ${eur0(solveNetto(2500, { steuerklasse: 5 }).bruttoMonat)}. Mit 9 % Kirchensteuer sind es in Klasse I ${eur0(solveNetto(2500, { kirche: true }).bruttoMonat)}.`,
  },
  {
    q: "Wie viel mehr Brutto brauche ich für 100 € mehr Netto?",
    a: `Ausgehend von 2.500 € netto sind es in Steuerklasse I ${eur0(solveNetto(2600).bruttoMonat - solveNetto(2500).bruttoMonat)} brutto mehr im Monat, ausgehend von 3.500 € netto ${eur0(solveNetto(3600).bruttoMonat - solveNetto(3500).bruttoMonat)}. In Gehaltsverhandlungen sollten Sie deshalb immer eine Bruttozahl nennen.`,
  },
  {
    q: "Warum lässt sich Netto nicht einfach direkt in Brutto zurückrechnen?",
    a: "Weil Lohnsteuer und Sozialabgaben nicht linear vom Brutto abhängen — der Steuertarif nach § 32a EStG ist progressiv, und einige Abgaben entfallen oberhalb der Beitragsbemessungsgrenzen. Es gibt also keine einfache Umkehrformel; das benötigte Brutto muss iterativ ermittelt werden, indem verschiedene Bruttowerte durchgerechnet werden, bis das gewünschte Netto erreicht ist.",
  },
  {
    q: "Wie nutze ich den Rechner für eine Gehaltsverhandlung?",
    a: "Geben Sie Ihr gewünschtes monatliches Nettogehalt ein, z. B. 2.800 €, und wählen Sie Ihre Steuerklasse und Ihr Steuerjahr. Der Rechner ermittelt automatisch das dafür benötigte Bruttogehalt — genau die Zahl, die Sie im Gespräch mit dem Arbeitgeber nennen sollten.",
  },
  {
    q: "Ändert sich das benötigte Brutto, wenn ich die Steuerklasse wechsle?",
    a: "Ja, teils erheblich. Wer z. B. von Steuerklasse I in Steuerklasse III wechselt, benötigt für dasselbe Nettogehalt ein niedrigeres Brutto, da in Steuerklasse III weniger Lohnsteuer vorab einbehalten wird. Für Verheiratete lohnt sich daher immer ein Vergleich beider Steuerklassen-Kombinationen (III/V oder IV/IV).",
  },
  {
    q: "Ist der Rechner auch für Freelancer oder bei Stundensatz-Verhandlungen nützlich?",
    a: "Ja, indem Sie Ihr gewünschtes monatliches Netto in ein erforderliches Brutto umrechnen, erhalten Sie eine solide Orientierung für Honorar- oder Gehaltsverhandlungen. Beachten Sie aber, dass Selbstständige keine Arbeitgeberanteile zur Sozialversicherung erhalten und ihre Beiträge in der Regel vollständig selbst tragen.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function NettoZuBruttoPage() {
  return (
    <section className="w-full max-w-6xl mx-auto px-5 pt-6 sm:pt-20 pb-10 min-h-[80vh]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="mb-6 sm:mb-14">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-4">
          <ArrowRightLeft size={14} /> Umkehrberechnung
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-[#16181D] mb-3 sm:mb-4 tracking-tight">
          Netto-Brutto-<span className="text-gradient-accent">Rechner</span> {J}
        </h1>
        <p className="text-base sm:text-xl text-black/80 w-full max-w-6xl leading-relaxed">
          Welches Brutto brauchen Sie für Ihr Wunsch-Netto? Für 2.500 € netto sind es ab Januar {J} in
          Steuerklasse I {eur0(solveNetto(2500).bruttoMonat)} brutto im Monat. Geben Sie Ihren Betrag ein, der
          Rechner findet das passende Bruttogehalt.
        </p>
      </div>

      <div className="w-full max-w-6xl mx-auto mb-10">
        <ReverseCalculator />
      </div>

      <div className="w-full max-w-6xl mx-auto bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-6 sm:p-8 flex items-start gap-4 text-sm sm:text-base text-black/80 leading-relaxed shadow-lg mb-16">
        <Sparkles size={22} className="text-[#E60A1C] flex-shrink-0 mt-0.5" />
        <p>
          <strong className="text-[#16181D] font-bold">Pro-Tipp für Verhandlungen:</strong> Aufgrund des progressiven Steuertarifs nach § 32a EStG
          und der Beitragsbemessungsgrenzen steigt das nötige Brutto überproportional zum Wunsch-Netto.
          Vergleichen Sie oben verschiedene Steuerklassen — schon der Wechsel von Klasse I zu III kann das
          benötigte Bruttogehalt für dasselbe Netto deutlich senken.
        </p>
      </div>

      {/* Netto → Brutto table: every curated amount, solved by the engine.
          Doubles as the crawl path into the /rechner/<n>-euro-netto-in-brutto pages. */}
      <div className="w-full max-w-6xl mx-auto mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          Netto-in-Brutto-Tabelle {J}
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6">
          Benötigtes Monatsbrutto für ein gewünschtes Netto — Steuerklasse I und III, ohne Kirchensteuer, kinderlos ab 23.{" "}
          {NETTO_2027.satz}
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[480px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3.5 px-5">Netto / Monat</th>
                <th className="py-3.5 px-5 text-right text-[#16181D] font-bold">Brutto Steuerklasse I</th>
                <th className="py-3.5 px-5 text-right">Brutto Steuerklasse III</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {getNettoInBruttoAmounts().map((n) => (
                <tr key={n} className="hover:bg-black/[0.03]">
                  <td className="py-3 px-5">
                    <Link href={`/rechner/${n}-euro-netto-in-brutto`} className="font-semibold text-[#16181D] hover:text-[#E60A1C] underline-offset-2 hover:underline">
                      {new Intl.NumberFormat("de-DE").format(n)} € netto
                    </Link>
                  </td>
                  <td className="py-3 px-5 text-right font-mono font-bold">{formatEUR(solveNetto(n).bruttoMonat)}</td>
                  <td className="py-3 px-5 text-right font-mono text-black/75">{formatEUR(solveNetto(n, { steuerklasse: 3 }).bruttoMonat)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="w-full max-w-6xl mx-auto mb-16" id="steuerklassen">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          Nötiges Brutto in allen Steuerklassen
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6">
          Monatsbrutto auf volle Euro, ohne Kirchensteuer. Klasse II mit Kind, alle anderen kinderlos ab 23.
        </p>
        <Tabelle
          minBreite={760}
          kopf={["Wunsch-Netto", "I", "II", "III", "IV", "V", "VI"]}
          zeilen={[1500, 2000, 2500, 3000, 3500, 4000].map((n) => [
            eur0(n),
            ...KLASSEN.map((sk) => eur0(solveNetto(n, { steuerklasse: sk }).bruttoMonat)),
          ])}
        />
      </div>

      <div className="w-full max-w-6xl mx-auto mb-16" id="vergleich">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          Was {J} für dasselbe Netto nötig ist
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6">
          Kinderlose brauchen {J} etwas mehr Brutto, weil der Pflegezuschlag von 0,6 auf 0,9 % steigt. Bei hohen Gehältern kommen
          die höheren Beitragsbemessungsgrenzen dazu. Steuerklasse I, ohne Kirchensteuer.
        </p>
        <Tabelle
          minBreite={620}
          kopf={["Wunsch-Netto", `Brutto ${J}`, "Brutto 2026", "Unterschied", `Jahresbrutto ${J}`]}
          zeilen={[2000, 2500, 3000, 3500, 4000, 4500].map((n) => {
            const neu = Math.round(solveNetto(n).bruttoMonat);
            const alt = Math.round(solveNetto(n, { jahr: 2026 }).bruttoMonat);
            return [eur0(n), eur0(neu), eur0(alt), `+${eur0(neu - alt)}`, eur0(neu * 12)];
          })}
        />
      </div>

      {/* Erklärung: So funktioniert die Rückrechnung */}
      <div className="w-full max-w-6xl mx-auto mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6 flex items-center gap-2">
          <ListChecks size={24} className="text-[#E60A1C]" />
          Warum die Rückrechnung nicht mit einer einfachen Formel funktioniert
        </h2>
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 space-y-4 text-black/80 text-base sm:text-lg leading-relaxed">
          <p>
            Bei der klassischen Brutto-zu-Netto-Rechnung ist der Rechenweg klar vorgegeben: erst
            Sozialabgaben, dann Lohnsteuer. Bei der umgekehrten Richtung — Sie kennen nur Ihr
            Wunsch-Netto und suchen das dafür nötige Brutto — gibt es keine geschlossene Formel,
            weil die Steuerlast selbst vom gesuchten Bruttobetrag abhängt.
          </p>
          <p>
            Deshalb arbeitet dieser Rechner mit einem iterativen Verfahren: Er testet im Hintergrund
            automatisch verschiedene Bruttowerte durch, berechnet für jeden das resultierende Netto und
            nähert sich so schrittweise an Ihren Zielbetrag an, bis er das niedrigste passende
            Bruttogehalt gefunden hat.
          </p>
          <p>
            Für Sie als Verhandlungspartner bedeutet das: Je höher Ihr Wunsch-Netto, desto
            überproportional stärker muss das Brutto steigen, um die zusätzliche Steuerprogression
            auszugleichen. Ein realistisches Gefühl für diesen Effekt bekommen Sie, indem Sie oben
            verschiedene Wunsch-Netto-Beträge und Steuerklassen vergleichen.
          </p>
        </div>
      </div>

      {/* FAQ */}
      <div className="w-full max-w-6xl mx-auto pb-10">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zur Netto-Brutto-Rückrechnung
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
