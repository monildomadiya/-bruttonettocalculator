"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Utensils } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { berechneVerpflegung, reiseTage, type ReiseTag, type Tagesart } from "@/lib/verpflegung";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0);

const ART_LABEL: Record<Tagesart, string> = {
  unter8: "bis 8 Std. abwesend",
  ueber8: "mehr als 8 Std. abwesend",
  anreise: "Anreisetag",
  abreise: "Abreisetag",
  voll: "voller Tag (24 Std.)",
};
type Mahlzeiten = Pick<ReiseTag, "fruehstueck" | "mittag" | "abend">;

export default function VerpflegungRechner() {
  const [nachte, setNachte] = useState(3);
  const [ueber8, setUeber8] = useState(true);
  const [hotelFruehstueck, setHotelFruehstueck] = useState(true);
  const [overrides, setOverrides] = useState<Record<number, Mahlzeiten>>({});
  const [erstattung, setErstattung] = useState(0);
  const [frist, setFrist] = useState(false);

  const tage: ReiseTag[] = useMemo(() => {
    const basis = nachte === 0 ? [{ art: (ueber8 ? "ueber8" : "unter8") as Tagesart }] : reiseTage(nachte, hotelFruehstueck);
    return basis.map((t, i) => ({ ...t, ...overrides[i] }));
  }, [nachte, ueber8, hotelFruehstueck, overrides]);

  const r = useMemo(
    () => berechneVerpflegung({ tage, dreimonatsfristUeberschritten: frist, erstattungArbeitgeber: erstattung }),
    [tage, frist, erstattung],
  );

  const toggle = (i: number, k: keyof Mahlzeiten) =>
    setOverrides((o) => ({ ...o, [i]: { ...tage[i], ...o[i], [k]: !tage[i][k] } }));
  const neueReise = (n: number) => {
    setNachte(n);
    setOverrides({});
  };

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Utensils size={14} /> § 9 Abs. 4a EStG · 2026 & 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Verpflegungsmehraufwand-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Verpflegungspauschalen für Dienstreisen und Auswärtstätigkeit berechnen — mit Kürzung für Hotelfrühstück und gestellte
            Mahlzeiten, steuerfreier Erstattung und Werbungskosten.
          </p>
        </div>
      </section>

      <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Reise
            </h2>
            <div className="space-y-5">
              <label className="block text-sm font-semibold text-black/70">
                Übernachtungen (0 = eintägige Reise)
                <input type="number" min={0} max={30} step={1} inputMode="numeric" value={nachte} onChange={(e) => neueReise(Math.min(30, Math.floor(num(e.target.value))))} className={inputCls} />
              </label>
              {nachte === 0 ? (
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70">
                  <input type="checkbox" checked={ueber8} onChange={(e) => { setUeber8(e.target.checked); setOverrides({}); }} className="accent-[#E60A1C] w-4 h-4" />
                  mehr als 8 Stunden von Wohnung und erster Tätigkeitsstätte weg
                </label>
              ) : (
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70">
                  <input type="checkbox" checked={hotelFruehstueck} onChange={(e) => { setHotelFruehstueck(e.target.checked); setOverrides({}); }} className="accent-[#E60A1C] w-4 h-4" />
                  Frühstück im Hotel inklusive (vom Arbeitgeber gebucht)
                </label>
              )}

              <div>
                <span className="block text-sm font-semibold text-black/70 mb-2">Vom Arbeitgeber gestellte Mahlzeiten je Tag</span>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[320px]">
                    <thead>
                      <tr className="text-[11px] font-mono uppercase tracking-wider text-black/55 border-b border-black/[0.08]">
                        <th className="text-left py-2 pr-2">Tag</th>
                        <th className="py-2 px-1">Früh&shy;stück</th>
                        <th className="py-2 px-1">Mittag</th>
                        <th className="py-2 px-1">Abend</th>
                        <th className="text-right py-2 pl-1">Betrag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/[0.06]">
                      {r.tage.map((t, i) => (
                        <tr key={i}>
                          <td className="py-2 pr-2">
                            <span className="font-semibold">{i + 1}.</span> {ART_LABEL[t.art]}
                          </td>
                          {(["fruehstueck", "mittag", "abend"] as const).map((k) => (
                            <td key={k} className="py-2 px-1 text-center">
                              <input type="checkbox" aria-label={`Tag ${i + 1}: ${k}`} checked={!!t[k]} onChange={() => toggle(i, k)} className="accent-[#E60A1C] w-4 h-4" />
                            </td>
                          ))}
                          <td className="py-2 pl-1 text-right font-mono tabular-nums whitespace-nowrap">{formatEUR(t.betrag)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Erstattung durch den Arbeitgeber, Dreimonatsfrist</summary>
                <div className="space-y-3 mt-3">
                  <label className="block text-xs font-semibold text-black/60">
                    Verpflegungsgeld, das der Arbeitgeber für diese Reise zahlt (€)
                    <input type="number" min={0} step={1} inputMode="decimal" value={erstattung || ""} placeholder="0" onChange={(e) => setErstattung(num(e.target.value))} className={inputCls} />
                  </label>
                  <label className="flex items-start gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={frist} onChange={(e) => setFrist(e.target.checked)} className="accent-[#E60A1C] w-4 h-4 mt-0.5" />
                    Ich bin schon länger als drei Monate an derselben Tätigkeitsstätte (ohne vierwöchige Unterbrechung)
                  </label>
                </div>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Verpflegungsmehraufwand</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.summe)}</div>
              <div className="text-sm opacity-90 mt-1">
                {r.dreimonatsfrist
                  ? "Nach drei Monaten an derselben Tätigkeitsstätte gibt es keine Pauschale mehr."
                  : `${formatEUR(r.pauschalen)} Pauschalen − ${formatEUR(r.kuerzungen)} Kürzung für gestellte Mahlzeiten`}
              </div>
            </div>

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-3">Steuerlich bedeutet das</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                {erstattung > 0 ? (
                  <>
                    <div className="flex justify-between gap-3 py-2"><dt>Erstattung steuer- und beitragsfrei</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.erstattungSteuerfrei)}</dd></div>
                    {r.erstattungPauschal > 0 && (
                      <div className="flex justify-between gap-3 py-2"><dt>darüber: pauschal mit 25 % versteuerbar</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.erstattungPauschal)}</dd></div>
                    )}
                    {r.erstattungSteuerpflichtig > 0 && (
                      <div className="flex justify-between gap-3 py-2"><dt>Rest: normaler Arbeitslohn</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.erstattungSteuerpflichtig)}</dd></div>
                    )}
                  </>
                ) : (
                  <div className="flex justify-between gap-3 py-2"><dt>Höchstbetrag, den der Arbeitgeber steuerfrei zahlen darf</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.summe)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Werbungskosten in der Steuererklärung</dt><dd className="whitespace-nowrap">{formatEUR(r.werbungskosten)}</dd></div>
              </dl>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Inlandspauschalen nach § 9 Abs. 4a EStG, 2026 und 2027 unverändert 14 € / 28 €. Kürzung: Frühstück 5,60 €, Mittag- oder
              Abendessen je 11,20 €, höchstens bis 0 €. Für Auslandsreisen gelten die Länderpauschalen des BMF.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
