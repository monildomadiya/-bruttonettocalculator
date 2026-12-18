"use client";

import { useMemo, useState } from "react";
import { Calculator, Users, Info } from "lucide-react";
import { formatEURat as eur } from "@/lib/oesterreich";
import { gesetzlicheErbfolge, immobilienkostenErbe, bruch } from "@/lib/erbschaftAT";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const num = (v: string) => Math.max(0, Number(v) || 0);

export default function ErbschaftRechnerAT() {
  const [nachlass, setNachlass] = useState(500_000);
  const [immo, setImmo] = useState(350_000);
  const [ehegatte, setEhegatte] = useState(true);
  const [kinder, setKinder] = useState(2);
  const [eltern, setEltern] = useState<0 | 1 | 2>(0);
  const [geschwister, setGeschwister] = useState(0);
  const [lg, setLg] = useState(false);
  const [hws, setHws] = useState(true);
  const [flaeche, setFlaeche] = useState(100);
  const [ew, setEw] = useState(0);

  const { erben, hinweis } = useMemo(
    () => gesetzlicheErbfolge({ ehegatte, kinder, eltern, geschwister, lebensgefaehrte: lg }),
    [ehegatte, kinder, eltern, geschwister, lg],
  );
  const zeilen = useMemo(
    () =>
      erben.map((e) => ({
        e,
        betrag: nachlass * e.anteil,
        kosten: immo > 0 ? immobilienkostenErbe(e.anteil, { grundstueckswert: immo, einheitswert: ew > 0 ? ew : undefined, hauptwohnsitzEhegatte: hws, wohnflaeche: flaeche }, e) : null,
      })),
    [erben, nachlass, immo, ew, hws, flaeche],
  );
  const kostenGesamt = zeilen.reduce((s, z) => s + (z.kosten?.gesamt ?? 0), 0);
  const obergrenze = zeilen.some((z) => z.kosten?.obergrenze);
  const ohneKinder = kinder === 0;

  const tabBtn = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.14]"}`;

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-5">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Nachlass und Familie
          </h2>
          <div>
            <label htmlFor="eat-nachlass" className="block text-sm font-bold mb-2">Wert des gesamten Nachlasses</label>
            <div className="relative">
              <input
                id="eat-nachlass"
                type="number"
                min={0}
                step={1000}
                inputMode="decimal"
                value={nachlass}
                onChange={(e) => setNachlass(num(e.target.value))}
                className="w-full pl-4 pr-10 py-3 rounded-xl border border-black/[0.14] text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
            </div>
            <p className="text-[11px] text-black/50 mt-1.5">Vermögen minus Schulden und Begräbniskosten, inklusive Immobilie.</p>
          </div>
          <label className="block text-xs font-semibold text-black/60">
            Davon Immobilie: Grundstückswert (0 = keine)
            <input type="number" min={0} step={1000} value={immo} onChange={(e) => setImmo(num(e.target.value))} className={inputCls} />
          </label>

          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Ehegatte">
            <button type="button" role="radio" aria-checked={ehegatte} onClick={() => setEhegatte(true)} className={tabBtn(ehegatte)}>
              Verheiratet
            </button>
            <button type="button" role="radio" aria-checked={!ehegatte} onClick={() => setEhegatte(false)} className={tabBtn(!ehegatte)}>
              Nicht verheiratet
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-semibold text-black/60">
              Kinder
              <select value={kinder} onChange={(e) => setKinder(Number(e.target.value))} className={inputCls}>
                {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </label>
            {ohneKinder && (
              <label className="block text-xs font-semibold text-black/60">
                Lebende Eltern
                <select value={eltern} onChange={(e) => setEltern(Number(e.target.value) as 0 | 1 | 2)} className={inputCls}>
                  <option value={2}>beide</option>
                  <option value={1}>ein Elternteil</option>
                  <option value={0}>keine</option>
                </select>
              </label>
            )}
            {ohneKinder && !ehegatte && (
              <label className="block text-xs font-semibold text-black/60">
                Geschwister
                <select value={geschwister} onChange={(e) => setGeschwister(Number(e.target.value))} className={inputCls}>
                  {[0, 1, 2, 3, 4, 5].map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {ohneKinder && !ehegatte && eltern === 0 && geschwister === 0 && (
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={lg} onChange={(e) => setLg(e.target.checked)} className="w-4 h-4 accent-[#E60A1C]" />
              Lebensgefährte/in (mind. 3 Jahre gemeinsamer Haushalt)
            </label>
          )}

          {immo > 0 && (
            <details className="border-t border-black/[0.08] pt-4" open={ehegatte}>
              <summary className="text-sm font-bold cursor-pointer">Immobilie: Hauptwohnsitz, Einheitswert</summary>
              <div className="space-y-3 mt-3">
                {ehegatte && (
                  <>
                    <label className="flex items-start gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={hws} onChange={(e) => setHws(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
                      <span>Hauptwohnsitz des Ehegatten/Partners (befreit von der Grunderwerbsteuer bis 150 m²)</span>
                    </label>
                    {hws && (
                      <label className="block text-xs font-semibold text-black/60">
                        Wohnnutzfläche in m²
                        <input type="number" min={0} step={5} value={flaeche} onChange={(e) => setFlaeche(num(e.target.value))} className={inputCls} />
                      </label>
                    )}
                  </>
                )}
                <label className="block text-xs font-semibold text-black/60">
                  Einheitswert (für die Eintragungsgebühr)
                  <input type="number" min={0} step={100} value={ew || ""} placeholder="unbekannt" onChange={(e) => setEw(num(e.target.value))} className={inputCls} />
                </label>
              </div>
            </details>
          )}
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Erbschaftssteuer in Österreich</div>
            <div className="text-4xl sm:text-5xl font-display font-extrabold mt-2 tabular-nums">0,00 €</div>
            <div className="text-sm opacity-90 mt-1">
              {immo > 0 ? (
                <>
                  Für die Immobilie aber Grunderwerbsteuer und Eintragung: <strong>{eur(kostenGesamt)}</strong>
                </>
              ) : (
                "Seit 1. August 2008 abgeschafft. Ohne Immobilie fallen keine Steuern an."
              )}
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-display font-extrabold text-base mb-4 flex items-center gap-1.5">
              <Users size={16} className="text-[#E60A1C]" /> Gesetzliche Erbfolge ohne Testament
            </h3>
            {erben.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular-nums min-w-[520px]">
                  <thead>
                    <tr className="text-left text-xs text-black/55 border-b border-black/[0.08]">
                      <th className="py-2 pr-2">Erbe</th>
                      <th className="py-2 px-2 text-right">Erbteil</th>
                      <th className="py-2 px-2 text-right">Betrag</th>
                      <th className="py-2 px-2 text-right">Pflichtteil</th>
                      {immo > 0 && <th className="py-2 pl-2 text-right">GrESt + Eintragung</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    {zeilen.map(({ e, betrag, kosten }) => (
                      <tr key={e.label}>
                        <td className="py-2 pr-2 font-semibold">{e.label}</td>
                        <td className="py-2 px-2 text-right">{bruch(e.anteil)}</td>
                        <td className="py-2 px-2 text-right font-semibold">{eur(betrag)}</td>
                        <td className="py-2 px-2 text-right">{e.pflichtteil > 0 ? `${bruch(e.pflichtteil)} · ${eur(nachlass * e.pflichtteil)}` : "–"}</td>
                        {immo > 0 && (
                          <td className="py-2 pl-2 text-right">
                            {kosten ? eur(kosten.gesamt) : "–"}
                            {kosten && kosten.befreitQuote > 0 && <span className="block text-[10px] text-emerald-700">Hauptwohnsitz befreit</span>}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {hinweis && <p className="text-sm text-black/65 mt-3">{hinweis}</p>}
            {immo > 0 && (
              <p className="text-[11px] text-black/50 mt-3">
                Grunderwerbsteuer im Stufentarif je Erbe auf seinen Anteil am Grundstückswert.
                {obergrenze ? " Eintragungsgebühr mit der Obergrenze (30 % des Werts); mit Einheitswert meist weniger." : ""}
              </p>
            )}
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Gesetzliche Erbfolge nach ABGB (§§ 732–748), Pflichtteil = die Hälfte des gesetzlichen Erbteils (§ 759). Mit Testament
            gilt dieses, Pflichtteile bleiben aber. Nicht berücksichtigt: Enkel vorverstorbener Kinder, Halbgeschwister, Großeltern,
            Schenkungen zu Lebzeiten, Notarkosten. Angaben ohne Gewähr, keine Rechtsberatung.
          </p>
        </div>
      </div>
    </section>
  );
}
