import Link from "next/link";
import { Building2, Scale, Table2, Store, HelpCircle } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import RechnerOesterreich from "../brutto-netto-rechner-oesterreich/RechnerOesterreich";
import { AT_AKTUELL, AT_JAHR, berechneBruttoNettoAT, formatEURat as eur } from "@/lib/oesterreich";
import { MINDESTLOHN as MINDESTLOHN_DE } from "@/lib/config2027";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, AT_STANDARD, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Mindestlohn Österreich. Rising-CSV AT 25.9.–2.10.2026: "mindestlohn
 * österreich" Breakout. Österreich hat keinen gesetzlichen Mindestlohn — die
 * Seite beantwortet das sofort und rechnet die KV-Mindestgehälter netto.
 *
 * KV-Werte (30.12.2026): Handel ab 1.1.2027, Gebäudereinigung,
 * Güterbeförderung, Bewachung, Gastronomie/Hotellerie und Friseure aus den
 * Lohn- und Gehaltsordnungen der WKO; Sozialwirtschaft kollektivvertrag.at;
 * Taxi vida; Metallindustrie ORF (Abschluss Herbst 2026).
 * WARTUNG: Neue KV-Abschlüsse in `BRANCHEN` und `HANDEL` nachtragen.
 */

const PATH = "/mindestlohn-oesterreich";
const TITLE = "Mindestlohn Österreich 2027 — KV-Mindestgehalt & Netto";
const DESCRIPTION =
  "Gibt es einen Mindestlohn in Österreich? Nein, die Kollektivverträge regeln ihn. Handel 2027: 2.151 € brutto. Alle großen Branchen, netto und pro Stunde.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "mindestlohn österreich",
    "mindestlohn österreich 2027",
    "mindestgehalt österreich",
    "kollektivvertrag mindestlohn",
    "mindestlohn handel 2027",
    "kollektivvertrag handel 2027",
    "mindestlohn österreich netto",
    "mindestlohn österreich pro stunde",
    "gesetzlicher mindestlohn österreich",
  ],
});

/** Handel, Beschäftigungsgruppen A–D in Stufe 1 (1.–3. Berufsjahr), 2026 → 2027. */
const HANDEL = [
  { label: "A: einfache Tätigkeiten", b26: 2090, b27: 2151 },
  { label: "B", b26: 2156, b27: 2219 },
  { label: "C", b26: 2251, b27: 2317 },
  { label: "D", b26: 2362, b27: 2431 },
  { label: "Arbeiter/innen, bis 1 Jahr", b26: 2146, b27: 2209 },
];
const HANDEL_ANG = HANDEL[0].b27;
const HANDEL_ARB = HANDEL[4].b27;
const WOCHE = 38.5;
const STUNDE = (monat: number) => monat / (WOCHE * 4.33);
const berechne = (bruttoMonat: number) => berechneBruttoNettoAT({ ...AT_STANDARD, bruttoMonat, jahr: AT_JAHR });

/** Niedrigste Lohn- bzw. Gehaltsgruppe je Kollektivvertrag. `stunde` = KV nennt einen Stundenlohn (40-Stunden-Woche). */
const BRANCHEN: { branche: string; gruppe: string; ab: string; monat?: number; stunde?: number }[] = [
  { branche: "Metallindustrie", gruppe: "Grundstufe", ab: "seit 1.11.2026", monat: 2622.74 },
  { branche: "Sozialwirtschaft (SWÖ)", gruppe: "Verwendungsgruppe 1", ab: "ab 1.1.2027", monat: 2261.2 },
  { branche: "Bewachung", gruppe: "Verwendungsgruppe A", ab: "ab 1.1.2027", stunde: 13.05 },
  { branche: "Gebäudereinigung", gruppe: "Lohngruppe 4", ab: "ab 1.1.2027", stunde: 12.79 },
  { branche: "Güterbeförderung", gruppe: "Hilfskräfte, Lkw bis 3,5 t", ab: "ab 1.1.2027", stunde: 12.75 },
  { branche: "Handel, Arbeiter/innen", gruppe: "bis 1 Jahr", ab: "ab 1.1.2027", monat: 2209 },
  { branche: "Handel, Angestellte", gruppe: "Gruppe A", ab: "ab 1.1.2027", monat: 2151 },
  { branche: "Taxi und Mietwagen", gruppe: "Lenker/innen", ab: "ab 1.1.2027", monat: 2127.5 },
  { branche: "Gastronomie und Hotellerie", gruppe: "Hilfskräfte bis 5. Dienstjahr", ab: "seit 1.10.2026", monat: 2096.5 },
  { branche: "Friseurgewerbe", gruppe: "1. Berufsjahr", ab: "seit 1.4.2026", monat: 2071 },
];
const STUNDEN_MONAT_40 = (40 * 52) / 12;
const BRANCHEN_ZEILEN = BRANCHEN.map((x) => {
  const monat = x.monat ?? Math.round(x.stunde! * STUNDEN_MONAT_40 * 100) / 100;
  const r = berechne(monat);
  return { ...x, brutto: monat, netto: r.laufend.netto, jahr: r.jahr.netto };
}).sort((a, b) => b.brutto - a.brutto);

