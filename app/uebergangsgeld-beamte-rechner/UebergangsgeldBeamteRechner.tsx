"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Briefcase } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { berechneUebergangsgeldBeamte, type GrundBeamte } from "@/lib/uebergangsgeldBeamte";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v) || 0);
const fx = (x: number) => x.toLocaleString("de-DE", { maximumFractionDigits: 2 });

const GRUENDE: { v: GrundBeamte; l: string }[] = [
  { v: "probezeit", l: "Probezeit: nicht bewährt oder dienstunfähig" },
  { v: "sonstig", l: "Andere Entlassung durch den Dienstherrn" },
  { v: "eigenerAntrag", l: "Entlassung auf eigenen Antrag" },
  { v: "ausschluss", l: "Dienstvergehen, Unterhaltsbeitrag, Wechsel zu Richter/Zeitbeamter" },
];

export default function UebergangsgeldBeamteRechner() {
  const [jahre, setJahre] = useState(3);
  const [monate, setMonate] = useState(0);
  const [bezuege, setBezuege] = useState(4200);
  const [grund, setGrund] = useState<GrundBeamte>("probezeit");
  const [anwaerter, setAnwaerter] = useState(false);
  const [tzJahre, setTzJahre] = useState(0);
  const [tzQuote, setTzQuote] = useState(50);

  const r = useMemo(
    () =>
      berechneUebergangsgeldBeamte({
        vollzeitMonate: jahre * 12 + monate,
        teilzeitMonate: tzJahre * 12,
        teilzeitQuote: tzQuote / 100,
        dienstbezuege: bezuege,
        grund,
        anwaerter,
      }),
    [jahre, monate, bezuege, grund, anwaerter, tzJahre, tzQuote],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Briefcase size={14} /> § 47 BeamtVG · bis 6-fach
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Übergangsgeld für Beamte{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">Rechner</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie viel Übergangsgeld bekommen Sie, wenn der Dienstherr Sie entlässt — etwa in der Probezeit? Aus Ihrer
            Beschäftigungszeit und Ihren letzten Dienstbezügen.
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
                <span className="block text-sm font-semibold text-black/70 mb-2">Beschäftigungszeit beim Dienstherrn (Vollzeit)</span>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-black/60">
                    Jahre
                    <input type="number" min={0} max={45} step={1} value={jahre} onChange={(e) => setJahre(Math.min(45, Math.floor(num(e.target.value))))} className={inputCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Monate
                    <input type="number" min={0} max={11} step={1} value={monate} onChange={(e) => setMonate(Math.min(11, Math.floor(num(e.target.value))))} className={inputCls} />
                  </label>
                </div>
                <p className="text-xs text-black/50 mt-1.5">Ununterbrochene hauptberufliche Tätigkeit beim selben Dienstherrn, auch als Angestellter.</p>
              </div>
              <div>
                <label htmlFor="ugb-db" className="block text-sm font-semibold text-black/70 mb-2">Dienstbezüge des letzten Monats (brutto, Vollzeit)</label>
                <input id="ugb-db" type="number" min={0} step={50} inputMode="decimal" value={bezuege} onChange={(e) => setBezuege(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">Grundgehalt, Familienzuschlag und Zulagen — bei Teilzeit die vollen Bezüge Ihres Amtes.</p>
              </div>
              <label className="block text-sm font-semibold text-black/70">
                Grund der Entlassung
                <select value={grund} onChange={(e) => setGrund(e.target.value as GrundBeamte)} className={`${smallCls} mt-2`}>
                  {GRUENDE.map((g) => (
                    <option key={g.v} value={g.v}>{g.l}</option>
                  ))}
                </select>
              </label>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Teilzeit, Anwärter</summary>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <label className="text-xs font-semibold text-black/60">
                    Zusätzlich Jahre in Teilzeit
                    <input type="number" min={0} max={45} step={1} value={tzJahre || ""} placeholder="0" onChange={(e) => setTzJahre(Math.floor(num(e.target.value)))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Teilzeitquote (%)
                    <input type="number" min={1} max={100} step={5} value={tzQuote} onChange={(e) => setTzQuote(Math.min(100, Math.max(1, num(e.target.value))))} className={smallCls} />
                  </label>
                </div>
                <label className="flex items-start gap-2 text-sm mt-3 cursor-pointer">
                  <input type="checkbox" checked={anwaerter} onChange={(e) => setAnwaerter(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
                  <span>Ich bin Anwärter (Beamter auf Widerruf mit Anwärterbezügen)</span>
                </label>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Übergangsgeld insgesamt (brutto)</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.betrag)}</div>
              <div className="text-sm opacity-90 mt-1">
                {r.kein
                  ? "kein Anspruch"
                  : `${fx(r.faktor)}-fache Dienstbezüge · ${r.volleMonate} ${r.volleMonate === 1 ? "Monat" : "Monate"} à ${formatEUR(bezuege)}${r.restbetrag > 0 ? ` + ${formatEUR(r.restbetrag)}` : ""}`}
              </div>
            </div>

            {r.kein && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900">
                {r.kein === "eigenerAntrag" &&
                  "Wer auf eigenen Antrag geht, bekommt kein Übergangsgeld (§ 47 Abs. 1 BeamtVG). Sie werden in der Rentenversicherung nachversichert; Bundesbeamte können unter Umständen stattdessen Altersgeld wählen."}
                {r.kein === "ausschluss" &&
                  "In diesen Fällen schließt § 47 Abs. 3 BeamtVG das Übergangsgeld aus."}
                {r.kein === "anwaerter" &&
                  "Übergangsgeld bekommen nur Beamte mit Dienstbezügen. Anwärter erhalten Anwärterbezüge und haben deshalb keinen Anspruch."}
                {r.kein === "unterEinemJahr" &&
                  `Übergangsgeld gibt es erst nach einem vollen Jahr Beschäftigungszeit. Angerechnet sind ${fx(r.beschaeftigungsJahre)} Jahre.`}
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Angerechnete Beschäftigungszeit{tzJahre > 0 ? " (Teilzeit anteilig)" : ""}</dt><dd className="font-semibold whitespace-nowrap">{fx(r.beschaeftigungsJahre)} Jahre</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Davon volle Jahre</dt><dd className="font-semibold whitespace-nowrap">{r.volleJahre}</dd></div>
                <div className="flex justify-between gap-3 py-2">
                  <dt>Faktor: 1 + 0,5 × {Math.max(0, r.volleJahre - 1)} weitere Jahre (max. 6)</dt>
                  <dd className="font-semibold whitespace-nowrap">{fx(r.faktor)}-fach</dd>
                </div>
                <div className="flex justify-between gap-3 py-2"><dt>× Dienstbezüge des letzten Monats</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(bezuege)}</dd></div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Übergangsgeld</dt><dd className="whitespace-nowrap">{formatEUR(r.betrag)}</dd></div>
              </dl>
              {!r.kein && r.faktor < 6 && (
                <p className="text-xs text-black/55 mt-3">
                  Jedes weitere volle Jahr bringt eine halbe Monatsbesoldung mehr; das Maximum (6-fach) ist nach 11 Jahren erreicht.
                </p>
              )}
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Nach § 47 BeamtVG für Bundesbeamte; Landesbeamte haben eigene Landesgesetze. Brutto und voll steuerpflichtig.
              Neues Erwerbseinkommen während des Bezugs wird abgezogen (§ 47 Abs. 5). Verbindlich ist der Bescheid Ihres Dienstherrn.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
