"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HeartHandshake, Percent, ArrowRight, Info, ChevronDown, Baby } from "lucide-react";

import { WITWEN_FREIBETRAG, witwenrenteRechnen, type WitwenrenteArt } from "@/lib/witwenrente";
import { witwenFaqs as faqs } from "./faqs";

function eur(v: number): string {
  return v.toLocaleString("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
}

const ARTEN: { key: WitwenrenteArt; label: string; info: string }[] = [
  { key: "gross", label: "Große (55 %)", info: "Neues Recht" },
  { key: "grossAlt", label: "Große (60 %)", info: "Altes Recht: Ehe vor 2002 und ein Partner vor dem 2. Januar 1962 geboren" },
  { key: "klein", label: "Kleine (25 %)", info: "Nach neuem Recht höchstens 24 Monate" },
];

export default function WitwenrenteRechner() {
  const [renteVerstorben, setRenteVerstorben] = useState(1600);
  const [art, setArt] = useState<WitwenrenteArt>("gross");
  const [einkommen, setEinkommen] = useState(0);
  const [kinder, setKinder] = useState(0);
  const [erzogen, setErzogen] = useState(0);

  const r = useMemo(
    () => witwenrenteRechnen({ renteVerstorben, art, einkommen, waisen: kinder, erzogen }),
    [renteVerstorben, art, einkommen, kinder, erzogen],
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <HeartHandshake size={14} /> Hinterbliebenenrente · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">Witwenrente-Rechner</span> 2027
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie Ihre <strong className="text-[#16181D]">Witwenrente</strong> oder Witwerrente: große oder
            kleine Rente, neues oder altes Recht, Zuschlag für erzogene Kinder und die Anrechnung Ihres Einkommens
            mit dem Freibetrag von {eur(WITWEN_FREIBETRAG)}.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-lg space-y-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] flex items-center gap-2"><HeartHandshake size={22} className="text-[#E60A1C]" /> Ihre Angaben</h2>

            <div>
              <label className="block text-sm font-semibold text-black/70 mb-2">Monatliche Rente des/der Verstorbenen (brutto)</label>
              <div className="relative">
                <input type="number" value={renteVerstorben} onChange={(e) => setRenteVerstorben(Math.max(0, Number(e.target.value)))} className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 pr-10 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
              </div>
              <input type="range" min={0} max={3500} step={50} value={Math.min(renteVerstorben, 3500)} onChange={(e) => setRenteVerstorben(Number(e.target.value))} className="w-full mt-3 accent-[#E60A1C]" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-black/70 mb-2">Art der Witwenrente</label>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2" role="radiogroup" aria-label="Art der Witwenrente">
                {ARTEN.map((a) => (
                  <button key={a.key} type="button" role="radio" aria-checked={art === a.key} onClick={() => setArt(a.key)} className={`px-3 py-3 rounded-xl font-semibold text-sm border transition-all ${art === a.key ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#F4F5F7] text-black/70 border-black/[0.10]"}`}>{a.label}</button>
                ))}
              </div>
              <p className="text-xs text-black/55 mt-2">{ARTEN.find((a) => a.key === art)!.info}</p>
            </div>

            <div>
              <label htmlFor="wr-einkommen" className="block text-sm font-semibold text-black/70 mb-2">Eigenes Einkommen / Monat (netto)</label>
              <div className="relative">
                <input id="wr-einkommen" type="number" value={einkommen} onChange={(e) => setEinkommen(Math.max(0, Number(e.target.value)))} className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 pr-10 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
              </div>
              <p className="text-xs text-black/55 mt-2 leading-relaxed">Freibetrag: {eur(r.freibetrag)}{kinder > 0 ? ` (mit ${kinder} Kind${kinder > 1 ? "ern" : ""})` : ""}. Die Rentenversicherung rechnet pauschal: Bruttogehalt minus 40 %, eigene gesetzliche Rente minus 14 %.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-black/70 mb-2 flex items-center gap-1.5"><Baby size={15} className="text-[#E60A1C]" /> Kinder mit Waisenrentenanspruch</label>
              <input type="range" min={0} max={5} step={1} value={kinder} onChange={(e) => setKinder(Number(e.target.value))} className="w-full accent-[#E60A1C]" />
              <div className="text-center font-bold text-[#16181D] mt-1">{kinder}</div>
            </div>

            {art !== "grossAlt" && (
              <div>
                <label htmlFor="wr-erzogen" className="block text-sm font-semibold text-black/70 mb-2 flex items-center gap-1.5"><Baby size={15} className="text-[#E60A1C]" /> Kinder, die Sie bis zum 3. Geburtstag erzogen haben</label>
                <input id="wr-erzogen" type="range" min={0} max={5} step={1} value={erzogen} onChange={(e) => setErzogen(Number(e.target.value))} className="w-full accent-[#E60A1C]" />
                <div className="text-center font-bold text-[#16181D] mt-1">{erzogen}</div>
              </div>
            )}
          </div>

          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-7 sm:p-9 shadow-lg">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2"><Percent size={22} className="text-[#E60A1C]" /> Ihre Witwenrente</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/25 rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Sterbevierteljahr (1.–3. Monat, 100 %)</span>
                <span className="text-lg font-extrabold text-emerald-600 font-mono">{eur(r.sterbevierteljahr)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Witwenrente ({(r.faktor * 100).toFixed(0)} %)</span>
                <span className="text-lg font-extrabold text-[#16181D] font-mono">{eur(r.anteil)}</span>
              </div>
              {r.zuschlag > 0 && (
                <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                  <span className="text-black/70 text-sm font-medium">+ Zuschlag für erzogene Kinder</span>
                  <span className="text-lg font-extrabold text-emerald-600 font-mono">{eur(r.zuschlag)}</span>
                </div>
              )}
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">− Einkommensanrechnung (40 %)</span>
                <span className="text-lg font-extrabold text-rose-600 font-mono">{eur(r.anrechnung)}</span>
              </div>
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-5">
                <span className="text-black/80 text-sm font-semibold">Laufende Witwenrente / Monat (brutto)</span>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#E60A1C] font-mono">{eur(r.auszahlung)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-5 text-xs text-black/50 bg-[#F4F5F7] border border-black/[0.08] rounded-xl px-3 py-2.5">
              <Info size={13} className="flex-shrink-0 text-[#E60A1C]" /> Ab dem 4. Monat gilt die anteilige Witwenrente. Davon gehen noch Kranken- und Pflegeversicherung ab, mit Kindern 12,35 %. Ein Abschlag, wenn der Partner vor dem 65. Geburtstag starb, ist nicht berücksichtigt.
            </div>
          </div>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5 shadow-lg">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Witwenrente 2027: So wird sie berechnet</h2>
          <p>
            Grundlage der <strong className="text-[#16181D]">Witwenrente</strong> ist die Rente, die der verstorbene
            Ehe- oder Lebenspartner bezogen hat oder bezogen hätte. Im{" "}
            <strong className="text-[#16181D]">Sterbevierteljahr</strong>, den ersten drei Monaten nach dem Sterbemonat,
            wird sie voll weitergezahlt, ohne Anrechnung Ihres Einkommens.
          </p>
          <p>
            Danach beträgt die <strong className="text-[#16181D]">große Witwenrente 55 %</strong> und die{" "}
            <strong className="text-[#16181D]">kleine Witwenrente 25 %</strong> der Versichertenrente. Eigenes
            Einkommen wird nur angerechnet, soweit es den Freibetrag von {eur(WITWEN_FREIBETRAG)} übersteigt, und dann
            zu 40 %. Er gilt bis zum 30. Juni 2027. Was von der Witwenrente nach Abzügen bleibt, zeigt der{" "}
            <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">Rente-Brutto-Netto-Rechner</Link>.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zur Witwenrente</h2>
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
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">Weitere Renten- & Gehaltsrechner</h2>
          <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">Rentenrechner, Gehaltsrechner und mehr, kostenlos für 2027.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link href="/rentenrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.08] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">Rentenrechner</Link>
            <Link href="/gehaltsrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.08] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">Gehaltsrechner</Link>
            <Link href="/" className="inline-flex items-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3 rounded-xl transition-all text-sm"><HeartHandshake size={16} /> Brutto-Netto-Rechner <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
