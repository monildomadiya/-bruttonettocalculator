"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PiggyBank, Calculator, Info, ChevronDown, ArrowRight, TrendingUp } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { BBG_RV_JAHR, DURCHSCHNITT, MAX_PUNKTE, RENTENWERT, rentenpunkteFaqs } from "./faqs";

const komma = (n: number, stellen: number) => n.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });

export default function RentenpunkteRechner() {
  const [bruttoJahr, setBruttoJahr] = useState(45000);
  const [jahre, setJahre] = useState(40);

  const r = useMemo(() => {
    const epProJahrRoh = Math.max(0, bruttoJahr) / DURCHSCHNITT;
    const epProJahr = Math.min(epProJahrRoh, MAX_PUNKTE);
    const gedeckelt = epProJahrRoh > MAX_PUNKTE;
    const gesamtEP = epProJahr * Math.max(0, jahre);
    const monatsrente = gesamtEP * RENTENWERT;
    return { epProJahr, gesamtEP, monatsrente, gedeckelt };
  }, [bruttoJahr, jahre]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <PiggyBank size={14} /> Rentenpunkte · Entgeltpunkte · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Rentenpunkte-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie, wie viele <strong className="text-[#16181D]">Entgeltpunkte</strong> Sie mit Ihrem Gehalt sammeln
            und welche <strong className="text-[#16181D]">monatliche Rente</strong> daraus entsteht. Ein Punkt ist zurzeit{" "}
            <strong className="text-[#16181D]">{formatEUR(RENTENWERT)}</strong> wert.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="rp-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttojahresgehalt (€)</label>
                <input id="rp-brutto" type="number" inputMode="decimal" value={bruttoJahr} onChange={(e) => setBruttoJahr(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <p className="text-xs text-black/50 mt-1">
                  Brutto unklar? <Link href="/gehaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Zum Gehaltsrechner</Link> · Durchschnitt 2027: {formatEUR(DURCHSCHNITT)}
                </p>
              </div>
              <div>
                <label htmlFor="rp-jahre" className="block text-sm font-semibold text-black/70 mb-2">Beitragsjahre: {jahre} Jahre</label>
                <input id="rp-jahre" type="range" min={1} max={50} step={1} value={jahre} onChange={(e) => setJahre(Number(e.target.value))}
                  className="w-full accent-[#E60A1C]" />
                <p className="text-xs text-black/50 mt-1">Anzahl der Jahre mit diesem Einkommen (vereinfachte Annahme: gleichbleibendes Gehalt).</p>
              </div>
            </div>
          </div>

          {/* Result */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <TrendingUp size={22} className="text-[#E60A1C]" /> Ihre Rentenprognose
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" /> Bruttorente vor Krankenversicherung und Steuer, unverbindliche Prognose
            </div>
            <div className="bg-emerald-50 border border-emerald-500/25 rounded-2xl px-6 py-6 text-center mb-4">
              <div className="text-sm font-semibold text-black/60 mb-1">Voraussichtliche Monatsrente (brutto, heutiger Wert)</div>
              <div className="text-4xl sm:text-5xl font-mono font-extrabold text-emerald-600">{formatEUR(r.monatsrente)}</div>
              <div className="text-xs text-black/50 mt-2">
                aus {komma(r.gesamtEP, 2)} Entgeltpunkten × {formatEUR(RENTENWERT)}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Entgeltpunkte pro Jahr</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{komma(r.epProJahr, 3)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Entgeltpunkte gesamt</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{komma(r.gesamtEP, 2)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Jährliche Rente</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(r.monatsrente * 12)}</span>
              </div>
            </div>
            {r.gedeckelt && (
              <p className="text-xs text-amber-600 mt-3">
                Ihr Einkommen liegt über der Beitragsbemessungsgrenze ({formatEUR(BBG_RV_JAHR)} im Jahr). Mehr als {komma(MAX_PUNKTE, 3)} Entgeltpunkte pro Jahr sind nicht möglich.
              </p>
            )}
            <Link href="/rente-brutto-netto-rechner" className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm">
              Was bleibt davon netto? <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Rentenpunkte 2027: So funktioniert die Berechnung</h2>
          <p>
            Ihre gesetzliche Rente basiert auf <strong className="text-[#16181D]">Entgeltpunkten</strong> (umgangssprachlich
            Rentenpunkten). Für jedes Jahr, in dem Sie genau das Durchschnittsentgelt aller Versicherten verdienen
            (2027 vorläufig {formatEUR(DURCHSCHNITT)} brutto), erhalten Sie <strong className="text-[#16181D]">einen Entgeltpunkt</strong>.
            Bei der Hälfte gibt es einen halben Punkt. Nach oben begrenzt die Beitragsbemessungsgrenze: Mehr als{" "}
            {komma(MAX_PUNKTE, 2)} Punkte im Jahr sind nicht möglich.
          </p>
          <p>
            Zum Renteneintritt werden alle gesammelten Entgeltpunkte mit dem <strong className="text-[#16181D]">aktuellen
            Rentenwert</strong> multipliziert. Er ist zum 1. Juli 2026 um 4,24 % auf{" "}
            <strong className="text-[#16181D]">{formatEUR(RENTENWERT)}</strong> gestiegen und gilt bis 30. Juni 2027. 45 Jahre zum
            Durchschnittsentgelt („Standardrente“) ergeben damit {formatEUR(45 * RENTENWERT)} Bruttorente im Monat.
            Ihr genaues Brutto sollten Sie vorab im{" "}
            <Link href="/gehaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Gehaltsrechner</Link> prüfen.
          </p>
          <p>
            Von der Bruttorente gehen später noch Beiträge zur Kranken- und Pflegeversicherung und je nach Höhe Steuern ab. Der
            Rechner ersetzt nicht die Renteninformation der Deutschen Rentenversicherung.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zu Rentenpunkten</h2>
        <div className="space-y-3">
          {rentenpunkteFaqs.map((faq, i) => (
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
    </div>
  );
}
