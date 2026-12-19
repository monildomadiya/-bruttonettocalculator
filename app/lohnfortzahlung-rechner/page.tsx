import type { Metadata } from "next";
import Link from "next/link";
import LohnfortzahlungRechner from "./LohnfortzahlungRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { calculateNetto, formatEUR } from "@/lib/taxCalculator";
import { addDays, berechneLohnfortzahlung } from "@/lib/lohnfortzahlung";

/*
 * Lohnfortzahlung im Krankheitsfall (EFZG). Rechenkern lib/lohnfortzahlung.ts
 * (npm run test:lohnfortzahlung), Krankengeld aus lib/krankengeld.ts.
 * Stand 19.12.2026: keine EFZG-Änderung für 2027 beschlossen; Koalitionspläne
 * (Attest ab Tag 1, Ende der telefonischen Krankschreibung, Karenztag) ohne Gesetzentwurf.
 * Wenn ein Entwurf kommt: Abschnitt #2027 aktualisieren.
 */

const PATH = "/lohnfortzahlung-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Lohnfortzahlung-Rechner 2027: 6 Wochen, danach Krankengeld";
const DESCRIPTION =
  "Lohnfortzahlung im Krankheitsfall berechnen: Ende der 6 Wochen, Wartezeit im neuen Job, dieselbe Krankheit, Krankengeld danach und Nettoverlust pro Monat. Nach EFZG, Stand 2027.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "lohnfortzahlung rechner",
    "lohnfortzahlung im krankheitsfall",
    "entgeltfortzahlung rechner",
    "lohnfortzahlung 6 wochen berechnen",
    "lohnfortzahlung 2027",
    "lohnfortzahlung neuer job",
    "lohnfortzahlung gleiche krankheit",
    "krankengeld nach 6 wochen",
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

const START = "2027-01-04";
const a = "text-[#E60A1C] font-semibold hover:underline";
const datum = (iso: string | null) =>
  iso ? new Date(iso + "T00:00:00Z").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }) : "–";

const gehaelter = [2500, 3000, 3500, 4000, 5000, 6000].map((b) => {
  const netto = calculateNetto({ bruttoMonat: b, jahr: 2027, verheiratet: false, kirche: false, kinderlosUeber23: true }).nettoMonat;
  const r = berechneLohnfortzahlung({ auBeginn: START, auEnde: addDays(START, 89), bruttoMonat: b, nettoMonat: netto, kinderlos: true, jahr: 2027 });
  return { b, netto, kg: r.kgTagNetto * 30, luecke: r.luckeMonat };
});
const BSP = gehaelter.find((g) => g.b === 4000)!;
const dauern = [3, 14, 42, 60, 90, 180].map((t) => {
  const r = berechneLohnfortzahlung({ auBeginn: START, auEnde: addDays(START, t - 1), bruttoMonat: 4000, nettoMonat: BSP.netto, kinderlos: true });
  return { t, efz: r.efzTage, kg: r.krankengeldTage, ende: r.efzEnde };
});
const WARTE = berechneLohnfortzahlung({ auBeginn: "2027-01-10", auEnde: "2027-03-31", beschaeftigtSeit: "2027-01-01", bruttoMonat: 4000, nettoMonat: BSP.netto, kinderlos: true });

