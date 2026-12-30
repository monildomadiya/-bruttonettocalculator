import Link from "next/link";
import { Table2, Scale, CalendarClock, HelpCircle } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import WitwenpensionRechnerAT from "./WitwenpensionRechnerAT";
import { AT_JAHR, AT_VORJAHR, formatEURat as eur, PENSIONSANPASSUNG_2027 } from "@/lib/oesterreich";
import { basisProzentsatz, berechneWitwenpensionAT, WITWENPENSION_AT } from "@/lib/witwenpensionAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Witwenpension-Rechner Österreich. Rechenkern lib/witwenpensionAT.ts
 * (npm run test:witwenpension-at), § 264 ASVG gelesen am 19.12.2026,
 * Beträge laut PVA (2026) und Arbeiterkammer (2027, geprüft 30.12.2026).
 * Semrush AT (18.12.2026):
 * "witwenpension rechner" ~880 Suchen/Monat.
 */

const PATH = "/witwenpension-rechner-oesterreich";
const TITLE = "Witwenpension Rechner Österreich 2027: Höhe berechnen";
const DESCRIPTION =
  "Witwenpension 2027 berechnen: 0 bis 60 % der Pension, Erhöhung bis 2.705,67 €, Obergrenze 8.460 €, befristet oder unbefristet. Mit Netto und Beispielen.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "witwenpension rechner",
    "witwenpension berechnen",
    "witwenpension österreich",
    "witwerpension rechner",
    "witwenpension höhe",
    "witwenpension 2027",
    "witwenpension erhöhung 2027",
    "witwenpension 2026",
  ],
});

const pct = (n: number) => n.toLocaleString("de-AT", { maximumFractionDigits: 1 }) + " %";
const G = WITWENPENSION_AT.grenzbetrag[AT_JAHR];
const G_VORJAHR = WITWENPENSION_AT.grenzbetrag[AT_VORJAHR];
const signed = (n: number) => (n > 0 ? "+ " + eur(n) : n < 0 ? "− " + eur(-n) : "–");
const jahre = (n: number) => (n === 0 ? "sofort" : n + " Jahre");

/** Anteil der Witwe am Einkommen des Verstorbenen → Prozentsatz (Abs. 2). */
const ANTEILE = [
  { label: "Verstorbener verdiente 3× so viel (oder mehr)", anteil: 100 / 3 },
  { label: "Verstorbener verdiente doppelt so viel", anteil: 50 },
  { label: "Verstorbener verdiente 1,5× so viel", anteil: 200 / 3 },
  { label: "beide gleich viel", anteil: 100 },
  { label: "Sie verdienten 1,5× so viel", anteil: 150 },
  { label: "Sie verdienten doppelt so viel", anteil: 200 },
  { label: "Sie verdienten 2⅓× so viel (oder mehr)", anteil: 700 / 3 },
];

