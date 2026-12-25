import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, Check, X, HeartPulse } from "lucide-react";
import Calculator from "@/components/Calculator";
import ReviewerByline from "@/components/ReviewerByline";
import RelatedCalculators from "@/components/RelatedCalculators";
import ToolContent from "@/components/ToolContent";
import { TOOL_CONTENT } from "@/data/tool-content";
import { pageImageUrl } from "@/lib/pageImage";
import {
  BBG_2026,
  PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF,
  SV_RECHENGROESSEN_2027_ENTWURF as RG27,
  VERSICHERUNGSPFLICHTGRENZE_2026,
} from "@/lib/taxCalculator";

const URL = "https://bruttonettocalculator.com/private-krankenversicherung-vs-gesetzlich";

/*
 * Zahlen aus dem Rechenkern. Die drei Versicherungspflichtgrenzen 2027 stehen in
 * § 6 Abs. 6, 7 und 8 SGB V (am Gesetzestext geprüft, 25.12.2026).
 */
const JAEG = RG27.versicherungspflichtgrenzeJahr; // 84.150 €
const JAEG_MONAT = RG27.versicherungspflichtgrenzeMonat; // 7.012,50 €
const JAEG_BESTAND = 80_550; // privat versichert am 31.12.2026 (§ 6 Abs. 8 SGB V)
const JAEG_ALT = 72_900; // privat versichert seit 31.12.2002 (§ 6 Abs. 7 SGB V)
const JAEG_26 = VERSICHERUNGSPFLICHTGRENZE_2026.jahr; // 77.400 €

const BBG_MONAT = RG27.kvPvBbgMonat; // 6.375 €
const BBG_JAHR = RG27.kvPvBbgJahr; // 76.500 €
const BBG_26_MONAT = BBG_2026.kvPvJahr / 12; // 5.812,50 €

const KV_SATZ = BBG_2026.anSatzKv; // 8,75 % = halber allgemeiner Satz + halber Zusatzbeitrag 2,9 %
const PV_SATZ = BBG_2026.anSatzPv; // 1,8 %
const PV_KINDERLOS_26 = PV_SATZ + 0.006;
const PV_KINDERLOS_27 = PV_SATZ + PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF;

const HOECHST = {
  kv26: BBG_26_MONAT * KV_SATZ,
  kv27: BBG_MONAT * KV_SATZ,
  pv26: BBG_26_MONAT * PV_SATZ,
  pv27: BBG_MONAT * PV_SATZ,
  pvK26: BBG_26_MONAT * PV_KINDERLOS_26,
  pvK27: BBG_MONAT * PV_KINDERLOS_27,
};
/** Höchster Arbeitgeberzuschuss zur PKV (§ 257 SGB V, § 61 SGB XI). */
const ZUSCHUSS_MAX = HOECHST.kv27 + HOECHST.pv27;

const eur = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const eur2 = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const TITLE = "PKV oder GKV 2027: Ab welchem Brutto lohnt sich die PKV?";
const DESCRIPTION =
  "Private Krankenversicherung 2027 erst ab 84.150 € brutto im Jahr, für bereits privat Versicherte 80.550 €. Mit Höchstbeitrag, Zuschuss und Befreiung.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pkv oder gkv",
    "pkv vs gkv",
    "private krankenversicherung ab welchem brutto",
    "ab welchem gehalt private krankenversicherung",
    "versicherungspflichtgrenze 2027",
    "jahresarbeitsentgeltgrenze 2027",
    "pkv 2027",
    "gkv höchstbeitrag 2027",
    "arbeitgeberzuschuss pkv 2027",
    "befreiung versicherungspflicht 2027",
    "wechsel gkv pkv",
    "lohnt sich private krankenversicherung",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl("/private-krankenversicherung-vs-gesetzlich")],
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    locale: "de_DE",
    type: "article",
  },
};

