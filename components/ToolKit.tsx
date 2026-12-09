/**
 * Gemeinsame Bausteine der Rechner vom Dezember 2026 (Mütterrente,
 * Urlaubsabgeltung, Grenzsteuersatz, Altersteilzeit) — dieselben Klassen wie
 * die älteren Rechner (Dienstrad, Aktivrente), nur nicht mehr pro Seite kopiert.
 * Keine Hooks, kein "use client": nutzbar in Server- und Client-Komponenten.
 */
import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export const feld =
  "w-full bg-[#FFFFFF] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";

export function ToolHero({ badge, titel, akzent, children }: { badge: ReactNode; titel: string; akzent: string; children: ReactNode }) {
  return (
    <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
      <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
          {badge}
        </div>
        <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
          {titel}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">{akzent}</span>
        </h1>
        <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">{children}</p>
      </div>
    </section>
  );
}

export function Karte({ titel, icon, children, live = false }: { titel: string; icon: ReactNode; children: ReactNode; live?: boolean }) {
  return (
    <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9 h-fit" aria-live={live ? "polite" : undefined}>
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
        {icon} {titel}
      </h2>
      {children}
    </div>
  );
}

export function Zeile({ label, wert }: { label: string; wert: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-2.5">
      <span className="text-black/70 text-sm font-medium">{label}</span>
      <span className="text-sm sm:text-base font-mono font-bold text-[#16181D] whitespace-nowrap ml-auto">{wert}</span>
    </div>
  );
}

export function Hauptwert({ label, wert, ton = "gruen" }: { label: string; wert: string; ton?: "gruen" | "rot" }) {
  const k = ton === "gruen" ? "bg-emerald-50 border-emerald-500/25 text-emerald-700" : "bg-[#E60A1C]/[0.06] border-[#E60A1C]/25 text-[#E60A1C]";
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 rounded-xl px-5 py-4 border ${k}`}>
      <span className="text-black/80 text-sm font-semibold">{label}</span>
      <span className="text-2xl font-mono font-extrabold ml-auto">{wert}</span>
    </div>
  );
}

export function Abschnitt({ titel, intro, children, id }: { titel: string; intro?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section data-section="" className="max-w-6xl mx-auto px-5 py-6" id={id}>
      <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">{titel}</h2>
      {intro && <p className="text-sm sm:text-base text-black/70 mb-6 max-w-4xl">{intro}</p>}
      {children}
    </section>
  );
}

export function Tabelle({ kopf, zeilen, minBreite = 560 }: { kopf: string[]; zeilen: (string | number)[][]; minBreite?: number }) {
  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
      <table className="w-full text-left border-collapse" style={{ minWidth: minBreite }}>
        <thead>
          <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
            {kopf.map((k, i) => (
              <th key={k} className={`py-3.5 px-5 ${i > 0 ? "text-right" : ""}`}>{k}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-black/10 text-sm sm:text-base">
          {zeilen.map((z, r) => (
            <tr key={r}>
              {z.map((c, i) => (
                <td key={i} className={`py-3 px-5 font-mono ${i === 0 ? "font-semibold" : "text-right"} ${i === 1 ? "font-bold" : ""}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Textblock({ titel, children }: { titel: string; children: ReactNode }) {
  return (
    <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
      <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">{titel}</h2>
        {children}
      </div>
    </section>
  );
}

export function FaqListe({ titel, faqs }: { titel: string; faqs: { q: string; a: string }[] }) {
  return (
    <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
      <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">{titel}</h2>
      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
            <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
              <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
              <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">{faq.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}

export const linkKlasse = "text-[#E60A1C] font-semibold hover:underline";

export const pct = (v: number, d = 1) => `${v.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d })} %`;
