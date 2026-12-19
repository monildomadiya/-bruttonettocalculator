"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Stethoscope } from "lucide-react";
import { calculateNetto, formatEUR } from "@/lib/taxCalculator";
import { berechneLohnfortzahlung } from "@/lib/lohnfortzahlung";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0);
const datum = (iso: string | null) =>
  iso ? new Date(iso + "T00:00:00Z").toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }) : "–";
const gueltig = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso);

export default function LohnfortzahlungRechner() {
  const [auBeginn, setAuBeginn] = useState("2027-01-05");
  const [auEnde, setAuEnde] = useState("2027-02-28");
  const [brutto, setBrutto] = useState(4000);
  const [sk, setSk] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [kinderlos, setKinderlos] = useState(true);
  const [kirche, setKirche] = useState(false);
  const [waehrendArbeit, setWaehrendArbeit] = useState(false);
  const [neu, setNeu] = useState(false);
  const [seit, setSeit] = useState("2026-12-15");
  const [vorTage, setVorTage] = useState(0);

  const ok = gueltig(auBeginn) && gueltig(auEnde) && auEnde >= auBeginn && (!neu || gueltig(seit));
  const jahr = auBeginn >= "2027-01-01" ? 2027 : 2026;
  const netto = useMemo(
    () => calculateNetto({ bruttoMonat: brutto, jahr, steuerklasse: sk, verheiratet: sk === 3 || sk === 5, kinderlosUeber23: kinderlos, kirche }).nettoMonat,
    [brutto, jahr, sk, kinderlos, kirche],
  );
  const r = useMemo(
    () =>
      ok
        ? berechneLohnfortzahlung({
            auBeginn,
            auEnde,
            beschaeftigtSeit: neu ? seit : undefined,
            waehrendArbeitErkrankt: waehrendArbeit,
            vorerkrankungTage: vorTage,
            bruttoMonat: brutto,
            nettoMonat: netto,
            kinderlos,
            jahr,
          })
        : null,
    [ok, auBeginn, auEnde, neu, seit, waehrendArbeit, vorTage, brutto, netto, kinderlos, jahr],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Stethoscope size={14} /> § 3 EFZG · 2026 & 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Lohnfortzahlung-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie lange zahlt der Arbeitgeber bei Krankheit weiter, ab wann gibt es Krankengeld und wie viel netto fehlt dann? Mit Wartezeit
            und Fortsetzungserkrankung.
          </p>
        </div>
      </section>

      <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Krankschreibung
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block text-sm font-semibold text-black/70">
                  arbeitsunfähig ab
                  <input type="date" value={auBeginn} onChange={(e) => setAuBeginn(e.target.value)} className={inputCls} />
                </label>
                <label className="block text-sm font-semibold text-black/70">
                  voraussichtlich bis
                  <input type="date" value={auEnde} min={auBeginn} onChange={(e) => setAuEnde(e.target.value)} className={inputCls} />
                </label>
              </div>
              <label className="block text-sm font-semibold text-black/70">
                Bruttogehalt im Monat (€, ohne Überstunden)
                <input type="number" min={0} step={50} inputMode="decimal" value={brutto || ""} onChange={(e) => setBrutto(num(e.target.value))} className={inputCls} />
              </label>
              <div className="grid grid-cols-2 gap-4">
                <label className="block text-sm font-semibold text-black/70">
                  Steuerklasse
                  <select value={sk} onChange={(e) => setSk(Number(e.target.value) as 1)} className={inputCls}>
                    {[1, 2, 3, 4, 5, 6].map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </label>
                <div className="space-y-2 pt-6 text-sm font-semibold text-black/70">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" /> kinderlos
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" /> Kirchensteuer
                  </label>
                </div>
              </div>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Neu im Job, Erkrankung während der Arbeit, dieselbe Krankheit</summary>
                <div className="space-y-4 mt-3">
                  <label className="flex items-start gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={waehrendArbeit} onChange={(e) => setWaehrendArbeit(e.target.checked)} className="accent-[#E60A1C] w-4 h-4 mt-0.5" />
                    Während der Arbeit erkrankt (dieser Tag wird normal bezahlt, die sechs Wochen beginnen am Folgetag)
                  </label>
                  <label className="flex items-start gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={neu} onChange={(e) => setNeu(e.target.checked)} className="accent-[#E60A1C] w-4 h-4 mt-0.5" />
                    Arbeitsverhältnis besteht noch keine vier Wochen
                  </label>
                  {neu && (
                    <label className="block text-xs font-semibold text-black/60">
                      Beginn des Arbeitsverhältnisses
                      <input type="date" value={seit} onChange={(e) => setSeit(e.target.value)} className={inputCls} />
                    </label>
                  )}
                  <label className="block text-xs font-semibold text-black/60">
                    Wegen derselben Krankheit in den letzten 12 Monaten schon bezahlte Krankheitstage (0–42)
                    <input type="number" min={0} max={42} step={1} inputMode="numeric" value={vorTage || ""} placeholder="0" onChange={(e) => setVorTage(Math.min(42, Math.floor(num(e.target.value))))} className={inputCls} />
                    <span className="block font-normal text-black/50 mt-1">
                      Nur, wenn seit dem Ende der letzten Krankschreibung weniger als sechs Monate vergangen sind.
                    </span>
                  </label>
                </div>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            {!r ? (
              <div className="bg-white border border-black/[0.08] rounded-3xl p-6 shadow-sm text-sm">Bitte gültige Daten eingeben (Ende nicht vor Beginn).</div>
            ) : (
              <>
                <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
                  <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Lohnfortzahlung durch den Arbeitgeber</div>
                  <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">
                    {r.efzTage} {r.efzTage === 1 ? "Tag" : "Tage"}
                  </div>
                  <div className="text-sm opacity-90 mt-1">
                    {r.efzTage > 0 ? `${datum(r.efzBeginn)} bis ${datum(r.efzEnde)} · 100 % Gehalt` : "Kein Anspruch in diesem Zeitraum — es gibt Krankengeld"}
                    {r.efzTage > 0 && r.krankengeldTage === 0 && ` · Anspruch liefe bis ${datum(r.fristEnde)}`}
                  </div>
                </div>

                <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
                  <h3 className="font-extrabold text-base mb-3">Was Sie bekommen</h3>
                  <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                    <div className="flex justify-between gap-3 py-2"><dt>Krankschreibung insgesamt</dt><dd className="font-semibold whitespace-nowrap">{r.auTage} Tage</dd></div>
                    <div className="flex justify-between gap-3 py-2"><dt>Lohnfortzahlung netto (ca. {formatEUR(r.lohnTagNetto)} am Tag)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.efzNetto)}</dd></div>
                    {r.krankengeldTage > 0 && (
                      <>
                        <div className="flex justify-between gap-3 py-2">
                          <dt>
                            Krankengeld ab {datum(r.krankengeldAb)} ({r.krankengeldTage} Tage
                            {r.krankengeldTageWartezeit > 0 ? `, davon ${r.krankengeldTageWartezeit} in der Wartezeit` : ""})
                          </dt>
                          <dd className="font-semibold whitespace-nowrap">{formatEUR(r.krankengeldNetto)}</dd>
                        </div>
                        <div className="flex justify-between gap-3 py-2"><dt>Krankengeld netto am Tag</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.kgTagNetto)}</dd></div>
                      </>
                    )}
                    <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]">
                      <dt>Weniger netto pro Monat mit Krankengeld</dt>
                      <dd className="whitespace-nowrap">− {formatEUR(Math.max(0, r.luckeMonat))}</dd>
                    </div>
                  </dl>
                  <p className="text-xs text-black/50 mt-2">Ihr Netto: {formatEUR(netto)} im Monat ({jahr}).</p>
                </div>
              </>
            )}

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Sechs Wochen = 42 Kalendertage je Krankheit (§ 3 EFZG), auch Wochenenden zählen. Krankengeld: 70 % vom Brutto, höchstens 90 %
              vom Netto, minus Renten-, Arbeitslosen- und Pflegebeitrag (§ 47 SGB V). Für gesetzlich Versicherte.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