const faqs = [
  {
    q: "Ab welchem Brutto lohnt sich die private Krankenversicherung?",
    a: `Angestellte dürfen 2027 erst wechseln, wenn ihr regelmäßiges Jahresbrutto über ${eur(JAEG)} € liegt (${eur2(JAEG_MONAT)} € im Monat). Ob sich die PKV dann lohnt, entscheidet nicht das Gehalt, sondern Alter, Gesundheit und Familie: Der Beitrag richtet sich nach dem persönlichen Risiko. Günstig ist sie vor allem für junge, gesunde Gutverdiener ohne Kinder.`,
  },
  {
    q: "Was passiert, wenn mein Gehalt 2027 unter der neuen Grenze liegt?",
    a: `Wer am 31. Dezember 2026 schon privat versichert war, muss 2027 nur ${eur(JAEG_BESTAND)} € erreichen, wer seit Ende 2002 privat versichert ist, ${eur(JAEG_ALT)} €. Liegt das Gehalt darunter, werden Sie ab Januar versicherungspflichtig. Passiert das nur, weil die Grenze steigt, können Sie sich befreien lassen: Antrag bei einer gesetzlichen Krankenkasse bis 31. März 2027 (§ 8 SGB V). Die Befreiung lässt sich nicht widerrufen.`,
  },
  {
    q: "Ich verdiene 80.000 €. Kann ich 2027 in die PKV wechseln?",
    a: `Nein, nicht als gesetzlich Versicherter. Ihr Gehalt liegt zwar über der Grenze von 2026 (${eur(JAEG_26)} €), aber unter der von 2027 (${eur(JAEG)} €). Für die Versicherungsfreiheit müssen beide überschritten sein (§ 6 Abs. 4 SGB V). Sie bleiben pflichtversichert.`,
  },
  {
    q: "Wie hoch ist der GKV-Höchstbeitrag 2027?",
    a: `Beiträge fallen nur bis zur Beitragsbemessungsgrenze von ${eur2(BBG_MONAT)} € im Monat an. Arbeitnehmer zahlen beim durchschnittlichen Zusatzbeitrag von 2,9 % höchstens ${eur2(HOECHST.kv27)} € für die Krankenversicherung und ${eur2(HOECHST.pv27)} € für die Pflege, ohne Kinder ${eur2(HOECHST.pvK27)} €. Das sind zusammen ${eur2(HOECHST.kv27 + HOECHST.pv27)} € oder ${eur2(HOECHST.kv27 + HOECHST.pvK27)} €. Der Arbeitgeber zahlt ${eur2(ZUSCHUSS_MAX)} € dazu.`,
  },
  {
    q: "Wie viel zahlt der Arbeitgeber zur PKV dazu?",
    a: `Die Hälfte Ihres Beitrags, 2027 aber höchstens ${eur2(HOECHST.kv27)} € für die Krankenversicherung und ${eur2(HOECHST.pv27)} € für die Pflegeversicherung (§ 257 SGB V, § 61 SGB XI). Der Zuschuss gilt auch für die Beiträge von Kindern und Ehepartner, soweit der Höchstbetrag noch nicht ausgeschöpft ist. In der Rente entfällt er; dann gibt es einen kleineren Zuschuss von der Rentenversicherung.`,
  },
  {
    q: "Was ist der Unterschied zwischen Versicherungspflichtgrenze und Beitragsbemessungsgrenze?",
    a: `Die Versicherungspflichtgrenze (${eur(JAEG)} € im Jahr 2027) entscheidet, ob Angestellte überhaupt in die PKV dürfen. Die Beitragsbemessungsgrenze (${eur(BBG_JAHR)} €) legt fest, bis zu welchem Gehalt in der gesetzlichen Kasse Beiträge anfallen. Zwischen beiden Werten zahlen Sie schon den Höchstbeitrag, können aber noch nicht wechseln.`,
  },
  {
    q: "Komme ich von der PKV zurück in die gesetzliche Kasse?",
    a: `Als Angestellter nur, wenn Sie wieder versicherungspflichtig werden, etwa weil Ihr Gehalt durch Teilzeit oder einen Jobwechsel unter Ihre Grenze fällt. Ab 55 ist der Rückweg meist versperrt (§ 6 Abs. 3a SGB V), und wer sich hat befreien lassen, bleibt in dieser Beschäftigung privat versichert.`,
  },
  {
    q: "Bleibt mein Ehepartner in der GKV kostenlos mitversichert?",
    a: "2027 ja. Ab 2028 kostet die Mitversicherung des Ehepartners einen Zuschlag von 2,5 % Ihres beitragspflichtigen Einkommens an die Krankenkasse und 0,52 % an die Pflegekasse. Ausgenommen sind unter anderem Paare mit einem Kind unter zwölf Jahren. Kinder bleiben beitragsfrei.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  inLanguage: "de-DE",
  url: URL,
  author: { "@type": "Organization", name: "BruttoNettoCalculator.com" },
  publisher: { "@id": "https://bruttonettocalculator.com/#organization" },
  isPartOf: { "@id": "https://bruttonettocalculator.com/#website" },
  dateModified: "2026-12-25",
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Startseite", item: "https://bruttonettocalculator.com" },
    { "@type": "ListItem", position: 2, name: "PKV oder GKV", item: URL },
  ],
};

