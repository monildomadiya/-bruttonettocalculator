"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, CalendarClock } from "lucide-react";
import JahrWahl from "@/components/oesterreich/JahrWahl";
import { AT_JAHR, formatEURat as eur, berechnePensionAT, type JahrAT } from "@/lib/oesterreich";
import { berechneWitwenpensionAT, befristung, WITWENPENSION_AT, type StatusBeiHeirat } from "@/lib/witwenpensionAT";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-base font-semibold bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const selectCls =
  "w-full px-2.5 py-2 rounded-lg border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const pct = (n: number) => n.toLocaleString("de-AT", { maximumFractionDigits: 2 }) + " %";

function Zahl({ label, hint, value, onChange }: { label: string; hint?: string; value: number; onChange: (n: number) => void }) {
  return (
    <label className="block text-sm font-semibold text-black/75">
      {label}
      <div className="relative mt-1">
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step={50}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className={inputCls}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-black/45">€</span>
      </div>
      {hint && <span className="block text-xs font-normal text-black/50 mt-1">{hint}</span>}
    </label>
  );
}

export default function WitwenpensionRechnerAT() {
  const [jahr, setJahr] = useState<JahrAT>(AT_JAHR);
  const [pension, setPension] = useState(2200);
  const [einkV, setEinkV] = useState(84000);
  const [einkW, setEinkW] = useState(42000);
  const [eigen, setEigen] = useState(1400);

  const [alter, setAlter] = useState(58);
  const [ehe, setEhe] = useState(25);
  const [status, setStatus] = useState<StatusBeiHeirat>("aktiv");
  const [diff, setDiff] = useState(3);
  const [ausnahme, setAusnahme] = useState(true);

  const r = useMemo(
    () => berechneWitwenpensionAT({ pensionVerstorben: pension, einkommenVerstorben2J: einkV, einkommenWitwe2J: einkW, eigenesEinkommenMonat: eigen, jahr }),
    [pension, einkV, einkW, eigen, jahr],
  );
  const netto = useMemo(() => berechnePensionAT({ bruttoPension: r.pension, erhoehterPab: false, avabKinder: 0, jahr }), [r.pension, jahr]);
  const b = useMemo(
    () => befristung({ alterWitwe: alter, ehedauer: ehe, statusBeiHeirat: status, altersunterschied: diff, ausnahme }),
    [alter, ehe, status, diff, ausnahme],
  );

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Ihre Angaben
          </h2>
          <JahrWahl jahr={jahr} onChange={setJahr} />
          <Zahl
            label="Pension des verstorbenen Ehepartners (brutto/Monat)"
            hint="Pension, die er/sie bezogen hat oder bezogen hätte — laut Pensionsbescheid oder Pensionskonto."
            value={pension}
            onChange={setPension}
          />
          <Zahl
            label="Einkommen des Verstorbenen in den 2 Kalenderjahren vor dem Tod"
            hint="Brutto, beide Jahre zusammen (Lohn, Pension, Arbeitslosengeld …)."
            value={einkV}
            onChange={setEinkV}
          />
          <Zahl label="Ihr Einkommen in denselben 2 Kalenderjahren" hint="Brutto, beide Jahre zusammen." value={einkW} onChange={setEinkW} />
          <Zahl
            label="Ihr eigenes Einkommen heute (brutto/Monat)"
            hint="Lohn oder eigene Pension. Entscheidet über Erhöhung und Obergrenze."
            value={eigen}
            onChange={setEigen}
          />
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Witwen-/Witwerpension brutto</div>
            <div className="text-4xl sm:text-5xl font-display font-extrabold mt-2 tabular-nums">{eur(r.pension)}</div>
            <div className="text-sm opacity-90 mt-1">
              pro Monat, 14× im Jahr · {pct(r.endProzent)} der Pension des Verstorbenen
            </div>
            <div className="text-sm opacity-90 mt-2">
              Netto rund {eur(netto.laufend.netto)}, wenn sie Ihr einziges Einkommen ist
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-display font-extrabold text-base mb-3">So wird gerechnet (§ 264 ASVG)</h3>
            <table className="w-full text-sm tabular-nums">
              <tbody className="divide-y divide-black/[0.06]">
                <tr>
                  <td className="py-2 pr-2">Berechnungsgrundlage Verstorbener (÷ 24)</td>
                  <td className="py-2 text-right font-semibold">{eur(r.bgVerstorben)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-2">Ihre Berechnungsgrundlage (÷ 24)</td>
                  <td className="py-2 text-right font-semibold">{eur(r.bgWitwe)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-2">Ihr Anteil</td>
                  <td className="py-2 text-right font-semibold">{Number.isFinite(r.anteil) ? pct(r.anteil) : "–"}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-2">Basisprozentsatz (40 ± 0,3 je Prozentpunkt, 0–60)</td>
                  <td className="py-2 text-right font-semibold">{pct(r.basisProzent)} = {eur(r.basisPension)}</td>
                </tr>
                {r.erhoehung > 0 && (
                  <tr>
                    <td className="py-2 pr-2">
                      Erhöhung, weil Ihr Einkommen + Pension unter {eur(Math.max(WITWENPENSION_AT.grenzbetrag[jahr], pension * 0.6))} lag
                    </td>
                    <td className="py-2 text-right font-semibold">+ {eur(r.erhoehung)}</td>
                  </tr>
                )}
                {r.kuerzung > 0 && (
                  <tr>
                    <td className="py-2 pr-2">Kürzung, weil Einkommen + Pension über {eur(WITWENPENSION_AT.obergrenze)} lag</td>
                    <td className="py-2 text-right font-semibold">− {eur(r.kuerzung)}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-2 pr-2 font-bold">Witwen-/Witwerpension</td>
                  <td className="py-2 text-right font-bold">{eur(r.pension)}</td>
                </tr>
                <tr className="text-black/60">
                  <td className="py-2 pr-2">Ihr Gesamteinkommen im Monat</td>
                  <td className="py-2 text-right">{eur(r.gesamtMonat)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-3">
            <h3 className="font-display font-extrabold text-base flex items-center gap-1.5">
              <CalendarClock size={16} className="text-[#E60A1C]" /> Befristet oder unbefristet?
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-black/60">
                Ihr Alter beim Tod
                <input type="number" min={16} max={110} value={alter} onChange={(e) => setAlter(Number(e.target.value) || 0)} className={selectCls} />
              </label>
              <label className="text-xs font-semibold text-black/60">
                Ehedauer (Jahre)
                <input type="number" min={0} max={80} value={ehe} onChange={(e) => setEhe(Number(e.target.value) || 0)} className={selectCls} />
              </label>
              <label className="text-xs font-semibold text-black/60 col-span-2">
                Ihr Ehepartner war bei der Heirat …
                <select value={status} onChange={(e) => setStatus(e.target.value as StatusBeiHeirat)} className={selectCls}>
                  <option value="aktiv">noch nicht in Pension und unter dem Regelpensionsalter</option>
                  <option value="inPension">schon in Pension</option>
                  <option value="ueberRegelalter">nicht in Pension, aber über dem Regelpensionsalter</option>
                </select>
              </label>
              {status === "inPension" && (
                <label className="text-xs font-semibold text-black/60">
                  Altersunterschied (Jahre)
                  <input type="number" min={0} max={60} value={diff} onChange={(e) => setDiff(Number(e.target.value) || 0)} className={selectCls} />
                </label>
              )}
            </div>
            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={ausnahme} onChange={(e) => setAusnahme(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
              <span>Kind aus der Ehe, Schwangerschaft beim Tod oder ein waisenpensionsberechtigtes Kind des Verstorbenen lebt bei Ihnen</span>
            </label>
            <div className={`rounded-2xl p-3 text-sm ${b.befristet ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
              <strong>{b.befristet ? `Befristet: ${WITWENPENSION_AT.befristetMonate} Monate nach dem Sterbemonat.` : "Unbefristet."}</strong> {b.grund}
            </div>
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Grenzbetrag {jahr}: {eur(WITWENPENSION_AT.grenzbetrag[jahr])}, Obergrenze {eur(WITWENPENSION_AT.obergrenze)}. Nicht
            berücksichtigt: 60 % eines besonderen Steigerungsbetrags (Höherversicherung), die günstigere Vier-Jahres-Berechnung bei
            Krankheit oder Arbeitslosigkeit des Verstorbenen, Unterhaltsgrenze nach einer Scheidung. Netto ohne erhöhten
            Pensionistenabsetzbetrag. Verbindlich ist der Bescheid der Pensionsversicherung.
          </p>
        </div>
      </div>
    </section>
  );
}
