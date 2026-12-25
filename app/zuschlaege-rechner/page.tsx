import type { Metadata } from "next";
import Link from "next/link";
import ZuschlaegeRechner from "./ZuschlaegeRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { ZUSCHLAG_ARTEN, berechneZuschlaege, grundlohnJeStunde, nettoMitZuschlaegen, type ZuschlagRecht, type ZuschlagZeile } from "@/lib/zuschlaege";
import { SEITENJAHR } from "@/lib/seitenjahr";

/*
 * Sonntags-, Feiertags- und Nachtzuschläge (§ 3b EStG, § 1 SvEV).
 * Rechenkern lib/zuschlaege.ts (npm run test:zuschlaege), Gesetzestext und
 * R 3b LStR gelesen am 19.12.2026. 2027 nur als Szenario nach BT-Drs. 21/8235
 * (EStRefG nicht beschlossen). Abgrenzung: /ueberstunden-rechner rechnet
 * ausgezahlte Überstunden mit EINER Zuschlagsart.
 */

const PATH = "/zuschlaege-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Zuschläge-Rechner 2027: Nacht-, Sonntags- & Feiertagszuschlag";
const DESCRIPTION =
  "Nacht-, Sonntags- und Feiertagszuschläge berechnen: was steuerfrei und sozialversicherungsfrei ist und wie viel 2027 netto bleibt. Mit allen Prozentsätzen.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "zuschläge rechner",
    "nachtzuschlag rechner",
    "sonntagszuschlag rechner",
    "feiertagszuschlag berechnen",
    "steuerfreie zuschläge berechnen",
    "nachtzuschlag steuerfrei",
    "sonntagszuschlag steuerfrei",
    "zuschläge § 3b estg",
    "schichtzulage netto",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "website",
    siteName: "BruttoNettoCalculator.com",
  },
};

// Beispiel-Schichtmix für einen Monat: 30 Nacht-, 16 Sonntags-, 8 Feiertagsstunden zu den Höchstsätzen.
const MIX: ZuschlagZeile[] = [
  { art: "nacht", stunden: 30, satz: 0.25 },
  { art: "sonntag", stunden: 16, satz: 0.5 },
  { art: "feiertag", stunden: 8, satz: 1.25 },
];
const GEHAELTER = [2500, 3000, 3500, 4500, 6000, 9000];
const beispiel = GEHAELTER.map((g) => {
  const gl = grundlohnJeStunde(g, 40);
  const e = berechneZuschlaege({ grundlohn: gl, zeilen: MIX });
  const n = nettoMitZuschlaegen({ monatsbrutto: g, ergebnis: e, steuerklasse: 1, kirche: false, kinderlosUeber23: true, jahr: SEITENJAHR });
  return { g, gl, e, n };
});
const B3000 = beispiel.find((b) => b.g === 3000)!;

// Geltendes Recht vs. Reformentwurf bei hohem Grundlohn: 10 Sonntagsstunden × 50 % bei 60 €/Std.
const GL_HOCH = 60;
const so = (recht: ZuschlagRecht, tv: boolean) =>
  berechneZuschlaege({ grundlohn: GL_HOCH, zeilen: [{ art: "sonntag", stunden: 10, satz: 0.5 }], recht, tarifvertrag: tv });
const HEUTE = so("geltend", false);
const S27 = so("2027entwurf", false);
const S27TV = so("2027entwurf", true);

const pct = (x: number) => (x * 100).toLocaleString("de-DE") + " %";
const eurStd = (x: number) => formatEUR(x) + "/Std.";

