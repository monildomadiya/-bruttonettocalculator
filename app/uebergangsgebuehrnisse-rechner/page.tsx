import type { Metadata } from "next";
import Link from "next/link";
import UebergangsgebuehrnisseRechner from "./UebergangsgebuehrnisseRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import AccordionFaq from "@/components/AccordionFaq";
import Section from "@/components/ui/Section";
import { pageImageUrl } from "@/lib/pageImage";
import { formatEUR } from "@/lib/taxCalculator";
import { bezugsdauerMonate, beihilfeFaktor, berechneUebergangsgebuehrnisse, faktorBerufssoldat } from "@/lib/uebergangsgebuehrnisse";

/*
 * Übergangsgebührnisse / Übergangsbeihilfe für Soldaten auf Zeit.
 * Rechenkern lib/uebergangsgebuehrnisse.ts (npm run test:uebergangsgebuehrnisse),
 * §§ 16, 17, 19 SVG (svg_2025) am Gesetzestext geprüft (19.12.2026).
 * Bewusst KEINE Besoldungstabelle: der Nutzer gibt seine Dienstbezüge ein;
 * die Beispielbeträge unten sind als Beispiel gekennzeichnet.
 * Abgrenzung: /uebergangsgeld-rechner ist das Reha-Übergangsgeld (SGB IX).
 */

const PATH = "/uebergangsgebuehrnisse-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Übergangsgebührnisse-Rechner 2026: Übergangsgeld Bundeswehr (SaZ)";
const DESCRIPTION =
  "Übergangsgebührnisse und Übergangsbeihilfe für Soldaten auf Zeit berechnen: 75 % der Dienstbezüge für bis zu 60 Monate plus 1,5- bis 15-fache Einmalzahlung. Mit Tabelle nach Dienstzeit.";
const STAND = "19. Dezember 2026";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "übergangsgebührnisse rechner",
    "übergangsgebührnisse berechnen",
    "übergangsgeld bundeswehr",
    "übergangsbeihilfe bundeswehr",
    "übergangsgebührnisse saz 12",
    "übergangsbeihilfe berechnen",
    "soldat auf zeit übergangsgeld",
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

const BEISPIEL_BEZUEGE = 3500;
const DIENSTZEITEN = [2, 4, 6, 8, 12, 15, 20, 25];
const zeilen = DIENSTZEITEN.map((j) => {
  const r = berechneUebergangsgebuehrnisse({ dienstzeitMonate: j * 12, dienstbezuege: BEISPIEL_BEZUEGE });
  return { j, monate: bezugsdauerMonate(j * 12), faktor: beihilfeFaktor(j * 12), r };
});
const SAZ12 = zeilen.find((z) => z.j === 12)!.r;
const SAZ4 = zeilen.find((z) => z.j === 4)!.r;
const fx = (x: number) => x.toLocaleString("de-DE", { maximumFractionDigits: 1 });

