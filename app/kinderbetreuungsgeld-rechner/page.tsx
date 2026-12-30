import Link from "next/link";
import { Table2, ListOrdered, HelpCircle, Scale } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import KinderbetreuungsgeldRechner from "./KinderbetreuungsgeldRechner";
import { formatEURat as eur } from "@/lib/oesterreich";
import { KBG, kbgBerechnen, kontoTagsatz, kontoGesamt, eaMaxAbBrutto } from "@/lib/kinderbetreuungsgeld";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Semrush AT (18.12.2026): "kinderbetreuungsgeld rechner" 2.400 Suchen/Monat.
 * Rechenkern lib/kinderbetreuungsgeld.ts mit den Werten der BKA-Broschüre 2026
 * (npm run test:kbg).
 */

const PATH = "/kinderbetreuungsgeld-rechner";
const TITLE = "Kinderbetreuungsgeld-Rechner 2027 Österreich (KBG)";
const DESCRIPTION =
  "KBG 2027 berechnen: Tagsatz im Konto (41,14 € bis 17,65 €) für jede Dauer, einkommensabhängig bis 80,12 € pro Tag, Vergleich und Zuverdienstgrenze.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "kinderbetreuungsgeld rechner",
    "kinderbetreuungsgeld 2027",
    "kinderbetreuungsgeld 2026",
    "kbg rechner",
    "kinderbetreuungsgeld konto rechner",
    "einkommensabhängiges kinderbetreuungsgeld rechner",
    "kinderbetreuungsgeld zuverdienstgrenze",
    "karenzgeld rechner",
  ],
});

const DAUERN = [365, 456, 548, 639, 730, 851, 1063];
const KONTO_ZEILEN = DAUERN.map((t) => ({ t, allein: t <= KBG.allein.max ? kontoTagsatz(t, false) : NaN, beide: t >= KBG.beide.min ? kontoTagsatz(t, true) : NaN }));
const BRUTTO = [1500, 2000, 2500, 3000, 3500, 4000, 5000];
const EA_ZEILEN = BRUTTO.map((b) => {
  const r = kbgBerechnen({ bruttoMonat: b, kontoTage: 365, beide: false });
  return { b, tag: r.ea.tagsatz, monat: r.ea.monat, gesamt: r.ea.gesamt, plus: r.ea.gesamt - r.konto.gesamt };
});
const EA_MAX_AB = eaMaxAbBrutto();
const BSP = kbgBerechnen({ bruttoMonat: 3000, kontoTage: 365, beide: false });
const K730 = kontoTagsatz(730, false);

