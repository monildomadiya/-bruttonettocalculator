"use client";

import { useMemo, useState } from "react";
import { HeartHandshake, Calculator, Info, CheckCircle2, AlertTriangle } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { EU, elternunterhalt } from "@/lib/elternunterhalt";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v) || 0);
const eur0 = (x: number) => formatEUR(x).replace(/,00\s?€/, " €");

export default function ElternunterhaltRechner() {
  const [brutto, setBrutto] = useState(120_000);
  const [sonstige, setSonstige] = useState(0);
  const [verheiratet, setVerheiratet] = useState(false);
  const [nettoEhegatte, setNettoEhegatte] = useState(0);
  const [miete, setMiete] = useState<number>(EU.mieteInSelbstbehalt);
  const [altersvorsorge, setAltersvorsorge] = useState(0);
  const [kindesunterhalt, setKindesunterhalt] = useState(0);
  const [schulden, setSchulden] = useState(0);
  const [bedarf, setBedarf] = useState(1500);
  const [sozialhilfe, setSozialhilfe] = useState(true);

  const r = useMemo(
    () =>
      elternunterhalt({
        bruttoJahr: brutto,
        sonstigeEinkuenfteJahr: sonstige,
        verheiratet,
        nettoEhegatte,
        warmmiete: miete,
        altersvorsorge,
        kindesunterhalt,
        schulden,
        bedarfEltern: bedarf,
        sozialhilfe,
      }),
    [brutto, sonstige, verheiratet, nettoEhegatte, miete, altersvorsorge, kindesunterhalt, schulden, bedarf, sozialhilfe],
  );

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <HeartHandshake size={14} /> 100.000-€-Grenze · Selbstbehalt {eur0(EU.selbstbehalt)}
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Elternunterhalt-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Muss ich für das Pflegeheim meiner Eltern zahlen, und wie viel? Mit der 100.000-€-Grenze, dem Selbstbehalt der
            Düsseldorfer Tabelle 2027 und der 70-%-Regel des BGH.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div>
                <label htmlFor="eu-brutto" className="block text-sm font-semibold text-black/70 mb-2">Ihr Bruttogehalt im Jahr</label>
                <input id="eu-brutto" type="number" min={0} step={1000} inputMode="decimal" value={brutto} onChange={(e) => setBrutto(num(e.target.value))} className={inputCls} />
              </div>
              <div>
                <label htmlFor="eu-sonst" className="block text-sm font-semibold text-black/70 mb-2">Andere Einkünfte im Jahr (Miete, Kapital, Gewinn)</label>
                <input id="eu-sonst" type="number" min={0} step={1000} inputMode="decimal" value={sonstige} onChange={(e) => setSonstige(num(e.target.value))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Familienstand">
                {[
                  { v: false, l: "Alleinstehend" },
                  { v: true, l: "Verheiratet" },
                ].map((o) => (
                  <button
                    key={o.l}
                    type="button"
                    role="radio"
                    aria-checked={verheiratet === o.v}
                    onClick={() => setVerheiratet(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border ${verheiratet === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
              {verheiratet && (
                <div>
                  <label htmlFor="eu-ehe" className="block text-sm font-semibold text-black/70 mb-2">Nettoeinkommen Ehepartner/in pro Monat</label>
                  <input id="eu-ehe" type="number" min={0} step={100} inputMode="decimal" value={nettoEhegatte} onChange={(e) => setNettoEhegatte(num(e.target.value))} className={inputCls} />
                </div>
              )}
              <div>
                <label htmlFor="eu-bedarf" className="block text-sm font-semibold text-black/70 mb-2">Ungedeckte Kosten des Elternteils pro Monat</label>
                <input id="eu-bedarf" type="number" min={0} step={100} inputMode="decimal" value={bedarf} onChange={(e) => setBedarf(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">Zum Beispiel Heimkosten minus Rente, Pflegekasse und eigenes Vermögen: der Betrag, den das Sozialamt übernimmt.</p>
              </div>
              <label className="flex items-start gap-2.5 text-sm cursor-pointer">
                <input type="checkbox" checked={sozialhilfe} onChange={(e) => setSozialhilfe(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
                <span className="leading-snug">
                  <span className="font-semibold">Elternteil bekommt Sozialhilfe (Hilfe zur Pflege, Grundsicherung)</span>
                  <span className="block text-[11px] text-black/50">Dann prüft das Sozialamt zuerst die 100.000-€-Grenze. Das ist der Normalfall.</span>
                </span>
              </label>

              <details className="border-t border-black/[0.08] pt-4">
                <summary className="text-sm font-bold cursor-pointer">Abzüge (Miete, Altersvorsorge, Kinder, Kredite)</summary>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <label className="text-xs font-semibold text-black/60">
                    Warmmiete / Monat
                    <input type="number" min={0} step={50} value={miete} onChange={(e) => setMiete(num(e.target.value))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Private Altersvorsorge / Monat
                    <input type="number" min={0} step={50} value={altersvorsorge} onChange={(e) => setAltersvorsorge(num(e.target.value))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Unterhalt eigene Kinder / Monat
                    <input type="number" min={0} step={50} value={kindesunterhalt} onChange={(e) => setKindesunterhalt(num(e.target.value))} className={smallCls} />
                  </label>
                  <label className="text-xs font-semibold text-black/60">
                    Kreditraten / Monat
                    <input type="number" min={0} step={50} value={schulden} onChange={(e) => setSchulden(num(e.target.value))} className={smallCls} />
                  </label>
                </div>
                <p className="text-[11px] text-black/50 mt-2">
                  Miete über {eur0(verheiratet ? EU.mieteInSelbstbehalt + EU.mieteInEhegatte : EU.mieteInSelbstbehalt)} erhöht den Selbstbehalt. Altersvorsorge zählt bis 5 % des Bruttos.
                </p>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Elternunterhalt pro Monat</div>
              <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.unterhalt)}</div>
              <div className="text-sm opacity-90 mt-1">{formatEUR(r.unterhalt * 12)} im Jahr</div>
            </div>

            {r.grund === "grenze" && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm text-emerald-900 flex gap-2">
                <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
                <p>
                  <strong>Sie müssen nichts zahlen.</strong> Ihr Gesamteinkommen von {formatEUR(r.gesamteinkommen)} liegt nicht über{" "}
                  100.000 €. Das Sozialamt darf Sie dann nicht in Anspruch nehmen (§ 94 Abs. 1a SGB XII), Ihr Vermögen spielt keine
                  Rolle. Das Einkommen Ihres Ehepartners zählt nicht mit.
                </p>
              </div>
            )}
            {r.grund === null && r.unterhalt > 0 && sozialhilfe && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm text-amber-900 flex gap-2">
                <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
                <p>
                  Ihr Gesamteinkommen von {formatEUR(r.gesamteinkommen)} liegt über 100.000 €. Das Sozialamt kann Unterhalt bis zu Ihrer
                  Leistungsfähigkeit verlangen. Geschwister haften anteilig nach ihrem Einkommen, wenn sie ebenfalls über der Grenze liegen.
                </p>
              </div>
            )}

            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
              <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2"><dt>Gesamteinkommen (§ 16 SGB IV) / Jahr</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.gesamteinkommen)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Ihr Netto / Monat (Steuerklasse {verheiratet ? (nettoEhegatte > 0 ? "IV" : "III") : "I"})</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.nettoMonat)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>− Berufsbedingte Aufwendungen (5 %)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.berufsbedingt)}</dd></div>
                {r.altersvorsorge > 0 && <div className="flex justify-between gap-3 py-2"><dt>− Altersvorsorge</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.altersvorsorge)}</dd></div>}
                {kindesunterhalt > 0 && <div className="flex justify-between gap-3 py-2"><dt>− Kindesunterhalt</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(kindesunterhalt)}</dd></div>}
                {schulden > 0 && <div className="flex justify-between gap-3 py-2"><dt>− Kreditraten</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(schulden)}</dd></div>}
                <div className="flex justify-between gap-3 py-2 font-bold"><dt>Bereinigtes Einkommen</dt><dd className="whitespace-nowrap">{formatEUR(r.bereinigt)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>{verheiratet ? "Familienselbstbehalt" : "Selbstbehalt"} (DT 2027)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.selbstbehalt)}</dd></div>
                {r.familienbedarf !== undefined && (
                  <div className="flex justify-between gap-3 py-2"><dt>Familienbedarf (+ 70 % des Mehreinkommens)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.familienbedarf)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2"><dt>Ihr Eigenbedarf {verheiratet ? "(Ihr Anteil)" : "(+ 70 % darüber)"}</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.eigenbedarf)}</dd></div>
                <div className="flex justify-between gap-3 py-2"><dt>Leistungsfähigkeit</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.leistungsfaehig)}</dd></div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Elternunterhalt</dt><dd className="whitespace-nowrap">{formatEUR(r.unterhalt)}</dd></div>
              </dl>
            </div>

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Orientierung nach der Düsseldorfer Tabelle 2027 und BGH XII ZB 6/24. Netto aus dem Jahresbrutto wie ab Januar
              2027 abgerechnet (ohne Kirchensteuer). Nicht berücksichtigt: Vermögen über 100.000 €, Geschwisterquote,
              Taschengeldanspruch. Verbindlich entscheiden Sozialamt bzw. Familiengericht. Keine Rechtsberatung.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