const faqs = [
  {
    q: "Wie hoch sind die Übergangsgebührnisse?",
    a: `75 % der Dienstbezüge des letzten Monats (§ 16 Abs. 3 SVG). Der Familienzuschlag zählt dabei nur bis Stufe 1, Kinderanteile fallen weg. Bei ${formatEUR(BEISPIEL_BEZUEGE)} Dienstbezügen sind das ${formatEUR(SAZ12.ueGMonat)} im Monat. Während einer geförderten Vollzeit-Ausbildung kommt ein Bildungszuschuss von 25 % dazu, dann sind es 100 %.`,
  },
  {
    q: "Wie lange bekommt man Übergangsgebührnisse?",
    a: "Das hängt von der Wehrdienstzeit ab: 1 bis 3 Jahre ergeben 1 bis 3 Monate, ab 4 Jahren 12 Monate, und jedes weitere Jahr bringt 6 Monate mehr — bis 60 Monate ab 12 Jahren. SaZ 8 bekommt also 36 Monate, SaZ 12 und länger 60 Monate. Wer auf Kosten des Bundes studiert hat, bekommt so lange, wie die Förderung nach § 7 Abs. 10 SVG dauert; die Monate stehen im Förderungsplan.",
  },
  {
    q: "Was ist die Übergangsbeihilfe?",
    a: `Eine Einmalzahlung am Tag des Ausscheidens, für alle mit mehr als sechs Monaten Wehrdienstzeit (§ 19 SVG). Sie beträgt das 1,5- bis 15-fache der letzten Dienstbezüge: nach 4 Jahren das 4-fache, nach 12 Jahren das 8-fache, ab 25 Jahren das 15-fache. Hier zählt der volle Familienzuschlag. Bei ${formatEUR(BEISPIEL_BEZUEGE)} und SaZ 12 sind das ${formatEUR(SAZ12.beihilfe)}.`,
  },
  {
    q: "Wie viel bekommt ein SaZ 12 insgesamt?",
    a: `Bei ${formatEUR(BEISPIEL_BEZUEGE)} Dienstbezügen: 60 Monate × ${formatEUR(SAZ12.ueGMonat)} = ${formatEUR(SAZ12.ueGSumme)} Übergangsgebührnisse plus ${formatEUR(SAZ12.beihilfe)} Übergangsbeihilfe, zusammen ${formatEUR(SAZ12.gesamt)} brutto. Ein SaZ 4 kommt auf 12 Monate und das 4-fache, zusammen ${formatEUR(SAZ4.gesamt)}.`,
  },
  {
    q: "Sind Übergangsgebührnisse steuerpflichtig?",
    a: "Ja. Übergangsgebührnisse und Übergangsbeihilfe sind seit 2006 voll steuerpflichtig; die frühere Steuerfreiheit gilt nur noch für Altfälle mit Dienstbeginn vor 2006. Die Übergangsbeihilfe kommt als große Einmalzahlung oft zusammen mit dem letzten Sold — eine Steuererklärung lohnt sich meist.",
  },
  {
    q: "Wer zahlt die Krankenversicherung während der Übergangsgebührnisse?",
    a: "Wer gesetzlich krankenversichert ist, bekommt einen Beitragszuschuss in Höhe der Hälfte der Kranken- und Pflegeversicherungsbeiträge auf die Übergangsgebührnisse (§ 18 Abs. 1 SVG). Privat Versicherte erhalten einen Zuschuss nach dem halben ermäßigten Beitragssatz plus halbem durchschnittlichen Zusatzbeitrag und halbem Pflegebeitrag, höchstens die Hälfte ihres tatsächlichen Beitrags. Der Zuschuss entfällt, sobald ein Arbeitgeber zuschießt.",
  },
  {
    q: "Was gilt bei Entlassung auf eigenen Antrag?",
    a: "Dann gibt es Übergangsgebührnisse nur nach mindestens vier Jahren Wehrdienstzeit, nur auf Antrag und nur so weit, wie es übergangsweise zur Sicherung des Lebensunterhalts nötig ist (§ 16 Abs. 5 SVG). Die Übergangsbeihilfe folgt im gleichen Umfang (§ 19 Abs. 6). Der Rechner zeigt in diesem Fall die Obergrenze.",
  },
  {
    q: "Was ändert ein Eingliederungs- oder Zulassungsschein?",
    a: "Mit Zulassungsschein bleiben die Übergangsgebührnisse, die Übergangsbeihilfe halbiert sich. Mit Eingliederungsschein gibt es statt Übergangsgebührnissen Ausgleichsbezüge (die Differenz zum Soldaten-Grundgehalt, sobald Sie Beamter sind, § 17 SVG) und nur 25 % der Übergangsbeihilfe.",
  },
  {
    q: "Bekommen Berufssoldaten Übergangsgeld?",
    a: `Nur in zwei Fällen: bei Entlassung wegen Dienstunfähigkeit mit weniger als fünf Jahren Wehrdienstzeit und bei Entlassung wegen mangelnder Eignung (§ 52 SVG). Dann gibt es nach einem vollen Jahr das 1-fache der letzten Dienstbezüge, je weiteres volles Jahr die Hälfte mehr, höchstens das 5-fache — bei ${formatEUR(BEISPIEL_BEZUEGE)} also bis ${formatEUR(5 * BEISPIEL_BEZUEGE)}. Übergangsgebührnisse und Übergangsbeihilfe gibt es nur für Soldaten auf Zeit.`,
  },
  {
    q: "Kann man die Übergangsgebührnisse aufschieben oder auf einmal bekommen?",
    a: "Aufschieben oder unterbrechen geht auf Antrag höchstens zweimal, insgesamt bis zu 24 Monate. Eine Auszahlung in einer Summe ist nur in begründeten Einzelfällen möglich, etwa zur Existenzgründung (§ 16 Abs. 6 SVG). Wer erneut Soldat auf Zeit wird, verliert den restlichen Anspruch.",
  },
];

