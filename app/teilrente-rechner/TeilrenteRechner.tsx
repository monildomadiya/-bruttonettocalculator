"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, PieChart } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { berechneTeilrente, KRANKENGELD_TEILRENTE_GRENZE } from "@/lib/teilrente";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0);
const jahre = (monate: number) =>
  Number.isFinite(monate) ? `${(monate / 12).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Jahre` : "nie";

export default function TeilrenteRechner() {
  const [rente, setRente] = useState(1500);
  const [vorzeitig, setVorzeitig] = useState(24);
  const [prozent, setProzent] = useState(50);
  const [dauer, setDauer] = useState(24);
  const [lohn, setLohn] = useState(2500);
  const [kinderlos, setKinderlos] = useState(false);
  const [kirche, setKirche] = useState(false);

  const r = useMemo(
    () =>
      berechneTeilrente({
        renteOhneAbschlag: rente,
        monateVorzeitig: vorzeitig,
        anteil: prozent / 100,
        monateTeilrente: dauer,
        lohnBruttoMonat: lohn,
        kinderlos,
        kirchensteuer: kirche ? 0.09 : 0,
      }),
    [rente, vorzeitig, prozent, dauer, lohn, kinderlos, kirche],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <PieChart size={14} /> § 42 SGB VI · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Teilrente-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Teilrente oder Vollrente neben dem Job? Wie viel Teilrente Sie bekommen, wie viel Abschlag Sie sparen und ab wann sich das netto
            lohnt — mit der neuen Krankengeld-Grenze 2027.
          </p>
        </div>
      </section>

      <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Rente
            </h2>
            <div className="space-y-5">
              <label className="block text-sm font-semibold text-black/70">
                Rente ohne Abschlag laut Renteninformation (€ brutto im Monat)
                <input type="number" min={0} step={10} inputMode="decimal" value={rente || ""} onChange={(e) => setRente(num(e.target.value))} className={inputCls} />
              </label>
              <label className="block text-sm font-semibold text-black/70">
                Rentenbeginn: Monate vor der abschlagsfreien Altersgrenze (0 = ohne Abschlag)
                <input type="number" min={0} max={60} step={1} inputMode="numeric" value={vorzeitig} onChange={(e) => setVorzeitig(Math.min(60, Math.floor(num(e.target.value))))} className={inputCls} />
              </label>
              <label className="block text-sm font-semibold text-black/70">
                Teilrente: <span className="text-[#E60A1C] font-extrabold">{prozent} %</span> der Vollrente
                <input type="range" min={10} max={99} step={1} value={prozent} onChange={(e) => setProzent(Number(e.target.value))} className="w-full accent-[#E60A1C] mt-2" />
                <span className="flex justify-between text-xs font-normal text-black/50">
                  <span>10 %</span>
                  <span>⅔ = Krankengeld-Grenze 2027</span>
                  <span>99 %</span>
                </span>
              </label>
              <label className="block text-sm font-semibold text-black/70">
                Wie viele Monate Teilrente, bevor Sie zur Vollrente wechseln?
                <input type="number" min={1} max={120} step={1} inputMode="numeric" value={dauer} onChange={(e) => setDauer(Math.max(1, Math.min(120, Math.floor(num(e.target.value)))))} className={inputCls} />
              </label>
              <label className="block text-sm font-semibold text-black/70">
                Bruttogehalt im Monat neben der Teilrente (€)
                <input type="number" min={0} step={50} inputMode="decimal" value={lohn || ""} placeholder="0" onChange={(e) => setLohn(num(e.target.value))} className={inputCls} />
              </label>
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-black/70">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" /> kinderlos
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" /> Kirchensteuer
                </label>
              </div>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Teilrente {prozent} % · brutto im Monat</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.teilrente)}</div>
              <div className="text-sm opacity-90 mt-1">
                {r.abschlagProzent > 0 ? `mit ${r.abschlagProzent.toLocaleString("de-DE")} % Abschlag` : "ohne Abschlag"} · netto davon{" "}
                {formatEUR(r.nettoTeil)}
                {lohn > 0 ? " neben dem Gehalt" : ""}
              </div>
            </div>

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-3">Teilrente oder gleich Vollrente?</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Vollrente sofort (brutto / netto)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.vollrenteJetzt)} / {formatEUR(r.nettoVoll)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Verzicht in {dauer} Monaten Teilrente (netto)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.verzichtNetto)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Vollrente nach dem Wechsel</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.vollrenteSpaeter)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>dauerhaft mehr Rente (brutto / netto)</dt><dd className="font-semibold whitespace-nowrap">+ {formatEUR(r.mehrBrutto)} / + {formatEUR(r.mehrNetto)}</dd></div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]">
                  <dt>lohnt sich netto nach</dt>
                  <dd className="whitespace-nowrap">{jahre(r.breakEvenMonateNetto)}</dd>
                </div>
              </dl>
              <p className="text-xs text-black/50 mt-2">
                gerechnet ab dem Wechsel zur Vollrente; brutto erst nach {jahre(r.breakEvenMonateBrutto)}.
              </p>
            </div>

            <div className={`rounded-2xl border p-4 text-sm ${r.krankengeldAb2027 ? "bg-white border-black/[0.08]" : "bg-[#FFF4F4] border-[#E60A1C]/30"}`}>
              <strong>Krankengeld ab 2027:</strong>{" "}
              {r.krankengeldAb2027
                ? "Bei dieser Teilrente bleibt Ihr Anspruch auf Krankengeld erhalten."
                : `Über ${Math.round(KRANKENGELD_TEILRENTE_GRENZE * 1000) / 10} % gibt es ab 1.1.2027 kein Krankengeld mehr (§ 50 SGB V). Mit höchstens 66 % bleibt es erhalten.`}
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Abschlag 0,3 % je Monat vorzeitig, Zuschlag 0,5 % je Monat nach der Regelaltersgrenze (§ 77 SGB VI); der nicht bezogene Teil
              bekommt den geringeren Abschlag. Netto: Rentner-KV/PV und Steuer 2027, Rentenbeginn 2027. Entgeltpunkte aus der Weiterarbeit
              kommen in beiden Fällen hinzu und sind nicht eingerechnet.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
