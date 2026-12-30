"use client";

import { useMemo, useState } from "react";
import { Calculator, Info } from "lucide-react";
import JahrWahl from "@/components/oesterreich/JahrWahl";
import { AT_JAHR, formatEURat as eur, type JahrAT } from "@/lib/oesterreich";
import { berechneUebergangsgeldAT } from "@/lib/uebergangsgeldAT";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-base font-semibold bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";

function Zahl({ label, hint, value, onChange, euro = true, step = 50 }: { label: string; hint?: string; value: number; onChange: (n: number) => void; euro?: boolean; step?: number }) {
  return (
    <label className="block text-sm font-semibold text-black/75">
      {label}
      <div className="relative mt-1">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className={inputCls}
        />
        {euro && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-black/45">€</span>}
      </div>
      {hint && <span className="block text-xs font-normal text-black/50 mt-1">{hint}</span>}
    </label>
  );
}

export default function UebergangsgeldRechnerAT() {
  const [jahr, setJahr] = useState<JahrAT>(AT_JAHR);
  const [pension, setPension] = useState(1600);
  const [partner, setPartner] = useState(false);
  const [kinder, setKinder] = useState(0);
  const [kg, setKg] = useState(0);
  const [anr, setAnr] = useState(0);

  const r = useMemo(
    () => berechneUebergangsgeldAT({ pension, partner, kinder, krankengeldMonat: kg, anrechnungMonat: anr, jahr }),
    [pension, partner, kinder, kg, anr, jahr],
  );

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-5">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Calculator size={20} className="text-[#E60A1C]" /> Ihre Angaben
          </h2>
          <JahrWahl jahr={jahr} onChange={setJahr} />
          <Zahl
            label="Invaliditäts-/Berufsunfähigkeitspension, die jetzt gebühren würde (brutto/Monat)"
            hint="Laut Auskunft der Pensionsversicherung. Das Pensionskonto allein ist zu niedrig, weil die Zurechnung bis 60 fehlt."
            value={pension}
            onChange={setPension}
          />
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={partner} onChange={(e) => setPartner(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
            <span>Ehegatte / eingetragene PartnerIn im gemeinsamen Haushalt (+10 %)</span>
          </label>
          <Zahl label="Kinder bzw. sonstige Angehörige (+5 % je Person)" value={kinder} onChange={(n) => setKinder(Math.min(10, Math.floor(n)))} euro={false} step={1} />
          <details className="border-t border-black/[0.08] pt-3">
            <summary className="text-sm font-bold cursor-pointer">Krankengeld und Anrechnung</summary>
            <div className="space-y-3 mt-3">
              <Zahl label="Krankengeld, das sonst gebühren würde (pro Monat)" hint="Ist es höher, gibt es mindestens diesen Betrag." value={kg} onChange={setKg} />
              <Zahl
                label="Anzurechnendes Einkommen pro Monat"
                hint="Erwerbseinkommen, Wiedereingliederungsgeld, AMS-Leistungen (§ 306 Abs. 4 ASVG)."
                value={anr}
                onChange={setAnr}
              />
            </div>
          </details>
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Übergangsgeld pro Monat (brutto)</div>
            <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{eur(r.uebergangsgeld)}</div>
            <div className="text-sm opacity-90 mt-1">
              {r.aufgestockt
                ? `aufgestockt auf ${r.mindestGrund === "krankengeld" ? "das Krankengeld" : "den Ausgleichszulagen-Richtsatz"}`
                : `Pension ${r.zuschlagProzent > 0 ? `+ ${r.zuschlagProzent.toLocaleString("de-AT")} % für Angehörige` : "ohne Zuschlag"}`}
              {r.anrechnung > 0 && ` · nach Anrechnung von ${eur(r.anrechnung)}`}
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-extrabold text-base mb-4">So wird gerechnet (§ 306 ASVG)</h3>
            <table className="w-full text-sm tabular-nums">
              <tbody className="divide-y divide-black/[0.06]">
                <tr><th scope="row" className="text-left font-normal py-2 pr-3">Pension aus geminderter Arbeitsfähigkeit</th><td className="text-right font-semibold whitespace-nowrap">{eur(r.pension)}</td></tr>
                <tr><th scope="row" className="text-left font-normal py-2 pr-3">+ Angehörige ({r.zuschlagProzent.toLocaleString("de-AT")} %)</th><td className="text-right font-semibold whitespace-nowrap">{eur(r.zuschlag)}</td></tr>
                <tr><th scope="row" className="text-left font-normal py-2 pr-3">= Berechnungsgrundlage</th><td className={`text-right font-semibold whitespace-nowrap ${r.aufgestockt ? "line-through text-black/40" : ""}`}>{eur(r.berechnungsgrundlage)}</td></tr>
                <tr><th scope="row" className="text-left font-normal py-2 pr-3">Mindestens: Richtsatz {partner ? "Ehepaar" : "allein"}{kinder > 0 ? ` + ${kinder} × Kind` : ""}{r.mindestGrund === "krankengeld" ? " bzw. Krankengeld" : ""}</th><td className={`text-right font-semibold whitespace-nowrap ${!r.aufgestockt ? "line-through text-black/40" : ""}`}>{eur(r.mindestbetrag)}</td></tr>
                {r.anrechnung > 0 && <tr><th scope="row" className="text-left font-normal py-2 pr-3">− anzurechnendes Einkommen</th><td className="text-right font-semibold whitespace-nowrap">− {eur(r.anrechnung)}</td></tr>}
                <tr className="text-[#E60A1C] font-extrabold text-base"><th scope="row" className="text-left py-2.5 pr-3">Übergangsgeld</th><td className="text-right whitespace-nowrap">{eur(r.uebergangsgeld)}</td></tr>
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Richtsätze {jahr}. Übergangsgeld gibt es nur, wenn kein Anspruch auf Rehabilitationsgeld oder Umschulungsgeld besteht; bei
            medizinischer Rehabilitation erst ab der 27. Woche der Arbeitsunfähigkeit. Die Kinder-Erhöhung des Richtsatzes gilt nur
            für Kinder mit geringem eigenem Einkommen. Verbindlich ist der Bescheid der Pensionsversicherung.
          </p>
        </div>
      </div>
    </section>
  );
}
