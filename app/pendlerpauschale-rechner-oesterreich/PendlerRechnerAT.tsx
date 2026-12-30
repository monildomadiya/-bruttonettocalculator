"use client";

import { useMemo, useState } from "react";
import { Calculator, Train, Info, CheckCircle2, XCircle } from "lucide-react";
import JahrWahl from "@/components/oesterreich/JahrWahl";
import { AT_JAHR, formatEURat as eur, type JahrAT } from "@/lib/oesterreich";
import { pendlerAT } from "@/lib/pendlerAT";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const num = (v: string) => Math.max(0, Number(v) || 0);
const faktorText = (f: number) => (f === 1 ? "voll" : f === 0 ? "kein Anspruch (unter 4 Tagen)" : f > 0.5 ? "2/3" : "1/3");

export default function PendlerRechnerAT() {
  const [jahr, setJahr] = useState<JahrAT>(AT_JAHR);
  const [km, setKm] = useState(30);
  const [minuten, setMinuten] = useState(75);
  const [keineOeffis, setKeineOeffis] = useState(false);
  const [behinderung, setBehinderung] = useState(false);
  const [tage, setTage] = useState(20);
  const [brutto, setBrutto] = useState(3000);

  const r = useMemo(
    () => pendlerAT({ km, oeffiMinuten: minuten, keineOeffis, behinderung, tage, bruttoMonat: brutto, jahr }),
    [km, minuten, keineOeffis, behinderung, tage, brutto, jahr],
  );
  const artText = r.art === "gross" ? "Großes Pendlerpauschale" : r.art === "klein" ? "Kleines Pendlerpauschale" : "Kein Pendlerpauschale";

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Ihr Arbeitsweg
          </h2>
          <JahrWahl jahr={jahr} onChange={setJahr} />
          <label className="block text-xs font-semibold text-black/60">
            Entfernung Wohnung – Arbeitsstätte (km, eine Strecke)
            <input type="number" min={0} step={1} value={km} onChange={(e) => setKm(num(e.target.value))} className={inputCls} />
          </label>
          <label className="block text-xs font-semibold text-black/60">
            Kürzeste Wegzeit mit Öffis (Minuten, eine Richtung)
            <input type="number" min={0} step={5} value={minuten} disabled={keineOeffis || behinderung} onChange={(e) => setMinuten(num(e.target.value))} className={`${inputCls} disabled:opacity-40`} />
            <span className="block font-normal text-[11px] text-black/50 mt-1">Vom Verlassen der Wohnung bis Arbeitsbeginn, inkl. Fußwege und Wartezeit.</span>
          </label>
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={keineOeffis} onChange={(e) => setKeineOeffis(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
            <span>Auf mindestens der halben Strecke fährt kein Öffi (oder nicht zu meiner Arbeitszeit)</span>
          </label>
          <label className="flex items-start gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={behinderung} onChange={(e) => setBehinderung(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
            <span>Behindertenpass mit Unzumutbarkeitsvermerk oder § 29b-Ausweis</span>
          </label>
          <label className="block text-xs font-semibold text-black/60">
            Fahrtage pro Monat: {tage}
            <input type="range" min={0} max={23} step={1} value={tage} onChange={(e) => setTage(Number(e.target.value))} className="w-full accent-[#E60A1C]" />
          </label>
          <label className="block text-xs font-semibold text-black/60">
            Bruttogehalt pro Monat (für die Steuerersparnis)
            <input type="number" min={0} step={100} value={brutto} onChange={(e) => setBrutto(num(e.target.value))} className={inputCls} />
          </label>
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">{artText}</div>
            <div className="text-4xl sm:text-5xl font-display font-extrabold mt-2 tabular-nums">{eur(r.ppJahr)}</div>
            <div className="text-sm opacity-90 mt-1">
              pro Jahr ({eur(r.ppMonat)} im Monat) · plus Pendlereuro {eur(r.euroJahr)}
              {r.ersparnisJahr !== null && r.art !== "keine" && (
                <>
                  <br />
                  Steuerersparnis bei {eur(brutto)} brutto: <strong>{eur(r.ersparnisJahr)}</strong> im Jahr
                </>
              )}
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-display font-extrabold text-base mb-3 flex items-center gap-1.5">
              <Train size={16} className="text-[#E60A1C]" /> So kommt es zustande
            </h3>
            <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
              <div className="flex justify-between gap-3 py-2">
                <dt>Öffis zumutbar?</dt>
                <dd className={`font-semibold flex items-center gap-1 ${r.zumutbar ? "text-black/80" : "text-[#E60A1C]"}`}>
                  {r.zumutbar ? <CheckCircle2 size={14} /> : <XCircle size={14} />} {r.zumutbar ? "ja" : "nein"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2"><dt>Grund</dt><dd className="text-right">{r.grund}</dd></div>
              {!keineOeffis && !behinderung && (
                <div className="flex justify-between gap-3 py-2"><dt>Höchstdauer bei {r.km} km</dt><dd className="font-semibold">{r.hoechstdauer} Minuten</dd></div>
              )}
              <div className="flex justify-between gap-3 py-2"><dt>Fahrtage {tage} im Monat</dt><dd className="font-semibold">{faktorText(r.faktor)}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>Pendlerpauschale (Freibetrag)</dt><dd className="font-semibold">{eur(r.ppJahr)}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>Pendlereuro (6 € × {r.km} km{r.faktor < 1 && r.faktor > 0 ? ", aliquot" : ""})</dt><dd className="font-semibold">{eur(r.euroJahr)}</dd></div>
              {r.ersparnisJahr !== null && r.art !== "keine" && (
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-[#E60A1C]"><dt>Netto mehr pro Monat (laufend)</dt><dd>{eur(r.nettoMonatMit - r.nettoMonatOhne)}</dd></div>
              )}
            </dl>
            {r.art === "keine" && r.km >= 2 && r.km < 20 && r.zumutbar && (
              <p className="text-sm text-black/65 mt-3">Bei zumutbaren Öffis gibt es das kleine Pendlerpauschale erst ab 20 km.</p>
            )}
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Beträge nach § 16 Abs. 1 Z 6 und § 33 Abs. 5 EStG (2026 und 2027 gleich), Steuerersparnis mit dem Tarif {jahr}, Zumutbarkeit nach der Pendlerverordnung. Verbindlich ist das
            Ergebnis des BMF-Pendlerrechners, das Sie dem Arbeitgeber (Formular L 34 EDV) oder in der Arbeitnehmerveranlagung vorlegen.
            Ersparnis: angestellt, Wien, 14 Gehälter, ohne Kinder. Kein Pendlerpauschale bei privat nutzbarem Firmenauto.
          </p>
        </div>
      </div>
    </section>
  );
}
