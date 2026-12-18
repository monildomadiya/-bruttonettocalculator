"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, ArrowRightLeft } from "lucide-react";
import { nettoZuBruttoAT, formatEURat as eur, BUNDESLAENDER_AT, type Bundesland, type JahrAT } from "@/lib/oesterreich";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";

export default function NettoBruttoRechnerAT() {
  const [netto, setNetto] = useState(2000);
  const [jahr, setJahr] = useState<JahrAT>(2026);
  const [bundesland, setBundesland] = useState<Bundesland>("wien");
  const [kinder, setKinder] = useState(0);
  const [avab, setAvab] = useState(false);

  const r = useMemo(
    () =>
      nettoZuBruttoAT(netto, {
        bundesland,
        gehaelter: 14,
        kinderUnter18: kinder,
        kinderAb18: 0,
        familienbonusVoll: true,
        avab,
        pendler: "keine",
        pendlerKm: 0,
        jahr,
      }),
    [netto, jahr, bundesland, kinder, avab],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <ArrowRightLeft size={14} /> Österreich · 2026 & 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Netto Brutto Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">Österreich</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Geben Sie Ihr Wunsch-Netto ein: Der Rechner ermittelt das nötige Bruttogehalt für Angestellte mit 14 Gehältern, mit
            Sozialversicherung, Lohnsteuer und Familienbonus Plus.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-4">
              <div>
                <label htmlFor="at-netto" className="block text-sm font-semibold text-black/70 mb-2">Gewünschtes Netto pro Monat (laufend)</label>
                <input
                  id="at-netto"
                  type="number"
                  min={0}
                  inputMode="decimal"
                  value={netto}
                  onChange={(e) => setNetto(Number(e.target.value))}
                  className="w-full bg-white border border-black/[0.12] rounded-xl px-4 py-3 font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="at-jahr" className="block text-sm font-semibold text-black/70 mb-2">Jahr</label>
                  <select id="at-jahr" value={jahr} onChange={(e) => setJahr(Number(e.target.value) as JahrAT)} className={inputCls}>
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="at-bl" className="block text-sm font-semibold text-black/70 mb-2">Bundesland</label>
                  <select id="at-bl" value={bundesland} onChange={(e) => setBundesland(e.target.value as Bundesland)} className={inputCls}>
                    {BUNDESLAENDER_AT.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="at-kinder" className="block text-sm font-semibold text-black/70 mb-2">Kinder unter 18 (Familienbonus Plus zur Gänze)</label>
                <select id="at-kinder" value={kinder} onChange={(e) => setKinder(Number(e.target.value))} className={inputCls}>
                  {[0, 1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                <input type="checkbox" checked={avab} onChange={(e) => setAvab(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                Alleinverdiener- / Alleinerzieherabsetzbetrag
              </label>
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-8 shadow-sm" aria-live="polite">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-4">Benötigtes Brutto</h2>
            <div className="rounded-2xl p-5 mb-5 bg-emerald-50 border border-emerald-200">
              <div className="text-sm font-semibold text-black/60">Bruttogehalt pro Monat ({jahr})</div>
              <div className="text-4xl sm:text-5xl font-extrabold font-mono mt-1">{eur(r.laufend.brutto)}</div>
              <div className="text-sm text-black/60 mt-2">
                {eur(r.laufend.brutto * 14)} brutto im Jahr (14 Gehälter)
              </div>
            </div>
            <div className="divide-y divide-black/[0.06] text-sm">
              <Zeile label="Bruttogehalt" wert={eur(r.laufend.brutto)} />
              <Zeile label={`− Sozialversicherung (${(r.laufend.svSatz * 100).toLocaleString("de-AT", { maximumFractionDigits: 2 })} %)`} wert={eur(r.laufend.sv)} />
              <Zeile label="− Lohnsteuer" wert={eur(r.laufend.lohnsteuer)} />
              <Zeile label="= Netto pro Monat" wert={eur(r.laufend.netto)} fett />
              {r.sonderzahlungen.map((s) => (
                <Zeile key={s.label} label={`${s.label} netto`} wert={eur(s.netto)} />
              ))}
              <Zeile label="Netto im Jahr" wert={eur(r.jahr.netto)} fett />
            </div>
            <p className="mt-4 text-xs text-black/50 flex gap-1.5">
              <Info size={13} className="flex-shrink-0 mt-0.5" />
              Angestellte, 14 Gehälter, ohne Pendlerpauschale. Rechenweg wie im Brutto-Netto-Rechner Österreich, nur umgekehrt.
              Alle Angaben ohne Gewähr.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Zeile({ label, wert, fett }: { label: string; wert: string; fett?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className={fett ? "font-bold" : "text-black/70"}>{label}</span>
      <span className={`font-mono ${fett ? "font-bold" : ""}`}>{wert}</span>
    </div>
  );
}
