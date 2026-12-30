import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, MapPin, ArrowRight } from "lucide-react";
import RechnerOesterreich from "./RechnerOesterreich";
import { pageStand } from "@/lib/pageDates";
import { AT_AKTUELL, AT_JAHR, AT_VORJAHR, berechneBruttoNettoAT, formatEURat as eur } from "@/lib/oesterreich";
import { WENIGER_NETTO_AB, WENIGER_NETTO_BIS } from "@/lib/oesterreich2027";
import { regionalGroups } from "@/lib/navigation";
import { pageImageUrl } from "@/lib/pageImage";

const AT_LINKS = regionalGroups[0].items.filter((i) => i.href !== "/brutto-netto-rechner-oesterreich");

/**
 * Brutto-Netto-Rechner Österreich, startet mit dem gezeigten Jahr (AT_JAHR).
 * Aufteilung wie bei den deutschen Seiten: Hier steht der Rechner für 2027 und
 * 2026, `/brutto-netto-rechner-oesterreich-2027` zeigt nur, was sich zum
 * Vorjahr ändert — so konkurrieren die beiden Seiten nicht um dieselbe Suche.
 *
 * Eigenständige Seite für den österreichischen Markt (Angestellte, 14
 * Gehälter). Rechenlogik und Quellen: lib/oesterreich.ts, Prüfpunkte:
 * scripts/oesterreich.test.mts. Kein hreflang zur deutschen Startseite: Die
 * Seiten sind keine Übersetzungen voneinander, sondern rechnen verschiedenes
 * Recht — ein hreflang-Paar würde Google Gleichwertigkeit signalisieren.
 */

const BASE = "https://bruttonettocalculator.com";
const CANONICAL = `${BASE}/brutto-netto-rechner-oesterreich`;

const TITLE = "Brutto Netto Rechner Österreich 2027 & 2026 — 13./14. Gehalt";
const DESCRIPTION =
  "Brutto Netto Rechner Österreich 2027 und 2026: Nettogehalt, Urlaubs- und Weihnachtsgeld, Familienbonus Plus, Pendlerpauschale und Arbeitgeberkosten berechnen.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "brutto netto rechner österreich",
    "brutto netto rechner österreich 2027",
    "brutto netto rechner österreich 2026",
    "gehaltsrechner österreich",
    "gehaltsrechner österreich 2027",
    "lohnrechner österreich",
    "nettogehalt österreich berechnen",
    "13. und 14. gehalt netto",
  ],
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: CANONICAL,
    type: "website",
    locale: "de_AT",
    siteName: "BruttoNettoCalculator.com",
    images: [pageImageUrl("/brutto-netto-rechner-oesterreich")],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const STANDARD = {
  bundesland: "niederoesterreich" as const,
  gehaelter: 14 as const,
  kinderUnter18: 0,
  kinderAb18: 0,
  familienbonusVoll: true,
  avab: false,
  pendler: "keine" as const,
  pendlerKm: 0,
};

const TABELLE = [1500, 1800, 2000, 2200, 2500, 2800, 3000, 3500, 4000, 4500, 5000, 6000, 7000, 8000].map((brutto) => {
  const r = berechneBruttoNettoAT({ ...STANDARD, bruttoMonat: brutto, jahr: AT_JAHR });
  const v = berechneBruttoNettoAT({ ...STANDARD, bruttoMonat: brutto, jahr: AT_VORJAHR });
  return { brutto, netto: r.laufend.netto, vorjahr: v.laufend.netto, sv: r.laufend.sv, lst: r.laufend.lohnsteuer, jahr: r.jahr.netto };
});
const zeile = (brutto: number) => TABELLE.find((t) => t.brutto === brutto)!;
const REF = zeile(3000);
const REF_WIEN = berechneBruttoNettoAT({ ...STANDARD, bundesland: "wien", bruttoMonat: 3000, jahr: AT_JAHR });
const KIND = berechneBruttoNettoAT({ ...STANDARD, bruttoMonat: 3000, jahr: AT_JAHR, kinderUnter18: 1 });

const eur0 = (v: number) => v.toLocaleString("de-AT") + " €";
const pct = (v: number) => (v * 100).toLocaleString("de-AT", { maximumFractionDigits: 2 }) + " %";

const K = AT_AKTUELL;
const T = K.tarif;
const AV = K.sv.avStaffel;

