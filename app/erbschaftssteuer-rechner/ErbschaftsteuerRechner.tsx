"use client";

import { useMemo, useState } from "react";
import { Landmark, Calculator, Info, CheckCircle2 } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { VERHAELTNISSE, erbVerhaeltnis, erbschaftsteuer, type Verhaeltnis } from "@/lib/schenkungsteuer";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const eur0 = (x: number) => formatEUR(x).replace(/,00\s?€/, " €");
const pct = (x: number) => `${(x * 100).toLocaleString("de-DE")} %`;
const num = (v: string) => Math.max(0, Number(v) || 0);

export default function ErbschaftsteuerRechner() {
  const [wert, setWert] = useState(600_000);
  const [verhaeltnis, setVerhaeltnis] = useState<Verhaeltnis>("kind");
  const [anteilProzent, setAnteilProzent] = useState(100);
  const [schulden, setSchulden] = useState(0);
  const [kindAlter, setKindAlter] = useState(30);
  const [versorgung, setVersorgung] = useState(0);
  const [vor, setVor] = useState(0);

  const r = useMemo(
    () =>
      erbschaftsteuer({
        wert,
        verhaeltnis,
        anteil: anteilProzent / 100,
        schulden,
        kindAlter,
        versorgungKapitalwert: versorgung,
        vorschenkungen: vor,
      }),
    [wert, verhaeltnis, anteilProzent, schulden, kindAlter, versorgung, vor],
  );
  const mitVersorgung = verhaeltnis === "ehegatte" || verhaeltnis === "kind";

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Landmark size={14} /> ErbStG · Freibeträge 2026 & 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Erbschaftssteuer-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2026 / 2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie viel Erbschaftsteuer zahle ich? Mit persönlichem Freibetrag, Versorgungsfreibetrag für Ehegatten und Kinder,
            Erbfallkostenpauschale, Härteausgleich und Schenkungen der letzten zehn Jahre.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihr Erbe
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="erb-wert" className="block text-sm font-semibold text-black/70 mb-2">Wert Ihres Erbes (Ihr Anteil)</label>
                <input id="erb-wert" type="number" min={0} step={1000} inputMode="decimal" value={wert} onChange={(e) => setWert(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">Geld, Depot, Immobilien (steuerlicher Wert), Wertsachen. Bei mehreren Erben nur Ihr Anteil.</p>
              </div>
              <div>
                <label htmlFor="erb-vh" className="block text-sm font-semibold text-black/70 mb-2">Sie sind für den Verstorbenen …</label>
                <select id="erb-vh" value={verhaeltnis} onChange={(e) => setVerhaeltnis(e.target.value as Verhaeltnis)} className={inputCls}>
                  {(Object.keys(VERHAELTNISSE) as Verhaeltnis[]).map((k) => (
                    <option key={k} value={k}>
                      {VERHAELTNISSE[k].label} ({eur0(erbVerhaeltnis(k).freibetrag)})
                    </option>
                  ))}
                </select>
              </div>
              {verhaeltnis === "kind" && (
                <div>
                  <label htmlFor="erb-alter" className="block text-sm font-semibold text-black/70 mb-2">Ihr Alter beim Erbfall</label>
                  <input id="erb-alter" type="number" min={0} max={120} value={kindAlter} onChange={(e) => setKindAlter(num(e.target.value))} className={inputCls} />
                  <p className="text-xs text-black/50 mt-1.5">Unter 27 Jahren gibt es zusätzlich einen Versorgungsfreibetrag.</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="erb-anteil" className="block text-xs font-semibold text-black/70 mb-2">Anteil am Nachlass (%)</label>
                  <input id="erb-anteil" type="number" min={0} max={100} value={anteilProzent} onChange={(e) => setAnteilProzent(Math.min(100, num(e.target.value)))} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="erb-schulden" className="block text-xs font-semibold text-black/70 mb-2">Übernommene Schulden</label>
                  <input id="erb-schulden" type="number" min={0} step={1000} value={schulden} onChange={(e) => setSchulden(num(e.target.value))} className={inputCls} />
                </div>
              </div>
              {mitVersorgung && (
                <div>
                  <label htmlFor="erb-versorgung" className="block text-sm font-semibold text-black/70 mb-2">
                    Kapitalwert der Hinterbliebenenrente (optional)
                  </label>
                  <input id="erb-versorgung" type="number" min={0} step={1000} value={versorgung} onChange={(e) => setVersorgung(num(e.target.value))} className={inputCls} />
                  <p className="text-xs text-black/50 mt-1.5">
                    Witwen- oder Waisenrenten kürzen den Versorgungsfreibetrag um ihren Kapitalwert (Jahresrente × Vervielfältiger nach Alter, Auskunft gibt das Finanzamt).
                  </p>
                </div>
              )}
              <div>
                <label htmlFor="erb-vor" className="block text-sm font-semibold text-black/70 mb-2">Schenkungen des Verstorbenen an Sie in den letzten 10 Jahren</label>
                <input id="erb-vor" type="number" min={0} step={1000} value={vor} onChange={(e) => setVor(num(e.target.value))} className={inputCls} />
              </div>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Erbschaftsteuer</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.steuer)}</div>
              <div className="text-sm opacity-90 mt-1">
                Es bleiben {formatEUR(r.netto)} · Steuerklasse {["I", "II", "III"][r.klasse - 1]}
              </div>
            </div>

            {r.steuer === 0 && wert > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900 flex gap-2">
                <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                <p>Keine Erbschaftsteuer: Ihr Erbe liegt innerhalb der Freibeträge. Eine Anzeige beim Finanzamt kann trotzdem nötig sein.</p>
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Wert des Erbes</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(wert)}</dd></div>
                {schulden > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>− Übernommene Schulden</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(schulden)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2"><dt>− Erbfallkostenpauschale{anteilProzent < 100 ? ` (${anteilProzent} %)` : ""}</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.pauschale)}</dd></div>
                {vor > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>+ Schenkungen der letzten 10 Jahre</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(vor)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2"><dt>− Persönlicher Freibetrag (§ 16)</dt><dd className="font-semibold whitespace-nowrap">{eur0(r.freibetrag)}</dd></div>
                {r.versorgungsfreibetrag > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>− Versorgungsfreibetrag (§ 17)</dt><dd className="font-semibold whitespace-nowrap">{eur0(r.versorgungsfreibetrag)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2"><dt>Steuerpflichtiger Erwerb (auf 100 € abgerundet)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.steuerpflichtigGesamt)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Steuersatz (§ 19)</dt><dd className="font-semibold">{r.steuerpflichtigGesamt > 0 ? pct(r.satz) : "–"}</dd></div>
                {r.steuerVorerwerb > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>− Steuer auf frühere Schenkungen (§ 14)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.steuerVorerwerb)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Erbschaftsteuer</dt><dd className="whitespace-nowrap">{formatEUR(r.steuer)}</dd></div>
              </dl>
              {r.haerteausgleich && (
                <p className="text-xs text-black/55 mt-3">
                  Härteausgleich nach § 19 Abs. 3 ErbStG angewendet: Der Erwerb liegt knapp über einer Wertgrenze, der höhere
                  Satz wird nur abgemildert erhoben.
                </p>
              )}
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Unbeschränkte Steuerpflicht. Nicht berücksichtigt: steuerfreies Familienheim (§ 13 Abs. 1 Nr. 4b/4c), Hausrat-Freibeträge,
              Betriebsvermögen, Steuerermäßigung bei mehrfachem Erwerb (§ 27). Angaben ohne Gewähr, keine Steuerberatung.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
