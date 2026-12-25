import type { Metadata } from "next";
import Link from "next/link";
import UebergangsgeldRechner from "./UebergangsgeldRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { uebergangsgeld, regelentgeltMaxTag, UEG } from "@/lib/uebergangsgeld";
import { krankengeldTag } from "@/lib/krankengeld";
import { formatEUR } from "@/lib/taxCalculator";

/*
 * Übergangsgeld der Rentenversicherung bei Reha. Rechenkern lib/uebergangsgeld.ts
 * (npm run test:uebergangsgeld), §§ 66, 67 SGB IX am Gesetzestext geprüft.
 */

const PATH = "/uebergangsgeld-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Übergangsgeld-Rechner 2027: Höhe bei Reha (68 % / 75 %)";
const DESCRIPTION =
  "Übergangsgeld berechnen: 68 % bzw. 75 % von 80 % des Bruttos, höchstens das Netto, ohne Abzüge. Mit Tabelle nach Gehalt und Vergleich zum Krankengeld.";
const STAND = "25. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "übergangsgeld rechner",
    "übergangsgeld berechnen",
    "übergangsgeld reha",
    "übergangsgeld höhe",
    "übergangsgeld rentenversicherung",
    "übergangsgeld 2027",
    "übergangsgeld oder krankengeld",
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

const BRUTTO = [2000, 2500, 3000, 3500, 4000, 5000, 6000];
const zeilen = BRUTTO.map((b) => {
  const o = uebergangsgeld({ bruttoMonat: b, mitKind: false });
  const m = uebergangsgeld({ bruttoMonat: b, mitKind: true });
  const kg = krankengeldTag(b, o.nettoMonat, true, 2027);
  return { b, netto: o.nettoMonat, ohne: o.tag, ohneMonat: o.monat, mit: m.tag, mitMonat: m.monat, kg: kg.nettoKg };
});
const B3500 = zeilen.find((z) => z.b === 3500)!;
const MAX_TAG = regelentgeltMaxTag(2027);
const MAX_TAG_2026 = regelentgeltMaxTag(2026);
const MAX_UEG = MAX_TAG * UEG.basisQuote * UEG.satzMitKind;

