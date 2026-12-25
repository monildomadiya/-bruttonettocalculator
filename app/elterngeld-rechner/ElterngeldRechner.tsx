"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Baby, Calculator, ArrowRight, Info, ChevronDown } from "lucide-react";
import { elterngeld, elterngeldEntwurf, elterngeldNetto, ELTERNGELD_ENTWURF } from "@/lib/elterngeld";
import { ELTERNGELD_FAQS } from "./elterngeldData";

type Steuerklasse = 1 | 2 | 3 | 4 | 5;

const STEUERKLASSE_INFO: Record<Steuerklasse, string> = {
  1: "Klasse I — Ledig",
  2: "Klasse II — Alleinerziehend",
  3: "Klasse III — Verheiratet (höheres Einkommen)",
  4: "Klasse IV — Verheiratet (gleiches Einkommen)",
  5: "Klasse V — Verheiratet (geringeres Einkommen)",
};

function formatEuro(value: number): string {
  return value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

const faqs = ELTERNGELD_FAQS;

export default function ElterngeldRechner() {
  const [brutto, setBrutto] = useState(3200);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [geschwisterbonus, setGeschwisterbonus] = useState(false);
  const [zwillinge, setZwillinge] = useState(false);

  const result = useMemo(() => {
    const bemessung = elterngeldNetto({ bruttoMonat: brutto, steuerklasse, kirche });
    const optionen = { geschwisterbonus, weitereMehrlinge: zwillinge ? 1 : 0 };
    return { bemessung, ...elterngeld(bemessung.netto, optionen), entwurf: elterngeldEntwurf(bemessung.netto, optionen) };
  }, [brutto, steuerklasse, kirche, geschwisterbonus, zwillinge]);
  const prozent = result.satz.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %";
  const { bemessung } = result;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      {/* Hero */}
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Baby size={14} />
            300 bis 1.800 € im Monat
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Elterngeld-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              2027
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Basiselterngeld und ElterngeldPlus aus Ihrem Bruttogehalt, gerechnet wie die Elterngeldstelle nach §§ 2c
            bis 2f BEEG. Dazu der Vergleich mit der geplanten Reform.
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
              Ihr Einkommen vor der Geburt
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">
                  Ø Bruttogehalt / Monat (letzte 12 Monate, ohne Einmalzahlungen)
                </label>
                <input
                  type="number"
                  min={0}
                  value={brutto}
                  onChange={(e) => setBrutto(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                <select
                  value={steuerklasse}
                  onChange={(e) => setSteuerklasse(Number(e.target.value) as Steuerklasse)}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                >
                  {([1, 2, 3, 4, 5] as Steuerklasse[]).map((sk) => (
                    <option key={sk} value={sk}>{STEUERKLASSE_INFO[sk]}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Kirchensteuer
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={geschwisterbonus} onChange={(e) => setGeschwisterbonus(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Geschwisterbonus (+10 %)
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={zwillinge} onChange={(e) => setZwillinge(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Zwillinge (+300 €)
                </label>
              </div>

              <p className="text-xs text-black/60 leading-relaxed">
                Weihnachtsgeld, Urlaubsgeld und Boni lassen Sie weg, sie zählen nicht mit. Für die Mutter sind es die 12 Monate vor dem
                Monat, in dem der Mutterschutz beginnt. Ein Zweitjob in Steuerklasse VI wird mit der Klasse des Hauptjobs gerechnet.
              </p>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Baby size={22} className="text-[#E60A1C]" />
              Ihr Elterngeld
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" />
              Geburt bis 31. Oktober 2027, geltendes Recht. Orientierung, keine Rechtsberatung
            </div>

            <div className="space-y-3" aria-live="polite">
              <dl className="bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3 text-sm divide-y divide-black/[0.06]">
                {[
                  ["Brutto", formatEuro(bemessung.brutto)],
                  ["− Arbeitnehmer-Pauschbetrag (1.230 € ÷ 12)", formatEuro(bemessung.pauschbetrag)],
                  ["− Sozialabgaben, pauschal 21 %", formatEuro(bemessung.sozialabgaben)],
                  ["− Steuern nach Steuerklasse", formatEuro(bemessung.steuern)],
                ].map(([k, w]) => (
                  <div key={k} className="flex justify-between gap-3 py-1.5">
                    <dt className="text-black/70">{k}</dt>
                    <dd className="font-mono whitespace-nowrap">{w}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 py-2 font-bold text-[#16181D]">
                  <dt>Elterngeld-Netto</dt>
                  <dd className="font-mono whitespace-nowrap">{formatEuro(bemessung.netto)}</dd>
                </div>
              </dl>
              <div className="flex items-center justify-between gap-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3">
                <span className="text-black/70 text-sm font-medium">Ersatzrate</span>
                <span className="text-lg font-extrabold text-[#16181D]">{prozent}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">Basiselterngeld / Monat</span>
                <span className="text-2xl font-extrabold text-emerald-600 ml-auto">{formatEuro(result.basis)}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">ElterngeldPlus / Monat (doppelte Dauer)</span>
                <span className="text-lg font-extrabold text-[#16181D] ml-auto">{formatEuro(result.plus)}</span>
              </div>
              <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-xl px-5 py-3 text-sm text-black/70">
                <p className="font-semibold text-[#16181D]">Geplante Reform: Geburt ab {ELTERNGELD_ENTWURF.geburtAb} (Entwurf)</p>
                <p className="mt-1">
                  Erste vier Monate {formatEuro(result.entwurf.ersteVier)}, jeder weitere Monat {formatEuro(result.entwurf.weitere)}.{" "}
                  <a href="#elterngeld-2027" className="text-[#E60A1C] font-semibold hover:underline">Was der Entwurf ändert</a>
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
            >
              Nettogehalt berechnen
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Explainer / SEO content */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Elterngeld berechnen: 65 % vom Elterngeld-Netto
          </h2>
          <p>
            Das <strong className="text-[#16181D]">Basiselterngeld</strong> ersetzt einen Teil des Einkommens, das nach der
            Geburt wegfällt: in der Regel <strong className="text-[#16181D]">65 %</strong>, mindestens{" "}
            <strong className="text-[#16181D]">300 €</strong> und höchstens <strong className="text-[#16181D]">1.800 €</strong>{" "}
            im Monat. Die 300 € bekommen auch Eltern, die vorher nichts verdient haben.
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Warum es weniger ist als 65 % vom Gehaltszettel</h3>
          <p>
            Die Elterngeldstelle rechnet das Netto selbst aus. Vom laufenden Brutto zieht sie 102,50 € Arbeitnehmer-Pauschbetrag,
            pauschal 21 % Sozialabgaben und die Steuer nach Ihrer Steuerklasse ab, Kirchensteuer immer mit 8 %. Dieses
            Elterngeld-Netto liegt rund 100 € unter dem Betrag auf Ihrem Konto. Für Geburten 2027 zählt der Steuertarif vom
            1. Januar 2026. Bei einer Geburt 2026 ist es der von 2025; dann weicht das Ergebnis um wenige Euro ab.
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Weniger verdient, höherer Prozentsatz</h3>
          <p>
            Zwischen <strong className="text-[#16181D]">1.000 € und 1.200 €</strong> Elterngeld-Netto gelten{" "}
            <strong className="text-[#16181D]">67 %</strong>. Darunter steigt der Satz je volle 2 € um 0,1 Prozentpunkte, bei 340 €
            sind 100 % erreicht. Ab 1.240 € bleibt es bei 65 %. Im Midijob bis 2.000 € brutto fallen außerdem weniger Sozialabgaben an;
            der Rechner berücksichtigt das.
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-2xl p-5">
            <p className="text-black/60 text-sm">
              <strong className="text-[#16181D]">Basiselterngeld oder ElterngeldPlus:</strong> Beim ElterngeldPlus
              erhalten Sie monatlich höchstens die Hälfte, dafür doppelt so viele Monate. Das lohnt sich besonders, wenn Sie
              während des Bezugs bereits in Teilzeit arbeiten.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zum Elterngeld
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
              Weitere Gehaltsrechner entdecken
            </h2>
            <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">
              Minijob-Rechner, Netto-Stundenlohn-Rechner, Arbeitslosengeld-Rechner &amp; mehr —
              alle kostenlos und aktuell für 2027.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/mutterschutz-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Mutterschutz-Rechner
              </Link>
              <Link href="/minijob-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Minijob-Rechner
              </Link>
              <Link href="/arbeitslosengeld-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Arbeitslosengeld-Rechner
              </Link>
              <Link href="/" className="inline-flex items-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3 rounded-xl transition-all text-sm">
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
