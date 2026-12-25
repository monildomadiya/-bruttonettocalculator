"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Moon } from "lucide-react";
import { formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import {
  ZUSCHLAG_ARTEN,
  WOCHEN_FAKTOR,
  berechneZuschlaege,
  grundlohnJeStunde,
  nettoMitZuschlaegen,
  type ZuschlagArt,
  type ZuschlagRecht,
} from "@/lib/zuschlaege";
import { SEITENJAHR } from "@/lib/seitenjahr";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-2.5 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0);
const pct = (x: number) => (x * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %";

const START: Record<ZuschlagArt, { stunden: number; satz: number }> = {
  nacht: { stunden: 30, satz: 25 },
  nacht04: { stunden: 0, satz: 40 },
  sonntag: { stunden: 16, satz: 50 },
  feiertag: { stunden: 8, satz: 125 },
  hochfeiertag: { stunden: 0, satz: 150 },
};

export default function ZuschlaegeRechner() {
  const [lohnart, setLohnart] = useState<"monat" | "stunde">("monat");
  const [monat, setMonat] = useState(3000);
  const [stundenlohn, setStundenlohn] = useState(18);
  const [wochenstunden, setWochenstunden] = useState(40);
  const [zeilen, setZeilen] = useState(START);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);
  const [recht, setRecht] = useState<ZuschlagRecht>("geltend");
  const [tarifvertrag, setTarifvertrag] = useState(true);

  const monatsbrutto = lohnart === "monat" ? monat : stundenlohn * WOCHEN_FAKTOR * wochenstunden;
  const grundlohn = lohnart === "monat" ? grundlohnJeStunde(monat, wochenstunden) : stundenlohn;

  const { e, n } = useMemo(() => {
    const e = berechneZuschlaege({
      grundlohn,
      recht,
      tarifvertrag,
      zeilen: ZUSCHLAG_ARTEN.map((a) => ({ art: a.key, stunden: zeilen[a.key].stunden, satz: zeilen[a.key].satz / 100 })),
    });
    const n = nettoMitZuschlaegen({
      monatsbrutto,
      ergebnis: e,
      steuerklasse,
      kirche,
      kinderlosUeber23: kinderlos && steuerklasse !== 2,
      jahr: SEITENJAHR,
      szenario: recht === "geltend" ? "ohneReform" : "entwurf2027",
    });
    return { e, n };
  }, [grundlohn, recht, tarifvertrag, zeilen, monatsbrutto, steuerklasse, kirche, kinderlos]);

  const setZeile = (k: ZuschlagArt, feld: "stunden" | "satz", v: number) =>
    setZeilen((z) => ({ ...z, [k]: { ...z[k], [feld]: v } }));
  const ueberSatz = e.zeilen.some((z) => z.stunden > 0 && z.satz > z.maxSatz + 1e-9);

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Moon size={14} /> § 3b EStG · SvEV · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Zuschläge-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Nacht-, Sonntags- und Feiertagszuschläge berechnen: wie viel davon steuerfrei und beitragsfrei ist und was netto
            ankommt — für alle Schichtarten auf einmal.
          </p>
        </div>
      </section>

      <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Lohnangabe">
                {[
                  { v: "monat" as const, l: "Monatsgehalt" },
                  { v: "stunde" as const, l: "Stundenlohn" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={lohnart === o.v}
                    onClick={() => setLohnart(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border ${lohnart === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {lohnart === "monat" ? (
                  <label className="text-sm font-semibold text-black/70">
                    Grundgehalt brutto / Monat (€)
                    <input type="number" min={0} step={50} inputMode="decimal" value={monat} onChange={(ev) => setMonat(num(ev.target.value))} className={inputCls} />
                  </label>
                ) : (
                  <label className="text-sm font-semibold text-black/70">
                    Stundenlohn brutto (€)
                    <input type="number" min={0} step={0.1} inputMode="decimal" value={stundenlohn} onChange={(ev) => setStundenlohn(num(ev.target.value))} className={inputCls} />
                  </label>
                )}
                <label className="text-sm font-semibold text-black/70">
                  Wochenstunden laut Vertrag
                  <input type="number" min={1} max={60} step={0.5} inputMode="decimal" value={wochenstunden} onChange={(ev) => setWochenstunden(Math.min(60, num(ev.target.value)))} className={inputCls} />
                </label>
              </div>
              <p className="text-xs text-black/50 -mt-2">
                Grundlohn je Stunde: <strong>{formatEUR(grundlohn)}</strong>
                {lohnart === "monat" ? ` (Gehalt ÷ (${WOCHEN_FAKTOR.toLocaleString("de-DE")} × Wochenstunden), R 3b LStR)` : ""}.
              </p>

              <div>
                <span className="block text-sm font-semibold text-black/70 mb-2">Zuschlagsstunden im Monat und gezahlter Zuschlag</span>
                <div className="space-y-3">
                  {ZUSCHLAG_ARTEN.map((a) => (
                    <div key={a.key} className="grid grid-cols-[1fr_4.5rem_4.5rem] sm:grid-cols-[1fr_5.5rem_5.5rem] gap-2 items-end">
                      <div className="text-sm leading-snug pb-1.5">
                        <span className="font-bold">{a.label}</span>
                        <span className="block text-[11px] text-black/50">
                          steuerfrei bis {pct(a.maxSatz)}
                          {a.hinweis ? ` · ${a.hinweis}` : ""}
                        </span>
                      </div>
                      <label className="text-[11px] font-semibold text-black/55">
                        Std.
                        <input type="number" min={0} step={1} inputMode="decimal" aria-label={`${a.label}: Stunden`} value={zeilen[a.key].stunden || ""} placeholder="0" onChange={(ev) => setZeile(a.key, "stunden", num(ev.target.value))} className={smallCls} />
                      </label>
                      <label className="text-[11px] font-semibold text-black/55">
                        Zuschlag %
                        <input type="number" min={0} max={300} step={5} inputMode="decimal" aria-label={`${a.label}: Zuschlag in Prozent`} value={zeilen[a.key].satz} onChange={(ev) => setZeile(a.key, "satz", Math.min(300, num(ev.target.value)))} className={smallCls} />
                      </label>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-black/50 mt-2">
                  Sonntags- oder Feiertagsnacht? Die Stunden in beide Zeilen eintragen (Nacht und Sonntag/Feiertag) — die Zuschläge
                  werden zusammengerechnet (R 3b Abs. 3 LStR).
                </p>
              </div>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Steuerklasse, Kirche, Kinder, Reform 2027</summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <label className="text-xs font-semibold text-black/60">
                    Steuerklasse
                    <select value={steuerklasse} onChange={(ev) => setSteuerklasse(Number(ev.target.value) as Steuerklasse)} className={smallCls}>
                      {[1, 2, 3, 4, 5, 6].map((k) => (
                        <option key={k} value={k}>{["I", "II", "III", "IV", "V", "VI"][k - 1]}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Rechtsstand
                    <select value={recht} onChange={(ev) => setRecht(ev.target.value as ZuschlagRecht)} className={smallCls}>
                      <option value="geltend">ab Januar 2027 (geltendes Recht)</option>
                      <option value="2027entwurf">mit Steuerreform 2027 (Entwurf)</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={kirche} onChange={(ev) => setKirche(ev.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                    Kirchensteuer
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={kinderlos} onChange={(ev) => setKinderlos(ev.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                    kinderlos, 23 oder älter
                  </label>
                  {recht === "2027entwurf" && (
                    <label className="flex items-center gap-2 text-sm font-semibold text-black/70 sm:col-span-2">
                      <input type="checkbox" checked={tarifvertrag} onChange={(ev) => setTarifvertrag(ev.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                      Sonntags-/Feiertagszuschlag ist in einem geltenden Tarifvertrag geregelt
                    </label>
                  )}
                </div>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Zuschläge netto pro Monat</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(n.zuschlagNetto)}</div>
              <div className="text-sm opacity-90 mt-1">
                von {formatEUR(e.gezahlt)} brutto · davon steuerfrei {formatEUR(e.steuerfrei)}
                <br />
                Vorteil gegenüber voll versteuerten Zuschlägen: {formatEUR(n.vorteil)} im Monat
              </div>
            </div>

            {(grundlohn > 25 || ueberSatz) && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900 space-y-1">
                {grundlohn > 50 && <p>Ihr Grundlohn liegt über 50 €/Std.: Der Zuschlag auf den Teil darüber ist steuerpflichtig.</p>}
                {grundlohn > 25 && <p>Über 25 €/Std. Grundlohn ist der Zuschlag auf den Teil darüber beitragspflichtig, auch wenn er steuerfrei bleibt.</p>}
                {ueberSatz && <p>Ein Zuschlagssatz liegt über dem steuerfreien Höchstsatz — der Rest wird wie normaler Lohn versteuert.</p>}
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-3">Aufteilung je Zuschlag</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular-nums min-w-[340px]">
                  <thead>
                    <tr className="text-[11px] font-mono uppercase tracking-wider text-black/55 border-b border-black/[0.08]">
                      <th className="text-left py-2 pr-2">Art</th>
                      <th className="text-right py-2 px-1">Brutto</th>
                      <th className="text-right py-2 px-1">steuerfrei</th>
                      <th className="text-right py-2 pl-1">SV-frei</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    {e.zeilen.filter((z) => z.stunden > 0).map((z) => (
                      <tr key={z.art}>
                        <td className="py-2 pr-2">{ZUSCHLAG_ARTEN.find((a) => a.key === z.art)!.label.split(",")[0]}</td>
                        <td className="py-2 px-1 text-right">{formatEUR(z.gezahlt)}</td>
                        <td className="py-2 px-1 text-right">{formatEUR(z.steuerfrei)}</td>
                        <td className="py-2 pl-1 text-right">{formatEUR(z.beitragsfrei)}</td>
                      </tr>
                    ))}
                    <tr className="font-extrabold">
                      <td className="py-2 pr-2">Summe</td>
                      <td className="py-2 px-1 text-right">{formatEUR(e.gezahlt)}</td>
                      <td className="py-2 px-1 text-right">{formatEUR(e.steuerfrei)}</td>
                      <td className="py-2 pl-1 text-right">{formatEUR(e.beitragsfrei)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06] mt-3">
                <div className="flex justify-between gap-3 py-2"><dt>Netto ohne Zuschläge</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(n.nettoOhne)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Netto mit Zuschlägen</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(n.nettoMit)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>zum Vergleich: wären sie voll steuerpflichtig</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(n.nettoVollVersteuert)}</dd></div>
              </dl>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              {recht === "geltend"
                ? "Nach § 3b EStG und § 1 SvEV, Netto wie ab Januar 2027 abgerechnet. Steuerfrei nur für tatsächlich geleistete Arbeit zu den begünstigten Zeiten."
                : "Szenario 2027 nach Regierungsentwurf EStRefG (BT-Drs. 21/8235): Grenze für Sonntags-/Feiertagsarbeit 75 €, Nacht weiter 50 €. Noch nicht beschlossen."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
