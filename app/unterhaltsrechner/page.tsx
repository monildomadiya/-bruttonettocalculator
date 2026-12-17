import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import UnterhaltsRechner from "./UnterhaltsRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { formatEUR } from "@/lib/taxCalculator";
import {
  DT_2026, DT_STAND, DT_QUELLE, KINDERGELD_2026, SELBSTBEHALT, EIGENBEDARF_VOLLJAEHRIGE,
  BEDARF_STUDENT_AUSWAERTS, ALTERSSTUFEN, KINDERGELD_2027_ENTWURF, MINDESTUNTERHALT, MINDESTUNTERHALT_2027_QUELLE,
  vorab2027, zahlbetrag, berechneUnterhalt,
} from "@/lib/unterhalt";
import { pageImageUrl } from "@/lib/pageImage";
import { pageStand } from "@/lib/pageDates";
import { Abschnitt, Tabelle } from "@/components/ToolKit";

const PATH = "/unterhaltsrechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Unterhaltsrechner 2026/2027: Düsseldorfer Tabelle, Zahlbetrag";
const DESCRIPTION =
  "Kindesunterhalt berechnen: Düsseldorfer Tabelle abzüglich Kindergeld, Selbstbehalt 1.450 €. Neuer Mindestunterhalt ab Januar 2027: 497, 571 und 669 €.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "unterhaltsrechner",
    "unterhaltsrechner 2026",
    "düsseldorfer tabelle 2026",
    "düsseldorfer tabelle 2027",
    "düsseldorfer tabelle 2027 abzüglich kindergeld",
    "mindestunterhalt 2027",
    "wie viel unterhalt für 1 kind",
    "kindesunterhalt rechner",
    "kindesunterhalt berechnen",
    "unterhaltsrechner düsseldorfer tabelle",
    "selbstbehalt 2026",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const ALTER_BEISPIEL = [3, 8, 14, 18];
const STAND = pageStand(PATH);
const eur0 = (n: number) => n.toLocaleString("de-DE") + " €";
/** Zahlbetrag eines minderjährigen Kindes: Bedarf minus halbes Kindergeld. */
const nachKg = (bedarf: number, kg = KINDERGELD_2026) => formatEUR(bedarf - kg / 2);
// Beispielhaushalte für „wie viel unterhalt für 1 kind / bei 2 kindern" (Google Trends DE, Dez. 2026).
const HAUSHALTE = [[8], [4, 8], [4, 8, 14]];
const EINKOMMEN = [1800, 2000, 2300, 2700, 3100, 3500, 4000, 5000];

