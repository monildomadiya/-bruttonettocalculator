"use client";

import { useMemo, useState } from "react";
import { Activity, Calculator, Info } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { krankengeldTag } from "@/lib/krankengeld";
import { uebergangsgeld } from "@/lib/uebergangsgeld";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v) || 0);
const pct = (x: number) => `${Math.round(x * 100)} %`;

export default function UebergangsgeldRechner() {
  const [brutto, setBrutto] = useState(3500);
  const [nettoEigen, setNettoEigen] = useState(0);
  const [einmal, setEinmal] = useState(0);
  const [mitKind, setMitKind] = useState(false);
  const [sk, setSk] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [kirche, setKirche] = useState(false);
  const [tage, setTage] = useState(21);

  const r = useMemo(
    () =>
      uebergangsgeld({
        bruttoMonat: brutto,
        nettoMonat: nettoEigen > 0 ? nettoEigen : undefined,
        einmalzahlungenJahr: einmal,
        mitKind,
        steuerklasse: sk,
        kirche,
      }),
    [brutto, nettoEigen, einmal, mitKind, sk, kirche],
  );
  const kg = useMemo(() => krankengeldTag(brutto, r.nettoMonat, !mitKind, 2027), [brutto, r.nettoMonat, mitKind]);

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Activity size={14} /> Reha · 68 % / 75 %
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Übergangsgeld-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie viel Übergangsgeld zahlt die Rentenversicherung während der Reha? Aus Ihrem Brutto und Netto, mit
            Einmalzahlungen, Kinder-Satz und dem Vergleich zum Krankengeld.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="ueg-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttogehalt im Monat vor der Reha</label>
                <input id="ueg-brutto" type="number" min={0} step={100} inputMode="decimal" value={brutto} onChange={(e) => setBrutto(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">Letzter abgerechneter Monat, ohne Weihnachts- und Urlaubsgeld.</p>
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kinder">
                {[
                  { v: false, l: "Ohne Kind (68 %)" },
                  { v: true, l: "Mit Kind (75 %)" },
                ].map((o) => (
                  <button
                    key={o.l}
                    type="button"
                    role="radio"
                    aria-checked={mitKind === o.v}
                    onClick={() => setMitKind(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border ${mitKind === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-black/50 -mt-3">
                75 % auch mit Stiefkind im Haushalt oder wenn der Ehepartner Sie pflegt und deshalb nicht arbeiten kann.
              </p>
              <div>
                <label htmlFor="ueg-tage" className="block text-sm font-semibold text-black/70 mb-2">Dauer der Reha (Tage mit Übergangsgeld)</label>
                <input id="ueg-tage" type="number" min={1} max={365} step={1} value={tage} onChange={(e) => setTage(Math.max(1, num(e.target.value)))} className={inputCls} />
              </div>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Netto, Steuerklasse, Einmalzahlungen</summary>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <label className="text-xs font-semibold text-black/60">
                    Steuerklasse
                    <select value={sk} onChange={(e) => setSk(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6)} className={smallCls}>
                      {[1, 2, 3, 4, 5, 6].map((k) => (
                        <option key={k} value={k}>{["I", "II", "III", "IV", "V", "VI"][k - 1]}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Eigenes Netto / Monat (optional)
                    <input type="number" min={0} step={50} value={nettoEigen || ""} placeholder="automatisch" onChange={(e) => setNettoEigen(num(e.target.value))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60 col-span-2">
                    Einmalzahlungen der letzten 12 Monate (Weihnachts-, Urlaubsgeld)
                    <input type="number" min={0} step={100} value={einmal} onChange={(e) => setEinmal(num(e.target.value))} className={smallCls} />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-sm mt-3 cursor-pointer">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="w-4 h-4 accent-[#E60A1C]" />
                  Kirchensteuer
                </label>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Übergangsgeld pro Tag</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.tag)}</div>
              <div className="text-sm opacity-90 mt-1">
                ≈ {formatEUR(r.monat)} im Monat (30 Tage) · {pct(r.quoteNetto)} Ihres Nettos
                <br />
                {tage} Tage Reha: {formatEUR(r.tag * tage)}
              </div>
            </div>

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Regelentgelt / Tag (Brutto ÷ 30{einmal > 0 ? " + Einmalzahlungen ÷ 360" : ""})</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.regelentgeltTag)}</dd></div>
                {r.gekappt && <div className="flex justify-between gap-3 py-2 text-amber-800"><dt>Gekappt auf die Beitragsbemessungsgrenze der Rentenversicherung</dt><dd /></div>}
                <div className="flex justify-between gap-3 py-2"><dt>80 % davon</dt><dd className={`font-semibold whitespace-nowrap ${r.nettoGrenzeGreift ? "line-through text-black/40" : ""}`}>{formatEUR(r.achtzigProzent)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Höchstens Netto / Tag ({formatEUR(r.nettoMonat)} ÷ 30{einmal > 0 ? ", erhöht" : ""})</dt><dd className={`font-semibold whitespace-nowrap ${!r.nettoGrenzeGreift ? "line-through text-black/40" : ""}`}>{formatEUR(r.nettoTag)}</dd></div>
                <div className="flex justify-between gap-3 py-2 font-bold"><dt>Berechnungsgrundlage</dt><dd className="whitespace-nowrap">{formatEUR(r.berechnungsgrundlage)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>× Satz {mitKind ? "mit Kind" : "ohne Kind"}</dt><dd className="font-semibold whitespace-nowrap">{pct(r.satz)}</dd></div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Übergangsgeld / Tag (ohne Abzüge)</dt><dd className="whitespace-nowrap">{formatEUR(r.tag)}</dd></div>
              </dl>
            </div>

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 shadow-sm text-sm">
              <h3 className="font-extrabold text-base mb-2">Zum Vergleich: Krankengeld</h3>
              <p className="text-black/70 leading-relaxed">
                Krankengeld wären bei Ihnen etwa <strong>{formatEUR(kg.nettoKg)}</strong> am Tag nach Abzug der Sozialbeiträge.
                Beim Übergangsgeld zahlt die Rentenversicherung die Beiträge selbst, es kommt ohne Abzüge an:{" "}
                <strong>{r.tag >= kg.nettoKg ? `${formatEUR(r.tag - kg.nettoKg)} mehr` : `${formatEUR(kg.nettoKg - r.tag)} weniger`}</strong> pro Tag.
              </p>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Nach §§ 66, 67 SGB IX für Angestellte. Ohne eigene Eingabe rechnen wir das Netto wie ab Januar 2027 abgerechnet. Während
              der Lohnfortzahlung (meist 6 Wochen) gibt es kein Übergangsgeld. Steuerfrei, aber mit Progressionsvorbehalt.
              Verbindlich rechnet die Deutsche Rentenversicherung.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
