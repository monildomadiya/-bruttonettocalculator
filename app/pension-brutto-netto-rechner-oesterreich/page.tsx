import Link from "next/link";
import { Table2, ListOrdered, TrendingUp, HelpCircle } from "lucide-react";
import Section from "@/components/ui/Section";
import TableOfContents from "@/components/TableOfContents";
import PensionRechnerAT from "./PensionRechnerAT";
import {
  AT_2026,
  AT_2027,
  AUSGLEICHSZULAGE,
  berechnePensionAT,
  nettoZuBruttoPensionAT,
  pensionMitAnpassung2027,
  formatEURat as eur,
} from "@/lib/oesterreich";
import { atMetadata, AtSchemas, AtHero, AtFaqList, AtTabelle, AtQuellen, eur0, type AtFaq } from "@/components/oesterreich/AtShared";

/**
 * Pension Brutto-Netto-Rechner Österreich. Aus dem Rising-CSV AT
 * (25.9.–2.10.2026): "brutto netto rechner pension österreich" (25),
 * "pension brutto netto rechner" (24), "pensionsrechner österreich".
 * Rechenlogik: berechnePensionAT() in lib/oesterreich.ts, geprüft gegen das
 * veröffentlichte Beispiel 2.000 € → 1.801,78 € netto.
 */

const PATH = "/pension-brutto-netto-rechner-oesterreich";
// Semrush AT 18.12.2026: "pension brutto netto rechner" 14.800/Monat (KD 30),
// "brutto netto rechner pension" 6.600 (KD 4). Wir standen auf 12–20; Platz 1
// (finanzrechner.at) bietet Netto→Brutto, Jahresbetrag, Pensionserhöhung und
// Freibetrag, das haben wir jetzt auch, plus Ausgleichszulagen-Hinweis.
// GSC 20.11.–17.12.2026: gesucht wird wörtlich "pva pensionsrechner brutto-netto 2027/2026".
const TITLE = "PVA Pensionsrechner Brutto-Netto 2027 & 2026 (Österreich)";
const DESCRIPTION =
  "Pension brutto netto rechnen 2027 und 2026: Erhöhung 2,95 % automatisch, 6 % KV, Lohnsteuer, 13./14. Pension, Netto→Brutto und Ausgleichszulage 1.351,57 €.";

export const metadata = atMetadata({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "brutto netto rechner pension österreich",
    "pension brutto netto rechner",
    "brutto netto rechner pension",
    "pension netto brutto rechner",
    "ausgleichszulage 2027",
    "pensionsrechner österreich",
    "pva pensionsrechner brutto netto 2027",
    "pensionsrechner brutto netto 2027",
    "nettopension berechnen österreich",
    "pensionistenabsetzbetrag 2027",
    "pensionserhöhung 2027",
    "13. 14. pension netto",
  ],
});

const RICHTSATZ = AUSGLEICHSZULAGE[2027].allein;
const STUFEN = [1000, RICHTSATZ, 1500, 1800, 2000, 2200, 2500, 3000, 3500, 4000, 5000, 6000];
const TABELLE = STUFEN.map((b) => {
  const r = berechnePensionAT({ bruttoPension: b, erhoehterPab: false, avabKinder: 0, jahr: 2027 });
  const r26 = berechnePensionAT({ bruttoPension: b, erhoehterPab: false, avabKinder: 0 });
  return { b, kv: r.laufend.kv, lst: r.laufend.lohnsteuer, netto: r.laufend.netto, jahr: r.jahr.netto, n26: r26.laufend.netto };
});
const TABELLE_2027 = [1000, 1200, 1500, 1800, 2000, 2200, 2500, 3000, 3500, 4000, 5000].map((b26) => {
  const b27 = pensionMitAnpassung2027(b26);
  const n26 = berechnePensionAT({ bruttoPension: b26, erhoehterPab: false, avabKinder: 0 }).laufend.netto;
  const n27 = berechnePensionAT({ bruttoPension: b27, erhoehterPab: false, avabKinder: 0, jahr: 2027 }).laufend.netto;
  return { b26, b27, n26, n27, plus: n27 - n26 };
});
const P2000 = TABELLE_2027.find((t) => t.b26 === 2000)!;
const R2000 = berechnePensionAT({ bruttoPension: 2000, erhoehterPab: false, avabKinder: 0, jahr: 2027 });
const R2000_26 = berechnePensionAT({ bruttoPension: 2000, erhoehterPab: false, avabKinder: 0 });
// Steuerfreigrenze: höchste Pension ohne laufende Lohnsteuer (auf 10 € genau).
const steuerfreiBis = (jahr: 2026 | 2027) => {
  let b = 1000;
  while (berechnePensionAT({ bruttoPension: b + 10, erhoehterPab: false, avabKinder: 0, jahr }).laufend.lohnsteuer === 0) b += 10;
  return b;
};
const AZ = AUSGLEICHSZULAGE;
const N2000 = nettoZuBruttoPensionAT(2000, { erhoehterPab: false, avabKinder: 0, jahr: 2027 });
const N1500 = nettoZuBruttoPensionAT(1500, { erhoehterPab: false, avabKinder: 0, jahr: 2027 });
/** Median des Bruttojahreseinkommens aller Pensionen 2025 (Statistik Austria, Dezember 2026). */
const MEDIAN_JAHR = 30343;
const MEDIAN_MONAT = MEDIAN_JAHR / 14;
const RMEDIAN = berechnePensionAT({ bruttoPension: MEDIAN_MONAT, erhoehterPab: false, avabKinder: 0, jahr: 2027 });