export default function Page() {
  const bsp = berechneUnterhalt({ einkommen: 2800, alter: [4, 9], erwerbstaetig: true, bedarfskontrolle: true });
  const [m26, m27, m28] = [MINDESTUNTERHALT[2026], MINDESTUNTERHALT[2027], MINDESTUNTERHALT[2028]];
  const summeFuer = (einkommen: number, alter: number[]) =>
    berechneUnterhalt({ einkommen, alter, erwerbstaetig: true, bedarfskontrolle: true });
  const ein = summeFuer(2700, HAUSHALTE[0]);
  const zwei = summeFuer(2700, HAUSHALTE[1]);
  const voll18 = DT_2026[0].bedarf[3];

  const faqs = [
    {
      q: "Wie viel Kindesunterhalt muss ich 2026 zahlen?",
      a: `Das hängt vom bereinigten Nettoeinkommen und vom Alter des Kindes ab. Der Mindestunterhalt (Gruppe 1) beträgt 2026 laut Düsseldorfer Tabelle ${DT_2026[0].bedarf[0]} € (0–5 Jahre), ${DT_2026[0].bedarf[1]} € (6–11) und ${DT_2026[0].bedarf[2]} € (12–17). Davon wird das halbe Kindergeld (${formatEUR(KINDERGELD_2026 / 2)}) abgezogen — zu zahlen sind also mindestens ${formatEUR(zahlbetrag(DT_2026[0], 3))}, ${formatEUR(zahlbetrag(DT_2026[0], 8))} bzw. ${formatEUR(zahlbetrag(DT_2026[0], 14))}. Beispiel: Bei ${formatEUR(2800)} netto und zwei Kindern (4 und 9 Jahre) sind es ${formatEUR(bsp.summe)} im Monat (Gruppe ${bsp.gruppe}).`,
    },
    {
      q: "Wie hoch ist der Unterhalt 2027 nach Abzug des Kindergelds?",
      a: `Der Mindestunterhalt steigt am 1. Januar 2027 auf ${m27[0]} € (0–5 Jahre), ${m27[1]} € (6–11) und ${m27[2]} € (12–17). Nach Abzug des halben Kindergelds (${formatEUR(KINDERGELD_2026 / 2)}) sind mindestens ${nachKg(m27[0])}, ${nachKg(m27[1])} bzw. ${nachKg(m27[2])} zu zahlen. Die Beträge stehen in der Mindestunterhaltsverordnung vom 14. Dezember 2026. Die Düsseldorfer Tabelle 2027 mit den höheren Einkommensgruppen und dem Selbstbehalt hat das OLG Düsseldorf noch nicht veröffentlicht (Stand ${STAND.display}).`,
    },
    {
      q: "Wie viel Unterhalt muss ich für 1 Kind zahlen?",
      a: `Für ein siebenjähriges Kind sind es 2026 mindestens ${formatEUR(zahlbetrag(DT_2026[0], 7))} im Monat, ab 2027 mindestens ${nachKg(m27[1])}. Bei ${formatEUR(2700)} bereinigtem Netto nennt die Tabelle 2026 ${formatEUR(ein.summe)}. Die Tabelle geht von zwei Unterhaltsberechtigten aus; wer nur für ein Kind zahlt, kann eine Gruppe höher eingestuft werden, wenn das Einkommen reicht.`,
    },
    {
      q: "Wie viel Unterhalt bei 2 Kindern?",
      a: `Für jedes Kind gilt der Zahlbetrag seiner Altersstufe. Bei ${formatEUR(2700)} bereinigtem Netto und Kindern von 4 und 8 Jahren sind es 2026 zusammen ${formatEUR(zwei.summe)} im Monat (Gruppe ${zwei.gruppe}). Weitere Einkommen und drei Kinder zeigt die Tabelle auf dieser Seite.`,
    },
    {
      q: "Wie hoch ist der Selbstbehalt 2026?",
      a: `Gegenüber minderjährigen Kindern ${formatEUR(SELBSTBEHALT.erwerbstaetig)} für Erwerbstätige und ${formatEUR(SELBSTBEHALT.nichtErwerbstaetig)} für Nichterwerbstätige; darin sind bis ${SELBSTBEHALT.warmmiete} € Warmmiete enthalten. Gegenüber volljährigen Kindern, die nicht privilegiert sind, gilt der angemessene Eigenbedarf von mindestens ${formatEUR(EIGENBEDARF_VOLLJAEHRIGE)}.`,
    },
    {
      q: "Welches Einkommen zählt für den Unterhalt?",
      a: "Das bereinigte Nettoeinkommen: Bruttoeinkommen abzüglich Steuern und Sozialabgaben, dann abzüglich konkreter berufsbedingter Aufwendungen (etwa Fahrtkosten) und anerkannter Schulden. Eine Pauschale von 5 % gewähren die Leitlinien der Oberlandesgerichte in NRW 2026 in der Regel nur bei fiktivem Einkommen — sonst müssen die Kosten konkret belegt werden. Ein 13. Gehalt oder Weihnachtsgeld wird auf das Jahr verteilt mitgezählt.",
    },
    {
      q: "Was ist der Bedarfskontrollbetrag?",
      a: "Ein Betrag, der dem Unterhaltspflichtigen nach Abzug des Kindesunterhalts mindestens bleiben soll, damit das Einkommen ausgewogen verteilt wird. Wird er unterschritten, kann der Tabellenbetrag einer niedrigeren Gruppe angesetzt werden, deren Bedarfskontrollbetrag eingehalten ist (Anm. A III der Tabelle). Er ist nicht dasselbe wie der Selbstbehalt.",
    },
    {
      q: "Was passiert, wenn das Einkommen nicht reicht (Mangelfall)?",
      a: `Dann wird der Betrag oberhalb des Selbstbehalts auf alle minderjährigen Kinder im Verhältnis ihrer Zahlbeträge verteilt. Beispiel der Düsseldorfer Tabelle: 1.750 € Einkommen, drei Kinder — es stehen 300 € zur Verfügung, die Kinder erhalten 107,60 €, 105,02 € und 87,38 €. Den Rest kann der betreuende Elternteil beim Jugendamt als Unterhaltsvorschuss beantragen.`,
    },
    {
      q: "Wann muss ein Elternteil keinen Unterhalt zahlen?",
      a: `Wenn er nicht leistungsfähig ist (§ 1603 BGB): Bleibt das bereinigte Einkommen unter dem Selbstbehalt von ${formatEUR(SELBSTBEHALT.erwerbstaetig)} (nicht erwerbstätig ${formatEUR(SELBSTBEHALT.nichtErwerbstaetig)}), ist kein Geld für Unterhalt da. Gegenüber minderjährigen Kindern sind die Anforderungen aber streng: Eltern müssen alle verfügbaren Mittel einsetzen, und Gerichte können ein erzielbares Einkommen anrechnen, wenn jemand weniger arbeitet, als er könnte. Arbeitslosigkeit allein beendet die Pflicht also nicht automatisch. Zahlt ein Elternteil nicht, kann der andere Unterhaltsvorschuss beantragen.`,
    },
    {
      q: "Wie lange muss man Unterhalt für Kinder zahlen?",
      a: "Nicht nur bis zum 18. Geburtstag. Der Anspruch umfasst die Kosten einer angemessenen Ausbildung (§ 1610 Abs. 2 BGB) und endet in der Regel mit dem Abschluss der ersten Berufsausbildung oder des Studiums. Eine feste Altersgrenze gibt es nicht; das Kind muss die Ausbildung aber zielstrebig verfolgen. Eigenes Einkommen, etwa die Ausbildungsvergütung, wird angerechnet.",
    },
    {
      q: "Unterhalt ab 18: Was gilt, wenn das Kind noch zur Schule geht und bei einem Elternteil wohnt?",
      a: `Ab 18 schulden beide Eltern Geld, anteilig nach ihrem Einkommen. Der Bedarf kommt aus der 4. Altersstufe (2026 mindestens ${eur0(voll18)}), das volle Kindergeld wird abgezogen, es bleiben mindestens ${formatEUR(voll18 - KINDERGELD_2026)} im Monat. Bis zum 21. Geburtstag sind unverheiratete Schüler, die bei einem Elternteil wohnen, minderjährigen Kindern gleichgestellt (§ 1603 Abs. 2 BGB): Es gilt der niedrigere Selbstbehalt von ${formatEUR(SELBSTBEHALT.erwerbstaetig)}.`,
    },
    {
      q: "Wie viel Unterhalt bekommen volljährige Kinder?",
      a: `Volljährige Kinder werden nach der 4. Altersstufe eingestuft, und das volle Kindergeld (${KINDERGELD_2026} €) wird abgezogen. Weil dann beide Eltern anteilig nach ihrem Einkommen haften, rechnet dieser Rechner nur minderjährige Kinder. Studierende mit eigener Wohnung haben in der Regel einen Bedarf von ${BEDARF_STUDENT_AUSWAERTS} € im Monat.`,
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Unterhaltsrechner 2026"
        url={URL}
        breadcrumbLabel="Unterhaltsrechner"
        dateModified={STAND.iso}
        description="Kostenloser Rechner für den Kindesunterhalt 2026 nach der Düsseldorfer Tabelle mit Mindestunterhalt 2027: Einkommensgruppe, Zahlbetrag nach Kindergeldanrechnung, Bedarfskontrollbetrag, Selbstbehalt und Mangelfallberechnung — wahlweise aus dem Bruttogehalt."
        faqs={faqs}
      />
      <UnterhaltsRechner />

      <Abschnitt
        id="mindestunterhalt-2027"
        titel="Mindestunterhalt 2027: abzüglich Kindergeld"
        intro={
          <>
            Ab 1. Januar 2027 steigt der Mindestunterhalt um {m27[0] - m26[0]}, {m27[1] - m26[1]} und {m27[2] - m26[2]} € im Monat. Das regelt die{" "}
            <a href={MINDESTUNTERHALT_2027_QUELLE.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">
              {MINDESTUNTERHALT_2027_QUELLE.titel}
            </a>{" "}
            vom {MINDESTUNTERHALT_2027_QUELLE.datum}. Abgezogen wird das halbe Kindergeld von derzeit {eur0(KINDERGELD_2026)}.
          </>
        }
      >
        <Tabelle
          kopf={["Alter des Kindes", "Zahlbetrag 2027", "Bedarf 2027", "Bedarf 2026", "Zahlbetrag 2026", "Bedarf 2028"]}
          zeilen={m27.map((b, i) => [ALTERSSTUFEN[i], nachKg(b), eur0(b), eur0(m26[i]), nachKg(m26[i]), eur0(m28[i])])}
          minBreite={680}
        />
        <div className="mt-4 text-sm sm:text-base text-black/70 max-w-4xl space-y-3">
          <p>
            <strong className="text-[#16181D]">Kindergeld 2027:</strong> Der Regierungsentwurf zur Steuerreform sieht {eur0(KINDERGELD_2027_ENTWURF)} vor,
            beschlossen ist das nicht. Kommt die Erhöhung, sinken die Zahlbeträge um{" "}
            {formatEUR((KINDERGELD_2027_ENTWURF - KINDERGELD_2026) / 2)} auf {nachKg(m27[0], KINDERGELD_2027_ENTWURF)},{" "}
            {nachKg(m27[1], KINDERGELD_2027_ENTWURF)} und {nachKg(m27[2], KINDERGELD_2027_ENTWURF)}. Beim Kind kommt trotzdem nicht weniger an,
            weil das Kindergeld selbst höher ist. Mehr dazu im{" "}
            <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld-Rechner</Link>.
          </p>
          <p>
            <strong className="text-[#16181D]">Unterhaltsvorschuss 2027:</strong> Er ist der Mindestunterhalt minus das volle Kindergeld
            (§ 2 UhVorschG). Mit {eur0(KINDERGELD_2026)} Kindergeld sind es {m27.map((b) => eur0(b - KINDERGELD_2026)).join(", ")} je nach Altersstufe,
            2026 waren es {m26.map((b) => eur0(b - KINDERGELD_2026)).join(", ")}.
          </p>
          <p>
            <strong className="text-[#16181D]">Bestehender Titel:</strong> Lautet er auf einen Prozentsatz des Mindestunterhalts (dynamischer
            Titel), gilt der höhere Betrag ab Januar von selbst. Ein fester Euro-Betrag ändert sich nur, wenn der Titel angepasst wird.
          </p>
        </div>
      </Abschnitt>

      <Abschnitt
        id="duesseldorfer-tabelle-2027"
        titel="Düsseldorfer Tabelle 2027: Vorabrechnung"
        intro={
          <>
            Das Oberlandesgericht Düsseldorf hat die Tabelle 2027 noch nicht veröffentlicht (Stand {STAND.display}). Amtlich ist bisher nur
            Gruppe 1. Die übrigen Zeilen haben wir berechnet: neuer Mindestunterhalt mal Prozentsatz der Gruppe, auf volle Euro aufgerundet.
            Einkommensgruppen und Prozentsätze sind dabei die von 2026. Jeweils oben der Zahlbetrag nach halbem Kindergeld, darunter der Bedarf.
          </>
        }
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[560px]">
            <caption className="sr-only">Düsseldorfer Tabelle 2027, Vorabrechnung: Zahlbetrag abzüglich Kindergeld und Bedarf je Einkommensgruppe</caption>
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th scope="col" className="py-3 px-4">Gruppe · Netto</th>
                {ALTERSSTUFEN.slice(0, 3).map((a) => <th key={a} scope="col" className="py-3 px-4 text-right">{a}</th>)}
                <th scope="col" className="py-3 px-4 text-right">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {vorab2027().map((g) => (
                <tr key={g.nr}>
                  <th scope="row" className="py-2.5 px-4 font-semibold whitespace-nowrap text-left">
                    {g.nr}. {g.nr === 1 ? `bis ${g.bis.toLocaleString("de-DE")}` : `${g.von.toLocaleString("de-DE")}–${g.bis.toLocaleString("de-DE")}`}
                    {g.nr === 1 && <span className="ml-2 text-xs font-normal text-emerald-700">amtlich</span>}
                  </th>
                  {g.bedarf.map((b, i) => (
                    <td key={i} className="py-2.5 px-4 text-right font-mono whitespace-nowrap">
                      <span className="font-bold">{nachKg(b)}</span>
                      <span className="block text-xs text-black/55">{eur0(b)}</span>
                    </td>
                  ))}
                  <td className="py-2.5 px-4 text-right font-mono">{g.prozent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Selbstbehalt, Bedarfskontrollbeträge und die Altersstufe ab 18 legt erst die Tabelle fest. Bis dahin rechnet der Rechner oben mit den
          Werten 2026. Wir tragen die Tabelle ein, sobald das OLG sie veröffentlicht.
        </p>
      </Abschnitt>

      <Abschnitt
        id="unterhalt-1-2-3-kinder"
        titel="Wie viel Unterhalt für 1, 2 oder 3 Kinder?"
        intro="Summe der Zahlbeträge 2026 nach bereinigtem Nettoeinkommen, erwerbstätig, mit Bedarfskontrolle. Ein Kind: 8 Jahre. Zwei Kinder: 4 und 8 Jahre. Drei Kinder: 4, 8 und 14 Jahre."
      >
        <Tabelle
          kopf={["Netto im Monat", "1 Kind", "2 Kinder", "3 Kinder"]}
          zeilen={EINKOMMEN.map((e) => [
            eur0(e),
            ...HAUSHALTE.map((h) => {
              const r = summeFuer(e, h);
              return `${formatEUR(r.summe)}${r.mangelfall ? " *" : ""}`;
            }),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          * Mangelfall: Das Einkommen reicht nicht für den vollen Mindestunterhalt; verteilt wird, was über dem Selbstbehalt von{" "}
          {formatEUR(SELBSTBEHALT.erwerbstaetig)} liegt. Bei nur einem Kind kann eine höhere Gruppe angesetzt werden.
        </p>
      </Abschnitt>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          Düsseldorfer Tabelle 2026: Bedarf und Zahlbetrag
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Bereinigtes Nettoeinkommen des Barunterhaltspflichtigen in Euro pro Monat. Je Altersstufe oben der Bedarf,
          darunter der Zahlbetrag nach Abzug des Kindergeldanteils ({formatEUR(KINDERGELD_2026 / 2)} bei Minderjährigen,{" "}
          {formatEUR(KINDERGELD_2026)} ab 18). Stand: {DT_STAND}.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3 px-4">Gruppe · Netto</th>
                {ALTERSSTUFEN.map((a) => <th key={a} className="py-3 px-4 text-right">{a}</th>)}
                <th className="py-3 px-4 text-right">%</th>
                <th className="py-3 px-4 text-right">Bedarfskontrolle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {DT_2026.map((g) => (
                <tr key={g.nr}>
                  <td className="py-2.5 px-4 font-semibold whitespace-nowrap">
                    {g.nr}. {g.nr === 1 ? `bis ${g.bis.toLocaleString("de-DE")}` : `${g.von.toLocaleString("de-DE")}–${g.bis.toLocaleString("de-DE")}`}
                  </td>
                  {ALTER_BEISPIEL.map((a, i) => (
                    <td key={i} className="py-2.5 px-4 text-right font-mono whitespace-nowrap">
                      {g.bedarf[i].toLocaleString("de-DE")}
                      <span className="block text-xs text-emerald-700">{zahlbetrag(g, a).toLocaleString("de-DE", { minimumFractionDigits: 2 })}</span>
                    </td>
                  ))}
                  <td className="py-2.5 px-4 text-right font-mono">{g.prozent}</td>
                  <td className="py-2.5 px-4 text-right font-mono">{g.nr === 1 ? "1.200 / 1.450" : g.bkb.toLocaleString("de-DE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quelle:{" "}
          <a href={DT_QUELLE} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Oberlandesgericht Düsseldorf, Düsseldorfer Tabelle Stand 01.01.2026</a>{" "}
          mit Anhang „Tabelle Zahlbeträge“. Die Tabelle ist eine Richtlinie ohne Gesetzeskraft und geht von zwei
          Unterhaltsberechtigten aus. Die neuen Beträge ab Januar stehen unter{" "}
          <a href="#mindestunterhalt-2027" className="underline hover:text-[#E60A1C]">Mindestunterhalt 2027</a>.
        </p>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">So rechnet der Unterhaltsrechner</h2>
          <p>
            <strong className="text-[#16181D]">1. Einkommen bereinigen:</strong> Netto minus konkrete berufsbedingte Kosten
            und anerkannte Schulden. Wer nur sein Brutto kennt, lässt das Netto mit dem{" "}
            <Link href="/" className="text-[#E60A1C] font-semibold hover:underline">Brutto Netto Rechner</Link> 2026
            ermitteln — inklusive Steuerklasse.
          </p>
          <p>
            <strong className="text-[#16181D]">2. Gruppe und Altersstufe:</strong> Das Einkommen bestimmt die Gruppe (1 bis
            15), das Alter des Kindes die Spalte. Der Unterhalt der höheren Altersstufe gilt ab dem Monat, in dem das Kind
            6, 12 oder 18 wird.
          </p>
          <p>
            <strong className="text-[#16181D]">3. Kindergeld abziehen:</strong> Bei minderjährigen Kindern die Hälfte
            ({formatEUR(KINDERGELD_2026 / 2)}), weil der betreuende Elternteil den Rest über die Betreuung leistet.
          </p>
          <p>
            <strong className="text-[#16181D]">4. Kontrolle:</strong> Bleibt nach dem Unterhalt weniger als der
            Bedarfskontrollbetrag, wird herabgestuft; reicht es nicht einmal für den Mindestunterhalt aller Kinder über dem
            Selbstbehalt, gilt die Mangelfallverteilung.
          </p>
          <p>
            Nicht abgebildet sind Ehegattenunterhalt, Wechselmodell und der Unterhalt volljähriger Kinder — dort hängt viel
            vom Einzelfall ab. Mehr Netto durch eine andere Steuerklasse nach der Trennung prüft der{" "}
            <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">Steuerklassenwechsel-Rechner</Link>.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zum Kindesunterhalt</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">{faq.a}</div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
