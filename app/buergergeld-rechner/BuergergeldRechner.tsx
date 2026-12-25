"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HandCoins, Home, Users, ArrowRight, Info, ChevronDown, Plus, Minus } from "lucide-react";

import { GRUNDSICHERUNGSGELD, GRUNDSICHERUNGSGELD_FAQS } from "@/lib/grundsicherungsgeld";
import { grundsicherungsgeldBerechnen, nettoVorschlag } from "@/lib/grundsicherungsgeldRechner";

/* Regelbedarfsstufen in €/Monat, gültig bis 30.06.2028; Quelle: lib/grundsicherungsgeld.ts */
const RBS = GRUNDSICHERUNGSGELD.regelsatz;

function eur(v: number): string {
  return v.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
}
function eur2(v: number): string {
  return v.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
}

/* Beispiele für die Tabelle "Wie viel darf ich dazuverdienen?" (alleinstehend, Steuerklasse I) */
const LOHN_BEISPIELE = [300, 520, 633, 1000, 1200, 1500].map((brutto) => ({
  brutto,
  ...grundsicherungsgeldBerechnen({
    paar: false, kinder0_5: 0, kinder6_13: 0, kinder14_17: 0, kinder18_24: 0, warmmiete: 500, brutto,
  }),
}));

function Stepper({ label, value, set, max = 8 }: { label: string; value: number; set: (n: number) => void; max?: number }) {
  return (
    <div className="flex items-center justify-between bg-[#F4F5F7] border border-black/[0.08] rounded-xl px-4 py-3">
      <span className="text-sm font-medium text-black/70">{label}</span>
      <div className="flex items-center gap-3">
        <button onClick={() => set(Math.max(0, value - 1))} className="w-8 h-8 rounded-lg bg-white border border-black/[0.12] flex items-center justify-center text-black/70 hover:border-[#E60A1C] hover:text-[#E60A1C] transition-colors"><Minus size={14} /></button>
        <span className="w-6 text-center font-bold text-[#16181D]">{value}</span>
        <button onClick={() => set(Math.min(max, value + 1))} className="w-8 h-8 rounded-lg bg-white border border-black/[0.12] flex items-center justify-center text-black/70 hover:border-[#E60A1C] hover:text-[#E60A1C] transition-colors"><Plus size={14} /></button>
      </div>
    </div>
  );
}

const faqs = GRUNDSICHERUNGSGELD_FAQS;

