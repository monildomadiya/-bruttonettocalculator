"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Car, Calculator, Info, ChevronDown, ArrowRight } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";

const WK_PAUSCHALE = 1230; // Arbeitnehmer-Pauschbetrag 2026 und ab Januar 2027 (Entwurf Steuerreform: 1.430 €)

/**
 * Entfernungspauschale ab dem 1.1.2026: einheitlich 0,38 € ab dem ERSTEN
 * Kilometer (§ 9 Abs. 1 Satz 3 EStG i. d. F. des Steueränderungsgesetzes 2025,
 * Bundesrat vom 19.12.2025). Bis 2025 galt die Staffelung 0,30 € für die
 * ersten 20 km und 0,38 € ab dem 21. km, die ist entfallen. 2027 ändert sich
 * am Satz nichts (geprüft 25.12.2026).
 */
const SATZ_PRO_KM = 0.38;
const SATZ_BIS_2025 = { erste20: 0.30, ab21: 0.38 } as const;

const faqs = [
  { q: "Wie hoch ist die Pendlerpauschale 2027?", a: "0,38 € je Entfernungskilometer ab dem ersten Kilometer, für die einfache Strecke und je Arbeitstag. Der Satz gilt seit dem 1. Januar 2026 und bleibt 2027 gleich. In der Steuererklärung für 2026 setzen Sie also schon die vollen 0,38 € an. Nur bis 2025 galten für die ersten 20 km 0,30 €." },
  { q: "Ändert die Steuerreform 2027 etwas an der Pendlerpauschale?", a: "Am Satz nicht. Geplant ist ein höherer Arbeitnehmer-Pauschbetrag von 1.430 € statt 1.230 €, beschlossen ist das noch nicht. Dann würde sich der Arbeitsweg bei 220 Arbeitstagen erst ab 18 statt ab 15 Kilometern zusätzlich auswirken." },
  { q: "Zählt die einfache Strecke oder Hin- und Rückfahrt?", a: "Es zählt nur die einfache Entfernung zwischen Wohnung und erster Tätigkeitsstätte. Auch wer mit dem eigenen Auto fährt, rechnet nur eine Strecke pro Arbeitstag an." },
  { q: "Wirkt sich die Pendlerpauschale immer steuermindernd aus?", a: "Nur der Teil Ihrer Werbungskosten, der über dem Arbeitnehmer-Pauschbetrag von 1.230 € liegt, senkt zusätzlich die Steuer. Die ersten 1.230 € werden automatisch berücksichtigt, auch ohne Nachweis." },
  { q: "Welche Entfernung darf ich ansetzen?", a: "Grundsätzlich die kürzeste Straßenverbindung. Eine längere Strecke ist nur zulässig, wenn sie offensichtlich verkehrsgünstiger ist und regelmäßig genutzt wird." },
  { q: "Gibt es die Pendlerpauschale auch mit Firmenwagen?", a: "Ja. Die Entfernungspauschale gilt unabhängig vom Verkehrsmittel, also auch, wenn Sie mit dem Dienstwagen zur Arbeit fahren: 0,38 € je Entfernungskilometer und Arbeitstag. Im Gegenzug versteuern Sie für die Fahrten zur Arbeit einen geldwerten Vorteil von monatlich 0,03 % des Listenpreises je Entfernungskilometer zusätzlich zur 1-%-Regelung (beim E-Auto vom geviertelten oder halbierten Listenpreis). Was das netto kostet, zeigt der Firmenwagenrechner." },
  { q: "Gilt die Pendlerpauschale auch, wenn ich mit dem Zug fahre?", a: "Ja, auch für Bahn, Bus, Fahrrad oder zu Fuß gibt es 0,38 € je Entfernungskilometer. Ohne eigenes Auto oder Dienstwagen ist sie allerdings auf 4.500 € im Jahr begrenzt. Sind Ihre tatsächlichen Ticketkosten höher als die Pauschale, dürfen Sie stattdessen diese ansetzen. Ein steuerfreies Jobticket des Arbeitgebers wird auf die Pauschale angerechnet, ein pauschal mit 25 % versteuertes nicht." },
];

