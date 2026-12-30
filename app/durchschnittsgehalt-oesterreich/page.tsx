import Link from "next/link";
import { BarChart3, Building2, Table2, Info, HelpCircle, Users } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import { AT_JAHR, berechneBruttoNettoAT, berechnePensionAT, formatEURat as eur } from "@/lib/oesterreich";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, AT_STANDARD, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Durchschnittsgehalt Österreich. Rising-CSV AT: "durchschnittsgehalt
 * österreich" und "… netto". Zahlen: Statistik Austria, Jährliche
 * Personeneinkommen 2025 und Allgemeiner Einkommensbericht 2026 des
 * Rechnungshofes (beide Dezember 2026, Einkommensjahr 2025). Das sind MEDIANE,
 * keine arithmetischen Mittel — die Seite sagt das ausdrücklich.
 *
 * WARTUNG: Neue Werte erscheinen jedes Jahr im Dezember bzw. Jänner
 * (statistik.at, „Jährliche Personeneinkommen“).
 */

const PATH = "/durchschnittsgehalt-oesterreich";
const TITLE = "Durchschnittsgehalt Österreich 2027: brutto, netto, Branchen";
const DESCRIPTION =
  "Durchschnittsgehalt Österreich: Vollzeit im Median 57.791 € brutto im Jahr. Was netto im Monat bleibt, mit Frauen, Männern, Teilzeit, Branchen und Pensionen.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "durchschnittsgehalt österreich",
    "durchschnittsgehalt österreich netto",
    "medianeinkommen österreich",
    "durchschnittseinkommen österreich 2027",
    "durchschnittsgehalt österreich 2026",
    "durchschnittsgehalt vollzeit österreich",
    "durchschnittsgehalt österreich monat",
    "was verdient man in österreich",
  ],
});

/** Median des Bruttojahreseinkommens 2025, ohne Lehrlinge. */
const JAHR_DATEN = 2025;
const GRUPPEN = [
  { key: "vollzeit", label: "Ganzjährig Vollzeit", jahr: 57791 },
  { key: "maenner", label: "… Männer", jahr: 60007 },
  { key: "frauen", label: "… Frauen", jahr: 53489 },
  { key: "angestellte", label: "… Angestellte", jahr: 63452 },
  { key: "oeffentlich", label: "… öffentlich Bedienstete", jahr: 67484 },
  { key: "teilzeit", label: "Ganzjährig Teilzeit", jahr: 28944 },
  { key: "alle", label: "Alle Beschäftigten", jahr: 39525 },
] as const;
const PENSION_JAHR = 30343;
/** Arithmetisches Mittel, ganzjährig Vollzeit (Lohnsteuerstatistik 2025). */
const MITTEL_VOLLZEIT = 66959;

/** Median aller Beschäftigten einer Branche, also mit Teilzeit und kurzen Jobs. */
const BRANCHEN = [
  { label: "Energieversorgung", jahr: 72859 },
  { label: "Telekommunikation, IT und Software", jahr: 61926 },
  { label: "Finanz- und Versicherungsdienstleistungen", jahr: 60546 },
  { label: "Alle Branchen", jahr: 39525 },
  { label: "Beherbergung und Gastronomie", jahr: 17311 },
];

