import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, HeartHandshake, HelpCircle, Landmark, Table2, BookOpen, Gavel } from "lucide-react";
import EinkommensteuerRechner2027 from "./EinkommensteuerRechner2027";
import Section from "@/components/ui/Section";
import AccordionFaq from "@/components/AccordionFaq";
import { ENTWURF, GRUNDFREIBETRAG } from "@/lib/taxCalculator";
import { LEGISLATION_STATUS } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { bruttoReihe, einkommensteuerVergleich, eurDe, eurDeSigned } from "@/lib/vergleich2027";
import { pageImageUrl } from "@/lib/pageImage";

/*
 * Einkommensteuer-Rechner 2027 — Ziel: „einkommensteuer 2027 rechner“ (Pos. 7,4;
 * bisher rankte dafür die Steuerreform-Seite mit falscher Suchintention),
 * „einkommensteuerrechner 2027“, „einkommensteuerreform 2027 rechner“.
 * Seit Dezember 2026 kommt der meiste Verkehr über „splittingtabelle 2027“
 * (1.203 Impressionen, Pos. 6,6) und „grundtabelle 2027“ (317): Splitting zuerst.
 * Alle Werte aus den § 32a-Funktionen der Engine (lib/vergleich2027.ts).
 */

const PATH = "/einkommensteuer-rechner-2027";
const CANONICAL = `https://bruttonettocalculator.com${PATH}`;
const STAND = pageStand(PATH);
const TITLE = "Einkommensteuer 2027: Rechner, Grund- & Splittingtabelle";
const DESCRIPTION =
  "Splittingtabelle und Grundtabelle 2027: Einkommensteuer bis 300.000 € nach geltendem Tarif und nach dem Reformentwurf, dazu Rechner und Splittingvorteil.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "einkommensteuer 2027 rechner",
    "einkommensteuerrechner 2027",
    "einkommensteuerreform 2027 rechner",
    "einkommensteuer 2027",
    "einkommensteuertabelle 2027",
    "splittingtabelle 2027",
    "grundtabelle 2027",
    "einkommensteuer tabelle 2027",
    "grundfreibetrag 2027",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    locale: "de_DE",
    siteName: "BruttoNettoCalculator.com",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

/** Tabellen: bis 150.000 € in 5.000-€-Schritten, darüber gröber. */
const GRUND_ZEILEN = [...bruttoReihe(15000, 150000, 5000), 200000, 250000, 300000];
const SPLITTING_ZEILEN = [...bruttoReihe(20000, 150000, 5000), ...bruttoReihe(160000, 300000, 20000)];
function tabelle(splitting: boolean) {
  return (splitting ? SPLITTING_ZEILEN : GRUND_ZEILEN).map((zve) => {
    const [a, b, c] = einkommensteuerVergleich(zve, splitting);
    return { zve, e26: a.est, e27: b.est, e28: c.est };
  });
}

/** Geltender Tarif (2026, gilt bis zu einem Beschluss auch 2027). */
const estGilt = (zve: number, splitting: boolean) => einkommensteuerVergleich(zve, splitting)[0].est;
const estEntwurf27 = (zve: number, splitting: boolean) => einkommensteuerVergleich(zve, splitting)[1].est;

/** Splittingvorteil: zwei Einzelveranlagungen minus Zusammenveranlagung. */
const VERTEILUNGEN = [100, 75, 60, 50] as const;
const SPLITTINGVORTEIL = [40000, 60000, 80000, 100000, 120000, 150000, 200000].map((zve) => ({
  zve,
  steuer: estGilt(zve, true),
  vorteil: VERTEILUNGEN.map((p) => {
    const a = Math.round((zve * p) / 100);
    return estGilt(a, false) + estGilt(zve - a, false) - estGilt(zve, true);
  }),
}));

