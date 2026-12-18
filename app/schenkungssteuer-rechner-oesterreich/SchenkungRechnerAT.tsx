"use client";

import { useMemo, useState } from "react";
import { Calculator, Gift, Home, Info, CheckCircle2, AlertTriangle } from "lucide-react";
import { formatEURat as eur } from "@/lib/oesterreich";
import { SCHENKUNG_AT, immobilieSchenken, schenkungsmeldung, type Art } from "@/lib/schenkungAT";

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const num = (v: string) => Math.max(0, Number(v) || 0);
const pct = (x: number) => `${Math.round(x * 100)} %`;

export default function SchenkungRechnerAT() {
  const [art, setArt] = useState<Art>("immobilie");
  const [wert, setWert] = useState(300_000);
  const [verkehrswert, setVerkehrswert] = useState(0);
  const [familie, setFamilie] = useState(true);
  const [gegenleistung, setGegenleistung] = useState(0);
  const [vorerwerbe, setVorerwerbe] = useState(0);
  const [einheitswert, setEinheitswert] = useState(0);
  const [gelegenheit, setGelegenheit] = useState(false);

  const imm = useMemo(
    () =>
      immobilieSchenken({
        grundstueckswert: wert,
        verkehrswert: verkehrswert > 0 ? verkehrswert : undefined,
        verhaeltnis: familie ? "familie" : "andere",
        gegenleistung,
        vorerwerbe5J: vorerwerbe,
        einheitswert: einheitswert > 0 ? einheitswert : undefined,
      }),
    [wert, verkehrswert, familie, gegenleistung, vorerwerbe, einheitswert],
  );
  const meld = useMemo(
    () => schenkungsmeldung({ wert, angehoerige: familie, vorschenkungen: vorerwerbe, gelegenheitsgeschenk: gelegenheit }),
    [wert, familie, vorerwerbe, gelegenheit],
  );
  const tabBtn = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border flex items-center justify-center gap-1.5 ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.14]"}`;

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-5">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Ihre Schenkung
          </h2>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Was wird verschenkt">
            <button type="button" role="radio" aria-checked={art === "immobilie"} onClick={() => setArt("immobilie")} className={tabBtn(art === "immobilie")}>
              <Home size={14} /> Immobilie
            </button>
            <button type="button" role="radio" aria-checked={art === "geld"} onClick={() => setArt("geld")} className={tabBtn(art === "geld")}>
              <Gift size={14} /> Geld / Wertpapiere
            </button>
          </div>

          <div>
            <label htmlFor="sat-wert" className="block text-sm font-bold mb-2">
              {art === "immobilie" ? "Grundstückswert" : "Wert der Schenkung"}
            </label>
            <div className="relative">
              <input
                id="sat-wert"
                type="number"
                min={0}
                step={1000}
                inputMode="decimal"
                value={wert}
                onChange={(e) => setWert(num(e.target.value))}
                className="w-full pl-4 pr-10 py-3 rounded-xl border border-black/[0.14] text-lg font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
            </div>
            {art === "immobilie" && (
              <p className="text-[11px] text-black/50 mt-1.5">Nach der Grundstückswertverordnung, meist unter dem Marktwert. Unbekannt? Verkehrswert eingeben.</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Beschenkte Person">
            <button type="button" role="radio" aria-checked={familie} onClick={() => setFamilie(true)} className={tabBtn(familie)}>
              Familie
            </button>
            <button type="button" role="radio" aria-checked={!familie} onClick={() => setFamilie(false)} className={tabBtn(!familie)}>
              Andere Person
            </button>
          </div>
          <p className="text-[11px] text-black/50 -mt-3">
            Familie: Ehe- und Lebenspartner, Kinder, Enkel, Eltern, Stief-, Wahl- und Pflegekinder, Geschwister, Nichten und Neffen.
          </p>

          {art === "immobilie" ? (
            <details className="border-t border-black/[0.08] pt-4">
              <summary className="text-sm font-bold cursor-pointer">Kredit, Vorschenkungen, Einheitswert</summary>
              <div className="space-y-3 mt-3">
                <label className="block text-xs font-semibold text-black/60">
                  Gegenleistung (z. B. übernommener Kredit)
                  <input type="number" min={0} step={1000} value={gegenleistung} onChange={(e) => setGegenleistung(num(e.target.value))} className={inputCls} />
                </label>
                <label className="block text-xs font-semibold text-black/60">
                  Frühere Immobilien-Schenkungen derselben Person (5 Jahre)
                  <input type="number" min={0} step={1000} value={vorerwerbe} onChange={(e) => setVorerwerbe(num(e.target.value))} className={inputCls} />
                </label>
                <label className="block text-xs font-semibold text-black/60">
                  Verkehrswert, falls höher als Grundstückswert
                  <input type="number" min={0} step={1000} value={verkehrswert || ""} placeholder="= Grundstückswert" onChange={(e) => setVerkehrswert(num(e.target.value))} className={inputCls} />
                </label>
                {familie && (
                  <label className="block text-xs font-semibold text-black/60">
                    Einheitswert (steht im Einheitswertbescheid)
                    <input type="number" min={0} step={100} value={einheitswert || ""} placeholder="unbekannt" onChange={(e) => setEinheitswert(num(e.target.value))} className={inputCls} />
                  </label>
                )}
              </div>
            </details>
          ) : (
            <div className="space-y-3 border-t border-black/[0.08] pt-4">
              <label className="block text-xs font-semibold text-black/60">
                Frühere Schenkungen derselben Person ({familie ? "letztes Jahr" : "letzte 5 Jahre"})
                <input type="number" min={0} step={1000} value={vorerwerbe} onChange={(e) => setVorerwerbe(num(e.target.value))} className={inputCls} />
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={gelegenheit} onChange={(e) => setGelegenheit(e.target.checked)} className="w-4 h-4 accent-[#E60A1C]" />
                Übliches Gelegenheitsgeschenk (Geburtstag, Weihnachten)
              </label>
            </div>
          )}
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Schenkungssteuer in Österreich</div>
            <div className="text-4xl sm:text-5xl font-display font-extrabold mt-2 tabular-nums">0,00 €</div>
            <div className="text-sm opacity-90 mt-1">
              {art === "immobilie" ? (
                <>
                  Aber Grunderwerbsteuer und Eintragung: <strong>{eur(imm.gesamt)}</strong>
                </>
              ) : (
                "Seit 1. August 2008 abgeschafft."
              )}
            </div>
          </div>

          {art === "immobilie" ? (
            <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
              <h3 className="font-display font-extrabold text-base mb-4">Kosten der Immobilien-Schenkung</h3>
              <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                <div className="flex justify-between gap-3 py-2">
                  <dt>Einstufung {familie ? "(Familie: immer unentgeltlich)" : `(Gegenleistung ${pct(imm.quoteGegenleistung)})`}</dt>
                  <dd className="font-semibold">{imm.art}</dd>
                </div>
                {imm.unentgeltlicherTeil > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>Stufentarif auf {eur(imm.unentgeltlicherTeil)}{vorerwerbe > 0 ? " (mit Vorschenkungen)" : ""}</dt><dd className="font-semibold whitespace-nowrap">{eur(imm.grestStufen)}</dd></div>
                )}
                {imm.entgeltlicherTeil > 0 && (
                  <div className="flex justify-between gap-3 py-2"><dt>3,5 % auf den entgeltlichen Teil {eur(imm.entgeltlicherTeil)}</dt><dd className="font-semibold whitespace-nowrap">{eur(imm.grestEntgeltlich)}</dd></div>
                )}
                <div className="flex justify-between gap-3 py-2 font-bold"><dt>Grunderwerbsteuer</dt><dd className="whitespace-nowrap">{eur(imm.grest)}</dd></div>
                <div className="flex justify-between gap-3 py-2">
                  <dt>
                    Eintragungsgebühr 1,1 % von {eur(imm.eintragungBasis)}
                    {familie && (imm.eintragungBasisIstObergrenze ? " (Obergrenze 30 %, mit Einheitswert meist weniger)" : " (3 × Einheitswert)")}
                  </dt>
                  <dd className="font-semibold whitespace-nowrap">{eur(imm.eintragung)}</dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Summe Steuern und Gebühren</dt><dd className="whitespace-nowrap">{eur(imm.gesamt)}</dd></div>
                <div className="flex justify-between gap-3 py-2 text-black/55"><dt>Zum Vergleich: Kauf zum selben Wert</dt><dd className="whitespace-nowrap">{eur(imm.kaufVergleich)}</dd></div>
              </dl>
              <p className="text-[11px] text-black/50 mt-3">
                Dazu kommen Notar- bzw. Anwaltskosten für Vertrag und Grundbuch. Eine Schenkungsmeldung ist bei Immobilien nicht nötig.
              </p>
            </div>
          ) : meld.meldepflichtig ? (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-900 flex gap-2">
              <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
              <p>
                <strong>Meldepflichtig.</strong> {eur(meld.summe)} von derselben Person innerhalb von {meld.zeitraum} liegen über der Grenze von{" "}
                {eur(meld.grenze)} für {familie ? "Angehörige" : "andere Personen"}. Melden Sie die Schenkung binnen drei Monaten über
                FinanzOnline. Steuer fällt keine an; wer nicht meldet, riskiert eine Strafe bis zu 10 % des Werts.
              </p>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-sm text-emerald-900 flex gap-2">
              <CheckCircle2 size={16} className="flex-shrink-0 mt-0.5" />
              <p>
                <strong>Keine Meldung nötig.</strong> {eur(meld.summe)} innerhalb von {meld.zeitraum} liegen{" "}
                {gelegenheit && wert <= SCHENKUNG_AT.gelegenheitsgeschenk ? "als übliches Gelegenheitsgeschenk außerhalb der Meldepflicht" : `unter der Grenze von ${eur(meld.grenze)}; bis dahin bleiben ${eur(meld.rest)}`}.
              </p>
            </div>
          )}

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Grunderwerbsteuer nach § 7 GrEStG (Stufentarif seit 2016), Eintragungsgebühr nach GGG, Schenkungsmeldung nach § 121a
            BAO. Ein vorbehaltenes Wohnrecht zählt außerhalb der Familie als Gegenleistung (kapitalisierten Wert eingeben); land- und forstwirtschaftliche Flächen werden
            anders bewertet. Angaben ohne Gewähr.
          </p>
        </div>
      </div>
    </section>
  );
}
