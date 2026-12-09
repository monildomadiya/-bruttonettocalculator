"use client";

import { useState } from "react";
import { Calculator, HeartPulse, Info } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { KKG_TAGE, kinderkrankengeldRechnen, kinderkrankentage, type KkgJahr } from "@/lib/kinderkrankengeld";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function KinderkrankengeldRechner() {
  const [jahr, setJahr] = useState<KkgJahr>(2026);
  const [netto, setNetto] = useState(2600);
  const [tageWoche, setTageWoche] = useState(5);
  const [fehltage, setFehltage] = useState(5);
  const [einmal, setEinmal] = useState(true);
  const [kinder, setKinder] = useState(1);
  const [allein, setAllein] = useState(false);

  const r = kinderkrankengeldRechnen({ jahr, nettoMonat: netto, tageWoche, fehltage, einmalzahlung: einmal });
  const tage = kinderkrankentage(jahr, kinder, allein);

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><HeartPulse size={14} /> § 45 SGB V · 2026 &amp; 2027</>} titel="Kinderkrankengeld-Rechner" akzent="2026 & 2027">
        Wie viel <strong className="text-[#16181D]">Kinderkrankengeld</strong> Sie pro Tag bekommen, was netto übrig bleibt und wie
        viele Kinderkrankentage Ihnen zustehen — 2026 noch 15 je Kind, ab 2027 wieder 10.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Jahr">
                {([2026, 2027] as const).map((j) => (
                  <button key={j} type="button" role="radio" aria-checked={jahr === j} onClick={() => setJahr(j)} className={knopf(jahr === j)}>{j}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="kk-netto" className="block text-sm font-semibold text-black/70 mb-2">Nettogehalt / Monat (€)</label>
                  <input id="kk-netto" type="number" inputMode="decimal" min={0} step={50} value={netto} onChange={(e) => setNetto(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="kk-woche" className="block text-sm font-semibold text-black/70 mb-2">Arbeitstage / Woche</label>
                  <input id="kk-woche" type="number" inputMode="numeric" min={1} max={6} value={tageWoche} onChange={(e) => setTageWoche(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="kk-tage" className="block text-sm font-semibold text-black/70 mb-2">Fehltage (Arbeitstage)</label>
                  <input id="kk-tage" type="number" inputMode="numeric" min={0} max={70} value={fehltage} onChange={(e) => setFehltage(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="kk-kinder" className="block text-sm font-semibold text-black/70 mb-2">Kinder unter 12</label>
                  <input id="kk-kinder" type="number" inputMode="numeric" min={0} max={10} value={kinder} onChange={(e) => setKinder(Number(e.target.value))} className={feld} />
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm text-black/75">
                <input type="checkbox" checked={einmal} onChange={(e) => setEinmal(e.target.checked)} className="mt-1 h-4 w-4 accent-[#E60A1C]" />
                Weihnachts- oder Urlaubsgeld in den letzten 12 Monaten erhalten (dann 100 % statt 90 %)
              </label>
              <label className="flex items-start gap-3 text-sm text-black/75">
                <input type="checkbox" checked={allein} onChange={(e) => setAllein(e.target.checked)} className="mt-1 h-4 w-4 accent-[#E60A1C]" />
                alleinerziehend
              </label>
            </div>
          </Karte>

          <Karte titel="Ihr Kinderkrankengeld" icon={<HeartPulse size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Ausgefallenes Netto je Arbeitstag" wert={formatEUR(r.nettoTag)} />
              <Zeile label={`Kinderkrankengeld brutto (${r.satz === 1 ? "100" : "90"} %${r.gedeckelt ? ", gedeckelt" : ""})`} wert={`${formatEUR(r.bruttoTag)} / Tag`} />
              <Zeile label="Renten-, Arbeitslosen-, Pflegeversicherung" wert={`− ${formatEUR(r.svTag)} / Tag`} />
              <Hauptwert label="Kinderkrankengeld netto pro Tag" wert={formatEUR(r.nettoKkgTag)} />
              <Zeile label={`Für ${fehltage} Fehltage netto`} wert={formatEUR(r.gesamtNetto)} />
              <Zeile label="Ihnen fehlen gegenüber dem Gehalt" wert={`${formatEUR(r.verlust)} (Ersatz ${pct(r.ersatzQuote * 100)})`} />
              <div className="h-2" />
              <Zeile label={`Kinderkrankentage ${jahr} für Sie`} wert={`${tage} Arbeitstage`} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                {jahr === 2026
                  ? `2026: ${KKG_TAGE[2026].proKind} Tage je Kind und Elternteil, höchstens ${KKG_TAGE[2026].max} (alleinerziehend ${KKG_TAGE[2026].alleinProKind} / ${KKG_TAGE[2026].alleinMax}).`
                  : `2027 gilt wieder der Regelanspruch: ${KKG_TAGE[2027].proKind} Tage je Kind, höchstens ${KKG_TAGE[2027].max} (alleinerziehend ${KKG_TAGE[2027].alleinProKind} / ${KKG_TAGE[2027].alleinMax}) — sofern keine neue Verlängerung beschlossen wird.`}{" "}
                Höchstbetrag {formatEUR(r.hoechst)} pro Tag. Keine Lohnsteuer, aber Progressionsvorbehalt.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
