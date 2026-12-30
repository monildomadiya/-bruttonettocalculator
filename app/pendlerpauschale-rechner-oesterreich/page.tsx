import Link from "next/link";
import { Table2, Clock, HelpCircle, Wallet } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import PendlerRechnerAT from "./PendlerRechnerAT";
import { AT_AKTUELL, AT_JAHR, AT_VORJAHR, AT_WERTE, formatEURat as eur } from "@/lib/oesterreich";
import { pendlerAT } from "@/lib/pendlerAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Pendlerpauschale Österreich 2027 (Beträge wie 2026). Rechenkern
 * lib/pendlerAT.ts auf lib/oesterreich.ts (npm run test:pendler-at).
 * SV-Rückerstattung 2027 bis 508 €, mit Pendlerpauschale bis 767 €: USP
 * „Negativsteuer“, geprüft 30.12.2026.
 */

const PATH = "/pendlerpauschale-rechner-oesterreich";
const TITLE = "Pendlerpauschale Rechner Österreich 2027 + Pendlereuro";
const DESCRIPTION =
  "Pendlerpauschale 2027 berechnen: kleines oder großes, Zumutbarkeit der Öffis (60–120 Minuten), Pendlereuro 6 € pro km und Ihre Steuerersparnis pro Jahr.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pendlerpauschale rechner",
    "pendlerpauschale 2027",
    "pendlerpauschale österreich",
    "pendlereuro 2027",
    "pendlerpauschale 2026",
    "großes pendlerpauschale",
    "kleines pendlerpauschale",
    "pendlerrechner",
  ],
});

