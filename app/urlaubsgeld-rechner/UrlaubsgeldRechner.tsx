"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Sun, Calculator, ArrowRight, Info, ChevronDown, Snowflake } from "lucide-react";
import { formatEUR, type Steuerjahr, type Steuerklasse } from "@/lib/taxCalculator";
import { MONATE, nettoEinmalzahlung } from "@/lib/einmalzahlung";

/*
 * Rechenkern: lib/einmalzahlung.ts — dieselbe Funktion wie im Weihnachtsgeld-
 * und Bonus-Rechner. Das Weihnachtsgeld wird als zweite Einmalzahlung im
 * November gerechnet: Es trifft auf den schon durch das Urlaubsgeld
 * verkleinerten Spielraum bis zur Beitragsbemessungsgrenze.
 */

const STEUERKLASSE_INFO: Record<Steuerklasse, string> = {
  1: "Klasse I — Ledig",
  2: "Klasse II — Alleinerziehend",
  3: "Klasse III — Verheiratet (höheres Einkommen)",
  4: "Klasse IV — Verheiratet (gleiches Einkommen)",
  5: "Klasse V — Verheiratet (geringeres Einkommen)",
  6: "Klasse VI — Zweiter Job",
};

const faqs = [
  {
    q: "Wie wird Urlaubsgeld versteuert?",
    a: "Urlaubsgeld ist steuerlich ein „sonstiger Bezug“. Es wird nicht wie laufender Lohn besteuert, sondern dem voraussichtlichen Jahresarbeitslohn hinzugerechnet. Die Lohnsteuer auf das Urlaubsgeld ist die Differenz zwischen der Jahreslohnsteuer mit und ohne Urlaubsgeld. Dadurch greift auf die Sonderzahlung Ihr Grenzsteuersatz — die Abzugsquote liegt spürbar über der des laufenden Gehalts.",
  },
  {
    q: "Wie viel Urlaubsgeld bleibt netto übrig?",
    a: "In Steuerklasse I bleiben je nach Gehalt meist zwischen 50 % und 60 % netto übrig, in Klasse III mehr (rund 60 % bis 78 %), in Klasse V und VI weniger (etwa 45 % bis 50 %). Die Gesamtbelastung aus Lohnsteuer, Soli, ggf. Kirchensteuer und Sozialabgaben liegt in Klasse I also bei 40–50 %. Der Rechner oben ermittelt Ihren individuellen Betrag.",
  },
  {
    q: "Fallen auf Urlaubsgeld Sozialabgaben an?",
    a: "Ja. Urlaubsgeld ist als Einmalzahlung beitragspflichtig, allerdings nur soweit die Beitragsbemessungsgrenze im Jahr noch nicht ausgeschöpft ist. 2027 liegt sie bei 76.500 € für Kranken- und Pflegeversicherung und bei 106.200 € für Renten- und Arbeitslosenversicherung (2026: 69.750 € und 101.400 €). Es zählt jeweils der Anteil bis zum Auszahlungsmonat. Wer darüber verdient, zahlt auf den übersteigenden Teil des Urlaubsgeldes keine Beiträge mehr — netto bleibt dann deutlich mehr übrig.",
  },
  {
    q: "Besteht ein gesetzlicher Anspruch auf Urlaubsgeld?",
    a: "Nein. Urlaubsgeld ist eine freiwillige Leistung des Arbeitgebers. Ein Anspruch entsteht nur aus Arbeitsvertrag, Tarifvertrag, Betriebsvereinbarung oder betrieblicher Übung — also wenn es mehrfach vorbehaltlos gezahlt wurde. Nicht zu verwechseln mit dem Urlaubsentgelt: Das ist die reguläre Lohnfortzahlung während des Urlaubs und gesetzlich garantiert (§ 11 BUrlG).",
  },
  {
    q: "Was ist der Unterschied zwischen Urlaubsgeld und Urlaubsentgelt?",
    a: "Das Urlaubsentgelt ist Ihr normales Gehalt, das während des Urlaubs weitergezahlt wird — darauf haben Sie gesetzlichen Anspruch, und es wird wie laufender Lohn versteuert. Urlaubsgeld ist eine zusätzliche freiwillige Sonderzahlung obendrauf und wird als sonstiger Bezug versteuert.",
  },
  {
    q: "Wie werden Urlaubsgeld und Weihnachtsgeld zusammen berechnet?",
    a: "Beide sind sonstige Bezüge und werden im selben Kalenderjahr zusammengerechnet. Für die Sozialabgaben teilen sie sich denselben Spielraum bis zur Beitragsbemessungsgrenze: Ist dieser durch die erste Sonderzahlung aufgebraucht, fallen auf die zweite keine Beiträge mehr an. Steuerlich erhöhen beide gemeinsam das Jahreseinkommen und damit den Grenzsteuersatz. Aktivieren Sie oben „Urlaubs- und Weihnachtsgeld“, um beide zusammen zu berechnen.",
  },
  {
    q: "Wann wird Urlaubsgeld ausgezahlt?",
    a: "Meist mit der Mai-, Juni- oder Juli-Abrechnung, also vor der Haupturlaubszeit. Der genaue Termin ergibt sich aus dem Arbeits- oder Tarifvertrag. Die Steuer ändert sich durch den Auszahlungsmonat nicht, entscheidend ist das Kalenderjahr. Bei den Sozialabgaben kann der Monat eine Rolle spielen, wenn Ihr Gehalt nahe an der Beitragsbemessungsgrenze liegt.",
  },
  {
    q: "Wie hoch ist Urlaubsgeld üblicherweise?",
    a: "Die Höhe ist frei vereinbar. Tarifverträge sehen häufig einen festen Betrag pro Urlaubstag, einen Prozentsatz des Monatsgehalts oder ein halbes Monatsgehalt vor. In der Praxis liegt Urlaubsgeld oft zwischen 500 € und einem vollen Monatsgehalt.",
  },
];