const FAQS: AtFaq[] = [
  {
    q: "Wie hoch ist das Kinderbetreuungsgeld 2027?",
    a: `Beim KBG-Konto zwischen ${eur(KBG.kontoMaxTag)} täglich (kürzeste Variante, 365 Tage) und ${eur(KBG.kontoMinTag)} (längste Variante, 851 Tage bzw. 1.063 Tage mit beiden Eltern). Insgesamt sind das rund ${eur0(kontoGesamt(false))} für einen Elternteil und ${eur0(kontoGesamt(true))}, wenn beide beziehen. Das einkommensabhängige KBG beträgt 80 % des Wochengeldes, mindestens ${eur(KBG.eaMinTag)} und höchstens ${eur(KBG.eaMaxTag)} pro Tag.`,
  },
  {
    q: "Wie wird der Tagsatz beim KBG-Konto berechnet?",
    a: `Der Gesamtbetrag ist fix, er wird auf die gewählte Dauer verteilt: Gesamtbetrag geteilt durch die Zahl der Tage. Wer 730 Tage (rund zwei Jahre) bezieht, bekommt ${eur(K730)} pro Tag. Je länger, desto niedriger der Tagsatz.`,
  },
  {
    q: "Was ist besser: Konto oder einkommensabhängiges KBG?",
    a: `Wer vorher gut verdient hat und nach rund einem Jahr wieder arbeiten will, bekommt mit dem einkommensabhängigen KBG meist mehr: bei 3.000 € brutto ${eur(BSP.ea.gesamt)} statt ${eur(BSP.konto.gesamt)}. Das Konto ist flexibler, erlaubt mehr Zuverdienst (mindestens ${eur0(KBG.zuverdienstKonto)} statt ${eur0(KBG.zuverdienstEa)} im Jahr) und passt für längere Karenzen. Den Höchstbetrag von ${eur(KBG.eaMaxTag)} erreicht man ab etwa ${eur0(EA_MAX_AB)} brutto im Monat.`,
  },
  {
    q: "Wie viel darf ich zum Kinderbetreuungsgeld dazuverdienen?",
    a: `Beim KBG-Konto ${eur0(KBG.zuverdienstKonto)} im Kalenderjahr oder, wenn höher, 60 % der früheren Einkünfte (Einkünfte aus dem Steuerbescheid × 1,3 × 0,6; Beispiel der Broschüre: 25.380 € → 19.796,40 €). Beim einkommensabhängigen KBG nur ${eur0(KBG.zuverdienstEa)} im Jahr.`,
  },
  {
    q: "Wie bekommt man den Partnerschaftsbonus?",
    a: `Wenn beide Eltern das KBG annähernd gleich aufteilen (50:50 bis 60:40) und jeder mindestens ${KBG.partnerschaftsbonusMinTage} Tage bezieht, bekommt jeder Elternteil auf Antrag ${eur0(KBG.partnerschaftsbonus)} als Einmalzahlung, zusammen ${eur0(2 * KBG.partnerschaftsbonus)}.`,
  },
  {
    q: "Was ist der Familienzeitbonus?",
    a: `Väter, die direkt nach der Geburt ihre Erwerbstätigkeit für 28 bis 31 Tage unterbrechen („Papamonat“), bekommen ${eur(KBG.familienzeitbonusTag)} pro Tag, bei 31 Tagen ${eur(KBG.familienzeitbonusTag * 31)}. Der Bonus muss innerhalb von 91 Tagen nach der Geburt konsumiert werden.`,
  },
  {
    q: "Gibt es mehr Kinderbetreuungsgeld bei Zwillingen?",
    a: `Beim KBG-Konto ja: Für das zweite und jedes weitere Mehrlingskind erhöht sich der Tagesbetrag um 50 %, in der kürzesten Variante also auf ${eur(KBG.kontoMaxTag * 1.5)} pro Tag. Beim einkommensabhängigen KBG gibt es keinen Mehrlingszuschlag.`,
  },
  {
    q: "Ändert sich das Kinderbetreuungsgeld 2027?",
    a: `Nein. Die jährliche Inflationsanpassung ist für 2026 und 2027 ausgesetzt, mit dem Budgetbegleitgesetz 2027–2028 auch für 2028. Tagsätze, Höchstbetrag (${eur(KBG.eaMaxTag)} pro Tag) und Familienzeitbonus bleiben deshalb gleich, ebenso die Zuverdienstgrenzen von ${eur0(KBG.zuverdienstKonto)} und ${eur0(KBG.zuverdienstEa)}.`,
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Kinderbetreuungsgeld" faqs={FAQS} />
      <AtHero crumb="Kinderbetreuungsgeld" badge="Österreich · KBG 2027 und 2026" title="Kinderbetreuungsgeld-Rechner" accent="Österreich">
        <p>
          Tagsatz und Gesamtbetrag für jede Bezugsdauer im KBG-Konto, das einkommensabhängige KBG aus Ihrem Gehalt und der
          direkte Vergleich: Welche Variante bringt mehr? Mit Zuverdienstgrenze, Partnerschaftsbonus und Mehrlingszuschlag.
        </p>
      </AtHero>

      <KinderbetreuungsgeldRechner />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "konto", label: "KBG-Konto Tagsätze" },
            { id: "einkommensabhaengig", label: "Einkommensabhängig nach Gehalt" },
            { id: "vergleich", label: "Konto oder einkommensabhängig?" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section id="konto" eyebrow="KBG-Konto" eyebrowIcon={Table2} title="Kinderbetreuungsgeld-Konto: Tagsatz nach Bezugsdauer 2027">
          <AtTabelle
            kopf={["Bezugsdauer", "Monate (ca.)", "Ein Elternteil / Tag", "Beide Eltern / Tag"]}
            minWidth={520}
            formats={[(v) => v.toLocaleString("de-AT", { maximumFractionDigits: 1 }), (v) => (Number.isNaN(v) ? "–" : eur(v)), (v) => (Number.isNaN(v) ? "–" : eur(v))]}
            zeilen={KONTO_ZEILEN.map((z) => ({
              label: `${z.t} Tage`,
              werte: [z.t / (365 / 12), z.allein, z.beide],
              hervorheben: z.t === 365,
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Gesamtbetrag ein Elternteil {eur(kontoGesamt(false))}, beide Eltern {eur(kontoGesamt(true))}. Rund 20 % davon sind dem
            zweiten Elternteil vorbehalten und verfallen, wenn er nicht bezieht (in der kürzesten Variante 91 Tage).
          </p>
        </Section>

        <Section id="einkommensabhaengig" eyebrow="Einkommensabhängig" eyebrowIcon={ListOrdered} title="Einkommensabhängiges Kinderbetreuungsgeld nach Gehalt">
          <AtTabelle
            kopf={["Brutto / Monat (14×)", "KBG / Tag", "≈ pro Monat", "Gesamt 365 Tage", "Mehr als Konto (365 Tage)"]}
            minWidth={620}
            zeilen={EA_ZEILEN.map((z) => ({ label: eur(z.b), werte: [z.tag, z.monat, z.gesamt, z.plus], hervorheben: z.b === 3000 }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            80 % des Wochengeldes (Schätzung aus dem Netto inkl. 13./14. Gehalt) bzw. die Günstigkeitsrechnung aus dem
            Steuerbescheid, wenn sie mehr ergibt. Mit beiden Eltern verlängert sich der Bezug auf {KBG.eaTageBeide} Tage, davon{" "}
            {KBG.eaPartnertage} Tage für den zweiten Elternteil.
          </p>
        </Section>

        <Section id="vergleich" variant="muted" eyebrow="Vergleich" eyebrowIcon={Scale} title="Konto oder einkommensabhängig?">
          <ul className="list-disc pl-5 space-y-2 text-sm sm:text-base text-black/75 leading-relaxed">
            <li><strong className="text-[#16181D]">Einkommensabhängig</strong> lohnt sich bei gutem Einkommen und kurzer Karenz (rund 12 bzw. 14 Monate). Zuverdienst nur bis {eur0(KBG.zuverdienstEa)}.</li>
            <li><strong className="text-[#16181D]">Konto</strong> passt bei niedrigem Einkommen, längerer Karenz oder Zuverdienst über {eur0(KBG.zuverdienstEa)} im Jahr.</li>
            <li>Die Wahl gilt für beide Eltern und lässt sich nur innerhalb von 14 Tagen ab Antragstellung ändern.</li>
            <li>Väter können zusätzlich den <strong className="text-[#16181D]">Familienzeitbonus</strong> ({eur(KBG.familienzeitbonusTag)} / Tag) bekommen.</li>
          </ul>
          <p className="text-sm text-black/65 mt-4">
            Wieder arbeiten in Teilzeit? Der{" "}
            <Link href="/teilzeit-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Teilzeit-Rechner Österreich</Link>{" "}
            zeigt das Netto bei 20, 25 oder 30 Stunden, der{" "}
            <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">Brutto-Netto-Rechner Österreich</Link>{" "}
            das volle Gehalt.
          </p>
        </Section>

        <Section id="faq" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zum Kinderbetreuungsgeld">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quelle: Bundeskanzleramt, Broschüre „Kinderbetreuungsgeld und Familienzeitbonus“ 2026 (Tagsätze, Zuverdienstgrenzen,
          Günstigkeitsformel, Partnerschaftsbonus, Familienzeitbonus); Kinderbetreuungsgeldgesetz (KBGG) und
          Budgetbegleitgesetz 2027–2028 (keine Valorisierung). Das Wochengeld wird hier
          geschätzt; verbindlich rechnet Ihre Krankenkasse (ÖGK, BVAEB, SVS). Den offiziellen Rechner finden Sie unter
          bundeskanzleramt.gv.at/kbg-rechner. Stand 30.12.2026, Angaben ohne Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