export default function BuergergeldRechner() {
  const [paar, setPaar] = useState(false);
  const [kinder0_5, setK05] = useState(0);
  const [kinder6_13, setK613] = useState(0);
  const [kinder14_17, setK1417] = useState(0);
  const [kinder18_24, setK1824] = useState(0);
  const [kdu, setKdu] = useState(650);
  const [brutto, setBrutto] = useState(0);
  // Netto laut Abrechnung; null = aus dem Brutto geschätzt
  const [nettoEigen, setNettoEigen] = useState<number | null>(null);

  const mitKind = kinder0_5 + kinder6_13 + kinder14_17 > 0;
  const nettoFeld = nettoEigen ?? Math.round(nettoVorschlag(brutto, paar, mitKind) * 100) / 100;
  const r = useMemo(
    () => grundsicherungsgeldBerechnen({ paar, kinder0_5, kinder6_13, kinder14_17, kinder18_24, warmmiete: kdu, brutto, netto: nettoFeld }),
    [paar, kinder0_5, kinder6_13, kinder14_17, kinder18_24, kdu, brutto, nettoFeld]
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <HandCoins size={14} /> Regelsatz 563 € · SGB II · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">Bürgergeld-Rechner</span> 2027
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Seit dem {GRUNDSICHERUNGSGELD.umbenanntAb} heißt das Bürgergeld <strong className="text-[#16181D]">Grundsicherungsgeld</strong>.
            Die Regelsätze bleiben auch 2027 gleich. Berechnen Sie Ihren voraussichtlichen Anspruch aus Regelbedarf,
            Warmmiete, Lohn und Kindergeld.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-lg space-y-6">
            <div>
              <h2 className="text-xl font-extrabold text-[#16181D] mb-4 flex items-center gap-2"><Users size={20} className="text-[#E60A1C]" /> Bedarfsgemeinschaft</h2>
              <div className="grid grid-cols-2 gap-2 mb-3">
                <button onClick={() => setPaar(false)} className={`px-4 py-3 rounded-xl font-semibold text-sm border transition-all ${!paar ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#F4F5F7] text-black/70 border-black/[0.10]"}`}>Alleinstehend</button>
                <button onClick={() => setPaar(true)} className={`px-4 py-3 rounded-xl font-semibold text-sm border transition-all ${paar ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#F4F5F7] text-black/70 border-black/[0.10]"}`}>Paar</button>
              </div>
              <div className="space-y-2">
                <Stepper label="Kinder 0–5 Jahre" value={kinder0_5} set={setK05} />
                <Stepper label="Kinder 6–13 Jahre" value={kinder6_13} set={setK613} />
                <Stepper label="Kinder 14–17 Jahre" value={kinder14_17} set={setK1417} />
                <Stepper label="Kinder 18–24 Jahre im Haushalt" value={kinder18_24} set={setK1824} />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-extrabold text-[#16181D] mb-4 flex items-center gap-2"><Home size={20} className="text-[#E60A1C]" /> Wohnen & Einkommen</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-black/70 mb-2">Kosten Unterkunft + Heizung (Warmmiete) / Monat</label>
                  <div className="relative">
                    <input type="number" value={kdu} onChange={(e) => setKdu(Math.max(0, Number(e.target.value)))} className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 pr-10 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="gsg-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn / Monat</label>
                    <div className="relative">
                      <input id="gsg-brutto" type="number" min={0} value={brutto} onChange={(e) => { setBrutto(Math.max(0, Number(e.target.value))); setNettoEigen(null); }} className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 pr-10 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="gsg-netto" className="block text-sm font-semibold text-black/70 mb-2">Nettolohn / Monat</label>
                    <div className="relative">
                      <input id="gsg-netto" type="number" min={0} value={nettoFeld} onChange={(e) => setNettoEigen(Math.max(0, Number(e.target.value)))} className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 pr-10 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-black/55">
                  Das Netto rechnen wir aus dem Brutto (Steuerklasse {paar ? "IV" : mitKind ? "II" : "I"}, Minijob ohne Abzüge). Weicht Ihre
                  Abrechnung ab, tragen Sie den Betrag dort ein.
                  {brutto > 0 && <span className="text-emerald-700 font-semibold"> Davon bleiben frei: {eur2(r.freibetrag)}.</span>}
                </p>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-7 sm:p-9 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2"><HandCoins size={22} className="text-[#E60A1C]" /> Ihr Bürgergeld 2027</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Regelbedarf ({r.personen} {r.personen === 1 ? "Person" : "Personen"})</span>
                <span className="text-lg font-extrabold text-[#16181D] font-mono">{eur2(r.regelbedarf)}</span>
              </div>
              {r.mehrbedarf > 0 && (
                <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                  <span className="text-black/70 text-sm font-medium">+ Mehrbedarf für Alleinerziehende</span>
                  <span className="text-lg font-extrabold text-[#16181D] font-mono">{eur2(r.mehrbedarf)}</span>
                </div>
              )}
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">+ Unterkunft & Heizung</span>
                <span className="text-lg font-extrabold text-[#16181D] font-mono">{eur2(kdu)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">− Angerechneter Lohn</span>
                <span className="text-lg font-extrabold text-rose-600 font-mono">{eur2(r.erwerbAngerechnet)}</span>
              </div>
              {r.kindergeld > 0 && (
                <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                  <span className="text-black/70 text-sm font-medium">− Kindergeld (259 € je Kind)</span>
                  <span className="text-lg font-extrabold text-rose-600 font-mono">{eur2(r.kindergeld)}</span>
                </div>
              )}
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-5">
                <span className="text-black/80 text-sm font-semibold">Voraussichtlicher Anspruch / Monat</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#E60A1C] font-mono">{eur2(r.anspruch)}</span>
              </div>
              {r.sofortzuschlag > 0 && (
                <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                  <span className="text-black/70 text-sm font-medium">+ Sofortzuschlag (25 € je Kind)</span>
                  <span className="text-lg font-extrabold text-[#16181D] font-mono">{eur2(r.sofortzuschlag)}</span>
                </div>
              )}
              {(brutto > 0 || r.kindergeld > 0) && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/25 rounded-xl px-5 py-4">
                  <span className="text-black/75 text-sm font-medium">Zusammen mit Lohn und Kindergeld</span>
                  <span className="text-lg font-extrabold text-emerald-700 font-mono">{eur2(r.verfuegbar)}</span>
                </div>
              )}
            </div>
            {r.anspruch <= 0 && (
              <p className="text-xs text-amber-600 mt-4 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2.5">
                Ihr Einkommen deckt den Bedarf, voraussichtlich besteht kein Anspruch. Prüfen Sie stattdessen{" "}
                <Link href="/wohngeld-rechner" className="font-semibold underline">Wohngeld</Link> und mit Kindern den{" "}
                <Link href="/kinderzuschlag-rechner" className="font-semibold underline">Kinderzuschlag</Link>.
              </p>
            )}
            <div className="flex items-center gap-2 mt-4 text-xs text-black/50 bg-[#F4F5F7] border border-black/[0.08] rounded-xl px-3 py-2.5">
              <Info size={13} className="flex-shrink-0 text-[#E60A1C]" /> Orientierungswert ohne Vermögen, Unterhalt und örtliche Mietgrenzen.
            </div>
          </div>
        </div>
      </section>

      {/* SEO content */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5 shadow-lg">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Bürgergeld 2027: Regelsätze und Anspruch</h2>
          <p>
            Das <strong className="text-[#16181D]">Bürgergeld</strong> (seit {GRUNDSICHERUNGSGELD.umbenanntAb}: Grundsicherungsgeld) sichert nach dem
            SGB II den Lebensunterhalt, wenn das Einkommen nicht reicht. Es besteht aus dem{" "}
            <strong className="text-[#16181D]">Regelbedarf</strong> und den{" "}
            <strong className="text-[#16181D]">Kosten der Unterkunft und Heizung (KdU)</strong>. 2027 gibt es keine Erhöhung:
            Die Regelsätze von 2024 gelten bis zum 30. Juni 2028 weiter.
          </p>
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-2xl p-5 overflow-x-auto">
            <table className="w-full text-sm min-w-[420px]">
              <tbody className="divide-y divide-black/10">
                {[
                  ["Alleinstehende (Regelbedarfsstufe 1)", RBS.single],
                  ["Paare, je Partner (Stufe 2)", RBS.partner],
                  ["Erwachsene ohne eigenen Haushalt (Stufe 3)", RBS.adult18plus],
                  ["Jugendliche 14–17 Jahre (Stufe 4)", RBS.child14_17],
                  ["Kinder 6–13 Jahre (Stufe 5)", RBS.child6_13],
                  ["Kinder 0–5 Jahre (Stufe 6)", RBS.child0_5],
                ].map(([label, val]) => (
                  <tr key={label as string}>
                    <td className="py-2.5 text-black/70">{label}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-[#16181D]">{eur(val as number)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] pt-3">Wie viel darf ich 2027 dazuverdienen?</h2>
          <p>
            Der Freibetrag richtet sich nach dem <strong className="text-[#16181D]">Bruttolohn</strong> (§ 11b SGB II): 100 € bleiben ganz
            frei, dazu 20 % vom Teil bis 520 €, 30 % vom Teil bis 1.000 € und 10 % bis 1.200 €, mit minderjährigem Kind bis
            1.500 €. Mehr als 348 € im Monat bleiben nicht frei, mit Kind 378 €. Abgezogen wird der Freibetrag vom Netto, nur der
            Rest mindert das Grundsicherungsgeld.
          </p>
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-2xl p-5 overflow-x-auto">
            <table className="w-full text-sm min-w-[440px]">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-black/55">
                  <th className="pb-2 text-left font-semibold">Bruttolohn</th>
                  <th className="pb-2 text-right font-semibold">Netto 2027</th>
                  <th className="pb-2 text-right font-semibold">bleibt frei</th>
                  <th className="pb-2 text-right font-semibold">angerechnet</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {LOHN_BEISPIELE.map((z) => (
                  <tr key={z.brutto}>
                    <td className="py-2.5 text-black/70">{eur(z.brutto)}{z.brutto === 633 ? " (Minijob-Grenze)" : ""}</td>
                    <td className="py-2.5 text-right font-mono text-black/70">{eur2(z.netto)}</td>
                    <td className="py-2.5 text-right font-mono font-bold text-emerald-700">{eur2(z.freibetrag)}</td>
                    <td className="py-2.5 text-right font-mono text-[#16181D]">{eur2(z.erwerbAngerechnet)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-black/55">Alleinstehend ohne Kind, Steuerklasse I, Minijob ohne Rentenbeitrag.</p>
          <p>
            Wer mehr als 400 € verdient und höhere Kosten nachweist, zum Beispiel für den Arbeitsweg, kann statt der 100 €
            die tatsächlichen Beträge absetzen. Wie viel Ihnen netto vom Job bleibt, zeigt der{" "}
            <Link href="/gehaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Gehaltsrechner</Link>.
            Für ehemals Beschäftigte kann auch der <Link href="/arbeitslosengeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Arbeitslosengeld-Rechner (ALG I)</Link> relevant sein.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zum Bürgergeld</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#FFFFFF] border border-black/[0.08] rounded-2xl overflow-hidden shadow-sm">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">{faq.a}</div>
            </details>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#E60A1C]/20 via-[#E60A1C]/10 to-transparent border border-[#E60A1C]/30 rounded-3xl p-8 sm:p-12 text-center">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">Weitere Sozialleistungs-Rechner</h2>
          <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">Arbeitslosengeld, Elterngeld und Wohngeld mit den Werten für 2027.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/arbeitslosengeld-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.08] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">Arbeitslosengeld-Rechner</Link>
            <Link href="/elterngeld-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.08] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">Elterngeld-Rechner</Link>
            <Link href="/wohngeld-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.08] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">Wohngeld-Rechner 2027</Link>
            <Link href="/" className="inline-flex items-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3 rounded-xl transition-all text-sm"><HandCoins size={16} /> Brutto-Netto-Rechner <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
