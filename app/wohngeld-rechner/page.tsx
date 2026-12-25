import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import WohngeldRechner from "./WohngeldRechner";
import CalculatorSchema from "@/components/CalculatorSchema";
import { ARBEITNEHMER_PAUSCHBETRAG, formatEUR } from "@/lib/taxCalculator";
import {
  WOHNGELD_QUELLEN, einkommensgrenze, heizkostenentlastung, hoechstbetrag, klimakomponente, wohngeldRechnen,
  type Einkommensquelle,
} from "@/lib/wohngeld";
import mietenstufen from "@/data/mietenstufen.json";
import { pageImageUrl } from "@/lib/pageImage";
import { PAGE_LAST_UPDATED } from "@/lib/pageDates";

const PATH = "/wohngeld-rechner";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Wohngeldrechner 2027: Höhe und neue Mietenstufen";
const DESCRIPTION =
  "Wohngeld 2027 berechnen, mit der neuen Mietenstufe Ihres Wohnorts. Dazu Tabellen mit Höchstbeträgen und Einkommensgrenzen. Die Kürzung ist vom Tisch.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["wohngeldrechner 2027", "wohngeld rechner", "wohngeld 2027", "wohngeld tabelle 2027", "mietenstufen 2027", "wohngeld einkommensgrenze 2027", "wohngeld berechnen"],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const R = ["", "I", "II", "III", "IV", "V", "VI", "VII"];
type Ort = [string, string, string, number | null, number];
const ORTE = mietenstufen as Ort[];

const GROSSSTAEDTE = [
  "Berlin, Stadt", "Hamburg, Freie und Hansestadt", "München, Landeshauptstadt", "Köln, Stadt", "Frankfurt am Main, Stadt",
  "Stuttgart, Landeshauptstadt", "Düsseldorf, Stadt", "Leipzig, Stadt", "Dortmund, Stadt", "Essen, Stadt", "Bremen, Stadt",
  "Dresden, Stadt", "Hannover, Landeshauptstadt", "Nürnberg, Stadt", "Duisburg, Stadt", "Bochum, Stadt", "Wuppertal, Stadt",
  "Bielefeld, Stadt", "Bonn, Stadt", "Münster, Stadt", "Mannheim, Universitätsstadt", "Karlsruhe, Stadt", "Augsburg, Stadt",
  "Wiesbaden, Landeshauptstadt", "Mönchengladbach, Stadt", "Kiel, Landeshauptstadt", "Halle (Saale), Stadt",
  "Magdeburg, Landeshauptstadt", "Krefeld, Stadt", "Freiburg im Breisgau, Stadt",
];

/** Amtliche BMWSB-Rechenbeispiele, Stand 1.1.2025. Die Formel gilt 2027 unverändert weiter. */
const BEISPIELE: { titel: string; personen: number; stufe: number; miete: number; quellen: Einkommensquelle[]; alleinerziehend?: boolean; schwerbehindert?: number }[] = [
  { titel: "Rentnerin allein, 1.300 € Rente, Stufe I", personen: 1, stufe: 1, miete: 335, quellen: [{ art: "rente", bruttoMonat: 1300, steuern: false }] },
  { titel: "Single mit ALG I 1.350 €, Stufe IV", personen: 1, stufe: 4, miete: 470, quellen: [{ art: "ohneAbzug", bruttoMonat: 1350, steuern: false }] },
  { titel: "Rentnerpaar, ein Partner GdB 100, Stufe II", personen: 2, stufe: 2, miete: 480, quellen: [{ art: "rente", bruttoMonat: 1410, steuern: false }, { art: "rente", bruttoMonat: 540, steuern: false }], schwerbehindert: 1 },
  { titel: "Alleinerziehende, 2 Kinder, Stufe VI", personen: 3, stufe: 6, miete: 700, quellen: [{ art: "arbeitnehmer", bruttoMonat: 1530, steuern: false }, { art: "ohneAbzug", bruttoMonat: 696, steuern: false }], alleinerziehend: true },
  { titel: "Familie, 2 Kinder, ein Verdiener, Stufe III", personen: 4, stufe: 3, miete: 580, quellen: [{ art: "arbeitnehmer", bruttoMonat: 2240, steuern: false }] },
  { titel: "Familie, 2 Kinder, München (Stufe VII)", personen: 4, stufe: 7, miete: 1225, quellen: [{ art: "arbeitnehmer", bruttoMonat: 2490, steuern: true }, { art: "minijob", bruttoMonat: 556, steuern: false }] },
];