export default function PendlerpauschaleRechner() {
  const [km, setKm] = useState(25);
  const [tage, setTage] = useState(220);
  const [satz, setSatz] = useState(30);

  const r = useMemo(() => {
    const proTag = km * SATZ_PRO_KM;
    const pauschale = proTag * tage;
    // Vergleichswert nach altem Recht — macht den Reformgewinn sichtbar.
    const proTagAlt = Math.min(km, 20) * SATZ_BIS_2025.erste20 + Math.max(0, km - 20) * SATZ_BIS_2025.ab21;
    const mehrGegenueber2025 = (proTag - proTagAlt) * tage;
    const ueberPauschbetrag = Math.max(0, pauschale - WK_PAUSCHALE);
    const ersparnisJahr = ueberPauschbetrag * (satz / 100);
    return { proTag, pauschale, ueberPauschbetrag, ersparnisJahr, ersparnisMonat: ersparnisJahr / 12, mehrGegenueber2025 };
  }, [km, tage, satz]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Car size={14} /> Entfernungspauschale · 2027 und 2026
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Pendlerpauschale-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie Ihre <strong className="text-[#16181D]">Entfernungspauschale</strong> und die
            mögliche <strong className="text-[#16181D]">Steuerersparnis</strong>. 2026 und 2027 gelten einheitlich
            0,38 € pro km ab dem ersten Kilometer.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihr Arbeitsweg
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Entfernung (einfache Strecke, km)</label>
                <input type="number" value={km} onChange={(e) => setKm(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Arbeitstage pro Jahr</label>
                <input type="number" value={tage} onChange={(e) => setTage(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none" />
                <p className="text-xs text-black/50 mt-1">Üblich: ca. 220–230 Tage bei einer 5-Tage-Woche</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Ihr Grenzsteuersatz</label>
                <select value={satz} onChange={(e) => setSatz(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none">
                  <option value={14}>ca. 14 % (geringes Einkommen)</option>
                  <option value={20}>ca. 20 %</option>
                  <option value={30}>ca. 30 % (mittleres Einkommen)</option>
                  <option value={42}>42 % (Spitzensteuersatz)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Car size={22} className="text-[#E60A1C]" /> Ihre Entfernungspauschale
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" /> Gilt für 2026 und 2027. Keine Steuerberatung.
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Pauschale pro Arbeitstag</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(r.proTag)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Entfernungspauschale / Jahr</span>
                <span className="text-lg font-mono font-extrabold text-[#16181D]">{formatEUR(r.pauschale)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Davon über der 1.230-€-Pauschale</span>
                <span className="text-base font-mono font-extrabold text-[#16181D]">{formatEUR(r.ueberPauschbetrag)}</span>
              </div>
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-500/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">Mögliche Steuerersparnis / Jahr</span>
                <span className="text-2xl font-mono font-extrabold text-emerald-600">{formatEUR(r.ersparnisJahr)}</span>
              </div>
              <p className="text-xs text-black/55 px-1">
                Das entspricht rund <strong className="text-[#16181D]">{formatEUR(r.ersparnisMonat)}</strong> pro Monat.
                Die ersten 1.230 € Werbungskosten werden automatisch anerkannt, steuerwirksam ist nur der Teil darüber.
              </p>
            </div>
            <Link href="/gehaltsrechner" className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm">
              Zum Gehaltsrechner <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Pendlerpauschale 2027: So funktioniert die Entfernungspauschale</h2>
          <p>
            Die <strong className="text-[#16181D]">Pendlerpauschale</strong> (offiziell Entfernungspauschale)
            senkt als <strong className="text-[#16181D]">Werbungskosten</strong> Ihr zu versteuerndes Einkommen.
            Sie beträgt seit dem 1. Januar 2026 einheitlich
            <strong className="text-[#16181D]"> 0,38 € je Entfernungskilometer ab dem ersten Kilometer</strong>,
            je Arbeitstag und nur für die einfache Strecke. 2027 bleibt es dabei. Die bis 2025 geltende Staffelung
            (0,30 € für die ersten 20 km) wurde mit dem Steueränderungsgesetz 2025 abgeschafft.
          </p>
          <p>
            Wichtig: Der <strong className="text-[#16181D]">Arbeitnehmer-Pauschbetrag von 1.230 €</strong> wird
            ohnehin automatisch anerkannt. Ihre tatsächliche Steuerersparnis entsteht erst, wenn Pendlerpauschale
            (plus weitere Werbungskosten) diese Grenze übersteigt. Die Ersparnis hängt dann von Ihrem persönlichen{" "}
            <Link href="/gehaltsrechner" className="text-[#E60A1C] font-semibold hover:underline">Grenzsteuersatz</Link> ab.
            Wie viele Arbeitstage Ihr Bundesland 2026 und 2027 hat, zeigt der{" "}
            <Link href="/brueckentage-rechner" className="text-[#E60A1C] font-semibold hover:underline">Brückentage-Rechner</Link>.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zur Pendlerpauschale</h2>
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
    </div>
  );
}