const faqs = [
  {
    q: "Welche Zuschläge sind steuerfrei?",
    a: "Nach § 3b EStG sind Zuschläge steuerfrei, soweit sie diese Sätze des Grundlohns nicht übersteigen: 25 % für Nachtarbeit (20 bis 6 Uhr), 40 % für Nachtarbeit von 0 bis 4 Uhr, wenn die Schicht vor Mitternacht begonnen hat, 50 % für Sonntagsarbeit, 125 % für gesetzliche Feiertage und Silvester ab 14 Uhr sowie 150 % für Heiligabend ab 14 Uhr, den 1. und 2. Weihnachtsfeiertag und den 1. Mai. Voraussetzung: Die Arbeit wurde zu diesen Zeiten tatsächlich geleistet und der Zuschlag wird zusätzlich zum Grundlohn gezahlt.",
  },
  {
    q: "Wie berechne ich den Nachtzuschlag?",
    a: `Grundlohn je Stunde × Zuschlagssatz × Nachtstunden. Bei Monatsgehalt ist der Grundlohn das Gehalt geteilt durch das 4,35-Fache der Wochenstunden (R 3b LStR): ${formatEUR(3000)} bei 40 Stunden ergeben ${eurStd(B3000.gl)}. 25 % davon sind ${eurStd(B3000.gl * 0.25)}, bei 30 Nachtstunden also ${formatEUR(B3000.gl * 0.25 * 30)} im Monat — steuer- und beitragsfrei.`,
  },
  {
    q: "Wie viel bringt ein Sonntagszuschlag netto?",
    a: `Solange der Grundlohn höchstens 25 € pro Stunde beträgt und der Zuschlag 50 % nicht übersteigt, kommt er ungekürzt an: keine Lohnsteuer, keine Sozialabgaben. Mit dem Beispiel-Schichtplan (30 Nacht-, 16 Sonntags- und 8 Feiertagsstunden) bekommt jemand mit ${formatEUR(3000)} Grundgehalt ${formatEUR(B3000.e.gezahlt)} Zuschläge brutto und ${formatEUR(B3000.n.zuschlagNetto)} netto. Wären sie normaler Lohn, blieben nur ${formatEUR(B3000.n.nettoVollVersteuert - B3000.n.nettoOhne)}.`,
  },
  {
    q: "Was gilt, wenn Sonntag und Nacht oder Feiertag und Sonntag zusammenfallen?",
    a: "Nacht- und Sonntags- bzw. Feiertagszuschlag werden zusammengerechnet: Sonntagsnacht bis 75 % (25 + 50), Feiertagsnacht bis 150 % (25 + 125) steuerfrei — auch wenn der Arbeitgeber nur einen einzigen Zuschlag zahlt (R 3b Abs. 3 LStR). Fällt ein Feiertag auf einen Sonntag, gilt dagegen nur der Feiertagssatz, Sonntags- und Feiertagszuschlag werden nicht addiert (R 3b Abs. 4). Wer eine Schicht vor Mitternacht beginnt, arbeitet bis 4 Uhr des Folgetags noch begünstigt am Sonntag oder Feiertag.",
  },
  {
    q: "Gibt es eine Obergrenze?",
    a: "Ja, beim Grundlohn: Steuerfrei bleibt der Zuschlag nur, soweit er auf höchstens 50 € Grundlohn pro Stunde berechnet ist (§ 3b Abs. 2 EStG). In der Sozialversicherung liegt die Grenze bei 25 € pro Stunde (§ 1 SvEV). Zwischen 25 € und 50 € ist der Zuschlag also steuerfrei, aber beitragspflichtig; über 50 € ist der Teil darüber auch steuerpflichtig. Liegt das Gehalt schon über der Beitragsbemessungsgrenze, fallen auf diesen Teil keine weiteren Beiträge an.",
  },
  {
    q: "Was ändert sich 2027?",
    a: `Im Januar nichts: Die Grenzen von 50 € und 25 € Grundlohn gelten weiter. Der Regierungsentwurf zum Einkommensteuerreformgesetz 2027 (BT-Drs. 21/8235) hebt die Grundlohngrenze für Sonntags- und Feiertagsarbeit von 50 € auf 75 € pro Stunde an; für Nachtarbeit bleibt es bei 50 €. Sonntags- und Feiertagszuschläge aus einem geltenden Tarifvertrag sollen bis zu dieser Grenze auch beitragsfrei sein, alle anderen und Nachtzuschläge weiter nur bis 25 €. Beispiel: 10 Sonntagsstunden bei ${eurStd(GL_HOCH)} — steuerfrei heute ${formatEUR(HEUTE.steuerfrei)}, nach dem Entwurf ${formatEUR(S27.steuerfrei)}. Das Gesetz ist noch nicht beschlossen; im Rechner lässt es sich als Variante einschalten.`,
  },
  {
    q: "Sind Zuschläge im Urlaub oder bei Krankheit steuerfrei?",
    a: "Nein. Steuerfrei sind nur Zuschläge für tatsächlich geleistete Arbeit zu den begünstigten Zeiten. Zahlt der Arbeitgeber im Urlaub oder bei Krankheit die Zuschläge weiter, die Sie sonst bekommen hätten, ist das normaler steuer- und beitragspflichtiger Arbeitslohn.",
  },
  {
    q: "Zählen steuerfreie Zuschläge beim Elterngeld oder Arbeitslosengeld?",
    a: "Nein. Das Elterngeld rechnet nur mit steuerpflichtigem Einkommen, Arbeitslosengeld und Krankengeld nur mit beitragspflichtigem Entgelt. Steuer- und beitragsfreie Zuschläge erhöhen diese Leistungen also nicht. Wer viele Nacht- und Sonntagsdienste hat, sollte das vor der Elternzeit oder einer Kündigung einplanen.",
  },
  {
    q: "Muss der Arbeitgeber Zuschläge zahlen?",
    a: "Für Nachtarbeit verlangt § 6 Abs. 5 Arbeitszeitgesetz einen angemessenen Ausgleich — freie Tage oder einen Zuschlag, sofern kein Tarifvertrag etwas regelt. Einen gesetzlichen Anspruch auf Sonntags- oder Feiertagszuschläge gibt es nicht; dafür steht Beschäftigten ein Ersatzruhetag zu (§ 11 ArbZG). Die Höhe der Zuschläge ergibt sich aus Tarifvertrag, Betriebsvereinbarung oder Arbeitsvertrag.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Zuschläge-Rechner 2027"
        url={URL}
        breadcrumbLabel="Zuschläge-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <ZuschlaegeRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Steuerfreie Zuschläge in Kürze" prose>
            <p>
              Zuschläge für <strong>Nacht-, Sonntags- und Feiertagsarbeit</strong> sind bis zu festen Prozentsätzen des Grundlohns{" "}
              <strong>steuerfrei</strong> und bis zu einem Grundlohn von 25 € pro Stunde auch <strong>sozialversicherungsfrei</strong>.
              Das Grundgehalt wird normal versteuert, der Zuschlag kommt bei den meisten Beschäftigten ohne Abzüge an.
            </p>
            <p>
              Beispiel: {formatEUR(3000)} Grundgehalt, 40 Wochenstunden, im Monat 30 Nacht-, 16 Sonntags- und 8 Feiertagsstunden —{" "}
              {formatEUR(B3000.e.gezahlt)} Zuschläge, davon <strong>{formatEUR(B3000.n.zuschlagNetto)} netto</strong>. Als normaler
              Lohn wären es nur {formatEUR(B3000.n.nettoVollVersteuert - B3000.n.nettoOhne)}.
            </p>
          </Section>

          <Section id="saetze" variant="card" title="Steuerfreie Zuschlagssätze nach § 3b EStG" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Arbeitszeit</th>
                    <th className="py-2 px-2 text-right">steuerfrei bis</th>
                    <th className="py-2 pl-2 text-right">bei {eurStd(B3000.gl)} Grundlohn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {ZUSCHLAG_ARTEN.map((a) => (
                    <tr key={a.key}>
                      <td className="py-2 pr-3 font-semibold">{a.label}</td>
                      <td className="py-2 px-2 text-right font-mono">{pct(a.maxSatz)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{eurStd(B3000.gl * a.maxSatz)}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 pr-3 font-semibold">Sonntagsnacht (Nacht + Sonntag)</td>
                    <td className="py-2 px-2 text-right font-mono">75 %</td>
                    <td className="py-2 pl-2 text-right font-mono font-bold">{eurStd(B3000.gl * 0.75)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold">Feiertagsnacht (Nacht + Feiertag)</td>
                    <td className="py-2 px-2 text-right font-mono">150 %</td>
                    <td className="py-2 pl-2 text-right font-mono font-bold">{eurStd(B3000.gl * 1.5)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Grundlohn {eurStd(B3000.gl)} = {formatEUR(3000)} ÷ (4,35 × 40 Stunden). Steuerfrei höchstens auf 50 € Grundlohn, beitragsfrei
              höchstens auf 25 €.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Tabelle: Was von den Zuschlägen netto bleibt" prose>
            <p>
              Gleicher Schichtplan bei verschiedenen Gehältern: 30 Nacht- (25 %), 16 Sonntags- (50 %) und 8 Feiertagsstunden (125 %),
              40 Wochenstunden, Steuerklasse I, kinderlos, ohne Kirchensteuer, Netto ab Januar 2027.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Grundgehalt</th>
                    <th className="py-2 px-2 text-right">Grundlohn</th>
                    <th className="py-2 px-2 text-right">Zuschläge brutto</th>
                    <th className="py-2 px-2 text-right">davon netto</th>
                    <th className="py-2 pl-2 text-right">Vorteil ggü. Lohn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {beispiel.map((b) => (
                    <tr key={b.g}>
                      <td className="py-2 pr-3 font-semibold">{formatEUR(b.g)}</td>
                      <td className="py-2 px-2 text-right font-mono">{eurStd(b.gl)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(b.e.gezahlt)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{formatEUR(b.n.zuschlagNetto)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{formatEUR(b.n.vorteil)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Bis etwa {formatEUR(25 * 4.35 * 40)} Grundgehalt (25 €/Std.) kommen die Zuschläge voll an. Darüber fallen auf einen Teil
              Sozialabgaben an, über {formatEUR(50 * 4.35 * 40)} (50 €/Std.) auch Steuern.
            </p>
          </Section>

          <Section id="regeln" variant="card" title="Die Regeln, die oft übersehen werden" prose>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Nur tatsächliche Arbeit:</strong> Zuschläge, die im Urlaub, bei Krankheit oder pauschal ohne Bezug zu den
                geleisteten Stunden gezahlt werden, sind steuerpflichtig.
              </li>
              <li>
                <strong>Zusammenrechnen:</strong> Nacht plus Sonntag oder Feiertag wird addiert; Feiertag am Sonntag zählt nur als
                Feiertag.
              </li>
              <li>
                <strong>Schicht über Mitternacht:</strong> Wer vor 0 Uhr anfängt, bekommt von 0 bis 4 Uhr bis 40 % Nachtzuschlag, und
                diese Stunden zählen noch zum Sonntag oder Feiertag des Vortags.
              </li>
              <li>
                <strong>Überstundenzuschläge</strong> sind nicht begünstigt. Fallen Überstunden in die Nacht, gilt nur der
                Nachtzuschlag-Anteil als steuerfrei — das rechnet der{" "}
                <Link href="/ueberstunden-rechner" className="text-[#E60A1C] font-semibold hover:underline">Überstunden-Rechner</Link>.
              </li>
              <li>
                <strong>Feiertage am Arbeitsort:</strong> Maßgeblich sind die Feiertage des Bundeslands, in dem Sie arbeiten; Oster- und
                Pfingstsonntag gelten immer als Feiertag.
              </li>
            </ul>
          </Section>

          <Section id="2027" variant="card" title="2027: Höhere Grenze für Sonntags- und Feiertagszuschläge geplant" prose>
            <p>
              Der Regierungsentwurf des Einkommensteuerreformgesetzes 2027 (BT-Drs. 21/8235) will die Grundlohngrenze für Sonntags- und
              Feiertagsarbeit auf <strong>75 €</strong> pro Stunde anheben; Nachtarbeit bleibt bei 50 €. Tariflich geregelte Sonntags- und
              Feiertagszuschläge sollen dann bis zur selben Grenze auch beitragsfrei sein. <strong>Beschlossen ist das noch nicht</strong> — der
              Bundestag hat 2026 nicht mehr abgestimmt.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">10 Sonntagsstunden × 50 % bei {eurStd(GL_HOCH)}</th>
                    <th className="py-2 px-2 text-right">steuerfrei</th>
                    <th className="py-2 pl-2 text-right">beitragsfrei</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {[
                    { l: "Geltendes Recht", r: HEUTE },
                    { l: "Entwurf, ohne Tarifvertrag", r: S27 },
                    { l: "Entwurf, mit Tarifvertrag", r: S27TV },
                  ].map((x) => (
                    <tr key={x.l}>
                      <td className="py-2 pr-3 font-semibold">{x.l}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(x.r.steuerfrei)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{formatEUR(x.r.beitragsfrei)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">Gezahlt werden jeweils {formatEUR(HEUTE.gezahlt)}. Im Rechner oben lässt sich der Entwurf einschalten.</p>
          </Section>

          <Section id="mehr" variant="muted" title="Passende Rechner" prose>
            <p>
              Das ganze Gehalt rechnet der{" "}
              <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner</Link>, die Abrechnung Posten für
              Posten der{" "}
              <Link href="/lohnabrechnung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Lohnabrechnung-Rechner</Link>. Für
              Stundenlöhne gibt es den{" "}
              <Link href="/stundenlohn-rechner" className="text-[#E60A1C] font-semibold hover:underline">Stundenlohn-Rechner</Link>, für
              Schichtberufe den Überblick{" "}
              <Link href="/brutto-netto/pflege" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto in der Pflege</Link>. Vor der
              Elternzeit lohnt der{" "}
              <Link href="/elterngeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Elterngeld-Rechner</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Steuerfreier Teil je Zuschlagsart = Stunden × Grundlohn (höchstens 50 €) × gezahlter Satz (höchstens Höchstsatz),
              beitragsfreier Teil ebenso mit höchstens 25 €. Das Netto entspricht der Abrechnung ab Januar 2027: Der beitragspflichtige Teil
              erhöht die Sozialabgaben, nur der steuerpflichtige Teil die Lohnsteuer. Getestet gegen handgerechnete Fälle.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Steuerberatung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/estg/__3b.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 3b EStG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svev/__1.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 1 SvEV</a>,{" "}
              R 3b Lohnsteuer-Richtlinien,{" "}
              <a href="https://dserver.bundestag.de/btd/21/082/2108235.pdf" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">BT-Drs. 21/8235</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zu Nacht-, Sonntags- und Feiertagszuschlägen">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