const FAQS: AtFaq[] = [
  {
    q: "Wie viel Pension bekomme ich 2027 netto?",
    a: `Wer 2026 ${eur(P2000.b26)} brutto von der PVA bekommt, erhält ab Jänner 2027 mit der Erhöhung um 2,95 % ${eur(P2000.b27)} brutto. Davon bleiben ${eur(P2000.n27)} netto im Monat, ${eur(P2000.plus)} mehr als 2026. Das Netto steigt so deutlich, weil 2027 auch die Steuerstufen und der Pensionistenabsetzbetrag höher sind.`,
  },
  {
    q: "Ist das der Pensionsrechner der PVA?",
    a: "Nein. Dies ist ein unabhängiger Rechner für die Frage, was von der Bruttopension netto bleibt. Wie hoch Ihre Pension einmal sein wird, berechnet die Pensionsversicherungsanstalt selbst aus Ihrem Pensionskonto. Den Bruttobetrag aus dem PVA-Bescheid oder dem Pensionskonto tragen Sie hier ein und sehen das Netto für 2027 oder 2026.",
  },
  {
    q: "Wie viel netto bleibt von 2.000 € Pension in Österreich?",
    a: `2027 bleiben von 2.000 € Bruttopension ${eur(R2000.laufend.netto)} netto (2026: ${eur(R2000_26.laufend.netto)}): ${eur(R2000.laufend.kv)} gehen an die Krankenversicherung (6 %), ${eur(
      R2000.laufend.lohnsteuer
    )} sind Lohnsteuer. Im April und Oktober kommt je eine Sonderzahlung dazu, von der rund ${eur(R2000.sonderzahlungen[1].netto)} netto ankommen. Im Jahr sind das ${eur(R2000.jahr.netto)} netto.`,
  },
  {
    q: "Wie viel brutto brauche ich für 2.000 € Nettopension?",
    a: `2027 sind für 2.000 € Nettopension rund ${eur(N2000.laufend.brutto)} brutto im Monat nötig (eine Pension, nur der normale Pensionistenabsetzbetrag). Für 1.500 € netto reichen ${eur(
      N1500.laufend.brutto
    )} brutto. Im Rechner oben stellen Sie dafür „Netto → Brutto“ ein.`,
  },
  {
    q: "Wie hoch ist die Ausgleichszulage (Mindestpension) 2027?",
    a: `Der Richtsatz steigt 2027 um 3,3 %: für Alleinstehende von ${eur(AZ[2026].allein)} auf ${eur(AZ[2027].allein)} brutto im Monat, für Ehepaare und eingetragene Partner im gemeinsamen Haushalt von ${eur(
      AZ[2026].paar
    )} auf ${eur(AZ[2027].paar)}. Liegt Ihr Gesamteinkommen darunter, zahlt die PVA die Differenz als Ausgleichszulage, 14-mal im Jahr. Weil die Richtsätze stärker steigen als die Pensionen (2,95 %), haben 2027 manche erstmals Anspruch; sie müssen die Ausgleichszulage beantragen.`,
  },
  {
    q: "Wie wirkt ein Freibetragsbescheid auf die Pension?",
    a: "Ein Lohnsteuerfreibetrag (zum Beispiel für Werbungskosten, Sonderausgaben oder außergewöhnliche Belastungen) verringert die laufende Bemessungsgrundlage. Die Lohnsteuer sinkt um den Freibetrag mal Ihrem Grenzsteuersatz. Tragen Sie den Jahresbetrag aus dem Freibetragsbescheid im Rechner ein; die PVA berücksichtigt ihn, sobald das Finanzamt ihn übermittelt.",
  },
  {
    q: "Was wird von der Pension abgezogen?",
    a: "Nur zwei Posten: 6 % Krankenversicherungsbeitrag (seit 1. Juni 2025, vorher 5,1 %) und die Lohnsteuer. Pensions- und Arbeitslosenversicherung, AK-Umlage und Wohnbauförderung fallen in der Pension nicht mehr an. Die Krankenversicherung wird auch von der 13. und 14. Pension abgezogen.",
  },
  {
    q: "Bis zu welcher Pension zahlt man keine Lohnsteuer?",
    a: `Mit dem Pensionistenabsetzbetrag von ${eur0(AT_2027.pension.pab.betrag)} bleibt eine Pension 2027 bis rund ${eur0(
      steuerfreiBis(2027)
    )} brutto im Monat lohnsteuerfrei (eine Pension, ohne weitere Einkünfte); 2026 lag die Grenze bei rund ${eur0(
      steuerfreiBis(2026)
    )}. Die 13. und 14. Pension sind steuerfrei, solange das Jahressechstel, also zwei durchschnittliche Monatspensionen, höchstens ${eur0(
      AT_2027.sonstigeBezuege.freigrenze
    )} beträgt.`,
  },
  {
    q: "Wie hoch ist der Pensionistenabsetzbetrag 2027?",
    a: `Bis zu ${eur0(AT_2027.pension.pab.betrag)} im Jahr, eingeschliffen zwischen ${eur0(AT_2027.pension.pab.voll)} und ${eur0(
      AT_2027.pension.pab.bis
    )} Pensionseinkünften; der erhöhte bis zu ${eur0(AT_2027.pension.pabErhoeht.betrag)}. 2026 waren es ${eur0(
      AT_2026.pension.pab.betrag
    )} und erhöht ${eur0(AT_2026.pension.pabErhoeht.betrag)}, die Einschleifung endete bei ${eur0(AT_2026.pension.pab.bis)}.`,
  },
  {
    q: "Um wie viel steigen die Pensionen 2027?",
    a: "Um 2,95 % für ein Gesamtpensionseinkommen bis 6.930 € brutto im Monat, darüber um einen Fixbetrag von 204,44 €. Wer 2026 in Pension gegangen ist, bekommt bei der ersten Erhöhung nur die Hälfte (1,475 %). Die Richtsätze für die Ausgleichszulage steigen um 3,3 %. Die Erhöhung gilt ab 1. Jänner 2027 und wird mit der Jänner-Pension Ende Jänner ausgezahlt.",
  },
  {
    q: "Wann wird die 13. und 14. Pension ausgezahlt?",
    a: "Mit der April- und der Oktober-Pension, jeweils in Höhe der Pension dieses Monats. Wer die Pension im Sonderzahlungsmonat und den fünf Monaten davor nicht durchgehend bezogen hat, bekommt die erste Sonderzahlung nur anteilig.",
  },
];

