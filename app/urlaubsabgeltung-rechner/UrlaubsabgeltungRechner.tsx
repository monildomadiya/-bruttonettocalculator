"use client";

import { useState } from "react";
import { Calculator, Info, Palmtree } from "lucide-react";
import { formatEUR, type Steuerjahr, type Steuerklasse } from "@/lib/taxCalculator";
import { urlaubImAustrittsjahr, urlaubsabgeltungRechnen } from "@/lib/urlaubsabgeltung";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export default function UrlaubsabgeltungRechner() {
  const [brutto, setBrutto] = useState(3500);
  const [tageWoche, setTageWoche] = useState(5);
  const [monat, setMonat] = useState(6);
  const [jahr, setJahr] = useState<Steuerjahr>(2027);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [kinderlos, setKinderlos] = useState(true);
  const [kirche, setKirche] = useState(false);
  const [modus, setModus] = useState<"direkt" | "ermitteln">("direkt");
  const [offen, setOffen] = useState(8);
  const [jahresurlaub, setJahresurlaub] = useState(30);
  const [genommen, setGenommen] = useState(10);
  const [anteiligVertrag, setAnteiligVertrag] = useState(false);

  const anspruch = urlaubImAustrittsjahr(jahresurlaub, tageWoche, monat, anteiligVertrag);
  const tage = modus === "direkt" ? Math.max(0, offen) : Math.max(0, anspruch.anspruch - genommen);
  const r = urlaubsabgeltungRechnen({
    bruttoMonat: Math.max(0, brutto), tageWoche, offeneTage: tage, austrittsMonat: monat,
    steuerklasse: sk, kirche, kinderlosUeber23: kinderlos && sk !== 2, jahr,
  });

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Palmtree size={14} /> § 7 Abs. 4 BUrlG · netto</>} titel="Urlaubsabgeltung-Rechner:" akzent="Resturlaub netto">
        Wie viel Geld Sie für <strong className="text-[#16181D]">nicht genommenen Urlaub</strong> beim Jobwechsel bekommen: brutto
        nach § 11 BUrlG und netto nach Lohnsteuer und Sozialabgaben 2027, mit Teilurlaub im Austrittsjahr.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ua-brutto" className="block text-sm font-semibold text-black/70 mb-2">Brutto / Monat</label>
                  <input id="ua-brutto" type="number" inputMode="decimal" min={0} step={100} value={brutto} onChange={(e) => setBrutto(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="ua-tage" className="block text-sm font-semibold text-black/70 mb-2">Arbeitstage / Woche</label>
                  <select id="ua-tage" value={tageWoche} onChange={(e) => setTageWoche(Number(e.target.value))} className={feld}>
                    {[1, 2, 3, 4, 5, 6].map((t) => <option key={t} value={t}>{t} Tage</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="ua-monat" className="block text-sm font-semibold text-black/70 mb-2">Austritt zum Ende</label>
                  <select
                    id="ua-monat"
                    value={`${jahr}-${monat}`}
                    onChange={(e) => {
                      const [j, m] = e.target.value.split("-").map(Number);
                      setJahr(j as Steuerjahr);
                      setMonat(m);
                    }}
                    className={feld}
                  >
                    {([2027, 2026] as const).map((j) => (
                      <optgroup key={j} label={String(j)}>
                        {MONATE.map((n, i) => <option key={n} value={`${j}-${i + 1}`}>{n} {j}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ua-sk" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                  <select id="ua-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={feld}>
                    {[1, 2, 3, 4, 5, 6].map((k) => <option key={k} value={k}>Klasse {k}</option>)}
                  </select>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-black/75">
                {sk !== 2 && (
                  <label className="flex items-center gap-2"><input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} /> kinderlos, ab 23 Jahren</label>
                )}
                <label className="flex items-center gap-2"><input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} /> Kirchensteuer</label>
              </div>

              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Offene Urlaubstage">
                {([["direkt", "Offene Tage kenne ich"], ["ermitteln", "Resturlaub ermitteln"]] as const).map(([w, l]) => (
                  <button key={w} type="button" role="radio" aria-checked={modus === w} onClick={() => setModus(w)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${modus === w ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`}>
                    {l}
                  </button>
                ))}
              </div>
              {modus === "direkt" ? (
                <div>
                  <label htmlFor="ua-offen" className="block text-sm font-semibold text-black/70 mb-2">Offene Urlaubstage</label>
                  <input id="ua-offen" type="number" inputMode="decimal" min={0} step={0.5} value={offen} onChange={(e) => setOffen(Number(e.target.value))} className={feld} />
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ua-jahr" className="block text-sm font-semibold text-black/70 mb-2">Jahresurlaub laut Vertrag</label>
                      <input id="ua-jahr" type="number" inputMode="numeric" min={0} value={jahresurlaub} onChange={(e) => setJahresurlaub(Number(e.target.value))} className={feld} />
                    </div>
                    <div>
                      <label htmlFor="ua-gen" className="block text-sm font-semibold text-black/70 mb-2">Schon genommen</label>
                      <input id="ua-gen" type="number" inputMode="decimal" min={0} step={0.5} value={genommen} onChange={(e) => setGenommen(Number(e.target.value))} className={feld} />
                    </div>
                  </div>
                  {monat > 6 && (
                    <label className="flex items-start gap-2 text-sm text-black/75">
                      <input type="checkbox" className="mt-1" checked={anteiligVertrag} onChange={(e) => setAnteiligVertrag(e.target.checked)} />
                      Mein Vertrag kürzt den Mehrurlaub beim Austritt anteilig
                    </label>
                  )}
                  <p className="text-xs text-black/60 leading-relaxed">
                    Anspruch im Austrittsjahr: <strong>{anspruch.anspruch.toLocaleString("de-DE", { maximumFractionDigits: 1 })} Tage</strong>
                    {anspruch.anteilig ? " (anteilig, § 5 BUrlG)" : " (voller Jahresurlaub, Austritt in der zweiten Jahreshälfte)"}, offen:{" "}
                    <strong>{tage.toLocaleString("de-DE", { maximumFractionDigits: 1 })} Tage</strong>.
                  </p>
                </div>
              )}
            </div>
          </Karte>

          <Karte titel="Ihre Urlaubsabgeltung" icon={<Palmtree size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Urlaubsentgelt je Tag (§ 11 BUrlG)" wert={formatEUR(r.tagesentgelt)} />
              <Zeile label={`Abgeltung brutto (${tage.toLocaleString("de-DE", { maximumFractionDigits: 1 })} Tage)`} wert={formatEUR(r.brutto)} />
              <Zeile label="Sozialabgaben" wert={`− ${formatEUR(r.svSumme)}`} />
              <Zeile label="Lohnsteuer, Soli, Kirchensteuer" wert={`− ${formatEUR(r.steuerSumme)}`} />
              <Hauptwert label="Urlaubsabgeltung netto" wert={formatEUR(r.netto)} />
              <Zeile label="Netto-Quote" wert={pct(r.nettoQuotePct)} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Versteuert als sonstiger Bezug mit dem Lohn von {r.beschaeftigungsMonate}{" "}
                {r.beschaeftigungsMonate === 1 ? "Monat" : "Monaten"} bis zum Austritt, deshalb oft weniger Lohnsteuer als befürchtet. Wer im selben Jahr einen neuen Job hat, zahlt mit der Steuererklärung
                eventuell etwas nach.{r.naeherung ? " Im Midijob-Bereich ist das Ergebnis eine Näherung." : ""}
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
