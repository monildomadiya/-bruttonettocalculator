import type { Metadata } from "next";
import Link from "next/link";
import UebergangsgeldBeamteRechner from "./UebergangsgeldBeamteRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { faktorBeamte } from "@/lib/uebergangsgeldBeamte";

/*
 * Übergangsgeld für entlassene Beamte (Bund). Rechenkern lib/uebergangsgeldBeamte.ts
 * (npm run test:uebergangsgeld-beamte), § 47 BeamtVG und §§ 1, 3 AltGG am
 * Gesetzestext geprüft (19.12.2026). Landesrecht nicht modelliert.
 * Abgrenzung: /uebergangsgeld-rechner (Reha), /uebergangsgebuehrnisse-rechner (SaZ).
 */

const PATH = "/uebergangsgeld-beamte-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Übergangsgeld Beamte Rechner 2026: Höhe bei Entlassung (§ 47 BeamtVG)";
const DESCRIPTION =
  "Übergangsgeld für Beamte berechnen: nach einem Jahr das 1-fache der Dienstbezüge, je weiteres Jahr +0,5, höchstens das 6-fache. Für Probebeamte, mit Tabelle und Ausschlussgründen.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "übergangsgeld beamte",
    "übergangsgeld beamte rechner",
    "übergangsgeld beamter auf probe",
    "übergangsgeld § 47 beamtvg",
    "entlassung beamter übergangsgeld",
    "übergangsgeld beamte berechnen",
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

const BEISPIEL = 4200;
const JAHRE = [1, 2, 3, 4, 5, 6, 8, 10, 11];
const fx = (x: number) => x.toLocaleString("de-DE", { maximumFractionDigits: 1 });