const FAQS = [
  {
    q: "Wie viel netto bleibt von 3.000 € brutto in Österreich?",
    a: `Ohne Kinder und Pendlerpauschale bleiben ${AT_JAHR} von 3.000 € brutto ${eur(REF.netto)} netto im Monat (${AT_VORJAHR}: ${eur(
      REF.vorjahr
    )}). ${eur(REF.sv)} gehen an die Sozialversicherung, ${eur(REF.lst)} sind Lohnsteuer. Mit Urlaubs- und Weihnachtsgeld ergibt das ${eur(
      REF.jahr
    )} netto im Jahr. In Wien sind es ${eur(REF_WIEN.laufend.netto)} im Monat, weil der Wohnbauförderungsbeitrag dort höher ist.`,
  },
  {
    q: `Wie viel mehr Netto gibt es ${AT_JAHR}?`,
    a: `Bei 3.000 € brutto sind es ${eur(REF.netto - REF.vorjahr)} mehr im Monat als ${AT_VORJAHR}, weil die Steuerstufen und Absetzbeträge steigen. Bis rund ${eur0(WENIGER_NETTO_BIS)} brutto sinkt das Netto dagegen (bei 1.500 € um ${eur(
      zeile(1500).vorjahr - zeile(1500).netto
    )}), weil die Ermäßigung bei der Arbeitslosenversicherung ausläuft. Ab rund ${eur0(
      WENIGER_NETTO_AB
    )} brutto bleibt ebenfalls weniger, weil die Höchstbeitragsgrundlage steigt.`,
  },
  {
    q: `Wie hoch ist die Sozialversicherung ${AT_JAHR} in Österreich?`,
    a: `Angestellte zahlen 18,07 % vom laufenden Bruttogehalt: 3,87 % Kranken-, 10,25 % Pensions- und 2,95 % Arbeitslosenversicherung, 0,5 % Arbeiterkammerumlage und 0,5 % Wohnbauförderung. In Wien sind es 18,32 %, weil der Wohnbauförderungsbeitrag dort 0,75 % beträgt. Beiträge fallen höchstens bis zur Höchstbeitragsgrundlage von ${eur0(
      K.sv.hoechstbeitragsgrundlageMonat
    )} im Monat an (${AT_VORJAHR}: 6.930 €). Bis ${eur0(AV[AV.length - 1].bis)} brutto ist der Beitrag zur Arbeitslosenversicherung ermäßigt.`,
  },
  {
    q: "Wie werden das 13. und 14. Gehalt versteuert?",
    a:
      `Urlaubs- und Weihnachtsgeld sind begünstigt: Nach Abzug der Sozialversicherung bleiben 620 € im Jahr steuerfrei, der Rest wird mit festen 6 % besteuert statt nach dem Tarif. Liegt das Jahressechstel, das sind bei gleichem Gehalt zwei Monatsbezüge, nicht über ${eur0(
        K.sonstigeBezuege.freigrenze
      )}, sind beide Sonderzahlungen ganz steuerfrei. AK-Umlage und Wohnbauförderung fallen auf Sonderzahlungen nicht an.`,
  },
  {
    q: `Welche Steuerstufen gelten ${AT_JAHR} in Österreich?`,
    a: `Bis ${eur0(T[0].bis)} Jahreseinkommen sind 0 % fällig, darüber 20 % bis ${eur0(T[1].bis)}, 30 % bis ${eur0(T[2].bis)}, 40 % bis ${eur0(
      T[3].bis
    )}, 48 % bis ${eur0(T[4].bis)}, 50 % bis 1 Million € und 55 % darüber. Die Grenzen steigen ${AT_JAHR} um 2,27 %, das sind zwei Drittel der maßgeblichen Inflation von 3,4 %.`,
  },
  {
    q: "Wie wirkt der Familienbonus Plus auf mein Netto?",
    a: `Er senkt die Lohnsteuer direkt: um bis zu 2.000,16 € im Jahr (166,68 € im Monat) pro Kind unter 18 und um bis zu 700,08 € pro Kind ab 18, solange Familienbeihilfe bezogen wird. Bei 3.000 € brutto und einem Kind steigt das Netto damit von ${eur(
      REF.netto
    )} auf ${eur(KIND.laufend.netto)}. Er wirkt nur bis zur Höhe der Lohnsteuer.`,
  },
  {
    q: "Muss ich den Familienbonus Plus für 2027 neu beantragen?",
    a: "Ja, für Kinder ab 4 Jahren: Damit der Familienbonus Plus 2027 über die Lohnverrechnung läuft, braucht Ihr Arbeitgeber das neue Formular E 33. Die alte Erklärung gilt für diese Kinder nicht weiter. Zwei Elternteile können den Bonus dann nur noch 50:50 oder 75:25 aufteilen; ausgenommen sind Haushalte mit einem Kind unter 4 Jahren und Kinder mit erhöhter Familienbeihilfe. Ohne E 33 holen Sie sich den Bonus später über die Arbeitnehmerveranlagung.",
  },
  {
    q: "Was kostet ein Angestellter den Arbeitgeber in Österreich?",
    a:
      "Zum Bruttogehalt kommen rund 29 bis 30 % Lohnnebenkosten: 20,98 % Dienstgeberanteil zur Sozialversicherung (in Wien 21,23 %), 1,53 % Mitarbeitervorsorge, 3,7 % Dienstgeberbeitrag, der Zuschlag zum Dienstgeberbeitrag von 0,31 bis 0,40 % je nach Bundesland und 3 % Kommunalsteuer. Der Rechner zeigt die Summe für Ihr Bundesland.",
  },
];

export default function BruttoNettoRechnerOesterreichPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startseite", item: `${BASE}/` },
      { "@type": "ListItem", position: 2, name: "Brutto-Netto-Rechner Österreich", item: CANONICAL },
    ],
  };
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": CANONICAL,
    url: CANONICAL,
    name: TITLE,
    description: DESCRIPTION,
    inLanguage: "de-AT",
    dateModified: pageStand("/brutto-netto-rechner-oesterreich").iso,
    isPartOf: { "@id": `${BASE}/#website` },
    publisher: { "@id": `${BASE}/#organization` },
    about: { "@type": "Country", name: "Österreich" },
  };

  return (
    <div className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="tool-hero relative border-b border-black/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 pt-8 sm:pt-10 pb-14 sm:pb-20">
          <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-black/50 mb-6 flex-wrap" aria-label="Brotkrumen">
            <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
            <ChevronRight size={14} className="flex-shrink-0" />
            <span className="text-[#16181D] font-medium">Brutto-Netto-Rechner Österreich</span>
          </nav>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E60A1C]/10 border border-[#E60A1C]/25 text-[#E60A1C] text-xs font-bold mb-4">
            <MapPin size={14} />
            Österreich · Werte {AT_JAHR} &amp; {AT_VORJAHR}
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight mb-4 max-w-4xl">
            Brutto Netto Rechner <span className="text-gradient-accent">Österreich {AT_JAHR}</span>
          </h1>
          <p className="text-base sm:text-lg text-black/75 max-w-3xl leading-relaxed">
            Nettogehalt für Angestellte in Österreich: mit Sozialversicherung, Lohnsteuer nach dem Tarif {AT_JAHR} oder{" "}
            {AT_VORJAHR}, Urlaubs- und Weihnachtsgeld, Familienbonus Plus, Pendlerpauschale und den Kosten für Ihren
            Arbeitgeber. Von 3.000 € brutto bleiben {AT_JAHR} {eur(REF.netto)} netto im Monat.
          </p>
        </div>
      </section>

      <RechnerOesterreich />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16 space-y-12">
        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">Brutto-Netto-Tabelle Österreich {AT_JAHR}</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            Angestellte, 14 Gehälter, ohne Kinder und Pendlerpauschale, Bundesland außerhalb Wiens, bestehendes
            Dienstverhältnis.
          </p>
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[680px] tabular-nums">
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th className="px-4 py-3 font-bold">Brutto / Monat</th>
                  <th className="px-4 py-3 font-bold text-right">Sozialversicherung</th>
                  <th className="px-4 py-3 font-bold text-right">Lohnsteuer</th>
                  <th className="px-4 py-3 font-bold text-right">Netto / Monat</th>
                  <th className="px-4 py-3 font-bold text-right">Netto / Jahr</th>
                  <th className="px-4 py-3 font-bold text-right">Netto {AT_VORJAHR}</th>
                </tr>
              </thead>
              <tbody>
                {TABELLE.map((t) => (
                  <tr key={t.brutto} className="border-b border-black/[0.05] last:border-0">
                    <td className="px-4 py-3 font-semibold">{eur(t.brutto)}</td>
                    <td className="px-4 py-3 text-right">{eur(t.sv)}</td>
                    <td className="px-4 py-3 text-right">{eur(t.lst)}</td>
                    <td className="px-4 py-3 text-right font-bold">{eur(t.netto)}</td>
                    <td className="px-4 py-3 text-right">{eur(t.jahr)}</td>
                    <td className="px-4 py-3 text-right text-black/60">{eur(t.vorjahr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/65 leading-relaxed mt-3">
            Was sich zum Vorjahr ändert und wer {AT_JAHR} weniger herausbekommt, steht unter{" "}
            <Link href="/brutto-netto-rechner-oesterreich-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Gehalt {AT_JAHR} im Vergleich zu {AT_VORJAHR}
            </Link>
            . Vom Wunsch-Netto zum nötigen Brutto rechnet der{" "}
            <Link href="/netto-brutto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">
              Netto-Brutto-Rechner Österreich
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-3">So wird das Nettogehalt in Österreich berechnet</h2>
          <ol className="space-y-3 text-sm sm:text-base text-black/75 leading-relaxed list-decimal pl-5">
            <li>
              <strong className="text-[#16181D]">Sozialversicherung abziehen:</strong> 18,07 % vom Bruttogehalt
              (Wien 18,32 %), höchstens von {eur0(K.sv.hoechstbeitragsgrundlageMonat)} im Monat. Der Beitrag zur
              Arbeitslosenversicherung beträgt bis {eur0(AV[0].bis)} brutto nur {pct(AV[0].satz)}, bis {eur0(AV[1].bis)}{" "}
              {pct(AV[1].satz)} und bis {eur0(AV[2].bis)} {pct(AV[2].satz)}. Beginnt der Job erst ab 1.1.2027, sind es 1 %,
              2 % und darüber gleich 2,95 %. Bis zur Geringfügigkeitsgrenze von{" "}
              {eur(K.sv.geringfuegigkeitsgrenze)} fallen keine Dienstnehmerbeiträge an.
            </li>
            <li>
              <strong className="text-[#16181D]">Lohnsteuer ermitteln:</strong> Das Monatsgehalt nach
              Sozialversicherung wird auf ein Jahr hochgerechnet, die Werbungskostenpauschale von 132 € und ein
              allfälliges Pendlerpauschale werden abgezogen, dann gilt der Tarif mit Stufen von 0 bis 55 %.
            </li>
            <li>
              <strong className="text-[#16181D]">Absetzbeträge abziehen:</strong> Der Verkehrsabsetzbetrag von{" "}
              {eur0(K.verkehrsabsetzbetrag)} steht allen Arbeitnehmern zu. Familienbonus Plus,
              Alleinverdiener- oder Alleinerzieherabsetzbetrag und Pendlereuro senken die Steuer zusätzlich.
            </li>
            <li>
              <strong className="text-[#16181D]">Sonderzahlungen gesondert:</strong> Urlaubs- und
              Weihnachtsgeld werden mit 6 % statt nach dem Tarif besteuert; 620 € im Jahr bleiben steuerfrei.
            </li>
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-4">Weitere Rechner für Österreich</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AT_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="group flex items-start justify-between gap-3 bg-white border border-black/[0.08] rounded-2xl p-4 hover:border-[#E60A1C]/40 transition-colors"
                >
                  <span>
                    <span className="block font-bold text-[#16181D] group-hover:text-[#E60A1C]">{l.label}</span>
                    <span className="block text-sm text-black/55">{l.description}</span>
                  </span>
                  <ArrowRight size={16} className="flex-shrink-0 mt-1 text-black/30 group-hover:text-[#E60A1C]" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-white border border-black/[0.08] rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-extrabold text-[#16181D] mb-2">Sie arbeiten in Deutschland?</h2>
          <p className="text-sm sm:text-base text-black/75 leading-relaxed mb-4">
            Steuerklassen, Solidaritätszuschlag und deutsche Sozialabgaben rechnet unser deutscher Rechner.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline">
              Brutto-Netto-Rechner Deutschland <ArrowRight size={15} />
            </Link>
            <Link href="/sozialabgaben-rechner-2027" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline">
              Sozialabgaben 2027 in Deutschland <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-[#16181D] mb-5">Häufige Fragen</h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group bg-white border border-black/[0.08] rounded-2xl p-5">
                <summary className="font-bold text-[#16181D] cursor-pointer list-none flex items-start justify-between gap-3">
                  {f.q}
                  <ChevronRight size={18} className="flex-shrink-0 mt-0.5 text-black/40 transition-transform group-open:rotate-90" />
                </summary>
                <p className="text-sm sm:text-base text-black/75 leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="text-xs text-black/45 leading-relaxed">
          Quellen: Einkommensteuergesetz 1988 (§§ 33, 67); Inflationsanpassungsverordnung 2027 (BGBl. II Nr. 260/2026);
          veränderliche Werte der Sozialversicherung 2027 (BGBl. II Nr. 386/2026 vom 23.12.2026); Arbeiterkammer „Was sich
          2027 ändert“; BMF, Familienbonus Plus ab 2027 (Formular E 33); für 2026 ÖGK „Sozialversicherungswerte 2026“ und
          WKO-Werte zur Lohnverrechnung. Stand 30.12.2026. Angaben ohne Gewähr; die Arbeitnehmerveranlagung kann zu einer
          Gutschrift oder Nachzahlung führen.
        </p>
      </div>
    </div>
  );
}