const faqs = [
  {
    q: "Wie hoch ist das Übergangsgeld?",
    a: `68 % der Berechnungsgrundlage, mit Kind 75 %. Die Berechnungsgrundlage sind 80 % Ihres Bruttogehalts, höchstens aber Ihr Nettogehalt (§ 66 SGB IX). Bei 3.500 € brutto in Steuerklasse I sind das etwa ${formatEUR(B3500.ohne)} am Tag (${formatEUR(B3500.ohneMonat)} im Monat), mit Kind ${formatEUR(B3500.mit)} am Tag.`,
  },
  {
    q: "Werden vom Übergangsgeld Sozialabgaben abgezogen?",
    a: `Nein. Die Beiträge zur Kranken-, Pflege-, Renten- und Arbeitslosenversicherung trägt die Rentenversicherung als Rehabilitationsträger (§ 251 SGB V, § 170 SGB VI). Das Übergangsgeld wird ohne Abzüge ausgezahlt. Trotzdem ist es meist niedriger als das Krankengeld: rund 68 % (mit Kind 75 %) des bisherigen Nettos, das Krankengeld nach Abzügen rund 78 %. Bei 3.500 € brutto sind das ${formatEUR(B3500.ohne)} statt ${formatEUR(B3500.kg)} am Tag.`,
  },
  {
    q: "Ist Übergangsgeld steuerpflichtig?",
    a: "Es ist steuerfrei, unterliegt aber dem Progressionsvorbehalt (§ 32b EStG). Das erhöht den Steuersatz auf Ihr übriges Einkommen im selben Jahr; bei mehr als 410 € Lohnersatzleistungen im Jahr müssen Sie eine Steuererklärung abgeben.",
  },
  {
    q: "Wann bekommt man 75 % statt 68 %?",
    a: "Wenn Sie mindestens ein Kind haben, für das Sie Kindergeld oder Kinderfreibetrag bekommen können, ein Stiefkind in Ihren Haushalt aufgenommen haben, oder Ihr Ehe- oder Lebenspartner Sie pflegt und deshalb nicht arbeiten kann (§ 66 Abs. 1 S. 3 SGB IX).",
  },
  {
    q: "Wie werden Weihnachts- und Urlaubsgeld berücksichtigt?",
    a: "Einmalzahlungen der letzten zwölf Monate werden zu einem 360stel auf das tägliche Regelentgelt aufgeschlagen, und das Nettoentgelt wird im gleichen Verhältnis erhöht (§ 67 Abs. 1 SGB IX). Bei 3.000 € Weihnachtsgeld steigt das Regelentgelt um 8,33 € pro Tag.",
  },
  {
    q: "Wie hoch ist das Übergangsgeld höchstens?",
    a: `Das Regelentgelt zählt nur bis zur Beitragsbemessungsgrenze der Rentenversicherung: 2027 sind das 106.200 € im Jahr, also ${formatEUR(MAX_TAG)} am Tag (2026: ${formatEUR(MAX_TAG_2026)}). Daraus ergeben sich höchstens ${formatEUR(MAX_UEG)} Übergangsgeld am Tag (mit Kind), wenn das Netto die 80-%-Grenze nicht begrenzt.`,
  },
  {
    q: "Ab wann wird Übergangsgeld gezahlt?",
    a: "Für Arbeitnehmer erst, wenn der Arbeitgeber kein Gehalt mehr zahlt. In den ersten sechs Wochen einer Arbeitsunfähigkeit läuft die Entgeltfortzahlung, Zeiten vor der Reha werden angerechnet. Wer vorher Krankengeld bekommen hat, wechselt mit Reha-Beginn zum Übergangsgeld. Den Antrag stellen Sie zusammen mit dem Reha-Antrag bei der Rentenversicherung.",
  },
  {
    q: "Wie viel Übergangsgeld gibt es nach Arbeitslosengeld?",
    a: "Wer unmittelbar vor der Reha Arbeitslosengeld bezogen hat, bekommt Übergangsgeld in Höhe des bisherigen Arbeitslosengeldes (§ 21 Abs. 4 SGB VI). Für Selbstständige wird es aus dem Arbeitseinkommen des letzten Kalenderjahres berechnet. Beides deckt dieser Rechner nicht ab.",
  },
  {
    q: "Ist das Übergangsgeld der Bundeswehr dasselbe?",
    a: "Nein. Soldatinnen und Soldaten auf Zeit bekommen nach dem Dienstzeitende Übergangsgebührnisse (75 % der letzten Dienstbezüge für bis zu 60 Monate) und eine Übergangsbeihilfe nach dem Soldatenversorgungsgesetz. Das hat mit dem Reha-Übergangsgeld nichts zu tun; dafür gibt es unseren Übergangsgebührnisse-Rechner.",
  },
  {
    q: "Wie ist das Übergangsgeld in Österreich geregelt?",
    a: "Anders: Dort richtet es sich nach der Invaliditäts- oder Berufsunfähigkeitspension, die zustehen würde, plus 10 % für den Partner und 5 % je Kind, mindestens dem Ausgleichszulagen-Richtsatz (§ 306 ASVG). Es gibt es nur, wenn kein Rehabilitations- oder Umschulungsgeld zusteht. Dafür gibt es unseren Übergangsgeld-Rechner für Österreich.",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Übergangsgeld-Rechner 2027"
        url={URL}
        breadcrumbLabel="Übergangsgeld-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-25"
      />
      <UebergangsgeldRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Übergangsgeld in Kürze" prose>
            <p>
              Während einer medizinischen oder beruflichen Reha der Rentenversicherung bekommen Sie <strong>Übergangsgeld</strong>,
              sobald Ihr Arbeitgeber kein Gehalt mehr zahlt. Es beträgt <strong>68 %</strong> (mit Kind <strong>75 %</strong>)
              von 80 % Ihres Bruttos, höchstens von Ihrem Netto, und wird ohne Abzüge ausgezahlt.
            </p>
            <p>
              Bei 3.500 € brutto (Steuerklasse I) sind das etwa <strong>{formatEUR(B3500.ohneMonat)}</strong> im Monat, mit Kind{" "}
              <strong>{formatEUR(B3500.mitMonat)}</strong>, also rund {Math.round((B3500.ohneMonat / B3500.netto) * 100)} bzw.{" "}
              {Math.round((B3500.mitMonat / B3500.netto) * 100)} % des bisherigen Nettos.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Übergangsgeld-Tabelle 2027 nach Bruttogehalt" prose>
            <p>
              Steuerklasse I, ohne Kirchensteuer und Einmalzahlungen, Netto wie ab Januar 2027 abgerechnet. Monat = 30 Tage.
              Krankengeld netto zum Vergleich (kinderlos).
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Brutto / Monat</th>
                    <th className="py-2 px-2 text-right">Netto / Monat</th>
                    <th className="py-2 px-2 text-right">68 % / Tag</th>
                    <th className="py-2 px-2 text-right">68 % / Monat</th>
                    <th className="py-2 px-2 text-right">75 % / Monat</th>
                    <th className="py-2 pl-2 text-right">Krankengeld / Tag</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {zeilen.map((z) => (
                    <tr key={z.b}>
                      <td className="py-2 pr-3 font-semibold">{formatEUR(z.b)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.netto)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.ohne)}</td>
                      <td className="py-2 px-2 text-right font-mono font-bold">{formatEUR(z.ohneMonat)}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.mitMonat)}</td>
                      <td className="py-2 pl-2 text-right font-mono">{formatEUR(z.kg)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="berechnung" variant="card" title="So wird Übergangsgeld berechnet" prose>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Regelentgelt:</strong> Bruttogehalt des letzten abgerechneten Monats geteilt durch 30, plus ein 360stel der
                Einmalzahlungen der letzten zwölf Monate. Höchstens {formatEUR(MAX_TAG)} am Tag (Beitragsbemessungsgrenze der Rentenversicherung 2027).
              </li>
              <li>
                <strong>Berechnungsgrundlage:</strong> 80 % des Regelentgelts, aber nicht mehr als das Nettoentgelt pro Tag.
              </li>
              <li>
                <strong>Satz:</strong> 68 % der Berechnungsgrundlage, 75 % mit Kind oder pflegendem Partner.
              </li>
              <li>
                <strong>Auszahlung:</strong> pro Kalendertag, ohne Abzug von Sozialbeiträgen. Nach einem Jahr wird die Grundlage
                an die Lohnentwicklung angepasst (§ 70 SGB IX).
              </li>
            </ol>
          </Section>

          <Section id="mehr" variant="muted" title="Krank, Reha, Rente: weitere Rechner" prose>
            <p>
              <Link href="/krankengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Krankengeld</Link>,{" "}
              <Link href="/kinderkrankengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kinderkrankengeld</Link>,{" "}
              <Link href="/erwerbsminderungsrente-rechner" className="text-[#E60A1C] font-semibold hover:underline">Erwerbsminderungsrente</Link> und{" "}
              <Link href="/arbeitslosengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Arbeitslosengeld</Link>. Übergangsgeld nach der Bundeswehr:{" "}
              <Link href="/uebergangsgebuehrnisse-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgebührnisse-Rechner</Link>. Österreich:{" "}
              <Link href="/uebergangsgeld-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgeld nach § 306 ASVG</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Berechnung nach §§ 66, 67 SGB IX in Verbindung mit §§ 20, 21 SGB VI; Beitragsbemessungsgrenze der
              Rentenversicherung 2027 (106.200 €). Das Netto rechnen wir mit dem amtlichen Rechenweg der Lohnsteuer und den
              Sozialabgaben 2027. Unser Rechenkern ist gegen handgerechnete Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, verbindlich rechnet die Deutsche Rentenversicherung. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_9_2018/__66.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 66 SGB IX</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_9_2018/__67.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 67 SGB IX</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_6/__21.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 21 SGB VI</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__251.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 251 SGB V</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Übergangsgeld">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