export default function Page() {
  return (
    <div className="min-h-screen">
      <AtSchemas path={PATH} title={TITLE} description={DESCRIPTION} crumb="Pensionsrechner" faqs={FAQS} />
      <AtHero crumb="Pensionsrechner" badge="Österreich · Pension 2027 & 2026" title="Pension Brutto Netto Rechner" accent="Österreich">
        <p>
          Was von Ihrer Pension netto bleibt: 6 % Krankenversicherung, Lohnsteuer nach dem Tarif 2027 oder 2026,
          Pensionistenabsetzbetrag und die 13. und 14. Pension im April und Oktober. Mit Pensionserhöhung 2027, Jahresbetrag,
          Freibetragsbescheid und umgekehrt: Netto → Brutto.
        </p>
      </AtHero>

      <PensionRechnerAT />

      <div className="max-w-5xl mx-auto px-4 sm:px-5 pb-16">
        <TableOfContents
          className="mb-8"
          items={[
            { id: "pension-2027", label: "Pension 2027 netto" },
            { id: "tabelle", label: "Pensionstabelle 2027" },
            { id: "berechnung", label: "So wird gerechnet" },
            { id: "erhoehung", label: "Pensionserhöhung" },
            { id: "faq", label: "Häufige Fragen" },
          ]}
        />

        <Section
          id="pension-2027"
          eyebrow="Ab Jänner 2027"
          eyebrowIcon={TrendingUp}
          title="PVA-Pension 2027 brutto netto: Tabelle nach der Erhöhung"
          intro="Bruttopension 2026 plus 2,95 %, Netto mit den Steuerwerten 2027. Für eine Pension, ohne erhöhten Pensionistenabsetzbetrag."
        >
          <AtTabelle
            kopf={["Brutto 2026", "Netto 2026", "Brutto 2027", "Netto 2027", "Mehr netto / Monat"]}
            minWidth={560}
            zeilen={TABELLE_2027.map((t) => ({
              label: eur(t.b26),
              werte: [t.n26, t.b27, t.n27, t.plus],
              hervorheben: t.b26 === 2000,
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Wer 2026 in Pension gegangen ist, bekommt bei der ersten Erhöhung nur 1,475 %. Über 6.930 € Gesamtpension gilt ein
            Fixbetrag von 204,44 €.
          </p>
        </Section>

        <Section
          id="tabelle"
          eyebrow="Tabelle"
          eyebrowIcon={Table2}
          title="Pension brutto netto: Tabelle 2027"
          intro="Für den Bruttobetrag, den Sie 2027 bekommen: eine ASVG-Pension, ohne erhöhten Pensionistenabsetzbetrag und ohne Alleinverdienerabsetzbetrag. Zum Vergleich das Netto derselben Bruttopension 2026."
        >
          <AtTabelle
            kopf={["Brutto / Monat", "KV 6 %", "Lohnsteuer", "Netto 2026", "Netto / Jahr 2027", "Netto / Monat 2027"]}
            minWidth={700}
            zeilen={TABELLE.map((t) => ({
              label: t.b === RICHTSATZ ? <>{eur(t.b)} <span className="font-normal text-black/50">(Ausgleichszulagen-Richtsatz)</span></> : eur(t.b),
              werte: [t.kv, t.lst, t.n26, t.jahr, t.netto],
              hervorheben: t.b === 2000,
            }))}
          />
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Die mittlere Pension (Median) lag laut Statistik Austria 2025 bei {eur0(MEDIAN_JAHR)} brutto im Jahr, also rund{" "}
            {eur0(MEDIAN_MONAT)} pro Auszahlung. Mit den Werten 2027 bleiben davon {eur(RMEDIAN.laufend.netto)} netto im Monat.
          </p>
        </Section>

        <Section id="berechnung" variant="muted" eyebrow="Rechenweg" eyebrowIcon={ListOrdered} title="So wird die Nettopension berechnet">
          <ol className="space-y-3 text-sm sm:text-base text-black/75 leading-relaxed list-decimal pl-5">
            <li>
              <strong className="text-[#16181D]">Krankenversicherung:</strong> 6 % der Bruttopension. Auch Bezieher einer Ausgleichszulage zahlen seit 2026 6 %.
            </li>
            <li>
              <strong className="text-[#16181D]">Bemessungsgrundlage:</strong> Pension minus KV, hochgerechnet auf 12 Monate.
              Anders als bei Angestellten gibt es keine Werbungskostenpauschale und keinen Verkehrsabsetzbetrag.
            </li>
            <li>
              <strong className="text-[#16181D]">Tarif minus Absetzbeträge:</strong> Auf die Bemessungsgrundlage wird der Tarif
              angewendet (2027: 0 % bis {eur0(AT_2027.tarif[0].bis)}, dann 20 %, 30 % …). Davon gehen der Pensionistenabsetzbetrag
              und gegebenenfalls der Alleinverdiener- oder Alleinerzieherabsetzbetrag ab.
            </li>
            <li>
              <strong className="text-[#16181D]">Sonderzahlungen:</strong> 13. und 14. Pension nach Abzug der KV: 620 € im Jahr
              steuerfrei, der Rest mit festen 6 %.
            </li>
          </ol>
          <p className="text-sm text-black/65 mt-4">
            Arbeiten Sie neben der Pension? Dann rechnet der{" "}
            <Link href="/brutto-netto-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">
              Brutto-Netto-Rechner Österreich
            </Link>{" "}
            das Gehalt; beide Einkünfte werden in der Arbeitnehmerveranlagung gemeinsam versteuert. Wie hoch eine Hinterbliebenenpension
            ausfällt, zeigt der{" "}
            <Link href="/witwenpension-rechner-oesterreich" className="text-[#E60A1C] font-semibold hover:underline">
              Witwenpension-Rechner
            </Link>.
          </p>
        </Section>

        <Section id="erhoehung" eyebrow="Erhöhung" eyebrowIcon={TrendingUp} title="Pensionserhöhung 2026 und 2027">
          <div className="overflow-x-auto bg-white border border-black/[0.08] rounded-2xl">
            <table className="w-full text-sm min-w-[460px]">
              <thead>
                <tr className="text-left bg-black/[0.03] border-b border-black/[0.08]">
                  <th className="px-4 py-3 font-bold"></th>
                  <th className="px-4 py-3 font-bold">2026</th>
                  <th className="px-4 py-3 font-bold">2027</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-black/[0.05]">
                  <th scope="row" className="px-4 py-3 font-semibold text-left">Erhöhung</th>
                  <td className="px-4 py-3">2,7 % bis 2.500 € Gesamtpension</td>
                  <td className="px-4 py-3">2,95 % bis 6.930 € Gesamtpension</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <th scope="row" className="px-4 py-3 font-semibold text-left">Darüber</th>
                  <td className="px-4 py-3">Fixbetrag 67,50 €</td>
                  <td className="px-4 py-3">Fixbetrag 204,44 €</td>
                </tr>
                <tr className="border-b border-black/[0.05]">
                  <th scope="row" className="px-4 py-3 font-semibold text-left">Erste Erhöhung</th>
                  <td className="px-4 py-3">50 % für Pensionsantritt 2025</td>
                  <td className="px-4 py-3">50 % für Pensionsantritt 2026</td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-3 font-semibold text-left">Ausgleichszulage alleinstehend</th>
                  <td className="px-4 py-3">{eur(AZ[2026].allein)}</td>
                  <td className="px-4 py-3">{eur(AZ[2027].allein)} (+3,3 %)</td>
                </tr>
                <tr className="border-t border-black/[0.05]">
                  <th scope="row" className="px-4 py-3 font-semibold text-left">Ausgleichszulage Ehepaare</th>
                  <td className="px-4 py-3">{eur(AZ[2026].paar)}</td>
                  <td className="px-4 py-3">{eur(AZ[2027].paar)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-black/65 mt-3 leading-relaxed">
            Ab 2027 steigt nicht nur die Bruttopension: Mit den höheren Steuerstufen und dem Pensionistenabsetzbetrag von{" "}
            {eur0(AT_2027.pension.pab.betrag)} sinkt zugleich die Lohnsteuer. Tragen Sie im Rechner Ihre Pension 2026 ein: Die
            Erhöhung um 2,95 % rechnet er automatisch dazu.
          </p>
        </Section>

        <Section id="faq" variant="muted" eyebrow="FAQ" eyebrowIcon={HelpCircle} title="Häufige Fragen zur Pension">
          <AtFaqList faqs={FAQS} />
        </Section>

        <AtQuellen>
          Quellen: PVA „Aktuelle Werte 2026“ und Merkblatt „Sonderzahlungen“; PVA „Pensionsanpassung 2027“; BMF Steuerbuch 2026
          (Pensionistenabsetzbeträge); Inflationsanpassungsverordnung 2027; Statistik Austria, Jährliche Personeneinkommen 2025
          (Dezember 2026). Gilt für eine Pension aus der gesetzlichen Pensionsversicherung; Beamtenpensionen haben
          zusätzlich einen Pensionssicherungsbeitrag. Angaben ohne Gewähr.
        </AtQuellen>
      </div>
    </div>
  );
}
