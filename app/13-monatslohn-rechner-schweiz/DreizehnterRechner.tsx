"use client";

import { useState } from "react";
import { Calculator, Gift, Info } from "lucide-react";
import { CH_WERTE, dreizehnterAnteilig, formatCHF } from "@/lib/schweiz";
import { Hauptwert, Karte, ToolHero, Zeile, feld } from "@/components/ToolKit";

export default function DreizehnterRechner() {
  const [modus, setModus] = useState<"monat" | "stunde">("monat");
  const [monatslohn, setMonatslohn] = useState(5500);
  const [monate, setMonate] = useState(12);
  const [stundenlohn, setStundenlohn] = useState(30);
  const [nbu, setNbu] = useState(1.0);
  const [ktg, setKtg] = useState(0.5);

  const w = CH_WERTE[2026];
  const brutto = modus === "monat" ? dreizehnterAnteilig(monatslohn, monate) : 0;
  const stdZuschlag = Math.max(0, stundenlohn) / 12;
  const abz = (b: number) => {
    const ahv = b * w.ahvIvEo;
    const alv = Math.min(b, w.alvHoechstlohnJahr / 13) * w.alv;
    const versich = Math.min(b, w.alvHoechstlohnJahr / 13) * ((nbu + ktg) / 100);
    return { ahv, alv, versich, netto: b - ahv - alv - versich };
  };
  const r = abz(brutto);

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Gift size={14} /> Art. 322d OR · pro rata</>} titel="13. Monatslohn Rechner" akzent="Schweiz">
        Wie viel <strong className="text-[#16181D]">13. Monatslohn</strong> Ihnen zusteht — voll, anteilig bei Ein- oder Austritt
        oder als 8,33 %-Zuschlag im Stundenlohn — und was davon netto bleibt.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Lohnart">
                {([["monat", "Monatslohn"], ["stunde", "Stundenlohn"]] as const).map(([v, l]) => (
                  <button key={v} type="button" role="radio" aria-checked={modus === v} onClick={() => setModus(v)} className={knopf(modus === v)}>{l}</button>
                ))}
              </div>
              {modus === "monat" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="d-lohn" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn / Monat (CHF)</label>
                    <input id="d-lohn" type="number" inputMode="decimal" min={0} step={100} value={monatslohn} onChange={(e) => setMonatslohn(Number(e.target.value))} className={feld} />
                  </div>
                  <div>
                    <label htmlFor="d-monate" className="block text-sm font-semibold text-black/70 mb-2">Gearbeitete Monate im Jahr</label>
                    <input id="d-monate" type="number" inputMode="decimal" min={0} max={12} step={0.5} value={monate} onChange={(e) => setMonate(Number(e.target.value))} className={feld} />
                  </div>
                </div>
              ) : (
                <div>
                  <label htmlFor="d-std" className="block text-sm font-semibold text-black/70 mb-2">Stundenlohn ohne Zuschläge (CHF)</label>
                  <input id="d-std" type="number" inputMode="decimal" min={0} step={0.5} value={stundenlohn} onChange={(e) => setStundenlohn(Number(e.target.value))} className={feld} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="d-nbu" className="block text-sm font-semibold text-black/70 mb-2">NBU %</label>
                  <input id="d-nbu" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={nbu} onChange={(e) => setNbu(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="d-ktg" className="block text-sm font-semibold text-black/70 mb-2">Krankentaggeld %</label>
                  <input id="d-ktg" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={ktg} onChange={(e) => setKtg(Number(e.target.value))} className={feld} />
                </div>
              </div>
            </div>
          </Karte>

          <Karte titel="Ihr 13. Monatslohn" icon={<Gift size={22} className="text-[#E60A1C]" />} live>
            {modus === "monat" ? (
              <div className="space-y-2.5">
                <Zeile label={`Anspruch brutto (${monate.toLocaleString("de-CH")}/12)`} wert={formatCHF(brutto)} />
                <Zeile label="AHV / IV / EO (5,3 %)" wert={`− ${formatCHF(r.ahv)}`} />
                <Zeile label="ALV (1,1 %)" wert={`− ${formatCHF(r.alv)}`} />
                <Zeile label="NBU + Krankentaggeld" wert={`− ${formatCHF(r.versich)}`} />
                <Hauptwert label="13. Monatslohn netto" wert={formatCHF(r.netto)} />
                <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                  <Info size={13} className="flex-shrink-0 mt-0.5" />
                  Pensionskasse meist nicht separat: Der 13. ist im versicherten Jahreslohn enthalten, der BVG-Beitrag wird auf 12
                  Monate verteilt. Keine Quellensteuer eingerechnet.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <Zeile label="Zuschlag 13. Monatslohn (8,33 %)" wert={`${formatCHF(stdZuschlag)} / Std.`} />
                <Hauptwert label="Stundenlohn inkl. 13. Monatslohn" wert={formatCHF(stundenlohn + stdZuschlag)} />
                <Zeile label="Pro 100 Arbeitsstunden" wert={formatCHF(stdZuschlag * 100)} />
                <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                  <Info size={13} className="flex-shrink-0 mt-0.5" />
                  1/12 = 8,33 % des Grundlohns. Die Ferienentschädigung (8,33 % bei 4 Wochen) wird separat berechnet; ob der 13. auf
                  den Ferienzuschlag gerechnet wird, regelt der Vertrag bzw. GAV.
                </p>
              </div>
            )}
          </Karte>
        </div>
      </section>
    </div>
  );
}