export default function UrlaubsgeldRechner({
  content,
  initialJahr = 2026,
}: {
  content?: React.ReactNode;
  initialJahr?: Steuerjahr;
}) {
  const [jahr, setJahr] = useState<Steuerjahr>(initialJahr);
  const [brutto, setBrutto] = useState(3500);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);
  const [monat, setMonat] = useState(6);
  const [urlaubsgeld, setUrlaubsgeld] = useState(1500);
  const [mitWeihnachtsgeld, setMitWeihnachtsgeld] = useState(false);
  const [weihnachtsgeld, setWeihnachtsgeld] = useState(3500);

  const result = useMemo(() => {
    const basis = { jahr, bruttoMonat: brutto, steuerklasse, kirche, kinderlosUeber23: kinderlos };
    const u = nettoEinmalzahlung({ ...basis, einmal: urlaubsgeld, auszahlungsMonat: monat });
    const w = mitWeihnachtsgeld
      ? nettoEinmalzahlung({
          ...basis,
          einmal: weihnachtsgeld,
          auszahlungsMonat: Math.max(11, monat),
          bisherigeEinmalzahlungen: urlaubsgeld,
        })
      : null;
    const gesamtBrutto = u.einmal + (w?.einmal ?? 0);
    const netto = u.netto + (w?.netto ?? 0);
    const nettoQuote = gesamtBrutto > 0 ? (netto / gesamtBrutto) * 100 : 0;
    return {
      brutto: gesamtBrutto,
      netto,
      steuerGesamt: u.steuerSumme + (w?.steuerSumme ?? 0),
      svGesamt: u.svSumme + (w?.svSumme ?? 0),
      effektiverSatz: gesamtBrutto > 0 ? 100 - nettoQuote : 0,
      nettoQuote,
      nettoUrlaubsgeld: u.netto,
      nettoWeihnachtsgeld: w?.netto ?? 0,
    };
  }, [jahr, brutto, steuerklasse, kirche, kinderlos, monat, urlaubsgeld, mitWeihnachtsgeld, weihnachtsgeld]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      {/* Hero */}
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Sun size={14} />
            Urlaubsgeld netto 2027 &amp; 2026
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Urlaubsgeld-Rechner:{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              Was bleibt netto übrig?
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie, wie viel von Ihrem Urlaubsgeld nach Lohnsteuer, Soli und Sozialabgaben
            tatsächlich auf dem Konto landet — auf Wunsch{" "}
            <strong className="text-[#16181D]">zusammen mit dem Weihnachtsgeld</strong>, weil sich
            beide Sonderzahlungen die Beitragsbemessungsgrenze teilen.
          </p>
        </div>
      </section>

      {/* Calculator */}
      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" />
              Ihre Angaben
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="ug-brutto" className="block text-sm font-semibold text-black/70 mb-2">
                  Monatliches Bruttogehalt (€)
                </label>
                <input
                  id="ug-brutto"
                  type="number"
                  step="50"
                  value={brutto}
                  onChange={(e) => setBrutto(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label htmlFor="ug-urlaubsgeld" className="block text-sm font-semibold text-black/70 mb-2">
                  Urlaubsgeld brutto (€)
                </label>
                <input
                  id="ug-urlaubsgeld"
                  type="number"
                  step="50"
                  value={urlaubsgeld}
                  onChange={(e) => setUrlaubsgeld(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ug-monat" className="block text-sm font-semibold text-black/70 mb-2">
                    Auszahlung im
                  </label>
                  <select
                    id="ug-monat"
                    value={monat}
                    onChange={(e) => setMonat(Number(e.target.value))}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    {MONATE.map((m, i) => (
                      <option key={m} value={i + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ug-jahr" className="block text-sm font-semibold text-black/70 mb-2">
                    Jahr
                  </label>
                  <select
                    id="ug-jahr"
                    value={jahr}
                    onChange={(e) => setJahr(Number(e.target.value) as Steuerjahr)}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    <option value={2027}>2027</option>
                    <option value={2026}>2026</option>
                  </select>
                </div>
              </div>

              {/* Kombi-Modus: eigener Sucheintent "Urlaubs- und Weihnachtsgeld" */}
              <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 shadow-sm">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-[#16181D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={mitWeihnachtsgeld}
                    onChange={(e) => setMitWeihnachtsgeld(e.target.checked)}
                    className="accent-[#E60A1C] w-4 h-4"
                  />
                  <Snowflake size={15} className="text-[#E60A1C]" />
                  Weihnachtsgeld im selben Jahr mitrechnen
                </label>
                {mitWeihnachtsgeld && (
                  <div className="mt-4">
                    <label htmlFor="ug-weihnachtsgeld" className="block text-sm font-semibold text-black/70 mb-2">
                      Weihnachtsgeld brutto (€)
                    </label>
                    <input
                      id="ug-weihnachtsgeld"
                      type="number"
                      step="50"
                      value={weihnachtsgeld}
                      onChange={(e) => setWeihnachtsgeld(Number(e.target.value))}
                      className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                    />
                    <p className="text-xs text-black/55 mt-2">
                      Beide Sonderzahlungen teilen sich den verbleibenden Spielraum bis zur
                      Beitragsbemessungsgrenze.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ug-steuerklasse" className="block text-sm font-semibold text-black/70 mb-2">
                    Steuerklasse
                  </label>
                  <select
                    id="ug-steuerklasse"
                    value={steuerklasse}
                    onChange={(e) => setSteuerklasse(Number(e.target.value) as Steuerklasse)}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    {([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => (
                      <option key={sk} value={sk}>
                        {STEUERKLASSE_INFO[sk]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kinderlos}
                      onChange={(e) => setKinderlos(e.target.checked)}
                      className="accent-[#E60A1C] w-4 h-4"
                    />
                    Kinderlos ab 23
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={kirche}
                      onChange={(e) => setKirche(e.target.checked)}
                      className="accent-[#E60A1C] w-4 h-4"
                    />
                    Kirchensteuer (9 %)
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Sun size={22} className="text-[#E60A1C]" />
              {mitWeihnachtsgeld ? "Ihre Sonderzahlungen netto" : "Ihr Urlaubsgeld netto"}
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" />
              Lohnsteuer nach dem amtlichen Programmablaufplan, keine Steuerberatung
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">
                  {mitWeihnachtsgeld ? "Sonderzahlungen brutto" : "Urlaubsgeld brutto"}
                </span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEUR(result.brutto)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">− Lohnsteuer, Soli{kirche ? ", Kirchensteuer" : ""}</span>
                <span className="text-lg font-extrabold text-[#16181D]">− {formatEUR(result.steuerGesamt)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">− Sozialabgaben</span>
                <span className="text-lg font-extrabold text-[#16181D]">− {formatEUR(result.svGesamt)}</span>
              </div>
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">
                  {mitWeihnachtsgeld ? "Gesamt netto" : "Urlaubsgeld netto"}
                </span>
                <span className="text-2xl font-extrabold text-emerald-600">{formatEUR(result.netto)}</span>
              </div>

              {mitWeihnachtsgeld &&
                [
                  ["davon Urlaubsgeld", result.nettoUrlaubsgeld] as const,
                  ["davon Weihnachtsgeld", result.nettoWeihnachtsgeld] as const,
                ].map(([label, wert]) => (
                  <div key={label} className="flex items-center justify-between bg-black/[0.03] border border-black/[0.08] rounded-xl px-5 py-3">
                    <span className="text-black/60 text-xs font-medium">{label}</span>
                    <span className="text-sm font-bold text-black/70">{formatEUR(wert)}</span>
                  </div>
                ))}

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="bg-black/[0.04] border border-black/[0.08] rounded-xl px-4 py-3 text-center">
                  <div className="text-xs text-black/55 mb-1">Abzugsquote</div>
                  <div className="text-lg font-extrabold text-[#16181D]">
                    {result.effektiverSatz.toFixed(1).replace(".", ",")} %
                  </div>
                </div>
                <div className="bg-black/[0.04] border border-black/[0.08] rounded-xl px-4 py-3 text-center">
                  <div className="text-xs text-black/55 mb-1">Davon bleiben</div>
                  <div className="text-lg font-extrabold text-emerald-600">
                    {result.nettoQuote.toFixed(1).replace(".", ",")} %
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
            >
              Vollständigen Brutto-Netto-Rechner öffnen
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Server-rendered SEO content */}
      {content}

      {/* FAQ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zum Urlaubsgeld
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#E60A1C]/20 via-[#E60A1C]/10 to-transparent border border-[#E60A1C]/30 rounded-3xl p-8 sm:p-12 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#E60A1C]/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">
              Weitere Sonderzahlungen berechnen
            </h2>
            <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">
              Weihnachtsgeld, Bonus und Abfindung werden steuerlich ähnlich behandelt —
              alle Rechner kostenlos und aktuell für 2027.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/weihnachtsgeld-rechner"
                className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm"
              >
                Weihnachtsgeld-Rechner
              </Link>
              <Link
                href="/abfindungsrechner"
                className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm"
              >
                Abfindungsrechner
              </Link>
              <Link
                href="/"
                className="inline-flex items-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3 rounded-xl transition-all text-sm"
              >
                <Calculator size={16} />
                Brutto-Netto-Rechner
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