const FAQS = [
  {
    q: "Gibt es schon eine amtliche Splittingtabelle 2027?",
    a: `Nein. Die Einkommensteuerreform 2027 ist noch nicht beschlossen. Bis dahin gilt der Tarif 2026 weiter, auch für Einkommen aus 2027. Bei 80.000 € gemeinsamem zu versteuerndem Einkommen sind das ${eurDe(estGilt(80000, true))} Einkommensteuer. Nach dem Entwurf wären es ${eurDe(estEntwurf27(80000, true))}.`,
  },
  {
    q: "Was ist der Unterschied zwischen Grundtabelle und Splittingtabelle?",
    a: `Die Grundtabelle gilt für Ledige, Geschiedene und einzeln veranlagte Ehepaare. Die Splittingtabelle gilt bei Zusammenveranlagung: Das gemeinsame Einkommen wird halbiert, die Steuer für die Hälfte berechnet und verdoppelt. Bei 60.000 € zahlt ein Lediger ${eurDe(estGilt(60000, false))}, ein Ehepaar ${eurDe(estGilt(60000, true))}.`,
  },
  {
    q: "Wie viel Steuern zahlt ein Ehepaar 2027 bei 100.000 €?",
    a: `Bei 100.000 € gemeinsamem zu versteuerndem Einkommen sind es nach geltendem Tarif ${eurDe(estGilt(100000, true))} im Jahr, nach dem Reformentwurf ${eurDe(estEntwurf27(100000, true))}. Soli fällt in beiden Fällen nicht an, Kirchensteuer käme mit 8 oder 9 % dazu.`,
  },
  {
    q: "Ändert die Steuerklasse etwas an der Splittingtabelle?",
    a: "Nein. Die Steuerklassen III/V oder IV/IV bestimmen nur, wie viel Lohnsteuer jeden Monat einbehalten wird. Mit der Steuererklärung rechnet das Finanzamt für zusammen veranlagte Paare immer nach dem Splittingtarif ab. Zu viel gezahlte Lohnsteuer kommt dann zurück.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${CANONICAL}#app`,
      name: "Einkommensteuer-Rechner 2027",
      url: CANONICAL,
      description: DESCRIPTION,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      inLanguage: "de-DE",
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
      dateModified: STAND.iso,
      isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
      publisher: { "@id": "https://bruttonettocalculator.com/#organization" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${CANONICAL}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
        { "@type": "ListItem", position: 2, name: "Einkommensteuer-Rechner 2027", item: CANONICAL },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${CANONICAL}#faq`,
      mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};

function EStTabelle({ splitting }: { splitting: boolean }) {
  const zeilen = tabelle(splitting);
  const name = splitting ? "Splittingtabelle" : "Grundtabelle";
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[640px]">
        <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
          {name} 2027: geltender Tarif und Reformentwurf ({splitting ? "zusammen veranlagt" : "einzeln veranlagt"})
        </caption>
        <thead>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-[11px] font-mono uppercase tracking-wider text-black/70">
            <th scope="col" className="py-2.5 px-3">{splitting ? "Gemeinsames zvE" : "zvE / Jahr"}</th>
            <th scope="col" className="py-2.5 px-3 text-right">Gilt jetzt (Tarif 2026)</th>
            <th scope="col" className="py-2.5 px-3 text-right">Entwurf 2027</th>
            <th scope="col" className="py-2.5 px-3 text-right">Entwurf 2028</th>
            <th scope="col" className="py-2.5 px-3 text-right border-l border-black/10">Entwurf 2027 minus jetzt</th>
            <th scope="col" className="py-2.5 px-3 text-right">Entwurf 2028 minus jetzt</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10 tabular-nums">
          {zeilen.map((z) => (
            <tr key={z.zve}>
              <th scope="row" className="py-2 px-3 font-mono font-bold text-[#16181D] whitespace-nowrap">{eurDe(z.zve)}</th>
              <td className="py-2 px-3 text-right font-mono font-bold whitespace-nowrap">{eurDe(z.e26)}</td>
              <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{eurDe(z.e27)}</td>
              <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{eurDe(z.e28)}</td>
              <td className={`py-2 px-3 text-right font-mono whitespace-nowrap border-l border-black/10 ${z.e27 > z.e26 ? "text-[#E60A1C]" : "text-emerald-700"}`}>{eurDeSigned(z.e27 - z.e26)}</td>
              <td className={`py-2 px-3 text-right font-mono whitespace-nowrap ${z.e28 > z.e26 ? "text-[#E60A1C]" : "text-emerald-700"}`}>{eurDeSigned(z.e28 - z.e26)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const de = (n: number) => n.toLocaleString("de-DE");

export default function EinkommensteuerRechner2027Page() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-16 pb-24 text-[#16181D] min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-4 sm:mb-8 font-medium">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">Einkommensteuer-Rechner 2027</span>
      </nav>

      <header className="mb-6 sm:mb-10">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-4">
          <Landmark size={14} /> § 32a EStG · 2026 / 2027 / 2028
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-3 sm:mb-4">
          <span className="text-gradient-accent">Einkommensteuer 2027:</span> Rechner, Splittingtabelle und Grundtabelle
        </h1>
        <p className="text-base sm:text-xl text-black/80 max-w-4xl leading-relaxed">
          Ein Ehepaar mit 80.000 € gemeinsamem zu versteuerndem Einkommen zahlt{" "}
          <strong>{eurDe(estGilt(80000, true))}</strong> Einkommensteuer, ein Lediger mit 40.000 €{" "}
          <strong>{eurDe(estGilt(40000, false))}</strong>. Das ist der geltende Tarif. Mit der geplanten Reform wären es
          2027 {eurDe(estEntwurf27(80000, true))} und {eurDe(estEntwurf27(40000, false))}.
        </p>
        <nav aria-label="Auf dieser Seite" className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
          {[
            { href: "#splittingtabelle-2027", label: "Splittingtabelle 2027" },
            { href: "#grundtabelle-2027", label: "Grundtabelle 2027" },
            { href: "#splittingvorteil", label: "Splittingvorteil" },
            { href: "#grundfreibetrag", label: "Grundfreibetrag 2027" },
          ].map((l) => (
            <a key={l.href} href={l.href} className="rounded-full border border-black/[0.12] bg-white px-3.5 py-1.5 text-[#16181D] hover:border-[#E60A1C]/50">
              {l.label}
            </a>
          ))}
        </nav>
        <p className="mt-3 text-xs sm:text-sm text-black/60 font-medium">
          Aktualisiert am <time dateTime={STAND.iso}>{STAND.display}</time> · {LEGISLATION_STATUS.kopf}
        </p>
      </header>

      <div className="mb-10 sm:mb-14">
        <EinkommensteuerRechner2027 />
      </div>

      <Section
        id="tabelle"
        eyebrow="Tabelle"
        eyebrowIcon={Table2}
        title="Splittingtabelle und Grundtabelle 2027"
        intro="Einkommensteuer pro Jahr ohne Soli und Kirchensteuer. Die erste Betragsspalte ist der geltende Tarif. Er gilt auch für 2027, bis der Bundestag die Reform beschließt. Daneben stehen die Werte aus dem Gesetzentwurf."
      >
        <div className="space-y-6">
          <div id="splittingtabelle-2027" className="scroll-mt-24 space-y-3">
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D]">Splittingtabelle 2027 (Verheiratete)</h3>
            <EStTabelle splitting />
          </div>
          <div id="grundtabelle-2027" className="scroll-mt-24 space-y-3">
            <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D]">Grundtabelle 2027 (Ledige)</h3>
            <EStTabelle splitting={false} />
          </div>
        </div>
        <p className="text-xs text-black/55 mt-3 leading-relaxed">
          zvE = zu versteuerndes Einkommen, also nach Werbungskosten, Sonderausgaben und Freibeträgen. Splittingtabelle:
          Zusammenveranlagung nach § 32a Abs. 5 EStG. Ein Minus heißt weniger Steuer als nach geltendem Tarif.
        </p>
      </Section>

      <Section
        id="splittingvorteil"
        eyebrow="Ehegattensplitting"
        eyebrowIcon={HeartHandshake}
        title="Wie viel bringt der Splittingtarif?"
        intro="Der Vorteil ist umso größer, je unterschiedlicher beide verdienen. Bei gleichem Einkommen ist er null."
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm min-w-[620px]">
            <caption className="text-left px-3 pt-3 pb-2 text-sm font-bold text-[#16181D]">
              Steuerersparnis pro Jahr gegenüber zwei Einzelveranlagungen, geltender Tarif
            </caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-[11px] font-mono uppercase tracking-wider text-black/70">
                <th scope="col" className="py-2.5 px-3">Gemeinsames zvE</th>
                <th scope="col" className="py-2.5 px-3 text-right">Steuer zusammen</th>
                {VERTEILUNGEN.map((p) => (
                  <th key={p} scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">{p} : {100 - p}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 tabular-nums">
              {SPLITTINGVORTEIL.map((z) => (
                <tr key={z.zve}>
                  <th scope="row" className="py-2 px-3 font-mono font-bold text-[#16181D] whitespace-nowrap">{eurDe(z.zve)}</th>
                  <td className="py-2 px-3 text-right font-mono whitespace-nowrap">{eurDe(z.steuer)}</td>
                  {z.vorteil.map((v, i) => (
                    <td key={VERTEILUNGEN[i]} className="py-2 px-3 text-right font-mono whitespace-nowrap">{eurDe(Math.max(0, v))}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-black/70 mt-3 leading-relaxed">
          Beispiel: Verdient einer 60.000 € und der andere 20.000 € (75 : 25), sparen beide mit der Zusammenveranlagung{" "}
          <strong>{eurDe(estGilt(60000, false) + estGilt(20000, false) - estGilt(80000, true))}</strong> im Jahr. Wie viel
          davon schon monatlich auf dem Konto ankommt, hängt von der Steuerklasse ab. Das zeigt der{" "}
          <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">
            Steuerklassenwechsel-Rechner
          </Link>
          .
        </p>
      </Section>

      <Section
        id="grundfreibetrag"
        eyebrow="Grundfreibetrag"
        eyebrowIcon={BookOpen}
        title={`Grundfreibetrag 2027: ${de(GRUNDFREIBETRAG.amtlich2026)} € oder ${de(GRUNDFREIBETRAG.entwurf2027)} €?`}
        prose
      >
        <p>
          Bis zum Grundfreibetrag bleibt das zu versteuernde Einkommen steuerfrei. Er liegt bei{" "}
          <strong>{de(GRUNDFREIBETRAG.amtlich2026)} €</strong> und bleibt auch 2027 so, solange die Reform nicht
          beschlossen ist. Der Entwurf sieht <strong>{de(GRUNDFREIBETRAG.entwurf2027)} €</strong> für 2027 und{" "}
          <strong>{de(GRUNDFREIBETRAG.stufe2028)} €</strong> für 2028 vor. Bei Zusammenveranlagung gilt jeweils
          das Doppelte ({de(GRUNDFREIBETRAG.entwurf2027 * 2)} € bzw. {de(GRUNDFREIBETRAG.stufe2028 * 2)} €).
        </p>
        <p>
          Der Grundfreibetrag sichert das Existenzminimum. Der Entwurf ändert auch den oberen Tarif: Der Spitzensteuersatz von
          42 % beginnt erst bei 70.601 € (2026: 69.879 €), der Satz von 45 % schon ab 250.000 € (2026: 277.826 €), und
          ab 280.000 € käme ein Satz von 47 % dazu. Sehr hohe Einkommen würden mehr zahlen.
        </p>
      </Section>

      <Section id="lohnsteuer" eyebrow="Einordnung" eyebrowIcon={BookOpen} title="Einkommensteuer oder Lohnsteuer?" prose>
        <p>
          Die <strong>Einkommensteuer</strong> ist die Jahressteuer auf Ihr gesamtes zu versteuerndes Einkommen. Das
          Finanzamt setzt sie mit der Steuererklärung fest. Die <strong>Lohnsteuer</strong> ist nur die Vorauszahlung
          darauf, die Ihr Arbeitgeber jeden Monat vom Gehalt einbehält.
        </p>
        <p>
          Dieser Rechner beginnt beim zu versteuernden Einkommen, also nach Abzug von Werbungskosten,
          Sonderausgaben und Freibeträgen. Wenn Sie von Ihrem Bruttogehalt ausgehen, rechnet der{" "}
          <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto Netto Rechner</Link> Lohnsteuer
          und Sozialabgaben für 2026 und 2027.
        </p>
      </Section>

      <Section id="stand" eyebrow="Gesetzgebung" eyebrowIcon={Gavel} title="Stand des Gesetzes" prose>
        <p>
          <strong>{LEGISLATION_STATUS.short}.</strong> Die Werte für 2027 (Artikel 1) und 2028 (Artikel 2) stammen
          wörtlich aus dem {ENTWURF.langname} ({ENTWURF.drucksache}). Verbindlich werden sie erst, wenn Bundestag und
          Bundesrat zugestimmt haben und das Gesetz verkündet ist; bis dahin können sie sich noch ändern.
        </p>
        <p>
          Quelle:{" "}
          <a href={LEGISLATION_STATUS.quelle} target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] font-semibold hover:underline">
            {ENTWURF.drucksache} (PDF, Deutscher Bundestag)
          </a>
          . Wie viel mehr Netto die Reform beim Gehalt bringen würde, zeigt der{" "}
          <Link href="/brutto-netto-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">Steuerreform-Rechner 2027</Link>.
        </p>
      </Section>

      <Section id="faq" eyebrow="Fragen" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Splittingtabelle 2027">
        <AccordionFaq faqs={FAQS} />
      </Section>
    </div>
  );
}
