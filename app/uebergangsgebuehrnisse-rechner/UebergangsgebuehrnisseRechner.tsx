"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Shield } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { berechneUebergangsgebuehrnisse, type Endgrund, type Schein } from "@/lib/uebergangsgebuehrnisse";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v) || 0);
const fx = (x: number) => x.toLocaleString("de-DE", { maximumFractionDigits: 1 });

export default function UebergangsgebuehrnisseRechner() {
  const [jahre, setJahre] = useState(12);
  const [monateDz, setMonateDz] = useState(0);
  const [bezuege, setBezuege] = useState(3800);
  const [fzKinder, setFzKinder] = useState(0);
  const [endgrund, setEndgrund] = useState<Endgrund>("zeitablauf");
  const [schein, setSchein] = useState<Schein>("keiner");
  const [bildung, setBildung] = useState(0);
  const [foerderplan, setFoerderplan] = useState(0);

  const r = useMemo(
    () =>
      berechneUebergangsgebuehrnisse({
        dienstzeitMonate: jahre * 12 + monateDz,
        dienstbezuege: bezuege,
        familienzuschlagKinder: fzKinder,
        endgrund,
        schein,
        bildungsMonate: bildung,
        monateFoerderplan: foerderplan,
      }),
    [jahre, monateDz, bezuege, fzKinder, endgrund, schein, bildung, foerderplan],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Shield size={14} /> Bundeswehr · §§ 16, 19 SVG
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Übergangsgebührnisse-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Übergangsgeld für Soldaten auf Zeit: wie viele Monate, wie viel pro Monat und wie hoch die Übergangsbeihilfe als
            Einmalzahlung ist — aus Ihrer Dienstzeit und Ihren letzten Dienstbezügen.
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
                <span className="block text-sm font-semibold text-black/70 mb-2">Wehrdienstzeit</span>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-black/60">
                    Jahre
                    <input type="number" min={0} max={30} step={1} value={jahre} onChange={(e) => setJahre(Math.min(30, Math.floor(num(e.target.value))))} className={inputCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Monate
                    <input type="number" min={0} max={11} step={1} value={monateDz} onChange={(e) => setMonateDz(Math.min(11, Math.floor(num(e.target.value))))} className={inputCls} />
                  </label>
                </div>
                <p className="text-xs text-black/50 mt-1.5">Ihre festgesetzte Dienstzeit, z. B. SaZ 12 = 12 Jahre.</p>
              </div>
              <div>
                <label htmlFor="ugb-bezuege" className="block text-sm font-semibold text-black/70 mb-2">Dienstbezüge des letzten Monats (brutto)</label>
                <input id="ugb-bezuege" type="number" min={0} step={50} inputMode="decimal" value={bezuege} onChange={(e) => setBezuege(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">
                  Laut Bezügemitteilung: Grundgehalt, Familienzuschlag und laufende Zulagen, ohne Einmalzahlungen.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2" role="radiogroup" aria-label="Grund des Dienstzeitendes">
                {[
                  { v: "zeitablauf" as const, l: "Dienstzeit läuft regulär ab" },
                  { v: "dienstunfaehig" as const, l: "Entlassung wegen Dienstunfähigkeit" },
                  { v: "eigenerAntrag" as const, l: "Entlassung auf eigenen Antrag" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={endgrund === o.v}
                    onClick={() => setEndgrund(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border text-left ${endgrund === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Familienzuschlag, Ausbildung, Schein, Förderungsplan</summary>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <label className="text-xs font-semibold text-black/60">
                    Davon Familienzuschlag für Kinder (ab Stufe 2)
                    <input type="number" min={0} step={10} value={fzKinder || ""} placeholder="0" onChange={(e) => setFzKinder(num(e.target.value))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Monate Vollzeit-Ausbildung im Bezug
                    <input type="number" min={0} max={60} step={1} value={bildung || ""} placeholder="0" onChange={(e) => setBildung(Math.floor(num(e.target.value)))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Eingliederungs- oder Zulassungsschein
                    <select value={schein} onChange={(e) => setSchein(e.target.value as Schein)} className={smallCls}>
                      <option value="keiner">keiner</option>
                      <option value="zulassung">Zulassungsschein</option>
                      <option value="eingliederung">Eingliederungsschein</option>
                    </select>
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Bezugsdauer laut Förderungsplan (Monate)
                    <input type="number" min={0} max={60} step={1} value={foerderplan || ""} placeholder="aus Tabelle" onChange={(e) => setFoerderplan(Math.floor(num(e.target.value)))} className={smallCls} />
                  </label>
                </div>
                <p className="text-[11px] text-black/50 mt-2">
                  Förderungsplan: nötig, wenn Sie auf Kosten des Bundes studiert haben (§ 7 Abs. 10 SVG) oder Ihre Förderung gemindert wurde.
                </p>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Übergangsgebührnisse pro Monat</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.ueGMonat)}</div>
              <div className="text-sm opacity-90 mt-1">
                {r.monate > 0 ? `${r.monate} Monate lang · zusammen ${formatEUR(r.ueGSumme)}` : "kein Anspruch auf Übergangsgebührnisse"}
                <br />
                Übergangsbeihilfe (einmalig): {formatEUR(r.beihilfe)} · insgesamt {formatEUR(r.gesamt)}
              </div>
            </div>

            {r.hinweis && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
                {r.hinweis === "ermessen" &&
                  "Bei Entlassung auf eigenen Antrag gibt es Übergangsgebührnisse und Übergangsbeihilfe nur auf Antrag und nur, soweit es zur Sicherung des Lebensunterhalts nötig ist (§ 16 Abs. 5, § 19 Abs. 6 SVG). Die Beträge sind die Obergrenze."}
                {r.hinweis === "keinAnspruch" &&
                  "Bei Entlassung auf eigenen Antrag vor vier Jahren Wehrdienstzeit gibt es weder Übergangsgebührnisse noch Übergangsbeihilfe."}
                {r.hinweis === "ausgleichsbezuege" &&
                  "Mit Eingliederungsschein bekommen Sie statt Übergangsgebührnissen Ausgleichsbezüge, sobald Sie Beamtin oder Beamter sind (§ 17 SVG), und 25 % der Übergangsbeihilfe."}
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Dienstbezüge des letzten Monats</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(bezuege)}</dd></div>
                {fzKinder > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>− Familienzuschlag ab Stufe 2 (zählt nicht)</dt><dd className="font-semibold whitespace-nowrap">− {formatEUR(Math.min(fzKinder, bezuege))}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2"><dt>× 75 % = Übergangsgebührnisse / Monat</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.ueGMonat)}</dd></div>
                <div className="flex justify-between gap-3 py-2">
                  <dt>× {r.monate} Monate{r.monate !== r.monateAusTabelle && r.monate > 0 ? " (Förderungsplan)" : ""}</dt>
                  <dd className="font-semibold whitespace-nowrap">{formatEUR(r.monate * r.ueGMonat)}</dd>
                </div>
                {r.bildungsMonate > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>+ Bildungszuschuss 25 % × {r.bildungsMonate} Monate</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.bildungsMonate * r.bildungszuschussMonat)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2">
                  <dt>Übergangsbeihilfe {fx(r.beihilfeFaktor)}-fach{r.beihilfeAnteil < 1 ? ` × ${r.beihilfeAnteil * 100} %` : ""}</dt>
                  <dd className="font-semibold whitespace-nowrap">{formatEUR(r.beihilfe)}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Zusammen (brutto)</dt><dd className="whitespace-nowrap">{formatEUR(r.gesamt)}</dd></div>
              </dl>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Nach §§ 16, 17, 19 SVG (Fassung 2025). Beträge brutto: Übergangsgebührnisse und Übergangsbeihilfe sind voll
              steuerpflichtig. Während des Bezugs zahlt der Bund die Hälfte der Kranken- und Pflegeversicherungsbeiträge
              (§ 18 SVG). Verbindlich ist der Bescheid der Bundeswehr.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