const STUFEN = [1, 2, 3, 4, 5, 6, 7];
/** Haushalte für die Tabelle nach Mietenstufe: Miete jeweils über dem Höchstbetrag der Stufe VII oder nah daran. */
const NACH_STUFE: { titel: string; personen: number; miete: number; quellen: Einkommensquelle[]; alleinerziehend?: boolean }[] = [
  { titel: "Rente 1.200 €, 1 Person", personen: 1, miete: 600, quellen: [{ art: "rente", bruttoMonat: 1200, steuern: false }] },
  { titel: "Lohn 1.700 €, 1 Person", personen: 1, miete: 600, quellen: [{ art: "arbeitnehmer", bruttoMonat: 1700, steuern: true }] },
  { titel: "Lohn 2.200 €, allein mit 2 Kindern", personen: 3, miete: 900, quellen: [{ art: "arbeitnehmer", bruttoMonat: 2200, steuern: true }], alleinerziehend: true },
  { titel: "Lohn 3.200 €, Paar mit 2 Kindern", personen: 4, miete: 1100, quellen: [{ art: "arbeitnehmer", bruttoMonat: 3200, steuern: true }] },
];

export default function Page() {
  const mitVorjahr = ORTE.filter((o) => o[3] !== null);
  const hoeher = mitVorjahr.filter((o) => o[4] > (o[3] as number)).length;
  const niedriger = mitVorjahr.filter((o) => o[4] < (o[3] as number)).length;
  const staedte = GROSSSTAEDTE.map((n) => ORTE.find((o) => o[2] === "g" && o[0] === n)).filter((o): o is Ort => !!o);

  const wohngeld2027 = (h: { personen: number; miete: number; quellen: Einkommensquelle[]; alleinerziehend?: boolean; schwerbehindert?: number }, stufe: number) =>
    wohngeldRechnen({ recht: "2027", personen: h.personen, mietenstufe: stufe, bruttokaltmiete: h.miete,
      einkommen: { quellen: h.quellen, alleinerziehend: h.alleinerziehend ?? false, schwerbehindert: h.schwerbehindert ?? 0 } }).wohngeld;
  /** Bruttolohn eines Alleinverdieners mit Steuern und Sozialabgaben zu einem Gesamteinkommen (§§ 14–16 WoGG). */
  const alsLohn = (gesamt: number) => Math.floor((gesamt / 0.7 + ARBEITNEHMER_PAUSCHBETRAG.amtlich2026 / 12) / 10) * 10;
  const eur = (n: number) => `${n.toLocaleString("de-DE")} €`;
  const hoechst = (p: number, s: number) => hoechstbetrag(p, s) + klimakomponente(p);
  const single = NACH_STUFE[1];

  const faqs = [
    {
      q: "Wird das Wohngeld 2027 erhöht?",
      a: "Nein. Eigentlich wird das Wohngeld alle zwei Jahre an Mieten und Preise angepasst, zuletzt zum 1. Januar 2025. Die Anpassung zum 1. Januar 2027 fällt nach § 43 Abs. 11 WoGG einmalig aus. Höchstbeträge, Heizkostenentlastung und Formel bleiben damit auf dem Stand von 2025. Mehr oder weniger Wohngeld bekommen Sie 2027 vor allem dann, wenn Ihr Wohnort eine andere Mietenstufe erhält.",
    },
    {
      q: "Wird das Wohngeld 2027 gekürzt?",
      a: "Die geplante Kürzung kommt nicht. Der Regierungsentwurf wollte die Heizkostenkomponente halbieren und das Einkommen stärker anrechnen. Der Bundestag hat beides vor dem Beschluss am 11. Dezember 2026 gestrichen, der Bundesrat hat am 18. Dezember 2026 zugestimmt (BR-Drs. 738/26). Weniger bekommen kann, wessen Ort in eine niedrigere Mietenstufe rutscht oder wer bisher höhere Werbungskosten als den Pauschbetrag abgezogen hat.",
    },
    {
      q: "Welche Mietenstufe hat meine Stadt 2027?",
      a: `Zum 1. Januar 2027 werden alle Gemeinden ab 10.000 Einwohnern und alle Kreise neu eingestuft, erstmals seit 2023. Von ${mitVorjahr.length.toLocaleString("de-DE")} vergleichbaren Einträgen steigen ${hoeher}, ${niedriger} sinken. Hamburg fällt von Stufe VI auf V, Münster steigt von IV auf V und Essen von III auf IV. Ihren Ort finden Sie über die Suche im Rechner.`,
    },
    {
      q: "Wie viel darf man verdienen, um Wohngeld zu bekommen?",
      a: `Das hängt von Haushaltsgröße, Miete und Mietenstufe ab. In Mietenstufe IV bekommt ein Single mit hoher Miete 2027 noch bis rund ${eur(alsLohn(einkommensgrenze("2027", 1, 4)))} brutto im Monat Wohngeld, ein Haushalt mit zwei Personen und einem Verdiener bis rund ${eur(alsLohn(einkommensgrenze("2027", 2, 4)))} und mit vier Personen bis rund ${eur(alsLohn(einkommensgrenze("2027", 4, 4)))}. Kindergeld zählt nicht mit.`,
    },
    {
      q: "Was passiert mit meinem laufenden Wohngeldbescheid?",
      a: "Ein Bescheid aus der Zeit vor dem 1. Januar 2027 gilt bis zum Ende des Bewilligungszeitraums nach den alten Regeln weiter, auch mit der alten Mietenstufe (§ 41 Abs. 2 WoGG). Haben Sie 2026 beantragt, aber noch keinen Bescheid, gilt für die Monate bis Dezember das alte und ab Januar 2027 das neue Recht. Wohngeld gibt es ab dem Monat des Antrags, der Bewilligungszeitraum dauert in der Regel zwölf Monate.",
    },
    {
      q: "Was zählt beim Wohngeld als Einkommen?",
      a: "Das Bruttoeinkommen aller Haushaltsmitglieder, abzüglich Werbungskosten-Pauschbetrag und pauschal je 10 % für Steuern, für Kranken- und Pflegeversicherung und für die Rentenversicherung (§ 16 WoGG). Kindergeld zählt nicht. Unterhalt, Unterhaltsvorschuss und Arbeitslosengeld I zählen voll. Ab 2027 werden bei Arbeitnehmern und Rentnern nur noch die Pauschbeträge abgezogen, höhere Werbungskosten nicht mehr. Der Rentenzuschlag für Kindererziehung (Mütterrente III) zählt 2027 nicht als Einkommen (§ 47 WoGG).",
    },
    {
      q: "Wie viel Vermögen darf ich beim Wohngeld haben?",
      a: "60.000 € für die erste Person und 30.000 € für jede weitere, ab 2027 aber höchstens 120.000 € für den ganzen Haushalt. Bisher stand die Grenze nur in einer Verwaltungsvorschrift, ab 1. Januar 2027 steht sie in § 21 Abs. 2 WoGG.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Wohngeld-Rechner 2027"
        url={URL}
        breadcrumbLabel="Wohngeld-Rechner"
        description="Kostenloser Wohngeld-Rechner nach § 19 WoGG: Wohngeld 2027 und 2026 im Vergleich, mit den neuen Mietenstufen aller Gemeinden ab 10.000 Einwohnern und aller Kreise."
        dateModified={PAGE_LAST_UPDATED[PATH]}
        faqs={faqs}
      />
      <WohngeldRechner />

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Wohngeld 2027: Das ändert sich zum 1. Januar</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Der Bundestag hat die Wohngeldreform am 11. Dezember 2026 beschlossen, der Bundesrat am 18. Dezember zugestimmt. Die
          geplante Kürzung bei den Heizkosten ist gestrichen. Es bleibt bei einer Nullrunde, und viele Orte bekommen eine neue
          Mietenstufe.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3.5 px-5">Regel</th>
                <th className="py-3.5 px-5">2025/2026</th>
                <th className="py-3.5 px-5 text-[#16181D] font-bold">ab 2027</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              <tr><td className="py-3 px-5 font-semibold">Mietenstufen der Gemeinden</td><td className="py-3 px-5">Zuordnung seit 1.1.2023</td><td className="py-3 px-5">neu: {hoeher} Orte und Kreise höher, {niedriger} niedriger</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Anpassung an Preise und Mieten</td><td className="py-3 px-5">zuletzt zum 1.1.2025</td><td className="py-3 px-5">fällt einmalig aus</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Höchstbeträge und Formel</td><td className="py-3 px-5">Stand 2025</td><td className="py-3 px-5">unverändert</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Heizkostenentlastung</td><td className="py-3 px-5">{formatEUR(heizkostenentlastung(1))} (1 Person), {formatEUR(heizkostenentlastung(4))} (4 Personen)</td><td className="py-3 px-5">unverändert</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Mindestbetrag</td><td className="py-3 px-5">10 € im Monat</td><td className="py-3 px-5">15 € im Monat</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Werbungskosten bei Lohn und Rente</td><td className="py-3 px-5">Pauschbetrag oder höhere Kosten mit Nachweis</td><td className="py-3 px-5">nur noch der Pauschbetrag</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Vermögensgrenze</td><td className="py-3 px-5">60.000 € + 30.000 € je weitere Person</td><td className="py-3 px-5">gleich, aber höchstens 120.000 € je Haushalt</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Freibetrag 1.800 € im Jahr</td><td className="py-3 px-5">bei Grad der Behinderung 100, darunter nur mit Pflege</td><td className="py-3 px-5">bei Grad der Behinderung 100 oder ab Pflegegrad 3</td></tr>
              <tr><td className="py-3 px-5 font-semibold">Auszahlung</td><td className="py-3 px-5">in der Regel aufs Konto</td><td className="py-3 px-5">nur noch auf ein Konto</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quellen: <a href={`${WOHNGELD_QUELLEN.woggUrl}__12.html`} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">§ 12</a>,{" "}
          <a href={`${WOHNGELD_QUELLEN.woggUrl}__19.html`} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">§ 19 WoGG</a> mit Anlagen 1–3;{" "}
          <a href={WOHNGELD_QUELLEN.gesetzUrl} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Gesetzesbeschluss, {WOHNGELD_QUELLEN.gesetz}</a>;{" "}
          <a href={WOHNGELD_QUELLEN.zustimmungUrl} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Zustimmung des Bundesrates</a>;{" "}
          <a href={WOHNGELD_QUELLEN.ausschussUrl} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{WOHNGELD_QUELLEN.ausschuss}</a> (gestrichene Kürzungen).
        </p>
      </section>

      <section id="tabelle" data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Wohngeld-Tabelle 2027 nach Mietenstufe</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          So viel macht die Mietenstufe aus: Ein Single mit {eur(1700)} brutto und {eur(single.miete)} Bruttokaltmiete bekommt in Stufe III{" "}
          {eur(wohngeld2027(single, 3))} Wohngeld im Monat, in Stufe IV {eur(wohngeld2027(single, 4))}. Steigt Ihr Ort 2027 um eine Stufe, lohnt
          sich der Blick in den Rechner.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs text-black/70 align-bottom">
                <th className="py-3.5 px-5">Mietenstufe</th>
                {NACH_STUFE.map((h) => (
                  <th key={h.titel} className="py-3.5 px-4 text-right font-semibold">{h.titel}<span className="block font-normal text-black/55">Miete {eur(h.miete)}</span></th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {STUFEN.map((s) => (
                <tr key={s}>
                  <td className="py-3 px-5 font-semibold">Stufe {R[s]}</td>
                  {NACH_STUFE.map((h) => <td key={h.titel} className="py-3 px-4 text-right font-mono">{eur(wohngeld2027(h, s))}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Bruttobeträge im Monat, Miete ohne Heizung und Warmwasser. Lohn mit Steuern und Sozialabgaben, Rente ohne Steuer.
        </p>
      </section>

      <section id="hoechstbetraege" data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Höchstbeträge für die Miete 2027</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Bis zu diesem Betrag zählt Ihre Bruttokaltmiete, die Klimakomponente ist eingerechnet. Ist die Miete höher, wird nur der
          Höchstbetrag angesetzt. Dazu kommt die Heizkostenentlastung ({formatEUR(heizkostenentlastung(1))} für eine Person,{" "}
          {formatEUR(heizkostenentlastung(2))} für zwei).
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs text-black/70">
                <th className="py-3.5 px-5">Personen</th>
                {STUFEN.map((s) => <th key={s} className="py-3.5 px-3 text-right font-semibold">Stufe {R[s]}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm">
              {[1, 2, 3, 4, 5].map((p) => (
                <tr key={p}>
                  <td className="py-3 px-5 font-semibold">{p}</td>
                  {STUFEN.map((s) => <td key={s} className="py-3 px-3 text-right font-mono whitespace-nowrap">{formatEUR(hoechst(p, s))}</td>)}
                </tr>
              ))}
              <tr>
                <td className="py-3 px-5 font-semibold">jede weitere</td>
                {STUFEN.map((s) => <td key={s} className="py-3 px-3 text-right font-mono whitespace-nowrap">{formatEUR(hoechst(6, s) - hoechst(5, s))}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">Quelle: Anlage 1 zu § 12 Abs. 1 WoGG in der Fassung ab 1. Januar 2027 (Gesamtbetrag aus Höchstbetrag und Klimakomponente).</p>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Mietenstufen 2027 der Großstädte</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Je höher die Stufe, desto mehr Miete wird angerechnet. Alle {ORTE.length.toLocaleString("de-DE")} Einträge (Gemeinden ab 10.000 Einwohnern
          und Kreise) finden Sie über die Suche im Rechner. Für kleinere Gemeinden gilt die Stufe des Kreises.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3.5 px-5">Stadt</th>
                <th className="py-3.5 px-5">Land</th>
                <th className="py-3.5 px-5 text-center">seit 2023</th>
                <th className="py-3.5 px-5 text-center text-[#16181D] font-bold">ab 2027</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {staedte.map((o) => (
                <tr key={o[0]}>
                  <td className="py-2.5 px-5">{o[0].split(",")[0]}</td>
                  <td className="py-2.5 px-5 font-mono text-black/60">{o[1]}</td>
                  <td className="py-2.5 px-5 text-center font-mono">{R[o[3] ?? 0]}</td>
                  <td className={`py-2.5 px-5 text-center font-mono font-bold ${o[3] && o[4] > o[3] ? "text-emerald-700" : o[3] && o[4] < o[3] ? "text-[#E60A1C]" : ""}`}>
                    {R[o[4]]}{o[3] && o[4] !== o[3] ? (o[4] > o[3] ? " ↑" : " ↓") : ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Quellen: <a href={WOHNGELD_QUELLEN.wogvUrl} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Anlage zur Wohngeldverordnung</a> (seit 1.1.2023);
          2027: Art. 2 des Gesetzes, {WOHNGELD_QUELLEN.gesetz}, nach Daten der Wohngeldstatistik 2023 und 2024.
        </p>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Einkommensgrenzen beim Wohngeld 2027</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Bis zu diesem Bruttolohn im Monat gibt es noch Wohngeld, wenn eine Person im Haushalt verdient und die Miete den Höchstbetrag
          erreicht. In Klammern steht das Gesamteinkommen nach § 13 WoGG, also nach allen pauschalen Abzügen. Bei niedrigerer Miete
          liegt die Grenze tiefer.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs text-black/70">
                <th className="py-3.5 px-5">Personen</th>
                {[1, 3, 4, 5, 7].map((s) => <th key={s} className="py-3.5 px-4 text-right font-semibold">Stufe {R[s]}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {[1, 2, 3, 4, 5].map((p) => (
                <tr key={p}>
                  <td className="py-3 px-5 font-semibold">{p}</td>
                  {[1, 3, 4, 5, 7].map((s) => {
                    const g = einkommensgrenze("2027", p, s);
                    return (
                      <td key={s} className="py-3 px-4 text-right font-mono whitespace-nowrap">
                        {eur(alsLohn(g))}<span className="block text-xs text-black/55">({eur(g)})</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">Bruttolohn mit Lohnsteuer und Sozialabgaben, auf volle 10 € abgerundet. Kindergeld zählt nicht als Einkommen.</p>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Amtliche Rechenbeispiele</h2>
        <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">
          Das Bundesbauministerium veröffentlicht Musterfälle zum Wohngeld. Unser Rechner trifft sie auf den Euro genau. Weil Formel und
          Höchstbeträge gleich bleiben, gelten die Beträge auch 2027.
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[520px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3.5 px-5">Haushalt</th>
                <th className="py-3.5 px-5 text-right">Miete</th>
                <th className="py-3.5 px-5 text-right text-[#16181D] font-bold">Wohngeld</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {BEISPIELE.map((b) => (
                <tr key={b.titel}>
                  <td className="py-3 px-5">{b.titel}</td>
                  <td className="py-3 px-5 text-right font-mono whitespace-nowrap">{eur(b.miete)}</td>
                  <td className="py-3 px-5 text-right font-mono font-bold whitespace-nowrap">{eur(wohngeld2027(b, b.stufe))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">Quelle der Fälle: BMWSB, „Beispiele für die Berechnung des Wohngelds“, Stand 1. Januar 2025.</p>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Wohngeld, Grundsicherungsgeld oder Kinderzuschlag?</h2>
          <p>
            Wohngeld ist ein Zuschuss für Haushalte, die ihren Lebensunterhalt selbst decken, aber die Miete nicht ganz tragen können.
            Wer Grundsicherungsgeld (bis Juni 2026 Bürgergeld) oder Grundsicherung im Alter bezieht, bekommt die Wohnkosten dort und ist
            vom Wohngeld ausgeschlossen. Was für Sie günstiger ist, zeigen der{" "}
            <Link href="/buergergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grundsicherungsgeld-Rechner</Link> und
            für Ältere der{" "}
            <Link href="/grundsicherung-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grundsicherung-Rechner</Link>.
            Familien mit Wohngeld haben oft zusätzlich Anspruch auf{" "}
            <Link href="/kinderzuschlag-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kinderzuschlag</Link>; das Kindergeld 2027 rechnet der{" "}
            <Link href="/kindergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Kindergeld-Rechner</Link>, die Rente
            nach Abzügen der{" "}
            <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente-Brutto-Netto-Rechner</Link>.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zum Wohngeld 2027</h2>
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