const BETRAEGE = [1500, 1800, 2000, HANDEL_ANG, HANDEL_ARB, 2300, 2400, 2600];
const TABELLE = BETRAEGE.map((b) => {
  const r = berechne(b);
  return { b, netto: r.laufend.netto, jahr: r.jahr.netto, stunde: STUNDE(b) };
});
const H = berechne(HANDEL_ANG);
const H2000 = berechne(2000);
const DE_STUNDE = MINDESTLOHN_DE[2027];

const FAQS: AtFaq[] = [
  {
    q: "Gibt es einen gesetzlichen Mindestlohn in Österreich?",
    a: "Nein. Österreich hat — anders als Deutschland — keinen gesetzlichen Mindestlohn. Mindestlöhne legen die rund 450 Kollektivverträge (KV) fest, die Gewerkschaften und Arbeitgeber jedes Jahr für ihre Branche verhandeln. Weil fast alle Arbeitsverhältnisse unter einen KV fallen, gilt praktisch trotzdem überall eine Untergrenze. Die Sozialpartner hatten 2017 vereinbart, dass jeder KV mindestens 1.500 € brutto vorsieht; heute liegen die meisten Branchen deutlich darüber.",
  },
  {
    q: "Wie hoch ist der Mindestlohn im Handel 2027?",
    a: `Ab 1. Jänner 2027 verdienen Angestellte im Handel mindestens ${eur(HANDEL_ANG)} brutto im Monat (Beschäftigungsgruppe A, erste drei Jahre; 2026: ${eur(
      HANDEL[0].b26
    )}), Arbeiterinnen und Arbeiter mindestens ${eur(HANDEL_ARB)}. Netto bleiben von ${eur(HANDEL_ANG)} rund ${eur(
      H.laufend.netto
    )} im Monat, dazu kommen Urlaubs- und Weihnachtsgeld.`,
  },
  {
    q: "Wie viel netto sind 2.000 € brutto in Österreich?",
    a: `${eur(H2000.laufend.netto)} im Monat (${AT_JAHR}, ohne Kinder, außerhalb Wiens). Die Abzüge sind niedrig, weil die Arbeitslosenversicherung in dieser Höhe nur 0,5 % statt 2,95 % kostet (1 %, wenn der Job erst 2027 beginnt): ${eur(
      H2000.laufend.sv
    )} Sozialversicherung und ${eur(H2000.laufend.lohnsteuer)} Lohnsteuer. Mit 13. und 14. Gehalt sind es ${eur(H2000.jahr.netto)} netto im Jahr.`,
  },
  {
    q: "Was ist der Mindestlohn in Österreich pro Stunde?",
    a: `Das hängt vom KV ab. Im Handel ergeben ${eur(HANDEL_ANG)} bei 38,5 Wochenstunden rund ${eur(
      STUNDE(HANDEL_ANG)
    )} brutto pro Stunde — ohne Sonderzahlungen gerechnet. Rechnet man das 13. und 14. Gehalt auf die Stunde um, sind es rund ${eur(
      (STUNDE(HANDEL_ANG) * 14) / 12
    )}. In Deutschland liegt der gesetzliche Mindestlohn 2027 bei ${eur(DE_STUNDE)} pro Stunde, ohne Sonderzahlungen.`,
  },
  {
    q: "Gibt es in Österreich einen Mindestlohn von 2.000 €?",
    a: `Gesetzlich nicht. Der ÖGB fordert seit 2023, dass kein Kollektivvertrag unter 2.000 € brutto im Monat liegt, und die meisten Branchen haben das erreicht: Handel (${eur(
      HANDEL_ANG
    )}), Gastronomie (${eur(2096.5)}) und Friseurgewerbe (${eur(2071)}) liegen auch in der niedrigsten Gruppe darüber. Einzelne kleinere Kollektivverträge können noch niedriger sein.`,
  },
  {
    q: "Was gilt, wenn es keinen Kollektivvertrag gibt?",
    a: "Für die wenigen Branchen ohne KV kann das Bundeseinigungsamt einen Mindestlohntarif festsetzen (etwa für Hausbetreuung oder private Haushalte). Gibt es auch den nicht, schuldet der Arbeitgeber ein „angemessenes Entgelt“ nach dem ABGB, das sich an vergleichbaren KVs orientiert.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Mindestlohn" faqs={FAQS} />
      <AtHero crumb="Mindestlohn" badge="Österreich · Kollektivverträge 2027" title="Mindestlohn Österreich" accent="2027">
        <p>
          <strong>Einen gesetzlichen Mindestlohn gibt es in Österreich nicht.</strong> Die Untergrenze steht im Kollektivvertrag
          Ihrer Branche: Im Handel sind es ab Jänner 2027 {eur(HANDEL_ANG)} brutto im Monat, netto {eur(H.laufend.netto)}. Tragen
          Sie Ihr KV-Gehalt ein, der Rechner zeigt das Netto mit 13. und 14. Gehalt.
        </p>
      </AtHero>

      <RechnerOesterreich startBrutto={HANDEL_ANG} />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "branchen", label: "Mindestlohn nach Branche" },
            { id: "handel", label: "Handel 2027" },
            { id: "netto", label: "Mindestlohn netto" },
            { id: "kv", label: "So funktioniert der KV" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section
          id="branchen"
          eyebrow="Branchen"
          eyebrowIcon={Building2}
          title="Mindestlohn 2027 nach Branche"
          intro="Niedrigste Lohn- oder Gehaltsgruppe im Kollektivvertrag, brutto und netto im Monat. Dazu kommen Urlaubs- und Weihnachtsgeld nach dem jeweiligen KV."
        >
          <AtTabelle
            kopf={["Branche und Gruppe", "Brutto / Monat", "Netto / Monat"]}
            minWidth={480}
            zeilen={BRANCHEN_ZEILEN.map((z) => ({
              label: (
                <>
                  {z.branche}
                  <span className="block text-xs font-normal text-black/50">
                    {z.gruppe}, {z.ab}
                    {z.stunde ? ` · ${eur(z.stunde)} pro Stunde` : ""}
                  </span>
                </>
              ),
              werte: [z.brutto, z.netto],
              hervorheben: z.branche === "Handel, Angestellte",
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Nennt der KV nur einen Stundenlohn, ist er mit 40 Wochenstunden × 52 ÷ 12 auf den Monat umgerechnet. Netto mit den
            Werten 2027, ohne Kinder, außerhalb Wiens. Höhere Gruppen und mehr Berufsjahre bringen mehr; Ihre Einstufung steht im
            Dienstzettel.
          </p>
        </Section>

        <Section
          id="handel"
          variant="muted"
          eyebrow="Beispiel Handel"
          eyebrowIcon={Store}
          title="Mindestgehalt im Handel 2027"
          intro="Größter Kollektivvertrag Österreichs. Ab 1.1.2027 steigen die Mindestgehälter der Angestellten um 2,9 % (WKO-Gehaltsordnung)."
        >
          <AtTabelle
            kopf={["Gruppe (1.–3. Jahr)", "Brutto 2026", "Brutto 2027", "Netto 2027"]}
            minWidth={480}
            zeilen={HANDEL.map((h) => ({
              label: h.label,
              werte: [h.b26, h.b27, berechne(h.b27).laufend.netto],
            }))}
          />
          <p className="text-sm text-black/65 mt-3">
            Mit mehr Berufsjahren und in höheren Beschäftigungsgruppen steigt das KV-Gehalt. Arbeiten Sie weniger als 38,5
            Stunden, rechnet der{" "}
            <Link href="/teilzeit-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">
              Teilzeit-Rechner Österreich
            </Link>{" "}
            Ihr KV-Gehalt um.
          </p>
        </Section>

        <Section
          id="netto"
          eyebrow="Netto"
          eyebrowIcon={Table2}
          title="Typische Mindestgehälter: brutto, netto, pro Stunde"
          intro="Angestellte, 14 Gehälter, Werte 2027, ohne Kinder, Bundesland außerhalb Wiens. Stundenlohn brutto bei 38,5 Wochenstunden ohne Sonderzahlungen."
        >
          <AtTabelle
            kopf={["Brutto / Monat", "Brutto / Stunde", "Netto / Monat", "Netto / Jahr"]}
            minWidth={560}
            zeilen={TABELLE.map((t) => ({
              label: (
                <>
                  {eur(t.b)}
                  {t.b === HANDEL_ANG && <span className="font-normal text-black/50"> · Handel Angestellte</span>}
                  {t.b === HANDEL_ARB && <span className="font-normal text-black/50"> · Handel Arbeiter</span>}
                  {t.b === 1500 && <span className="font-normal text-black/50"> · Sozialpartner-Ziel 2017</span>}
                </>
              ),
              werte: [t.stunde, t.netto, t.jahr],
              hervorheben: t.b === HANDEL_ANG,
            }))}
          />
        </Section>

        <Section id="kv" variant="muted" eyebrow="Kollektivvertrag" eyebrowIcon={Scale} title="Warum Österreich ohne gesetzlichen Mindestlohn auskommt" prose>
          <p>
            Rund 98 % der Arbeitsverhältnisse in Österreich fallen unter einen Kollektivvertrag. Weil Arbeitgeber über die
            Wirtschaftskammer Pflichtmitglieder sind, gilt der KV auch für Betriebe, die selbst nichts unterschrieben haben. Der
            KV legt nicht nur das Mindestgehalt fest, sondern meist auch Urlaubs- und Weihnachtsgeld, Zuschläge und Vorrückungen.
          </p>
          <p>
            Wichtig: Der KV-Lohn ist eine Untergrenze. Ihr Arbeitgeber darf mehr zahlen („Ist-Gehalt“) — bei den jährlichen
            KV-Abschlüssen steigen meist beide. Unterhalb der Geringfügigkeitsgrenze von {eur(AT_AKTUELL.sv.geringfuegigkeitsgrenze)}{" "}
            fallen keine Sozialversicherungsbeiträge an. Wie viel in Österreich tatsächlich verdient wird, zeigt das{" "}
            <Link href="/durchschnittsgehalt-oesterreich">Durchschnittsgehalt Österreich</Link>.
          </p>
          <p>
            Zum Vergleich: In Deutschland gilt ein gesetzlicher Mindestlohn von {eur(DE_STUNDE)} pro Stunde (2027). Mehr dazu im{" "}
            <Link href="/mindestlohn">Mindestlohn-Rechner Deutschland</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Mindestlohn in Österreich">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: WKO, Gehalts- und Lohnordnungen (Handel Angestellte und Arbeiter 2027, Gebäudereinigung 2027,
          Güterbeförderung 2027, Wachorgane 2027, Gastronomie/Hotellerie ab 1.10.2026, Friseure ab 1.4.2026); Kollektivvertrag
          Sozialwirtschaft Österreich 2027 (kollektivvertrag.at); Gewerkschaft vida (Taxi 2027); ORF (Abschluss Metallindustrie
          2026). Netto mit den Steuer- und Beitragswerten 2027. Stand 30.12.2026. Andere Branchen: siehe den jeweiligen
          Kollektivvertrag auf kollektivvertrag.at. Angaben ohne Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