const relatedLinks = [
  { href: "/", label: "Brutto Netto Rechner", desc: "Auch mit privater Krankenversicherung" },
  { href: "/brutto-netto-rechner-krankenkasse", label: "Krankenkassen-Rechner", desc: "Zusatzbeitrag aller Kassen vergleichen" },
  { href: "/beitragsbemessungsgrenze-2027", label: "Beitragsbemessungsgrenze 2027", desc: "Alle Rechengrößen und was sie kosten" },
  { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeber-Rechner", desc: "Was der Arbeitgeber zahlt" },
  { href: "/brutto-netto-rechner-beamte", label: "Beamten-Rechner", desc: "Netto mit PKV und Beihilfe" },
  { href: "/rente-brutto-netto-rechner", label: "Rente brutto netto", desc: "Krankenkasse in der Rente" },
];

const th = "p-4 font-bold text-[#16181D]";
const quelle = "text-[#E60A1C] hover:underline";

export default function PkvVsGkvPage() {
  return (
    <>
      <section className="w-full max-w-6xl mx-auto px-5 pt-20 pb-16 min-h-[80vh]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

        {/* ── Hero ─────────────────────────────────────────────── */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
            <HeartPulse size={14} /> Krankenversicherung 2027
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#16181D] mb-4 tracking-tight">
            PKV oder GKV 2027: Ab welchem Brutto lohnt sich die <span className="text-gradient-accent">private Krankenversicherung</span>?
          </h1>
          <p className="text-lg sm:text-xl text-black/80 w-full max-w-6xl leading-relaxed">
            Angestellte kommen 2027 erst ab einem Jahresbrutto von mehr als{" "}
            <strong className="text-[#16181D] font-semibold">{eur(JAEG)} €</strong> in die private Krankenversicherung,
            2026 waren es {eur(JAEG_26)} €. Wer schon privat versichert ist, muss{" "}
            <strong className="text-[#16181D] font-semibold">{eur(JAEG_BESTAND)} €</strong> erreichen. Hier stehen die
            Grenzen, der Höchstbeitrag der gesetzlichen Kasse, der Arbeitgeberzuschuss und ein Rechner für Ihr Netto.
          </p>
        </div>

        <ReviewerByline variant="banner" className="mb-10" />

        <div className="w-full max-w-6xl mx-auto bg-[#FFFFFF] border-2 border-[#E60A1C]/25 rounded-3xl p-6 sm:p-8 mb-10 shadow-lg">
          <h2 className="text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold mb-3">Kurz &amp; knapp</h2>
          <p className="text-base sm:text-lg text-black/85 leading-relaxed">
            <strong className="text-[#16181D]">Ab {eur2(JAEG_MONAT)} € brutto im Monat</strong> ({eur(JAEG)} € im Jahr) dürfen
            Angestellte 2027 wechseln. Finanziell lohnt sich das vor allem für{" "}
            <strong className="text-[#16181D]">junge, gesunde Gutverdiener ohne Kinder</strong>. Familien und ältere Wechsler
            fahren mit der gesetzlichen Kasse oft besser: Kinder sind dort beitragsfrei mitversichert, und in der Rente
            richtet sich der Beitrag nach dem Einkommen.
          </p>
        </div>

        {/* ── Drei Grenzen 2027 ────────────────────────────────── */}
        <div id="versicherungspflichtgrenze-2027" className="w-full max-w-6xl mx-auto mb-12 scroll-mt-24">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">
            Versicherungspflichtgrenze 2027: Diese drei Werte gelten
          </h2>
          <p className="text-black/70 mb-6 max-w-4xl">
            Die Grenze steigt zum 1. Januar 2027 außer der Reihe. Damit niemand allein deshalb aus der PKV fällt, gibt es für
            bereits privat Versicherte eigene, niedrigere Werte.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.10] shadow-lg">
            <table className="w-full text-sm sm:text-base bg-[#FFFFFF] border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-[#F4F5F7] text-left">
                  <th className={th}>Ihre Situation</th>
                  <th className={th}>Grenze pro Jahr</th>
                  <th className={th}>pro Monat</th>
                </tr>
              </thead>
              <tbody className="text-black/75">
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Gesetzlich versichert, Wechsel in die PKV</td>
                  <td className="p-4 font-bold text-[#E60A1C]">{eur(JAEG)} €</td>
                  <td className="p-4">{eur2(JAEG_MONAT)} €</td>
                </tr>
                <tr className="border-t border-black/[0.08] bg-[#FAFAFB]">
                  <td className="p-4 font-semibold text-[#16181D]">Am 31. Dezember 2026 schon privat versichert</td>
                  <td className="p-4">{eur(JAEG_BESTAND)} €</td>
                  <td className="p-4">{eur2(JAEG_BESTAND / 12)} €</td>
                </tr>
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Seit dem 31. Dezember 2002 privat versichert</td>
                  <td className="p-4">{eur(JAEG_ALT)} €</td>
                  <td className="p-4">{eur2(JAEG_ALT / 12)} €</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="mt-5 space-y-2 text-sm sm:text-base text-black/75 leading-relaxed list-disc pl-5 max-w-4xl">
            <li>
              Für den Wechsel muss Ihr Gehalt 2026 über {eur(JAEG_26)} € <strong>und</strong> ab Januar über {eur(JAEG)} € liegen
              (§ 6 Abs. 4 SGB V). Mit 80.000 € bleiben Sie pflichtversichert.
            </li>
            <li>
              Endet Ihre Versicherungspflicht, schreibt Ihnen die Krankenkasse. Ab diesem Hinweis haben Sie zwei Wochen Zeit,
              den Austritt zu erklären (§ 188 Abs. 4 SGB V). Sonst läuft die Versicherung freiwillig weiter.
            </li>
            <li>
              Sind Sie privat versichert und rutschen nur wegen der höheren Grenze in die Versicherungspflicht, können Sie sich
              bis zum 31. März 2027 befreien lassen (§ 8 SGB V). Das lässt sich später nicht zurücknehmen.
            </li>
          </ul>
        </div>

        {/* ── Vergleich ────────────────────────────────────────── */}
        <div className="w-full max-w-6xl mx-auto mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6">PKV und GKV 2027 im direkten Vergleich</h2>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.10] shadow-lg">
            <table className="w-full text-sm sm:text-base bg-[#FFFFFF] border-collapse min-w-[600px]">
              <thead>
                <tr className="bg-[#F4F5F7] text-left">
                  <th className={th}>Kriterium</th>
                  <th className={th}>Gesetzlich (GKV)</th>
                  <th className={th}>Privat (PKV)</th>
                </tr>
              </thead>
              <tbody className="text-black/75">
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Beitrag richtet sich nach</td>
                  <td className="p-4">Einkommen, 17,5 % bis {eur2(BBG_MONAT)} € im Monat (im Schnitt)</td>
                  <td className="p-4">Alter, Gesundheit und Tarif</td>
                </tr>
                <tr className="border-t border-black/[0.08] bg-[#FAFAFB]">
                  <td className="p-4 font-semibold text-[#16181D]">Höchster Arbeitnehmeranteil</td>
                  <td className="p-4">{eur2(HOECHST.kv27)} € + Pflege {eur2(HOECHST.pv27)} € (ohne Kinder {eur2(HOECHST.pvK27)} €)</td>
                  <td className="p-4">Individuell, kann darunter oder darüber liegen</td>
                </tr>
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Arbeitgeber zahlt</td>
                  <td className="p-4">Die Hälfte, höchstens {eur2(ZUSCHUSS_MAX)} €</td>
                  <td className="p-4">Die Hälfte, höchstens {eur2(ZUSCHUSS_MAX)} €</td>
                </tr>
                <tr className="border-t border-black/[0.08] bg-[#FAFAFB]">
                  <td className="p-4 font-semibold text-[#16181D]">Kinder</td>
                  <td className="p-4 text-emerald-700"><Check size={18} className="inline mr-1" />Beitragsfrei mitversichert</td>
                  <td className="p-4 text-black/60"><X size={18} className="inline mr-1" />Eigener Beitrag pro Kind</td>
                </tr>
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Ehepartner ohne Einkommen</td>
                  <td className="p-4">2027 beitragsfrei, ab 2028 meist 2,5 % + 0,52 % Zuschlag</td>
                  <td className="p-4 text-black/60"><X size={18} className="inline mr-1" />Eigener Beitrag</td>
                </tr>
                <tr className="border-t border-black/[0.08] bg-[#FAFAFB]">
                  <td className="p-4 font-semibold text-[#16181D]">Leistungen</td>
                  <td className="p-4">Weitgehend gesetzlich festgelegt</td>
                  <td className="p-4 text-emerald-700"><Check size={18} className="inline mr-1" />Frei wählbar, oft umfangreicher</td>
                </tr>
                <tr className="border-t border-black/[0.08]">
                  <td className="p-4 font-semibold text-[#16181D]">Beitrag in der Rente</td>
                  <td className="p-4 text-emerald-700"><Check size={18} className="inline mr-1" />Sinkt mit dem Einkommen</td>
                  <td className="p-4 text-black/60"><X size={18} className="inline mr-1" />Bleibt hoch, Zuschuss fällt kleiner aus</td>
                </tr>
                <tr className="border-t border-black/[0.08] bg-[#FAFAFB]">
                  <td className="p-4 font-semibold text-[#16181D]">Rückkehr in die GKV</td>
                  <td className="p-4 text-black/60">entfällt</td>
                  <td className="p-4 text-black/60"><X size={18} className="inline mr-1" />Ab 55 meist ausgeschlossen</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/50 mt-3">
            GKV-Werte mit dem durchschnittlichen Zusatzbeitrag 2027 von 2,9 %. Beiträge einzelner PKV-Tarife zeigen wir nicht,
            weil sie von Alter, Gesundheit und Selbstbeteiligung abhängen.
          </p>
        </div>

        {/* ── Höchstbeitrag 2026 → 2027 ────────────────────────── */}
        <div id="hoechstbeitrag-2027" className="w-full max-w-6xl mx-auto mb-12 scroll-mt-24">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">
            GKV-Höchstbeitrag 2027: So viel mehr zahlen Gutverdiener
          </h2>
          <p className="text-black/70 mb-6 max-w-4xl">
            Die Beitragsbemessungsgrenze steigt von {eur2(BBG_26_MONAT)} € auf {eur2(BBG_MONAT)} € im Monat. Wer mehr verdient,
            zahlt deshalb ab Januar spürbar mehr in die gesetzliche Kasse.
          </p>
          <div className="overflow-x-auto rounded-3xl border border-black/[0.10] shadow-lg">
            <table className="w-full text-sm sm:text-base bg-[#FFFFFF] border-collapse min-w-[560px]">
              <thead>
                <tr className="bg-[#F4F5F7] text-left">
                  <th className={th}>Arbeitnehmeranteil im Monat</th>
                  <th className={`${th} text-right`}>2027</th>
                  <th className={`${th} text-right`}>2026</th>
                  <th className={`${th} text-right`}>Differenz</th>
                </tr>
              </thead>
              <tbody className="text-black/75">
                {[
                  ["Krankenversicherung", HOECHST.kv27, HOECHST.kv26],
                  ["Pflegeversicherung mit Kind", HOECHST.pv27, HOECHST.pv26],
                  ["Pflegeversicherung ohne Kinder", HOECHST.pvK27, HOECHST.pvK26],
                  ["Zusammen mit Kind", HOECHST.kv27 + HOECHST.pv27, HOECHST.kv26 + HOECHST.pv26],
                  ["Zusammen ohne Kinder", HOECHST.kv27 + HOECHST.pvK27, HOECHST.kv26 + HOECHST.pvK26],
                ].map(([label, neu, alt], i) => (
                  <tr key={label as string} className={`border-t border-black/[0.08] ${i % 2 ? "bg-[#FAFAFB]" : ""} ${i > 2 ? "font-bold text-[#16181D]" : ""}`}>
                    <td className="p-4 font-semibold text-[#16181D]">{label}</td>
                    <td className="p-4 text-right font-mono whitespace-nowrap">{eur2(neu as number)} €</td>
                    <td className="p-4 text-right font-mono whitespace-nowrap">{eur2(alt as number)} €</td>
                    <td className="p-4 text-right font-mono whitespace-nowrap">+{eur2((neu as number) - (alt as number))} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/50 mt-3">
            Durchschnittlicher Zusatzbeitrag 2,9 % in beiden Jahren. Was Ihre Kasse nimmt, steht im{" "}
            <Link href="/brutto-netto-rechner-krankenkasse" className={quelle}>Krankenkassen-Rechner</Link>.
          </p>
        </div>

        {/* ── Rechner ──────────────────────────────────────────── */}
        <div className="w-full max-w-6xl mx-auto mb-6">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">Netto mit PKV oder GKV berechnen</h2>
          <p className="text-black/70 mb-6">
            Der Rechner startet mit der gesetzlichen Krankenversicherung. Unter den weiteren Angaben können Sie auf „Privat
            krankenversichert“ umschalten und Ihren PKV-Beitrag eintragen. So sehen Sie den Unterschied beim Netto.
          </p>
        </div>
        <div className="w-full max-w-6xl mx-auto mb-14">
          <Calculator initialBrutto={7100} />
        </div>

        {/* ── Für wen ──────────────────────────────────────────── */}
        <div className="w-full max-w-6xl mx-auto bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6">Für wen passt was?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm sm:text-base text-black/75 leading-relaxed">
            <div>
              <h3 className="font-bold text-[#16181D] text-lg mb-3 flex items-center gap-2"><Check size={18} className="text-emerald-600" />Die PKV kann sich lohnen für</h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Gutverdiener, die dauerhaft über {eur(JAEG)} € verdienen</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> junge, gesunde Angestellte ohne Kinderpläne</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Beamte, weil die Beihilfe 50 % und mehr übernimmt</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Selbstständige mit hohem und stabilem Einkommen</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-[#16181D] text-lg mb-3 flex items-center gap-2"><Check size={18} className="text-emerald-600" />Die GKV ist meist besser für</h3>
              <ul className="space-y-2">
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Familien mit Kindern</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Menschen mit Vorerkrankungen (keine Risikozuschläge)</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> alle, deren Gehalt später sinken könnte, etwa durch Teilzeit</li>
                <li className="flex gap-2"><span className="text-[#E60A1C] font-bold">›</span> Wechsler ab Mitte 40, weil der Einstieg teurer wird</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="w-full max-w-6xl mx-auto bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-6 sm:p-8 flex items-start gap-4 text-sm sm:text-base text-black/80 leading-relaxed shadow-lg mb-12">
          <AlertCircle size={22} className="text-[#E60A1C] flex-shrink-0 mt-0.5" />
          <div>
            <p>
              <strong className="text-[#16181D] font-bold">Stand 25. Dezember 2026.</strong> Diese Seite ersetzt keine Beratung.
              Ein Wechsel wirkt über Jahrzehnte, deshalb lohnt sich vorher eine unabhängige Prüfung, zum Beispiel bei der
              Verbraucherzentrale.
            </p>
            <p className="mt-3 text-xs sm:text-sm text-black/60">
              Quellen:{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__6.html" target="_blank" rel="noopener noreferrer" className={quelle}>§ 6 SGB V</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__8.html" target="_blank" rel="noopener noreferrer" className={quelle}>§ 8 SGB V</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__188.html" target="_blank" rel="noopener noreferrer" className={quelle}>§ 188 SGB V</a>,{" "}
              <a href="https://www.gesetze-im-internet.de/sgb_5/__257.html" target="_blank" rel="noopener noreferrer" className={quelle}>§ 257 SGB V</a>,{" "}
              <a href="https://www.pkv.de/verband/presse/meldungen/versicherungspflichtgrenze-2027-ab-januar-gelten-gleich-drei-werte/" target="_blank" rel="noopener noreferrer" className={quelle}>PKV-Verband zu den drei Grenzen 2027</a>,{" "}
              <a href="https://www.iww.de/vvp/steuergestaltung/krankenversicherung-reform-der-gkv-aenderungen-bei-der-familienversicherung-ab-dem-jahr-2028-n175109" target="_blank" rel="noopener noreferrer" className={quelle}>IWW zur Familienversicherung ab 2028</a>.
            </p>
          </div>
        </div>

        {/* ── FAQ ──────────────────────────────────────────────── */}
        <div className="w-full max-w-6xl mx-auto bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6">
            Häufige Fragen zu PKV und GKV 2027
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm sm:text-base">
            {faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-bold text-[#16181D] text-base sm:text-lg mb-2">{faq.q}</h3>
                <p className="text-black/70 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RelatedCalculators title="Passende Rechner &amp; Ratgeber" links={relatedLinks} className="pb-16" />
      <ToolContent config={TOOL_CONTENT["/private-krankenversicherung-vs-gesetzlich"]} />
    </>
  );
}