const faqs = [
  {
    q: "Wie hoch ist das Übergangsgeld für Beamte?",
    a: `Nach einem vollen Jahr Beschäftigungszeit das Einfache der Dienstbezüge des letzten Monats, für jedes weitere volle Jahr die Hälfte mehr, höchstens das Sechsfache (§ 47 Abs. 1 BeamtVG). Nach 3 Jahren ist es also das Doppelte — bei ${formatEUR(BEISPIEL)} Dienstbezügen ${formatEUR(2 * BEISPIEL)}. Das Maximum ist nach 11 Jahren erreicht.`,
  },
  {
    q: "Wer bekommt Übergangsgeld?",
    a: "Beamte mit Dienstbezügen, die vom Dienstherrn entlassen werden — typisch sind Beamte auf Probe, die sich nicht bewährt haben oder dienstunfähig sind, ohne die Voraussetzungen für ein Ruhegehalt zu erfüllen. Anwärter (Beamte auf Widerruf) erhalten Anwärterbezüge statt Dienstbezügen und deshalb kein Übergangsgeld.",
  },
  {
    q: "Gibt es Übergangsgeld bei Entlassung auf eigenen Antrag?",
    a: "Nein. § 47 BeamtVG setzt voraus, dass der Beamte nicht auf eigenen Antrag entlassen wird. Wer selbst geht, wird in der gesetzlichen Rentenversicherung nachversichert. Bundesbeamte auf Lebenszeit können stattdessen Altersgeld wählen, wenn sie mindestens fünf Jahre altersgeldfähige Dienstzeit haben, davon vier im Bundesdienst, und das vor dem Ausscheiden erklären (§§ 1, 3 Altersgeldgesetz).",
  },
  {
    q: "Wann gibt es kein Übergangsgeld?",
    a: "Außer bei eigenem Antrag auch dann nicht, wenn die Entlassung auf einem Dienstvergehen oder vergleichbarem Verhalten beruht, wenn ein Unterhaltsbeitrag nach § 15 BeamtVG bewilligt wird, wenn die Zeit als ruhegehaltfähige Dienstzeit angerechnet wird oder wenn der Beamte entlassen wird, weil er Richter oder Beamter auf Zeit wird (§ 47 Abs. 3 BeamtVG).",
  },
  {
    q: "Was zählt als Beschäftigungszeit?",
    a: "Die ununterbrochene hauptberufliche, bezahlte Tätigkeit beim selben Dienstherrn — auch als Angestellter vor der Verbeamtung — und bei einer Versetzung die Zeit beim früheren Dienstherrn. Teilzeit zählt nur anteilig: zwei Jahre mit halber Stelle sind ein Jahr. Für die Höhe gelten aber die vollen Dienstbezüge des Amtes.",
  },
  {
    q: "Wie wird das Übergangsgeld ausgezahlt?",
    a: "In Monatsbeträgen für die Zeit nach der Entlassung, wie vorher die Dienstbezüge (§ 47 Abs. 4 BeamtVG), längstens bis zum Monat, in dem die gesetzliche Altersgrenze erreicht wird. Stirbt der Empfänger, bekommen die Hinterbliebenen den Rest in einer Summe.",
  },
  {
    q: "Wird neues Einkommen angerechnet?",
    a: "Ja. Wer während des Bezugs wieder Erwerbs- oder Erwerbsersatzeinkommen hat — etwa ein neues Gehalt oder Arbeitslosengeld —, dem wird das Übergangsgeld um diesen Betrag gekürzt (§ 47 Abs. 5 BeamtVG). Den genauen Abzug berechnet die Versorgungsstelle.",
  },
  {
    q: "Ist das Übergangsgeld steuerpflichtig?",
    a: "Ja, Übergangsgelder wegen Entlassung aus dem Dienstverhältnis sind seit 2006 voll steuerpflichtig. Unsere Beträge sind brutto. Wie viel netto bleibt, hängt außerdem davon ab, wie Sie nach der Entlassung krankenversichert sind — die Beihilfe endet mit dem Beamtenverhältnis.",
  },
  {
    q: "Gilt das auch für Landesbeamte?",
    a: "Dieser Rechner bildet § 47 BeamtVG für Bundesbeamte ab. Landesbeamte und Kommunalbeamte haben eigene Landesbeamtenversorgungsgesetze; prüfen Sie dort die Regelung zum Übergangsgeld. Für entlassene politische Beamte gilt eine Sonderregel (§ 47a BeamtVG: 71,75 % der Bezüge aus der Endstufe, sechs Monate bis drei Jahre).",
  },
];

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Übergangsgeld Beamte Rechner"
        url={URL}
        breadcrumbLabel="Übergangsgeld Beamte"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <UebergangsgeldBeamteRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Übergangsgeld für Beamte in Kürze" prose>
            <p>
              Wird ein Beamter mit Dienstbezügen vom Dienstherrn entlassen — meist in der Probezeit —, bekommt er nach mindestens einem
              Jahr Beschäftigungszeit <strong>Übergangsgeld</strong>: das <strong>1-fache</strong> der letzten Dienstbezüge, für jedes
              weitere volle Jahr <strong>+ 0,5</strong>, höchstens das <strong>6-fache</strong>.
            </p>
            <p>
              Bei {formatEUR(BEISPIEL)} Dienstbezügen und drei Jahren sind das {formatEUR(2 * BEISPIEL)}, nach elf Jahren{" "}
              {formatEUR(6 * BEISPIEL)}. Wer auf eigenen Antrag geht, bekommt nichts.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Übergangsgeld-Tabelle nach Beschäftigungszeit" prose>
            <p>Beispiel mit {formatEUR(BEISPIEL)} Dienstbezügen im letzten Monat (Vollzeit).</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Volle Jahre</th>
                    <th className="py-2 px-2 text-right">Faktor</th>
                    <th className="py-2 pl-2 text-right">Übergangsgeld</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {JAHRE.map((j) => (
                    <tr key={j}>
                      <td className="py-2 pr-3 font-semibold">{j === 11 ? "11 und mehr" : j}</td>
                      <td className="py-2 px-2 text-right font-mono">{fx(faktorBeamte(j))}-fach</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{formatEUR(faktorBeamte(j) * BEISPIEL)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="berechnung" variant="card" title="So wird das Übergangsgeld berechnet" prose>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Beschäftigungszeit:</strong> ununterbrochen beim selben Dienstherrn, Teilzeit anteilig. Es zählen nur volle Jahre.
              </li>
              <li>
                <strong>Faktor:</strong> 1 für das erste volle Jahr, 0,5 für jedes weitere, höchstens 6.
              </li>
              <li>
                <strong>Dienstbezüge:</strong> Grundgehalt, Familienzuschlag und Zulagen des letzten Monats, bei Teilzeit oder
                Beurlaubung die vollen Bezüge des Amtes.
              </li>
              <li>
                <strong>Auszahlung:</strong> monatlich nach der Entlassung; neues Einkommen wird abgezogen.
              </li>
            </ol>
          </Section>

          <Section id="mehr" variant="muted" title="Verwandte Rechner" prose>
            <p>
              <Link href="/brutto-netto-rechner-beamte" className="text-[#E60A1C] font-semibold hover:underline">Beamten-Netto-Rechner</Link>,{" "}
              <Link href="/uebergangsgebuehrnisse-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgebührnisse für Soldaten auf Zeit</Link>,{" "}
              <Link href="/uebergangsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgeld bei Reha</Link> und{" "}
              <Link href="/arbeitslosengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Arbeitslosengeld</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Berechnung nach § 47 Beamtenversorgungsgesetz (Bund), Altersgeld nach §§ 1 und 3 Altersgeldgesetz, beides am Gesetzestext
              geprüft. Unser Rechenkern ist gegen handgerechnete Fälle getestet. Landesrecht bilden wir nicht ab.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, verbindlich ist der Bescheid Ihres Dienstherrn. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/beamtvg/__47.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 47 BeamtVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/beamtvg/__47a.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 47a BeamtVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/altgg/__1.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 1 AltGG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/altgg/__3.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 3 AltGG</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zum Übergangsgeld für Beamte">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
