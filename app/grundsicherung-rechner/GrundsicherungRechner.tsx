"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HandCoins, Calculator, Info, ChevronDown, ArrowRight, Home } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { GRUNDRENTEN_FREIBETRAG_MAX, REGELBEDARF_ALTER, grundrentenFreibetrag } from "@/lib/grundsicherungAlter";
import { GRUNDSICHERUNG_ALTER_FAQS as faqs } from "@/lib/grundsicherungAlterFaqs";

const REGELBEDARF_STUFE_1 = REGELBEDARF_ALTER.allein; // Alleinstehende (€/Monat)
const REGELBEDARF_STUFE_2 = REGELBEDARF_ALTER.partner; // je Partner (€/Monat)

export default function GrundsicherungRechner() {
  const [paar, setPaar] = useState(false);
  const [warmmiete, setWarmmiete] = useState(600);
  const [rente, setRente] = useState(900);
  const [anderes, setAnderes] = useState(0);
  const [grundrentenzeiten, setGrundrentenzeiten] = useState(false);

  const r = useMemo(() => {
    const regelbedarf = paar ? REGELBEDARF_STUFE_2 * 2 : REGELBEDARF_STUFE_1;
    const bedarf = regelbedarf + Math.max(0, warmmiete);
    const einkommen = Math.max(0, rente) + Math.max(0, anderes);
    const freibetrag = grundrentenzeiten ? grundrentenFreibetrag(rente) : 0;
    const anspruch = Math.max(0, bedarf - (einkommen - freibetrag));
    return { regelbedarf, bedarf, einkommen, freibetrag, anspruch };
  }, [paar, warmmiete, rente, anderes, grundrentenzeiten]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <HandCoins size={14} /> Grundsicherung · SGB XII · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Grundsicherung-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie Ihren möglichen Anspruch auf <strong className="text-[#16181D]">Grundsicherung im Alter</strong>
            {" "}oder bei Erwerbsminderung aus <strong className="text-[#16181D]">Regelbedarf</strong>,
            <strong className="text-[#16181D]"> Warmmiete</strong>, Rente und dem Freibetrag für Grundrentenzeiten.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Situation
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Haushalt</label>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setPaar(false)} className={`rounded-xl px-4 py-3 text-sm font-bold border transition-all ${!paar ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#F4F5F7] text-black/70 border-black/[0.10]"}`}>Alleinstehend</button>
                  <button onClick={() => setPaar(true)} className={`rounded-xl px-4 py-3 text-sm font-bold border transition-all ${paar ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#F4F5F7] text-black/70 border-black/[0.10]"}`}>Paar</button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Warmmiete / Monat (€)</label>
                <input type="number" value={warmmiete} onChange={(e) => setWarmmiete(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <p className="text-xs text-black/50 mt-1">Angemessene Kosten für Unterkunft und Heizung (Kaltmiete + Nebenkosten + Heizung).</p>
              </div>
              <div>
                <label htmlFor="gsa-rente" className="block text-sm font-semibold text-black/70 mb-2">Gesetzliche Rente / Monat, netto (€)</label>
                <input id="gsa-rente" type="number" min={0} value={rente} onChange={(e) => setRente(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <p className="text-xs text-black/50 mt-1">Nur die Bruttorente bekannt? <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente brutto in netto umrechnen</Link></p>
              </div>
              <div>
                <label htmlFor="gsa-anderes" className="block text-sm font-semibold text-black/70 mb-2">Anderes Einkommen / Monat (€)</label>
                <input id="gsa-anderes" type="number" min={0} value={anderes} onChange={(e) => setAnderes(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <p className="text-xs text-black/50 mt-1">Zum Beispiel Witwenrente oder das Einkommen des Partners.</p>
              </div>
              <label className="flex items-center gap-3 cursor-pointer bg-black/[0.03] border border-black/[0.08] rounded-xl px-4 py-3">
                <input type="checkbox" checked={grundrentenzeiten} onChange={(e) => setGrundrentenzeiten(e.target.checked)} className="w-5 h-5 flex-shrink-0 accent-[#E60A1C]" />
                <span className="text-sm font-semibold text-black/70">Mindestens 33 Jahre Grundrentenzeiten (Freibetrag bis {formatEUR(GRUNDRENTEN_FREIBETRAG_MAX)})</span>
              </label>
            </div>
          </div>

          {/* Result */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Home size={22} className="text-[#E60A1C]" /> Ihr möglicher Anspruch
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" /> Orientierungswert. Verbindlich rechnet das Sozialamt.
            </div>
            <div className="bg-emerald-50 border border-emerald-500/25 rounded-2xl px-6 py-6 text-center mb-4">
              <div className="text-sm font-semibold text-black/60 mb-1">Möglicher Grundsicherungsanspruch / Monat</div>
              <div className="text-4xl sm:text-5xl font-mono font-extrabold text-emerald-600">{formatEUR(r.anspruch)}</div>
              {r.anspruch === 0 && <div className="text-xs text-black/50 mt-2">Ihr Einkommen deckt den Bedarf, es besteht kein Anspruch.</div>}
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Regelbedarf</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(r.regelbedarf)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">+ Unterkunft & Heizung</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(warmmiete)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">= Gesamtbedarf</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(r.bedarf)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">− Rente und anderes Einkommen</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">−{formatEUR(r.einkommen)}</span>
              </div>
              {r.freibetrag > 0 && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/25 rounded-xl px-5 py-3.5">
                  <span className="text-black/70 text-sm font-medium">+ Freibetrag für Grundrentenzeiten</span>
                  <span className="text-base font-mono font-extrabold text-emerald-700">{formatEUR(r.freibetrag)}</span>
                </div>
              )}
            </div>
            <Link href="/buergergeld-rechner" className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm">
              Erwerbsfähig? Zum Grundsicherungsgeld-Rechner <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Grundsicherung 2027: Anspruch und Höhe</h2>
          <p>
            Die <strong className="text-[#16181D]">Grundsicherung im Alter und bei Erwerbsminderung</strong> (SGB XII) sichert
            den Lebensunterhalt, wenn Einkommen und Vermögen nicht ausreichen. Sie setzt sich zusammen aus dem
            <strong className="text-[#16181D]"> Regelbedarf</strong> (2027: 563 € für Alleinstehende, je 506 € für Partner) und
            den <strong className="text-[#16181D]">angemessenen Kosten für Unterkunft und Heizung</strong>. Eine Erhöhung gibt es
            2027 nicht: Die Beträge von 2024 gelten bis zum 30. Juni 2028 weiter.
          </p>
          <p>
            Vom Gesamtbedarf wird Ihr Einkommen abgezogen, vor allem die gesetzliche Rente. Die Differenz ist Ihr möglicher
            Anspruch. Wer mindestens 33 Jahre Grundrentenzeiten hat, behält 100 € der Rente und 30 % vom Rest, höchstens{" "}
            {formatEUR(GRUNDRENTEN_FREIBETRAG_MAX)} im Monat (§ 82a SGB XII). Wie hoch Ihre gesetzliche Rente ausfällt, können Sie vorab mit dem{" "}
            <Link href="/rentenpunkte-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rentenpunkte-Rechner</Link>{" "}
            abschätzen. Erwerbsfähige Personen erhalten statt Grundsicherung das{" "}
            <Link href="/buergergeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Grundsicherungsgeld</Link> (früher Bürgergeld).
            Reicht die Rente knapp zum Leben, aber nicht für die Miete, kann stattdessen Wohngeld günstiger sein. Das zeigt der{" "}
            <Link href="/wohngeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Wohngeld-Rechner</Link>.
          </p>
          <p>
            Mehrbedarfe, Vermögen und die Freibeträge für Betriebsrente, Riester oder einen Nebenjob sind nicht enthalten. Verbindlich
            entscheidet das Sozialamt.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zur Grundsicherung</h2>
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
    </div>
  );
}
