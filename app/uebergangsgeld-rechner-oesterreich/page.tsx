import Link from "next/link";
import { Table2, Scale, HelpCircle } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import UebergangsgeldRechnerAT from "./UebergangsgeldRechnerAT";
import { AT_JAHR, AT_VORJAHR, formatEURat as eur, AUSGLEICHSZULAGE } from "@/lib/oesterreich";
import { berechneUebergangsgeldAT, type EingabeUeGAT } from "@/lib/uebergangsgeldAT";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Übergangsgeld der Pensionsversicherung (Österreich). Rechenkern
 * lib/uebergangsgeldAT.ts (npm run test:uebergangsgeld-at), § 306 ASVG,
 * § 143a ASVG und § 293 ASVG gelesen am 19.12.2026, Richtsätze 2027 laut PVA
 * (30.12.2026); Umschulungsgeld nach § 39b AlVG laut AMS. Abgrenzung: /uebergangsgeld-rechner ist Deutschland.
 */

const PATH = "/uebergangsgeld-rechner-oesterreich";
const TITLE = "Übergangsgeld Österreich 2027: Höhe bei Reha (§ 306 ASVG)";
const DESCRIPTION =
  "Übergangsgeld der Pensionsversicherung berechnen: 10 % mehr mit Partner, 5 % je Kind, mindestens 1.351,57 €. Mit Abgrenzung zu Reha- und Umschulungsgeld.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "übergangsgeld österreich",
    "übergangsgeld pva",
    "übergangsgeld rechner österreich",
    "übergangsgeld reha österreich",
    "übergangsgeld höhe",
    "übergangsgeld pensionsversicherung",
    "übergangsgeld 2027",
  ],
});

const pct = (n: number) => n.toLocaleString("de-AT", { maximumFractionDigits: 1 }) + " %";
const AZ = AUSGLEICHSZULAGE[AT_JAHR];
const AZ_VORJAHR = AUSGLEICHSZULAGE[AT_VORJAHR];
const rechne = (e: Omit<EingabeUeGAT, "jahr">) => berechneUebergangsgeldAT({ ...e, jahr: AT_JAHR });