function BerufssoldatenTabelle() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-sm min-w-[420px]">
        <thead>
          <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
            <th className="py-2 pr-3">Volle Jahre Wehrdienst</th>
            <th className="py-2 px-2 text-right">Faktor</th>
            <th className="py-2 pl-2 text-right">bei {formatEUR(BEISPIEL_BEZUEGE)}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-black/[0.06]">
          {[1, 2, 3, 4, 5, 7, 9].map((j) => (
            <tr key={j}>
              <td className="py-2 pr-3 font-semibold">{j === 9 ? "9 und mehr" : j}</td>
              <td className="py-2 px-2 text-right font-mono">{fx(faktorBerufssoldat(j))}-fach</td>
              <td className="py-2 pl-2 text-right font-mono font-bold">{formatEUR(faktorBerufssoldat(j) * BEISPIEL_BEZUEGE)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Page() {
  return (
    <>
      <CalculatorSchema
        name="Übergangsgebührnisse-Rechner 2026"
        url={URL}
        breadcrumbLabel="Übergangsgebührnisse-Rechner"
        description={DESCRIPTION}
        faqs={faqs}
        dateModified="2026-12-19"
      />
      <UebergangsgebuehrnisseRechner />

      <div className="bg-[#F4F5F7]">
        <div className="max-w-6xl mx-auto px-5 pb-6">
          <Section id="antwort" variant="card" title="Übergangsgebührnisse in Kürze" prose>
            <p>
              Soldatinnen und Soldaten auf Zeit bekommen nach dem Dienstzeitende <strong>Übergangsgebührnisse</strong>:{" "}
              <strong>75 %</strong> der letzten Dienstbezüge, je nach Dienstzeit für <strong>1 bis 60 Monate</strong>. Dazu kommt die{" "}
              <strong>Übergangsbeihilfe</strong>, eine Einmalzahlung vom 1,5- bis 15-fachen der letzten Dienstbezüge.
            </p>
            <p>
              Beispiel SaZ 12 mit {formatEUR(BEISPIEL_BEZUEGE)} Dienstbezügen: {formatEUR(SAZ12.ueGMonat)} im Monat für 60 Monate und{" "}
              {formatEUR(SAZ12.beihilfe)} Übergangsbeihilfe, zusammen <strong>{formatEUR(SAZ12.gesamt)}</strong> brutto. Im Alltag
              heißt das oft „Übergangsgeld“; nach dem Gesetz ist Übergangsgeld (§ 52 SVG) die Leistung für entlassene Berufssoldaten.
            </p>
          </Section>

          <Section id="tabelle" variant="card" title="Tabelle: Übergangsgebührnisse und Übergangsbeihilfe nach Dienstzeit" prose>
            <p>Beispiel: {formatEUR(BEISPIEL_BEZUEGE)} Dienstbezüge im letzten Monat, ohne Kinderanteil im Familienzuschlag, Dienstzeit regulär beendet.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm min-w-[640px]">
                <thead>
                  <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                    <th className="py-2 pr-3">Dienstzeit</th>
                    <th className="py-2 px-2 text-right">Monate</th>
                    <th className="py-2 px-2 text-right">Übergangsgebührnisse gesamt</th>
                    <th className="py-2 px-2 text-right">Beihilfe-Faktor</th>
                    <th className="py-2 px-2 text-right">Übergangsbeihilfe</th>
                    <th className="py-2 pl-2 text-right">Zusammen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {zeilen.map((z) => (
                    <tr key={z.j}>
                      <td className="py-2 pr-3 font-semibold">SaZ {z.j}</td>
                      <td className="py-2 px-2 text-right font-mono">{z.monate}</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.r.ueGSumme)}</td>
                      <td className="py-2 px-2 text-right font-mono">{fx(z.faktor)}-fach</td>
                      <td className="py-2 px-2 text-right font-mono">{formatEUR(z.r.beihilfe)}</td>
                      <td className="py-2 pl-2 text-right font-mono font-bold">{formatEUR(z.r.gesamt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="berechnung" variant="card" title="So werden Übergangsgebührnisse berechnet" prose>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Bemessung:</strong> Dienstbezüge des letzten Monats, Familienzuschlag nur bis Stufe 1 (verheiratet). Wer im
                letzten Monat beurlaubt oder in Teilzeit war, wird mit den vollen Bezügen des letzten Dienstgrads gerechnet.
              </li>
              <li>
                <strong>Monatsbetrag:</strong> 75 % davon; während einer geförderten Vollzeit-Ausbildung plus 25 % Bildungszuschuss.
              </li>
              <li>
                <strong>Dauer:</strong> nach Wehrdienstzeit (Tabelle oben) oder nach dem Förderungsplan. Kürzer wird sie unter anderem
                durch Freistellungen vom Dienst für die Ausbildung (§ 7 Abs. 12) und Minderungen der Förderung.
              </li>
              <li>
                <strong>Übergangsbeihilfe:</strong> Faktor nach Dienstzeit × volle Dienstbezüge, einmalig beim Ausscheiden.
              </li>
            </ol>
            <p>
              Das Übergangsgeld während einer medizinischen Reha ist etwas anderes — das rechnet der{" "}
              <Link href="/uebergangsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgeld-Rechner</Link>.
            </p>
          </Section>

          <Section id="berufssoldaten" variant="card" title="Übergangsgeld für entlassene Berufssoldaten (§ 52 SVG)" prose>
            <p>
              Berufssoldatinnen und Berufssoldaten bekommen keine Übergangsgebührnisse. Ein <strong>Übergangsgeld</strong> gibt es für
              sie nur, wenn sie wegen Dienstunfähigkeit mit weniger als fünf Jahren Wehrdienstzeit oder wegen mangelnder Eignung
              entlassen werden. Es beträgt nach einem vollen Jahr das 1-fache der letzten Dienstbezüge, für jedes weitere volle Jahr
              die Hälfte mehr, <strong>höchstens das 5-fache</strong>, und wird in Monatsbeträgen gezahlt. Teilzeit zählt anteilig,
              neues Einkommen wird abgezogen; kein Übergangsgeld bei einem Unterhaltsbeitrag nach § 51 SVG.
            </p>
            <BerufssoldatenTabelle />
            <p className="text-sm">
              Für Beamte gilt die gleiche Staffel bis zum 6-fachen:{" "}
              <Link href="/uebergangsgeld-beamte-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgeld für Beamte</Link>.
            </p>
          </Section>

          <Section id="mehr" variant="muted" title="Nach der Bundeswehr: weitere Rechner" prose>
            <p>
              Was vom neuen Gehalt netto bleibt, zeigt der{" "}
              <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner</Link>; für den Wechsel ins
              Beamtenverhältnis der{" "}
              <Link href="/brutto-netto-rechner-beamte" className="text-[#E60A1C] font-semibold hover:underline">Beamten-Rechner</Link> (und für entlassene Beamte das{" "}
              <Link href="/uebergangsgeld-beamte-rechner" className="text-[#E60A1C] font-semibold hover:underline">Übergangsgeld für Beamte</Link>). Wenn
              keine Anschlussstelle da ist:{" "}
              <Link href="/arbeitslosengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Arbeitslosengeld</Link>.
            </p>
          </Section>

          <Section id="so-rechnen-wir" variant="muted" title="So rechnen wir" prose>
            <p>
              Berechnung nach §§ 16, 17, 19 und 52 Soldatenversorgungsgesetz in der seit 2025 geltenden Fassung, am Gesetzestext
              geprüft. Eine Besoldungstabelle verwenden wir bewusst nicht: Sie geben Ihre Dienstbezüge aus der Bezügemitteilung ein,
              die Tabelle oben ist ein Beispiel mit {formatEUR(BEISPIEL_BEZUEGE)}. Unser Rechenkern ist gegen handgerechnete Fälle getestet.
            </p>
            <p>
              <strong>Stand: {STAND}.</strong> Orientierung, verbindlich ist der Bescheid der Bundeswehr. Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__16.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 16 SVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__17.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 17 SVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__18.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 18 SVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__19.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 19 SVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__52.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 52 SVG</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/svg_2025/__7.html" target="_blank" rel="noopener noreferrer" className="text-[#E60A1C] hover:underline">§ 7 SVG</a>.
            </p>
          </Section>

          <Section id="faq" variant="plain" title="Häufige Fragen zu Übergangsgebührnissen">
            <AccordionFaq faqs={faqs} />
          </Section>
        </div>
      </div>
    </>
  );
}