const netto = (jahr: number) => berechneBruttoNettoAT({ ...AT_STANDARD, bruttoMonat: jahr / 14, jahr: AT_JAHR });
const ZEILEN = GRUPPEN.map((d) => {
  const r = netto(d.jahr);
  return { ...d, monat: d.jahr / 14, netto: r.laufend.netto, jahrNetto: r.jahr.netto };
});
const zeile = (key: (typeof GRUPPEN)[number]["key"]) => ZEILEN.find((z) => z.key === key)!;
const VZ = zeile("vollzeit");
const ALLE = zeile("alle");
const M = zeile("maenner");
const F = zeile("frauen");
const TZ = zeile("teilzeit");
const P = berechnePensionAT({ bruttoPension: PENSION_JAHR / 14, erhoehterPab: false, avabKinder: 0, jahr: AT_JAHR });
const pct0 = (v: number) => Math.round(v * 100) + " %";

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist das Durchschnittsgehalt in Österreich?",
    a: `Ganzjährig Vollzeitbeschäftigte verdienten ${JAHR_DATEN} im Median ${eur0(VZ.jahr)} brutto im Jahr. Das sind 14 Bezüge zu je rund ${eur0(
      VZ.monat
    )}. Netto bleiben davon ${AT_JAHR} rund ${eur(VZ.netto)} im Monat. Über alle Beschäftigten, also mit Teilzeit und unterjährigen Jobs, lag der Median bei ${eur0(ALLE.jahr)} brutto. Das sind die neuesten Zahlen von Statistik Austria.`,
  },
  {
    q: "Wie viel netto verdient der Durchschnitt in Österreich?",
    a: `Vom Vollzeit-Median mit ${eur0(VZ.monat)} brutto pro Monat bleiben ${AT_JAHR} rund ${eur(VZ.netto)} netto, im Jahr mit 13. und 14. Gehalt ${eur(
      VZ.jahrNetto
    )}. Gerechnet ohne Kinder und Pendlerpauschale. In Wien ist es wegen des höheren Wohnbauförderungsbeitrags etwas weniger.`,
  },
  {
    q: "Was ist der Unterschied zwischen Durchschnitt und Median?",
    a: `Der Median teilt alle Beschäftigten in zwei gleich große Hälften: Die eine verdient mehr, die andere weniger. Der rechnerische Durchschnitt liegt höher, weil wenige sehr hohe Gehälter ihn nach oben ziehen: ${JAHR_DATEN} waren es bei Vollzeit ${eur0(
      MITTEL_VOLLZEIT
    )} statt ${eur0(VZ.jahr)}. Wer „Durchschnittsgehalt“ sucht, will meist wissen, was üblich ist. Dafür ist der Median die bessere Zahl.`,
  },
  {
    q: "Was verdienen Frauen und Männer in Österreich?",
    a: `Bei ganzjähriger Vollzeit verdienten Frauen ${JAHR_DATEN} im Median ${eur0(F.jahr)} brutto, Männer ${eur0(M.jahr)}. Frauen kommen damit auf ${pct0(
      F.jahr / M.jahr
    )} des Männer-Medians. Über alle Beschäftigten ist der Abstand viel größer (rund 68 %), weil mehr als die Hälfte der ganzjährig beschäftigten Frauen in Teilzeit arbeitet.`,
  },
  {
    q: "Welche Branche zahlt in Österreich am besten?",
    a: `Die Energieversorgung mit einem Median von ${eur0(BRANCHEN[0].jahr)} brutto im Jahr (${JAHR_DATEN}), vor Telekommunikation, IT und Software (${eur0(
      BRANCHEN[1].jahr
    )}) und Finanz- und Versicherungsdienstleistungen (${eur0(BRANCHEN[2].jahr)}). Am wenigsten sind es in Beherbergung und Gastronomie mit ${eur0(
      BRANCHEN[4].jahr
    )}; dort zählen viele Teilzeit- und Saisonjobs mit.`,
  },
  {
    q: "Wie hoch ist die durchschnittliche Pension in Österreich?",
    a: `Der Median aller Pensionen lag ${JAHR_DATEN} bei ${eur0(PENSION_JAHR)} brutto im Jahr (+5,9 %), also rund ${eur0(
      PENSION_JAHR / 14
    )} pro Auszahlung. Netto bleiben davon ${AT_JAHR} rund ${eur(P.laufend.netto)} im Monat.`,
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Durchschnittsgehalt" faqs={FAQS} />
      <AtHero crumb="Durchschnittsgehalt" badge="Österreich · neueste Zahlen von Statistik Austria" title="Durchschnittsgehalt" accent="Österreich">
        <p>
          Vollzeitbeschäftigte verdienen in Österreich im Median <strong>{eur0(VZ.jahr)} brutto im Jahr</strong>. Das sind rund{" "}
          {eur0(VZ.monat)} pro Monat bei 14 Gehältern, und {AT_JAHR} bleiben davon <strong>{eur(VZ.netto)} netto</strong>. Mit
          Teilzeit und kurzen Jobs liegt der Median aller Beschäftigten bei {eur0(ALLE.jahr)}.
        </p>
      </AtHero>

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "zahlen", label: "Brutto & netto" },
            { id: "branchen", label: "Nach Branche" },
            { id: "frauen-maenner", label: "Frauen und Männer" },
            { id: "einordnung", label: "Median statt Durchschnitt" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section
          id="zahlen"
          eyebrow="Zahlen"
          eyebrowIcon={Table2}
          title="Durchschnittsgehalt in Österreich: brutto und netto"
          intro={`Brutto: Median ${JAHR_DATEN} laut Statistik Austria (veröffentlicht im Dezember 2026). Netto: mit den Abzügen ${AT_JAHR} für Angestellte, 14 Gehälter, ohne Kinder.`}
        >
          <AtTabelle
            kopf={["Gruppe", "Brutto / Jahr", "Brutto / Monat (÷ 14)", "Netto / Monat", "Netto / Jahr"]}
            minWidth={660}
            zeilen={[
              ...ZEILEN.map((z) => ({ label: z.label, werte: [z.jahr, z.monat, z.netto, z.jahrNetto], hervorheben: z.key === "vollzeit" })),
              { label: "Pensionen", werte: [PENSION_JAHR, PENSION_JAHR / 14, P.laufend.netto, P.jahr.netto] },
            ]}
          />
          <p className="text-xs text-black/50 mt-3 flex items-start gap-1.5">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Gegenüber 2024 stiegen die Mediane bei Vollzeit um 3,8 %, über alle Beschäftigten um 3,9 % und bei Pensionen um 5,9 %.
            Lehrlinge sind nicht enthalten. Das Netto ist eine Rechnung mit unserem Rechner, kein Wert der Statistik.
          </p>
        </Section>

        <Section
          id="branchen"
          variant="muted"
          eyebrow="Branchen"
          eyebrowIcon={Building2}
          title="Was in welcher Branche verdient wird"
          intro={`Median des Bruttojahreseinkommens ${JAHR_DATEN} über alle Beschäftigten der Branche, also mit Teilzeit und unterjährigen Jobs.`}
        >
          <AtTabelle
            kopf={["Branche", "Brutto / Jahr", "Abstand zum Median aller Branchen"]}
            minWidth={520}
            formats={[eur0, (v) => (v === 0 ? "–" : `${v > 0 ? "+" : "−"} ${Math.abs(Math.round(v))} %`)]}
            zeilen={BRANCHEN.map((b) => ({
              label: b.label,
              werte: [b.jahr, (b.jahr / ALLE.jahr - 1) * 100],
              hervorheben: b.jahr === ALLE.jahr,
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Genannt sind die drei Branchen mit den höchsten Einkommen und die mit den niedrigsten. Was Ihr Kollektivvertrag
            mindestens vorsieht, steht unter{" "}
            <Link href="/mindestlohn-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">
              Mindestlohn Österreich
            </Link>
            .
          </p>
        </Section>

        <Section id="frauen-maenner" eyebrow="Vergleich" eyebrowIcon={Users} title="Frauen und Männer: der Abstand" prose>
          <p>
            Bei ganzjähriger Vollzeit verdienten Frauen {JAHR_DATEN} im Median {eur0(F.jahr)} und Männer {eur0(M.jahr)} brutto. Netto
            sind das {AT_JAHR} rund {eur(F.netto)} und {eur(M.netto)} im Monat, also {eur(M.netto - F.netto)} Unterschied. 2004
            erreichten Frauen in Vollzeit erst 77,5 % des Männer-Medians, heute sind es {pct0(F.jahr / M.jahr)}.
          </p>
          <p>
            Über alle Beschäftigten sind es nur rund 68 %, weil 52 % der ganzjährig beschäftigten Frauen in Teilzeit arbeiten, aber
            nur 13 % der Männer. Teilzeitkräfte kommen im Median auf {eur0(TZ.jahr)} brutto im Jahr. Wie viel Netto bei 20, 25 oder
            30 Stunden bleibt, zeigt der <Link href="/teilzeit-rechner-oesterreich">Teilzeit-Rechner Österreich</Link>.
          </p>
        </Section>

        <Section id="einordnung" variant="muted" eyebrow="Einordnung" eyebrowIcon={BarChart3} title="Median statt Durchschnitt" prose>
          <p>
            Die Hälfte der ganzjährig Vollzeitbeschäftigten verdient mehr als {eur0(VZ.jahr)} brutto, die andere Hälfte weniger. Der
            rechnerische Durchschnitt liegt mit {eur0(MITTEL_VOLLZEIT)} deutlich höher, weil wenige Spitzengehälter ihn anheben.
            Statistik Austria nennt deshalb den Median als mittleres Einkommen.
          </p>
          <p>
            Ihr persönliches Netto rechnet der <Link href="/brutto-netto-rechner-oesterreich">Brutto-Netto-Rechner Österreich</Link>,
            ein Beispiel aus dem öffentlichen Dienst zeigt das <Link href="/lehrer-gehalt-oesterreich">Lehrer-Gehalt</Link>. Für
            Deutschland gibt es das <Link href="/durchschnittsgehalt-deutschland">Durchschnittsgehalt Deutschland</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Durchschnittsgehalt">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: Statistik Austria, „Jährliche Personeneinkommen“, Einkommensjahr {JAHR_DATEN} (Dezember 2026); Rechnungshof,
          „Allgemeiner Einkommensbericht 2026“ (Frauen, Männer, Teilzeit, Beschäftigtengruppen, Branchen); Statistik Austria,
          Lohnsteuerstatistik {JAHR_DATEN} (arithmetisches Mittel). Netto mit der Rechenlogik des Brutto-Netto-Rechners Österreich
          (Werte {AT_JAHR}). Stand 30.12.2026, Angaben ohne Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