const FAELLE = [
  { label: "allein, keine Angehörigen", partner: false, kinder: 0 },
  { label: "Partner im Haushalt", partner: true, kinder: 0 },
  { label: "Partner + 1 Kind", partner: true, kinder: 1 },
  { label: "Partner + 2 Kinder", partner: true, kinder: 2 },
  { label: "allein + 1 Kind", partner: false, kinder: 1 },
];
const PENSIONEN = [1000, 1600, 2400];
const B_PAAR2 = rechne({ pension: 1600, partner: true, kinder: 2 });

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist das Übergangsgeld in Österreich?",
    a: `So hoch wie die Invaliditäts- oder Berufsunfähigkeitspension, die Ihnen in diesem Zeitpunkt zustehen würde. Für den Ehepartner oder die eingetragene PartnerIn kommen 10 % dazu, für jeden weiteren Angehörigen 5 % (§ 306 Abs. 2 ASVG). Mindestens gibt es den Ausgleichszulagen-Richtsatz: ${AT_JAHR} ${eur(AZ.allein)} für Alleinstehende und ${eur(AZ.paar)} für Ehepaare, plus ${eur(AZ.kind)} je Kind. Ist das Krankengeld höher, gibt es mindestens dieses.`,
  },
  {
    q: "Wer bekommt Übergangsgeld von der PVA?",
    a: "Versicherte, denen die Pensionsversicherung eine medizinische Rehabilitation oder eine Ausbildung im Rahmen der beruflichen Rehabilitation gewährt — aber nur, wenn kein Anspruch auf Rehabilitationsgeld oder Umschulungsgeld besteht. Bei medizinischer Rehabilitation gibt es Übergangsgeld außerdem erst ab der 27. Woche der Arbeitsunfähigkeit, die mit der Reha zusammenhängt. Davor zahlt in der Regel die Krankenkasse Krankengeld.",
  },
  {
    q: "Was ist der Unterschied zu Rehabilitationsgeld und Umschulungsgeld?",
    a: "Rehabilitationsgeld zahlt die Krankenversicherung bei vorübergehender Invalidität: so viel wie das Krankengeld, ab dem 43. Tag wie das erhöhte Krankengeld, mindestens den Richtsatz für Alleinstehende (§ 143a ASVG). Umschulungsgeld zahlt das AMS bei beruflicher Rehabilitation: so viel wie das Arbeitslosengeld, ab der ersten Maßnahme um 22 % erhöht. Übergangsgeld der Pensionsversicherung kommt nur in Frage, wenn keine dieser beiden Leistungen zusteht.",
  },
  {
    q: "Wie hoch ist der Richtsatz 2027?",
    a: `${eur(AZ.allein)} brutto im Monat für Alleinstehende und ${eur(AZ.paar)} für Ehepaare oder eingetragene PartnerInnen im gemeinsamen Haushalt. Für jedes Kind mit geringem eigenem Einkommen erhöht sich der Richtsatz um ${eur(AZ.kind)}. ${AT_VORJAHR} waren es ${eur(AZ_VORJAHR.allein)}, ${eur(AZ_VORJAHR.paar)} und ${eur(AZ_VORJAHR.kind)} je Kind.`,
  },
  {
    q: "Wird Einkommen auf das Übergangsgeld angerechnet?",
    a: "Ja. Erwerbseinkommen, Wiedereingliederungsgeld, Geldleistungen nach dem Arbeitslosenversicherungsgesetz und eine Beihilfe des AMS zur Deckung des Lebensunterhalts werden abgezogen (§ 306 Abs. 4 ASVG).",
  },
  {
    q: "Wie hoch ist die Pension aus geminderter Arbeitsfähigkeit?",
    a: "Sie richtet sich nach Ihrem Pensionskonto. Wer jünger als 60 ist, bekommt bei der Invaliditäts- oder Berufsunfähigkeitspension zusätzlich eine Zurechnung der Monate bis 60 — deshalb liegt sie meist über dem Betrag, den das Pensionskonto heute zeigt. Den genauen Betrag nennt Ihnen die Pensionsversicherung.",
  },
  {
    q: "Wird das Übergangsgeld jedes Jahr erhöht?",
    a: "Ja, mit Wirkung ab 1. Jänner mit dem Anpassungsfaktor, wie die Pensionen (§ 306 Abs. 2 ASVG). Auch der Richtsatz als Mindestbetrag steigt jedes Jahr.",
  },
  {
    q: "Gilt das auch für Deutschland?",
    a: "Nein. In Deutschland ist Übergangsgeld eine Lohnersatzleistung während der Reha (68 % bzw. 75 % des Nettos). Dafür gibt es unseren deutschen Übergangsgeld-Rechner.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Übergangsgeld" faqs={FAQS} />
      <AtHero crumb="Übergangsgeld" badge="Österreich · § 306 ASVG · 2027" title="Übergangsgeld-Rechner" accent="Österreich">
        <p>
          Wie hoch ist das Übergangsgeld der Pensionsversicherung während einer Rehabilitation? Geben Sie die Pension aus geminderter
          Arbeitsfähigkeit und Ihre Angehörigen ein: Der Rechner zeigt die Zuschläge, den Mindestbetrag nach dem Richtsatz{" "}
          ({eur(AZ.allein)}) und die Anrechnung von Einkommen.
        </p>
      </AtHero>

      <UebergangsgeldRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "tabelle", label: "Tabelle" },
            { id: "abgrenzung", label: "Reha-, Umschulungs- oder Übergangsgeld?" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="tabelle" eyebrow="Tabelle" eyebrowIcon={Table2} title="Übergangsgeld 2027 nach Pension und Angehörigen">
          <AtTabelle
            kopf={["Haushalt", "Zuschlag", ...PENSIONEN.map((p) => `bei ${eur(p)} Pension`)]}
            minWidth={620}
            formats={[pct, eur, eur, eur]}
            zeilen={FAELLE.map((f) => ({
              label: f.label,
              werte: [
                rechne({ pension: 1000, partner: f.partner, kinder: f.kinder }).zuschlagProzent,
                ...PENSIONEN.map((p) => rechne({ pension: p, partner: f.partner, kinder: f.kinder }).uebergangsgeld),
              ],
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Ohne Krankengeld-Vergleich und Anrechnung. Wo der Betrag über Pension plus Zuschlag liegt, greift der Richtsatz — etwa bei{" "}
            {eur(1600)} Pension mit Partner und zwei Kindern: {eur(B_PAAR2.berechnungsgrundlage)} werden auf {eur(B_PAAR2.uebergangsgeld)} aufgestockt.
          </p>
        </Section>

        <Section id="abgrenzung" variant="muted" eyebrow="Abgrenzung" eyebrowIcon={Scale} title="Rehabilitationsgeld, Umschulungsgeld oder Übergangsgeld?">
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm" style={{ minWidth: 620 }}>
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th className="px-4 py-3 font-bold">Leistung</th>
                  <th className="px-4 py-3 font-bold">Wer zahlt</th>
                  <th className="px-4 py-3 font-bold">Wann</th>
                  <th className="px-4 py-3 font-bold">Höhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-semibold">Rehabilitationsgeld</th>
                  <td className="px-4 py-3">Krankenversicherung</td>
                  <td className="px-4 py-3">vorübergehende Invalidität (mind. 6 Monate)</td>
                  <td className="px-4 py-3">wie Krankengeld, ab Tag 43 erhöht; mind. {eur(AZ.allein)}</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-semibold">Umschulungsgeld</th>
                  <td className="px-4 py-3">AMS</td>
                  <td className="px-4 py-3">berufliche Rehabilitation</td>
                  <td className="px-4 py-3">wie Arbeitslosengeld, ab der ersten Maßnahme Grundbetrag + 22 %</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 text-left font-semibold">Übergangsgeld</th>
                  <td className="px-4 py-3">Pensionsversicherung</td>
                  <td className="px-4 py-3">Reha ab der 27. Woche Arbeitsunfähigkeit oder Ausbildung — nur ohne die beiden anderen</td>
                  <td className="px-4 py-3">Pension aus geminderter Arbeitsfähigkeit + Zuschläge; mind. Richtsatz bzw. Krankengeld</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Wie viel netto von einer Pension bleibt, zeigt der{" "}
            <Link href="/pension-brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Pensionsrechner Österreich</Link>;
            für Deutschland gibt es den{" "}
            <Link href="/uebergangsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">deutschen Übergangsgeld-Rechner</Link>.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Übergangsgeld in Österreich">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quelle: § 306 ASVG (Übergangsgeld), § 143a ASVG (Rehabilitationsgeld), § 293 ASVG (Richtsätze; {AT_JAHR}: {eur(AZ.allein)} /{" "}
          {eur(AZ.paar)}, Erhöhung je Kind {eur(AZ.kind)}, laut PVA „Aktuelle Werte“), § 39b AlVG und AMS „Umschulungsgeld“. Stand
          30.12.2026, Angaben ohne Gewähr. Verbindlich ist der Bescheid der Pensionsversicherung.
        </AtQuellen>
      </div>
    </div>
  );
}
