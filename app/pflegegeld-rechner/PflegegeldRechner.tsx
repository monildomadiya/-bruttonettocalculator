"use client";

import { useMemo, useState } from "react";
import { Calculator, HeartHandshake, Info } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import {
  JAHRESBETRAG_VERHINDERUNG_KURZZEIT,
  PFLEGE_JAHRE,
  VERHINDERUNG_MAX_AB_2027,
  entlastungsbetrag,
  kombinationsleistung,
  pflegegradAusPunkten,
  type PflegeJahr,
  type Pflegegrad,
} from "@/lib/pflegegeld";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v.replace(",", ".")) || 0);
type Art = "geld" | "kombi" | "sach";

export default function PflegegeldRechner() {
  const [pg, setPg] = useState<Pflegegrad>(3);
  const [jahr, setJahr] = useState<PflegeJahr>(2027);
  const [art, setArt] = useState<Art>("geld");
  const [sach, setSach] = useState(500);
  const [pg1Alt, setPg1Alt] = useState(true);
  const [punkte, setPunkte] = useState<number | "">("");

  const sachEuro = art === "geld" ? 0 : art === "sach" ? Infinity : sach;
  const k = useMemo(() => kombinationsleistung(pg, jahr, sachEuro), [pg, jahr, sachEuro]);
  const e = useMemo(() => entlastungsbetrag(pg, jahr, pg1Alt), [pg, jahr, pg1Alt]);
  const pgAlt = punkte === "" ? null : pflegegradAusPunkten(punkte, "bis2026");
  const pgNeu = punkte === "" ? null : pflegegradAusPunkten(punkte, "ab2027");

  const haupt = pg === 1 ? e.monat : art === "sach" ? k.sachGenutzt : k.pflegegeld;
  const hauptLabel =
    pg === 1 ? "Entlastungsbetrag pro Monat" : art === "geld" ? "Pflegegeld pro Monat" : art === "sach" ? "Pflegesachleistung pro Monat" : "anteiliges Pflegegeld pro Monat";

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <HeartHandshake size={14} /> § 37 SGB XI · Pflegereform 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Pflegegeld-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Pflegegeld, Pflegesachleistung und Kombinationsleistung je Pflegegrad berechnen — mit Entlastungsbetrag und den neuen Regeln
            des Pflegeneuordnungsgesetzes ab 2027.
          </p>
        </div>
      </section>

      <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <fieldset>
                <legend className="block text-sm font-semibold text-black/70 mb-2">Pflegegrad</legend>
                <div className="grid grid-cols-5 gap-2">
                  {([1, 2, 3, 4, 5] as Pflegegrad[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      aria-pressed={pg === g}
                      onClick={() => setPg(g)}
                      className={`rounded-xl py-3 font-extrabold text-lg border ${pg === g ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white border-black/[0.12] hover:border-[#E60A1C]"}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="block text-sm font-semibold text-black/70">
                Jahr
                <select value={jahr} onChange={(ev) => setJahr(Number(ev.target.value) as PflegeJahr)} className={inputCls}>
                  {PFLEGE_JAHRE.map((j) => (
                    <option key={j} value={j}>
                      {j}
                      {j === 2027 ? " · Reform, Beträge wie 2026" : j === 2028 ? " · Pflegegeld +9 €" : ""}
                    </option>
                  ))}
                </select>
              </label>

              {pg >= 2 ? (
                <fieldset>
                  <legend className="block text-sm font-semibold text-black/70 mb-2">Wer pflegt?</legend>
                  <div className="space-y-2 text-sm font-semibold text-black/75">
                    {([
                      ["geld", "Angehörige / Freunde (nur Pflegegeld)"],
                      ["kombi", "Angehörige + Pflegedienst (Kombinationsleistung)"],
                      ["sach", "nur Pflegedienst (Pflegesachleistung)"],
                    ] as [Art, string][]).map(([v, l]) => (
                      <label key={v} className="flex items-center gap-2">
                        <input type="radio" name="art" checked={art === v} onChange={() => setArt(v)} className="accent-[#E60A1C] w-4 h-4" />
                        {l}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                jahr !== 2026 && (
                  <label className="flex items-start gap-2 text-sm font-semibold text-black/70">
                    <input type="checkbox" checked={pg1Alt} onChange={(ev) => setPg1Alt(ev.target.checked)} className="accent-[#E60A1C] w-4 h-4 mt-0.5" />
                    Pflegegrad 1 bestand schon am 31.12.2026 (Besitzstand für den Entlastungsbetrag bis 30.6.2028)
                  </label>
                )
              )}

              {pg >= 2 && art === "kombi" && (
                <label className="block text-sm font-semibold text-black/70">
                  Monatliche Rechnung des Pflegedienstes an die Pflegekasse (€)
                  <input type="number" min={0} step={10} inputMode="decimal" value={sach || ""} placeholder="0" onChange={(ev) => setSach(num(ev.target.value))} className={inputCls} />
                  <span className="block text-xs font-normal text-black/50 mt-1">
                    Sachleistungsbudget Pflegegrad {pg}: {formatEUR(k.sachleistungMax)} im Monat
                  </span>
                </label>
              )}

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Pflegegrad aus Gutachten-Punkten prüfen (alte und neue Schwellen)</summary>
                <div className="space-y-3 mt-3">
                  <label className="block text-xs font-semibold text-black/60">
                    Gesamtpunkte laut Gutachten (0–100)
                    <input type="number" min={0} max={100} step={0.25} inputMode="decimal" value={punkte} placeholder="z. B. 48" onChange={(ev) => setPunkte(ev.target.value === "" ? "" : Math.min(100, num(ev.target.value)))} className={inputCls} />
                  </label>
                  {punkte !== "" && (
                    <p className="text-sm">
                      Bei Antrag bis 31.12.2026: <strong>{pgAlt ? `Pflegegrad ${pgAlt}` : "kein Pflegegrad"}</strong> · ab 1.1.2027:{" "}
                      <strong>{pgNeu ? `Pflegegrad ${pgNeu}` : "kein Pflegegrad"}</strong>
                      {pgAlt !== pgNeu && " — ein bestehender Pflegegrad bleibt aber bis zur nächsten Begutachtung erhalten (§ 142b SGB XI)."}
                    </p>
                  )}
                </div>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">{hauptLabel} · {jahr}</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(haupt)}</div>
              <div className="text-sm opacity-90 mt-1">
                {pg === 1
                  ? e.monat > 0
                    ? `zweckgebunden, als Kostenerstattung${jahr === 2026 ? "" : ` — ${formatEUR(e.quartal)} je Quartal`}${e.besitzstand ? ", Besitzstand bis 30.6.2028" : ""}`
                    : "Ab 2027 gibt es bei neuem Pflegegrad 1 keinen Entlastungsbetrag mehr."
                  : art === "kombi"
                    ? `${Math.round(k.sachAnteil * 1000) / 10} % Sachleistung genutzt → Pflegegeld um diesen Anteil gekürzt`
                    : art === "sach"
                      ? "Budget für den Pflegedienst, wird direkt mit der Pflegekasse abgerechnet"
                      : "steuerfrei, wird monatlich an die pflegebedürftige Person überwiesen"}
              </div>
            </div>

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-3">Alle Leistungen bei Pflegegrad {pg}</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                {pg >= 2 && (
                  <>
                    <div className="flex justify-between gap-3 py-2"><dt>Pflegegeld (voll)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(k.pflegegeldVoll)}</dd></div>
                    <div className="flex justify-between gap-3 py-2"><dt>Pflegesachleistung (höchstens)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(k.sachleistungMax)}</dd></div>
                    {art === "kombi" && (
                      <div className="flex justify-between gap-3 py-2"><dt>Pflegedienst + anteiliges Pflegegeld</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(k.gesamtWert)}</dd></div>
                    )}
                  </>
                )}
                <div className="flex justify-between gap-3 py-2">
                  <dt>Entlastungsbetrag {jahr === 2026 ? "pro Monat" : "je Quartal"}</dt>
                  <dd className="font-semibold whitespace-nowrap">{formatEUR(jahr === 2026 ? e.monat : e.quartal)}</dd>
                </div>
                {pg >= 2 && (
                  <div className="flex justify-between gap-3 py-2">
                    <dt>Verhinderungs- und Kurzzeitpflege im Jahr{jahr !== 2026 && `, davon Verhinderungspflege bis ${formatEUR(VERHINDERUNG_MAX_AB_2027[pg as 2])}`}</dt>
                    <dd className="font-semibold whitespace-nowrap">{formatEUR(JAHRESBETRAG_VERHINDERUNG_KURZZEIT)}</dd>
                  </div>
                )}
                {pg >= 2 && art !== "sach" && (
                  <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]">
                    <dt>Pflegegeld im Jahr</dt>
                    <dd className="whitespace-nowrap">{formatEUR(k.pflegegeld * 12)}</dd>
                  </div>
                )}
              </dl>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Beträge nach §§ 36–38, 45b SGB XI und dem Pflegeneuordnungsgesetz (BT-Drs. 21/9687, Bundesrat 18.12.2026): 2027 gleich wie 2026,
              Pflegegeld ab 1.1.2028 je +9 €. Pflegegrad 1 erhält kein Pflegegeld. Teilmonate: je Tag 1/30.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
