"use client";

import { useState } from "react";
import { Calculator, Info, Landmark } from "lucide-react";
import { CH_JAHR, CH_VORJAHR, CH_WERTE, altersgutschriftPct, formatCHF, koordinierterLohn, type ChJahr } from "@/lib/schweiz";
import { Hauptwert, Karte, ToolHero, Zeile, feld } from "@/components/ToolKit";

export default function BvgRechner() {
  const [jahr, setJahr] = useState<ChJahr>(CH_JAHR);
  const [jahreslohn, setJahreslohn] = useState(78000);
  const [alter, setAlter] = useState(45);
  const [agAnteil, setAgAnteil] = useState(50);

  const w = CH_WERTE[jahr].bvg;
  const kl = koordinierterLohn(jahreslohn, jahr);
  const ag = altersgutschriftPct(alter);
  const gutschrift = (kl * ag) / 100;
  const an = gutschrift * (1 - Math.min(100, Math.max(50, agAnteil)) / 100);

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Landmark size={14} /> Pensionskasse · Art. 16 BVG</>} titel="BVG-Abzug-Rechner:" akzent="Pensionskasse nach Alter">
        Wie viel Ihnen die <strong className="text-[#16181D]">Pensionskasse</strong> vom Lohn abzieht: koordinierter Lohn,
        Altersgutschrift nach Alter und Ihr Anteil, mit den Grenzbeträgen 2027 und 2026.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Jahr">
                {[CH_JAHR, CH_VORJAHR].map((j) => (
                  <button key={j} type="button" role="radio" aria-checked={jahr === j} onClick={() => setJahr(j)} className={knopf(jahr === j)}>{j}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label htmlFor="bvg-lohn" className="block text-sm font-semibold text-black/70 mb-2">AHV-Jahreslohn (inkl. 13. Monatslohn, CHF)</label>
                  <input id="bvg-lohn" type="number" inputMode="decimal" min={0} step={1000} value={jahreslohn} onChange={(e) => setJahreslohn(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="bvg-alter" className="block text-sm font-semibold text-black/70 mb-2">Alter</label>
                  <input id="bvg-alter" type="number" inputMode="numeric" min={17} max={70} value={alter} onChange={(e) => setAlter(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="bvg-ag" className="block text-sm font-semibold text-black/70 mb-2">Arbeitgeberanteil %</label>
                  <input id="bvg-ag" type="number" inputMode="numeric" min={50} max={100} value={agAnteil} onChange={(e) => setAgAnteil(Number(e.target.value))} className={feld} />
                </div>
              </div>
              <p className="text-xs text-black/60 leading-relaxed">
                Gerechnet wird das gesetzliche Minimum (Obligatorium). Viele Pensionskassen versichern auch Lohnteile über der oberen
                Limite oder ohne Koordinationsabzug und verlangen zusätzlich Risiko- und Verwaltungsbeiträge — dann steht ein höherer
                Abzug auf Ihrer Lohnabrechnung.
              </p>
            </div>
          </Karte>

          <Karte titel="Ihr BVG-Abzug" icon={<Landmark size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Eintrittsschwelle" wert={formatCHF(w.eintritt)} />
              <Zeile label={`Koordinierter Lohn (Lohn bis ${formatCHF(w.obereLimite)} − ${formatCHF(w.koordination)})`} wert={formatCHF(kl)} />
              <Zeile label="Altersgutschrift" wert={`${ag} %`} />
              <Zeile label="Sparbeitrag gesamt / Jahr" wert={formatCHF(gutschrift)} />
              <Hauptwert label="Ihr Abzug / Monat" wert={formatCHF(an / 12)} />
              <Zeile label="Ihr Abzug / Jahr" wert={formatCHF(an)} />
              <Zeile label="Arbeitgeber / Jahr" wert={formatCHF(gutschrift - an)} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                {jahreslohn < w.eintritt
                  ? "Unter der Eintrittsschwelle besteht keine obligatorische Versicherung."
                  : alter < 25
                  ? "Bis 24 Jahre nur Risikoversicherung (Tod, Invalidität) — keine Altersgutschriften."
                  : "BVG-Beiträge können Sie vollständig vom steuerbaren Einkommen abziehen; Einkäufe ebenfalls."}
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
