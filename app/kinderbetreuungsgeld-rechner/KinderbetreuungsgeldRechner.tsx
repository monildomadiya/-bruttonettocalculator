"use client";

import { useMemo, useState } from "react";
import { Baby, Calculator, Info, Trophy } from "lucide-react";
import { formatEURat as eur } from "@/lib/oesterreich";
import { KBG, kbgBerechnen } from "@/lib/kinderbetreuungsgeld";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const monate = (t: number) => (t / (365 / 12)).toLocaleString("de-AT", { maximumFractionDigits: 1 });

export default function KinderbetreuungsgeldRechner() {
  const [brutto, setBrutto] = useState(3000);
  const [beide, setBeide] = useState(false);
  const [tage, setTage] = useState(365);
  const [mehrlinge, setMehrlinge] = useState(1);

  const rahmen = beide ? KBG.beide : KBG.allein;
  const r = useMemo(() => kbgBerechnen({ bruttoMonat: brutto, kontoTage: tage, beide, mehrlinge }), [brutto, tage, beide, mehrlinge]);
  const setBeideUndTage = (b: boolean) => {
    setBeide(b);
    const neu = b ? KBG.beide : KBG.allein;
    setTage((t) => Math.min(neu.max, Math.max(neu.min, t)));
  };
  const tabBtn = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.14]"}`;

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-5">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Ihre Angaben
          </h2>
          <div>
            <label htmlFor="kbg-brutto" className="block text-sm font-bold mb-2">Bruttogehalt pro Monat vor der Geburt</label>
            <div className="relative">
              <input
                id="kbg-brutto"
                type="number"
                min={0}
                step={50}
                inputMode="decimal"
                value={brutto}
                onChange={(e) => setBrutto(Math.max(0, Number(e.target.value) || 0))}
                className="w-full pl-4 pr-10 py-3 rounded-xl border border-black/[0.14] text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
            </div>
            <p className="text-[11px] text-black/50 mt-1.5">Angestellt, 14 Gehälter. Für das einkommensabhängige KBG; 0 € = keine Erwerbstätigkeit.</p>
          </div>

          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Wer bezieht">
            <button type="button" role="radio" aria-checked={!beide} onClick={() => setBeideUndTage(false)} className={tabBtn(!beide)}>
              Ein Elternteil
            </button>
            <button type="button" role="radio" aria-checked={beide} onClick={() => setBeideUndTage(true)} className={tabBtn(beide)}>
              Beide Eltern
            </button>
          </div>

          <div>
            <label htmlFor="kbg-tage" className="block text-sm font-bold mb-2">
              Bezugsdauer KBG-Konto: {tage} Tage (≈ {monate(tage)} Monate)
            </label>
            <input
              id="kbg-tage"
              type="range"
              min={rahmen.min}
              max={rahmen.max}
              step={1}
              value={tage}
              onChange={(e) => setTage(Number(e.target.value))}
              className="w-full accent-[#E60A1C]"
            />
            <div className="flex justify-between text-[11px] text-black/50">
              <span>{rahmen.min} Tage</span>
              <span>{rahmen.max} Tage</span>
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-bold text-black/60 mb-1.5">Kinder bei dieser Geburt</span>
            <select value={mehrlinge} onChange={(e) => setMehrlinge(Number(e.target.value))} className={inputCls}>
              <option value={1}>1 Kind</option>
              <option value={2}>Zwillinge</option>
              <option value={3}>Drillinge</option>
            </select>
          </label>
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={`rounded-3xl p-6 shadow-card ${r.empfehlung === "konto" ? "text-white" : "bg-white border border-black/[0.08]"}`} style={r.empfehlung === "konto" ? { background: "linear-gradient(135deg,#E60A1C,#FF2436)" } : undefined}>
              <div className={`text-xs font-mono uppercase tracking-wider font-bold ${r.empfehlung === "konto" ? "opacity-90" : "text-black/50"}`}>
                KBG-Konto (pauschal)
              </div>
              <div className="text-4xl font-display font-extrabold mt-2 tabular-nums">{eur(r.konto.tagsatz)}</div>
              <div className={`text-sm mt-1 ${r.empfehlung === "konto" ? "opacity-90" : "text-black/55"}`}>
                pro Tag · ≈ {eur(r.konto.monat)} im Monat
                <br />
                {r.konto.tage} Tage · gesamt {eur(r.konto.gesamt)}
              </div>
            </div>
            <div className={`rounded-3xl p-6 shadow-card ${r.empfehlung === "ea" ? "text-white" : "bg-white border border-black/[0.08]"}`} style={r.empfehlung === "ea" ? { background: "linear-gradient(135deg,#E60A1C,#FF2436)" } : undefined}>
              <div className={`text-xs font-mono uppercase tracking-wider font-bold ${r.empfehlung === "ea" ? "opacity-90" : "text-black/50"}`}>
                Einkommensabhängig
              </div>
              {r.ea.moeglich ? (
                <>
                  <div className="text-4xl font-display font-extrabold mt-2 tabular-nums">{eur(r.ea.tagsatz)}</div>
                  <div className={`text-sm mt-1 ${r.empfehlung === "ea" ? "opacity-90" : "text-black/55"}`}>
                    pro Tag · ≈ {eur(r.ea.monat)} im Monat
                    <br />
                    {r.ea.tage} Tage · gesamt {eur(r.ea.gesamt)}
                  </div>
                </>
              ) : (
                <p className="text-sm mt-2 text-black/60">Nur nach mindestens 182 Tagen versicherter Erwerbstätigkeit vor der Geburt.</p>
              )}
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 shadow-card text-sm">
            <h3 className="font-display font-extrabold text-base mb-2 flex items-center gap-1.5">
              <Trophy size={16} className="text-[#E60A1C]" /> {r.empfehlung === "ea" ? "Einkommensabhängig bringt mehr Geld" : "Das Konto bringt mehr oder ist flexibler"}
            </h3>
            <p className="text-black/70 leading-relaxed">
              {r.empfehlung === "ea"
                ? `Mit dem einkommensabhängigen KBG bekommen Sie ${eur(r.ea.gesamt - r.konto.gesamt)} mehr als mit dem Konto bei ${r.konto.tage} Tagen, aber nur für ${r.ea.tage} Tage. Zuverdienst ist dann nur bis ${eur(KBG.zuverdienstEa)} im Jahr erlaubt.`
                : !r.ea.moeglich
                  ? `Ohne Erwerbstätigkeit vor der Geburt bleibt nur das Konto: insgesamt ${eur(r.konto.gesamt)}, flexibel bis ${rahmen.max} Tage. Zuverdienst bis ${eur(r.zuverdienstKonto)} im Jahr.`
                  : r.konto.gesamt - r.ea.gesamt < 1
                    ? `Beide Varianten bringen insgesamt etwa gleich viel. Das Konto lässt sich aber bis ${rahmen.max} Tage strecken und erlaubt Zuverdienst bis ${eur(r.zuverdienstKonto)} im Jahr (einkommensabhängig nur ${eur(KBG.zuverdienstEa)}).`
                    : `Das Konto bringt insgesamt ${eur(r.konto.gesamt - r.ea.gesamt)} mehr und lässt sich bis ${rahmen.max} Tage strecken. Zuverdienst bis ${eur(r.zuverdienstKonto)} im Jahr.`}
              {beide && ` Teilen Sie den Bezug 50:50 bis 60:40 (je mindestens ${KBG.partnerschaftsbonusMinTage} Tage), gibt es zusätzlich ${eur(r.bonus)} Partnerschaftsbonus.`}
            </p>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-display font-extrabold text-base mb-4 flex items-center gap-1.5">
              <Baby size={16} className="text-[#E60A1C]" /> Details
            </h3>
            <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
              {beide && (
                <div className="flex justify-between gap-3 py-2"><dt>Dem zweiten Elternteil vorbehalten (≈ 20 %)</dt><dd className="font-semibold">{r.konto.vorbehalten} Tage</dd></div>
              )}
              <div className="flex justify-between gap-3 py-2"><dt>Zuverdienstgrenze Konto / Jahr</dt><dd className="font-semibold whitespace-nowrap">{eur(r.zuverdienstKonto)}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>Zuverdienstgrenze einkommensabhängig / Jahr</dt><dd className="font-semibold whitespace-nowrap">{eur(KBG.zuverdienstEa)}</dd></div>
              {r.ea.moeglich && (
                <>
                  <div className="flex justify-between gap-3 py-2"><dt>80 % des geschätzten Wochengeldes</dt><dd className="font-semibold whitespace-nowrap">{eur(r.ea.ausWochengeld)} / Tag</dd></div>
                  <div className="flex justify-between gap-3 py-2"><dt>Günstigkeitsrechnung (Einkünfte × 0,62 + 4.000) / 365</dt><dd className="font-semibold whitespace-nowrap">{eur(r.ea.ausGuenstigkeit)} / Tag</dd></div>
                </>
              )}
              <div className="flex justify-between gap-3 py-2"><dt>Familienzeitbonus für Väter (28–31 Tage)</dt><dd className="font-semibold whitespace-nowrap">{eur(KBG.familienzeitbonusTag)} / Tag</dd></div>
            </dl>
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Werte laut Broschüre des Bundeskanzleramts 2026, 2027 unverändert. Das Wochengeld wird aus dem Netto (inkl. 13./14. Gehalt) geschätzt;
            den genauen Betrag errechnet die Krankenkasse aus den letzten drei Monaten. Ohne alle Eltern-Kind-Pass-Untersuchungen
            wird das KBG um {eur(KBG.untersuchungsKuerzung)} je Elternteil gekürzt. Angaben ohne Gewähr.
          </p>
        </div>
      </div>
    </section>
  );
}