const faqs = [
  {
    q: "Wie lange bekomme ich Lohnfortzahlung bei Krankheit?",
    a: "Bis zu sechs Wochen, also 42 Kalendertage, je Krankheit (§ 3 EFZG). Wochenenden und Feiertage zählen mit. Der Arbeitgeber zahlt in dieser Zeit 100 % des regelmäßigen Gehalts weiter. Danach zahlt die Krankenkasse Krankengeld, wenn Sie gesetzlich versichert sind.",
  },
  {
    q: "Wie viel Krankengeld bekomme ich nach sechs Wochen?",
    a: `70 % des Bruttogehalts, aber höchstens 90 % des Nettogehalts. Davon gehen noch Renten-, Arbeitslosen- und Pflegebeitrag ab. Bei ${formatEUR(4000)} brutto (Steuerklasse 1, kinderlos, 2027) sind das etwa ${formatEUR(BSP.kg)} im Monat statt ${formatEUR(BSP.netto)} netto — rund ${formatEUR(BSP.luecke)} weniger.`,
  },
  {
    q: "Gibt es Lohnfortzahlung im neuen Job?",
    a: `Erst nach vier Wochen ununterbrochenem Arbeitsverhältnis (§ 3 Abs. 3 EFZG). Wer vorher krank wird, bekommt in dieser Zeit Krankengeld von der Krankenkasse. Danach zahlt der Arbeitgeber die vollen sechs Wochen. Beispiel: Arbeitsbeginn 1.1.2027, krank ab 10.1. — Krankengeld bis ${datum(WARTE.wartezeitEnde)}, Lohnfortzahlung vom ${datum(WARTE.efzBeginn)} bis ${datum(WARTE.efzEnde)}.`,
  },
  {
    q: "Was gilt bei derselben Krankheit?",
    a: "Werden Sie wegen derselben Krankheit erneut krankgeschrieben, werden die früheren Tage auf die sechs Wochen angerechnet (Fortsetzungserkrankung). Einen neuen Anspruch auf sechs Wochen gibt es, wenn Sie wegen dieser Krankheit mindestens sechs Monate nicht arbeitsunfähig waren oder seit Beginn der ersten Krankschreibung zwölf Monate vergangen sind. Bei einer anderen Krankheit beginnen die sechs Wochen neu — außer die neue Krankheit kommt während der laufenden Krankschreibung hinzu.",
  },
  {
    q: "Zählt der Tag, an dem ich bei der Arbeit krank werde?",
    a: "Nein. Wer während der Arbeit erkrankt und nach Hause geht, bekommt diesen Tag normal bezahlt. Die sechs Wochen beginnen erst am nächsten Tag.",
  },
  {
    q: "Was wird bei der Lohnfortzahlung bezahlt?",
    a: "Das Gehalt, das Sie bei Ihrer regelmäßigen Arbeitszeit bekommen hätten, inklusive regelmäßiger Zulagen wie Schicht- oder Nachtzuschlägen. Nicht dazu gehören die Vergütung für Überstunden und Aufwendungsersatz wie Spesen (§ 4 EFZG). Ein Tarifvertrag kann eine andere Berechnung festlegen.",
  },
  {
    q: "Bekommen Minijobber Lohnfortzahlung?",
    a: "Ja, auch Minijobber und Aushilfen haben nach vier Wochen Anspruch auf bis zu sechs Wochen Lohnfortzahlung. Krankengeld danach gibt es im Minijob aber nicht, weil dafür keine eigene Krankenversicherung mit Krankengeldanspruch besteht.",
  },
  {
    q: "Ändert sich die Lohnfortzahlung 2027?",
    a: "Nach dem Stand vom 19. Dezember 2026 nicht. Diskutiert werden eine Attestpflicht ab dem ersten Krankheitstag, das Ende der telefonischen Krankschreibung und ein Karenztag ohne Lohn. Beschlossen ist davon nichts, ein Gesetzentwurf liegt nicht vor. Heute gilt: Eine ärztliche Bescheinigung ist ab dem vierten Kalendertag nötig, der Arbeitgeber darf sie früher verlangen.",
  },
  {
    q: "Bekommt der Arbeitgeber die Lohnfortzahlung erstattet?",
    a: "Kleine Betriebe mit bis zu 30 Beschäftigten nehmen am Umlageverfahren U1 teil. Die Krankenkasse erstattet ihnen je nach gewähltem Tarif 40 bis 80 % des fortgezahlten Gehalts (Aufwendungsausgleichsgesetz). Größere Arbeitgeber tragen die Kosten selbst.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Lohnfortzahlung-Rechner 2027"
        url={URL}
        breadcrumbLabel="Lohnfortzahlung-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <LohnfortzahlungRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Lohnfortzahlung in Kürze" prose>
            <p>
              Bei Krankheit zahlt der Arbeitgeber <strong>sechs Wochen (42 Kalendertage)</strong> das volle Gehalt weiter — ab dem ersten
              Krankheitstag, im neuen Job aber erst nach vier Wochen Beschäftigung. Ab dem 43. Tag zahlt die Krankenkasse Krankengeld: 70 %
              vom Brutto, höchstens 90 % vom Netto. Bei {formatEUR(4000)} brutto fehlen dann rund <strong>{formatEUR(BSP.luecke)}</strong> netto
              im Monat.
            </p>
            <p>
              Beispiel: krank ab Montag, 4. Januar 2027, Lohnfortzahlung bis {datum(dauern[2].ende)}, Krankengeld ab dem Folgetag.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Tabelle: Krankengeld statt Gehalt nach sechs Wochen (2027)" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[520px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Brutto im Monat</th>
                    <th className="py-2 px-2 text-right">Netto (Lohnfortzahlung)</th>
                    <th className="py-2 px-2 text-right">Krankengeld netto</th>
                    <th className="py-2 pl-2 text-right">weniger pro Monat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {gehaelter.map((g) => (
                    <tr key={g.b}>
                      <td className="py-2 pr-3 font-semibold">{formatEUR(g.b)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(g.netto)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(g.kg)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">− {formatEUR(g.luecke)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Steuerklasse 1, kinderlos, ohne Kirchensteuer, Werte 2027, 30-Tage-Monat. Krankengeld ist steuerfrei, erhöht aber über den
              Progressionsvorbehalt den Steuersatz auf das übrige Einkommen.
            </p>
          </Section>

          <Section id="dauer" variant="card" title="Wer zahlt wie lange? Nach Dauer der Krankschreibung" prose>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[440px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">krank für</th>
                    <th className="py-2 px-2 text-right">Arbeitgeber zahlt</th>
                    <th className="py-2 pl-2 text-right">Krankengeld</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {dauern.map((d) => (
                    <tr key={d.t}>
                      <td className="py-2 pr-3 font-semibold">{d.t} Tage</td>
                      <td className="py-2 px-2 text-right font-mono">{d.efz} Tage</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{d.kg ? `${d.kg} Tage` : "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm">
              Eine Krankheit, Arbeitsverhältnis länger als vier Wochen. Krankengeld gibt es wegen derselben Krankheit höchstens 78 Wochen in
              drei Jahren; die Wochen der Lohnfortzahlung zählen dabei mit.
            </p>
          </Section>

          <Section id="2027" variant="card" title="Lohnfortzahlung 2027: Was geplant ist" prose>
            <p>
              Für 2027 ist am Entgeltfortzahlungsgesetz nichts geändert. In der Koalition werden eine Attestpflicht ab dem ersten Tag, das Ende
              der telefonischen Krankschreibung und ein unbezahlter Karenztag diskutiert; ein Gesetzentwurf liegt bis zum {STAND} nicht vor.
              Geändert hat sich 2027 nur das Krankengeld, wenn das Arbeitsverhältnis während der Krankheit endet: dann gibt es 60 % des Nettos
              (67 % mit Kind), siehe <Link href="/krankengeld-rechner" className={a}>Krankengeld-Rechner</Link>.
            </p>
          </Section>

          <Section id="mehr" variant="muted" title="Passende Rechner" prose>
            <p>
              Das genaue Krankengeld mit Höchstbetrag rechnet der <Link href="/krankengeld-rechner" className={a}>Krankengeld-Rechner</Link>, bei
              kranken Kindern der <Link href="/kinderkrankengeld-rechner" className={a}>Kinderkrankengeld-Rechner</Link>. Ihr normales Netto zeigt
              der <Link href="/" className={a}>Brutto-Netto-Rechner</Link>, die Kosten für den Betrieb der{" "}
              <Link href="/arbeitgeber-brutto-netto-rechner" className={a}>Arbeitgeber-Rechner</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Sechs Wochen nach § 3 EFZG als 42 Kalendertage ab dem ersten Krankheitstag (bei Erkrankung während der Arbeit ab dem Folgetag),
              Wartezeit von vier Wochen nach § 3 Abs. 3, Anrechnung früherer Tage derselben Krankheit. Das Netto rechnet unser
              Lohnsteuer-Rechenkern, das Krankengeld nach § 47 SGB V mit Höchstbetrag. Getestet gegen handgerechnete Fälle.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, keine Rechtsberatung; Tarifverträge können günstigere Regeln haben. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/entgfg/__3.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 3 EFZG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/entgfg/__4.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 4 EFZG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/entgfg/__5.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 5 EFZG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__47.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 47 SGB V</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zur Lohnfortzahlung">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