const PP = AT_AKTUELL.pendlerpauschale;
const VAB = AT_AKTUELL.vabErhoeht;
const STAFFEL = [
  { label: "2 bis 20 km", klein: 0, gross: PP.gross[0].betrag, km: 10 },
  { label: "20 bis 40 km", klein: PP.klein[0].betrag, gross: PP.gross[1].betrag, km: 30 },
  { label: "40 bis 60 km", klein: PP.klein[1].betrag, gross: PP.gross[2].betrag, km: 50 },
  { label: "über 60 km", klein: PP.klein[2].betrag, gross: PP.gross[3].betrag, km: 70 },
];
const BRUTTO = [2000, 2500, 3000, 4000, 5000];
const ERSPARNIS = BRUTTO.map((b) => {
  const k = pendlerAT({ km: 30, oeffiMinuten: 50, tage: 20, bruttoMonat: b, jahr: AT_JAHR });
  const g = pendlerAT({ km: 30, oeffiMinuten: 0, keineOeffis: true, tage: 20, bruttoMonat: b, jahr: AT_JAHR });
  return { b, klein: k.ersparnisJahr ?? 0, gross: g.ersparnisJahr ?? 0 };
});
const E3000 = ERSPARNIS.find((z) => z.b === 3000)!;

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist das Pendlerpauschale 2027?",
    a: `Kleines Pendlerpauschale (Öffis zumutbar): ${eur0(PP.klein[0].betrag)} im Jahr ab 20 km, ${eur0(PP.klein[1].betrag)} ab 40 km, ${eur0(PP.klein[2].betrag)} ab 60 km. Großes Pendlerpauschale (Öffis unzumutbar): ${eur0(PP.gross[0].betrag)} ab 2 km, ${eur0(PP.gross[1].betrag)} ab 20 km, ${eur0(PP.gross[2].betrag)} ab 40 km, ${eur0(PP.gross[3].betrag)} ab 60 km. Die Beträge werden nicht an die Inflation angepasst und sind deshalb gleich wie ${AT_VORJAHR}.`,
  },
  {
    q: "Wie hoch ist der Pendlereuro 2027?",
    a: "Sechs Euro pro Kilometer der einfachen Strecke und Jahr, wie seit 1. Jänner 2026 (vorher zwei Euro). Bei 30 km sind das 180 € im Jahr. Der Pendlereuro ist ein Absetzbetrag: Er wird direkt von der Lohnsteuer abgezogen und steht jedem zu, der Anspruch auf ein Pendlerpauschale hat.",
  },
  {
    q: "Wann ist die Benützung öffentlicher Verkehrsmittel unzumutbar?",
    a: "Bis 60 Minuten Wegzeit (eine Richtung) sind Öffis immer zumutbar, über 120 Minuten nie. Dazwischen gilt eine Höchstdauer von 60 Minuten plus eine Minute pro Kilometer, also bei 30 km 90 Minuten. Unzumutbar sind Öffis außerdem, wenn auf mindestens der halben Strecke keines fährt (oder nicht zur Arbeitszeit), und mit einem Behindertenpass mit entsprechendem Vermerk.",
  },
  {
    q: "Wie viele Tage muss ich pendeln?",
    a: "Das volle Pendlerpauschale gibt es ab 11 Fahrtagen im Monat. Bei 8 bis 10 Tagen stehen zwei Drittel zu, bei 4 bis 7 Tagen ein Drittel. Das gilt auch für den Pendlereuro. Teilzeitkräfte und Homeoffice-Tage fallen damit in die niedrigeren Stufen.",
  },
  {
    q: "Wie viel bringt das Pendlerpauschale netto?",
    a: `Das Pendlerpauschale senkt die Bemessungsgrundlage, die Ersparnis hängt also vom Steuersatz ab; der Pendlereuro kommt voll dazu. Bei 3.000 € brutto und 30 km sind es etwa ${eur(E3000.klein)} im Jahr mit dem kleinen und ${eur(E3000.gross)} mit dem großen Pendlerpauschale.`,
  },
  {
    q: "Wie beantrage ich das Pendlerpauschale?",
    a: "Mit dem Pendlerrechner des Finanzministeriums: Ausdruck (Formular L 34 EDV) beim Arbeitgeber abgeben, dann wird es monatlich in der Lohnverrechnung berücksichtigt. Alternativ in der Arbeitnehmerveranlagung im Nachhinein für bis zu fünf Jahre.",
  },
  {
    q: "Bekomme ich Pendlerpauschale mit einem Firmenauto?",
    a: "Nein, wenn Sie das Firmenauto auch privat für den Arbeitsweg nutzen dürfen, steht kein Pendlerpauschale zu. Für ein Firmenfahrrad oder E-Bike gilt das nicht.",
  },
  {
    q: "Was ist mit Geringverdienern?",
    a: `Wer Anspruch auf ein Pendlerpauschale hat, bekommt ${AT_JAHR} einen erhöhten Verkehrsabsetzbetrag (${eur0(VAB.betrag)} statt ${eur0(
      AT_AKTUELL.verkehrsabsetzbetrag
    )} bis ${eur0(VAB.voll)} Einkommen) und bei der Arbeitnehmerveranlagung eine höhere SV-Rückerstattung (Negativsteuer) von bis zu 767 € statt 508 €. Für ${AT_VORJAHR} sind es ${eur0(
      AT_WERTE[AT_VORJAHR].vabErhoeht.betrag
    )} Verkehrsabsetzbetrag und bis zu 750 € Rückerstattung.`,
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Pendlerpauschale" faqs={FAQS} />
      <AtHero crumb="Pendlerpauschale" badge="Österreich · 2027 · Pendlereuro 6 €" title="Pendlerpauschale-Rechner" accent="Österreich">
        <p>
          Kleines oder großes Pendlerpauschale? Der Rechner prüft die Zumutbarkeit der Öffis nach der Pendlerverordnung, kürzt
          nach Fahrtagen und zeigt Pendlereuro und Steuerersparnis aus Ihrem Gehalt.
        </p>
      </AtHero>

      <PendlerRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "betraege", label: "Beträge 2027" },
            { id: "zumutbarkeit", label: "Kleines oder großes?" },
            { id: "ersparnis", label: "Ersparnis nach Gehalt" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="betraege" eyebrow="Tabelle" eyebrowIcon={Table2} title="Pendlerpauschale 2027: alle Beträge">
          <AtTabelle
            kopf={["Entfernung", "Kleines / Jahr", "Großes / Jahr", "Großes / Monat", "Pendlereuro (Beispiel)"]}
            minWidth={600}
            formats={[(v) => (v === 0 ? "–" : eur(v)), eur, eur, eur]}
            zeilen={STAFFEL.map((s) => ({
              label: s.label,
              werte: [s.klein, s.gross, s.gross / 12, AT_AKTUELL.pendlereuroProKm * s.km],
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Jahresbeträge nach § 16 Abs. 1 Z 6 EStG, 2026 und 2027 gleich (nicht indexiert). Pendlereuro: 6 € × km der einfachen Strecke,
            hier für 10, 30, 50 und 70 km.
          </p>
        </Section>

        <Section id="zumutbarkeit" eyebrow="Zumutbarkeit" eyebrowIcon={Clock} title="Kleines oder großes Pendlerpauschale?">
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-black/75 leading-relaxed">
            <li><strong className="text-[#16181D]">Bis 60 Minuten</strong> Wegzeit mit Öffis: zumutbar, kleines Pendlerpauschale (ab 20 km).</li>
            <li><strong className="text-[#16181D]">60 bis 120 Minuten:</strong> zumutbar bis 60 Minuten + 1 Minute je Kilometer (30 km → 90 Minuten), darüber großes.</li>
            <li><strong className="text-[#16181D]">Über 120 Minuten:</strong> immer unzumutbar, großes Pendlerpauschale.</li>
            <li>Auf mindestens der halben Strecke kein Öffi oder Behindertenpass mit Vermerk: großes Pendlerpauschale ab 2 km.</li>
          </ul>
          <p className="text-sm text-black/65 mt-3">Die Wegzeit zählt vom Verlassen der Wohnung bis zum Arbeitsbeginn, inklusive Fußwegen und Wartezeiten.</p>
        </Section>

        <Section id="ersparnis" variant="muted" eyebrow="Ersparnis" eyebrowIcon={Wallet} title="Steuerersparnis durch Pendlerpauschale und Pendlereuro">
          <AtTabelle
            kopf={["Brutto / Monat (14×)", "Kleines, 30 km", "Großes, 30 km"]}
            minWidth={460}
            zeilen={ERSPARNIS.map((z) => ({ label: eur(z.b), werte: [z.klein, z.gross], hervorheben: z.b === 3000 }))}
          />
          <p className="text-sm text-black/65 mt-3">
            Ersparnis pro Jahr inklusive Pendlereuro (180 €), Tarif {AT_JAHR}, angestellt, ohne Kinder, mit unserem{" "}
            <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner Österreich</Link>{" "}
            gerechnet. Pendeln Sie nach Deutschland? Dort gilt die{" "}
            <Link href="/pendlerpauschale-rechner" className="text-[#E60A1C] font-semibold hover:underline">deutsche Pendlerpauschale</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Pendlerpauschale">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: § 16 Abs. 1 Z 6 und § 33 Abs. 5 EStG 1988 mit Inflationsanpassungsverordnung 2027; Pendlerverordnung; Bundesministerium für Finanzen,
          „Allgemeines zum Pendlerpauschale“ und „Unzumutbarkeit der Benützung eines Massenverkehrsmittels“; USP,
          „Negativsteuer“ (SV-Rückerstattung 2027). Verbindlich ist der BMF-Pendlerrechner. Stand 30.12.2026, Angaben ohne
          Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
