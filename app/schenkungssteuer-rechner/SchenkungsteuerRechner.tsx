"use client";

import { useMemo, useState } from "react";
import { Gift, Calculator, Info, CheckCircle2 } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { VERHAELTNISSE, schenkungsteuer, type Verhaeltnis } from "@/lib/schenkungsteuer";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const eur0 = (x: number) => formatEUR(x).replace(/,00\s?€/, " €");
const pct = (x: number) => `${(x * 100).toLocaleString("de-DE")} %`;

export default function SchenkungsteuerRechner() {
  const [wert, setWert] = useState(500_000);
  const [verhaeltnis, setVerhaeltnis] = useState<Verhaeltnis>("kind");
  const [vor, setVor] = useState(0);

  const r = useMemo(() => schenkungsteuer({ wert, verhaeltnis, vorschenkungen: vor }), [wert, verhaeltnis, vor]);

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Gift size={14} /> ErbStG · Freibeträge 2026 & 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Schenkungssteuer-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2026 / 2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie viel Schenkungsteuer fällt an? Freibetrag, Steuerklasse und Steuersatz nach dem ErbStG, mit Härteausgleich
            und Schenkungen der letzten zehn Jahre.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Schenkung
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="sch-wert" className="block text-sm font-semibold text-black/70 mb-2">Wert der Schenkung</label>
                <input id="sch-wert" type="number" min={0} step={1000} inputMode="decimal" value={wert} onChange={(e) => setWert(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">Geld, Depot oder Immobilie (Immobilien mit dem steuerlichen Wert, meist nahe dem Verkehrswert).</p>
              </div>
              <div>
                <label htmlFor="sch-vh" className="block text-sm font-semibold text-black/70 mb-2">Empfänger ist für den Schenker …</label>
                <select id="sch-vh" value={verhaeltnis} onChange={(e) => setVerhaeltnis(e.target.value as Verhaeltnis)} className={inputCls}>
                  {(Object.keys(VERHAELTNISSE) as Verhaeltnis[]).map((k) => (
                    <option key={k} value={k}>{VERHAELTNISSE[k].label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="sch-vor" className="block text-sm font-semibold text-black/70 mb-2">Frühere Schenkungen derselben Person in den letzten 10 Jahren</label>
                <input id="sch-vor" type="number" min={0} step={1000} inputMode="decimal" value={vor} onChange={(e) => setVor(Math.max(0, Number(e.target.value) || 0))} className={inputCls} />
              </div>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Schenkungsteuer</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.steuer)}</div>
              <div className="text-sm opacity-90 mt-1">
                Beim Beschenkten bleiben {formatEUR(r.netto)} · Steuerklasse {["I", "II", "III"][r.klasse - 1]}
              </div>
            </div>

            {r.steuer === 0 && wert > 0 && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900 flex gap-2">
                <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                <p>
                  Steuerfrei. {r.freiRest > 0 ? <>Bis Ende der 10-Jahres-Frist kann diese Person noch <strong>{eur0(r.freiRest)}</strong> steuerfrei schenken.</> : "Der Freibetrag ist damit ausgeschöpft."}
                </p>
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between py-2"><dt>Wert der Schenkung</dt><dd className="font-semibold">{formatEUR(wert)}</dd></div>
                {vor > 0 && (
                  <div className="flex justify-between py-2"><dt>+ Schenkungen der letzten 10 Jahre</dt><dd className="font-semibold">{formatEUR(vor)}</dd></div>
                )}
                <div className="flex justify-between py-2"><dt>− Persönlicher Freibetrag (§ 16 ErbStG)</dt><dd className="font-semibold">{eur0(r.freibetrag)}</dd></div>
                <div className="flex justify-between py-2"><dt>Steuerpflichtiger Erwerb (auf 100 € abgerundet)</dt><dd className="font-semibold">{formatEUR(r.steuerpflichtigGesamt)}</dd></div>
                <div className="flex justify-between py-2"><dt>Steuersatz (§ 19 ErbStG)</dt><dd className="font-semibold">{r.steuerpflichtigGesamt > 0 ? pct(r.satz) : "–"}</dd></div>
                {vor > 0 && r.steuerVorerwerb > 0 && (
                  <div className="flex justify-between py-2"><dt>− Steuer auf frühere Schenkungen (§ 14)</dt><dd className="font-semibold">{formatEUR(r.steuerVorerwerb)}</dd></div>
                )}
                <div className="flex justify-between py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Schenkungsteuer</dt><dd>{formatEUR(r.steuer)}</dd></div>
              </dl>
              {r.haerteausgleich && (
                <p className="text-xs text-black/55 mt-3">
                  Härteausgleich nach § 19 Abs. 3 ErbStG angewendet: Der Erwerb liegt knapp über einer Wertgrenze, deshalb wird der
                  höhere Satz nur abgemildert erhoben.
                </p>
              )}
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Schenkung unter Lebenden, unbeschränkte Steuerpflicht. Nicht berücksichtigt: Familienheim an Ehegatten (steuerfrei),
              Hausrat-Freibeträge, Betriebsvermögen, Nießbrauch. Bei Vorschenkungen vereinfacht (heutiges Recht, ohne tatsächlich
              gezahlte Steuer). Angaben ohne Gewähr, keine Steuerberatung.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