/** Beispiele mit 2.000 € Pension des Verstorbenen. */
const BSP = [
  { label: "Kein eigenes Einkommen, gleiches Einkommen vorher", eV: 60000, eW: 60000, eigen: 0 },
  { label: "Eigene Pension 1.200 €, Verstorbener verdiente doppelt so viel", eV: 72000, eW: 36000, eigen: 1200 },
  { label: "Eigener Lohn 2.500 €, gleiches Einkommen vorher", eV: 60000, eW: 60000, eigen: 2500 },
  { label: "Eigener Lohn 4.000 €, Sie verdienten 1,5× so viel", eV: 60000, eW: 90000, eigen: 4000 },
].map((b) => ({ ...b, r: berechneWitwenpensionAT({ pensionVerstorben: 2000, einkommenVerstorben2J: b.eV, einkommenWitwe2J: b.eW, eigenesEinkommenMonat: b.eigen, jahr: AT_JAHR }) }));

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist die Witwenpension in Österreich?",
    a: `Zwischen 0 und 60 % der Pension, die der verstorbene Ehepartner bezogen hat oder bezogen hätte. Den Prozentsatz bestimmt das Verhältnis der Einkommen beider Ehepartner in den letzten zwei Kalenderjahren vor dem Tod: Bei gleichem Einkommen sind es 40 %, hat der Verstorbene dreimal so viel verdient, 60 %. Verdiente die Witwe mehr als das 2⅓-Fache, ist es 0 %. Beispiel: Bei ${eur(2000)} Pension und gleichem Einkommen sind es ${eur(800)}, ohne eigenes Einkommen wird auf 60 % = ${eur(1200)} erhöht.`,
  },
  {
    q: "Wie wird die Witwenpension berechnet?",
    a: "Nach § 264 ASVG: Zuerst werden die Einkommen beider Ehepartner aus den zwei Kalenderjahren vor dem Tod zusammengezählt und jeweils durch 24 geteilt. Dann wird berechnet, wie viel Prozent die Berechnungsgrundlage der Witwe von der des Verstorbenen ausmacht. Bei 100 % gibt es 40 % Witwenpension; für jeden Prozentpunkt darunter kommen 0,3 Punkte dazu, für jeden darüber 0,3 Punkte weg — mindestens 0, höchstens 60 %.",
  },
  {
    q: "Wann wird die Witwenpension erhöht?",
    a: `Wenn Ihr eigenes Einkommen und die Witwenpension zusammen unter ${eur(G)} brutto im Monat liegen (Wert ${AT_JAHR}; ${AT_VORJAHR}: ${eur(G_VORJAHR)}). Dann wird der Prozentsatz so weit erhöht, dass Sie diesen Betrag erreichen, höchstens aber bis 60 %. Ist 60 % der Pension des Verstorbenen mehr als ${eur(G)}, gilt dieser höhere Betrag als Grenze. Ändert sich Ihr Einkommen, wird die Erhöhung neu berechnet; eine weitere Erhöhung gibt es nur auf Antrag.`,
  },
  {
    q: "Wird die Witwenpension gekürzt, wenn ich arbeite?",
    a: `Nur bei hohem Einkommen: Liegen eigenes Einkommen und Witwenpension zusammen über ${eur(WITWENPENSION_AT.obergrenze)} im Monat, wird die Witwenpension um den Überhang gekürzt, bis auf null. Darunter dürfen Sie unbegrenzt dazuverdienen. Ein höheres eigenes Einkommen kann aber die Erhöhung auf bis zu 60 % verringern oder wegfallen lassen.`,
  },
  {
    q: "Wie lange bekommt man Witwenpension?",
    a: `In der Regel unbefristet. Befristet auf ${WITWENPENSION_AT.befristetMonate} Monate nach dem Sterbemonat ist sie, wenn Sie beim Tod jünger als 35 waren und die Ehe kürzer als 10 Jahre gedauert hat — oder wenn Sie älter waren, die Ehe kurz war und Ihr Partner bei der Heirat schon in Pension oder über dem Regelpensionsalter war. Die Befristung entfällt, wenn ein Kind aus der Ehe stammt, Sie beim Tod schwanger waren oder ein waisenpensionsberechtigtes Kind des Verstorbenen bei Ihnen lebt.`,
  },
  {
    q: "Steigt die Witwenpension 2027?",
    a: `Ja, mit der Pensionsanpassung 2027: um ${pct(PENSIONSANPASSUNG_2027.satz * 100)}, wenn Ihr gesamtes Pensionseinkommen im Dezember 2026 höchstens ${eur(PENSIONSANPASSUNG_2027.grenze)} brutto beträgt, darüber um den Fixbetrag von ${eur(PENSIONSANPASSUNG_2027.fixbetrag)}. Eigene Pension und Witwenpension werden dafür zusammengezählt. Auch der Grenzbetrag für die Erhöhung auf bis zu 60 % steigt, von ${eur(G_VORJAHR)} auf ${eur(G)}. Die Obergrenze von ${eur(WITWENPENSION_AT.obergrenze)} bleibt gleich.`,
  },
  {
    q: "Muss ich Steuern auf die Witwenpension zahlen?",
    a: "Ja, die Witwenpension ist lohnsteuerpflichtig, und es werden 6 % Krankenversicherung abgezogen. Haben Sie daneben eine eigene Pension oder einen Lohn, werden die Einkünfte zusammen versteuert; die Pensionsversicherung zieht die Lohnsteuer dann oft gemeinsam ab, sonst kommt es zu einer Nachzahlung in der Arbeitnehmerveranlagung.",
  },
  {
    q: "Was passiert mit der Witwenpension bei Wiederheirat?",
    a: "Sie erlischt. Bei einer unbefristeten Witwenpension gibt es als Abfertigung einmalig das 35-Fache der monatlichen Witwenpension (ohne Ausgleichszulage), bei einer befristeten nichts. Endet die neue Ehe durch Tod oder Scheidung, kann die alte Witwenpension auf Antrag wiederaufleben, frühestens zweieinhalb Jahre nach dem Erlöschen.",
  },
  {
    q: "Wann muss ich die Witwenpension beantragen?",
    a: "Innerhalb von sechs Monaten nach dem Tod, dann wird sie ab dem Tag nach dem Todestag gezahlt. Bei einem späteren Antrag gibt es sie erst ab dem Antragstag. Den Antrag stellen Sie bei der Pensionsversicherung, auch online.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Witwenpension" faqs={FAQS} />
      <AtHero crumb="Witwenpension" badge="Österreich · § 264 ASVG · 2027" title="Witwenpension-Rechner" accent="Österreich">
        <p>
          Wie hoch ist die Witwen- oder Witwerpension? Geben Sie die Pension des verstorbenen Ehepartners und die Einkommen der
          letzten zwei Jahre ein: Der Rechner zeigt den Prozentsatz, die Erhöhung bis {eur(G)}, eine Kürzung über{" "}
          {eur(WITWENPENSION_AT.obergrenze)} und ob die Pension befristet ist.
        </p>
      </AtHero>

      <WitwenpensionRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "prozentsatz", label: "Prozentsatz-Tabelle" },
            { id: "beispiele", label: "Beispiele" },
            { id: "befristung", label: "Befristet oder unbefristet" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="prozentsatz" eyebrow="Tabelle" eyebrowIcon={Table2} title="Witwenpension in Prozent: die Tabelle nach § 264 ASVG">
          <AtTabelle
            kopf={["Einkommen vor dem Tod", "Ihr Anteil", "Witwenpension", "bei 2.000 € Pension"]}
            minWidth={540}
            formats={[pct, pct, eur]}
            zeilen={ANTEILE.map((a) => ({
              label: a.label,
              werte: [a.anteil, basisProzentsatz(a.anteil), (2000 * basisProzentsatz(a.anteil)) / 100],
              hervorheben: a.anteil === 100,
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Basisprozentsatz vor der Erhöhung. Liegen eigenes Einkommen und Witwenpension zusammen unter {eur(G)} ({AT_JAHR}), wird
            bis höchstens 60 % aufgestockt.
          </p>
        </Section>

        <Section id="beispiele" eyebrow="Beispiele" eyebrowIcon={Scale} title="Beispiele: 2.000 € Pension des Verstorbenen">
          <AtTabelle
            kopf={["Fall", "Basisprozentsatz", "Basispension", "Erhöhung / Kürzung", "Endprozentsatz", "Witwenpension"]}
            minWidth={680}
            formats={[pct, eur, signed, pct, eur]}
            zeilen={BSP.map((b) => ({
              label: b.label,
              werte: [b.r.basisProzent, b.r.basisPension, b.r.erhoehung - b.r.kuerzung, b.r.endProzent, b.r.pension],
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Einkommen der zwei Jahre vor dem Tod jeweils zusammengerechnet. Netto werden 6 % Krankenversicherung und Lohnsteuer
            abgezogen; wie viel von Ihrer Gesamtpension bleibt, zeigt der{" "}
            <Link href="/pension-brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Pensionsrechner Österreich</Link>.
          </p>
        </Section>

        <Section id="befristung" variant="muted" eyebrow="Dauer" eyebrowIcon={CalendarClock} title="Befristete und unbefristete Witwenpension">
          <AtTabelle
            kopf={["Situation beim Tod", "Unbefristet ab Ehedauer"]}
            minWidth={460}
            format={jahre}
            zeilen={[
              { label: "Sie waren jünger als 35", werte: [10] },
              { label: "Partner war bei der Heirat in Pension, Altersunterschied bis 20 Jahre", werte: [3] },
              { label: "… Altersunterschied über 20 bis 25 Jahre", werte: [5] },
              { label: "… Altersunterschied über 25 Jahre", werte: [10] },
              { label: "Partner war bei der Heirat über dem Regelpensionsalter (nicht in Pension)", werte: [2] },
              { label: "alle anderen Fälle ab 35", werte: [0] },
            ]}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Sonst ist die Witwenpension auf {WITWENPENSION_AT.befristetMonate} Monate nach dem Sterbemonat befristet. Keine Befristung, wenn ein
            Kind aus der Ehe stammt, Sie beim Tod schwanger waren oder ein waisenpensionsberechtigtes Kind des Verstorbenen bei Ihnen
            lebt. Für Deutschland gelten andere Regeln: siehe{" "}
            <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente brutto netto</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Witwenpension">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quelle: § 264 ASVG (Ausmaß der Witwen-/Witwerpension), § 258 ASVG (Befristung); Pensionsversicherungsanstalt,
          „Witwen- und Witwerpension“ (Grenzbetrag {eur(G_VORJAHR)} für 2026, Leistungsobergrenze{" "}
          {eur(WITWENPENSION_AT.obergrenze)}); Arbeiterkammer, „Hinterbliebenenpension“ (Grenzbetrag {eur(G)} für 2027). Stand
          30.12.2026, Angaben ohne Gewähr. Verbindlich ist der Bescheid der Pensionsversicherung.
        </AtQuellen>
      </div>
    </div>
  );
}
