"use client";

import { useState } from "react";
import { Calculator, Info, Mountain } from "lucide-react";
import { ferienzuschlagPct, formatCHF, lohnSchweiz, type ChJahr } from "@/lib/schweiz";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function RechnerSchweiz({ startJahr = 2026 as ChJahr }: { startJahr?: ChJahr }) {
  const [jahr, setJahr] = useState<ChJahr>(startJahr);
  const [modus, setModus] = useState<"monat" | "stunde">("monat");
  const [monatslohn, setMonatslohn] = useState(6500);
  const [stundenlohn, setStundenlohn] = useState(32);
  const [stundenWoche, setStundenWoche] = useState(42);
  const [ferienwochen, setFerienwochen] = useState(4);
  const [anzahl, setAnzahl] = useState<12 | 13>(13);
  const [alter, setAlter] = useState(38);
  const [nbu, setNbu] = useState(1.0);
  const [ktg, setKtg] = useState(0.5);
  const [bvgEigen, setBvgEigen] = useState<string>("");

  const ferienPct = ferienzuschlagPct(ferienwochen);
  const brutto =
    modus === "monat"
      ? Math.max(0, monatslohn)
      : (Math.max(0, stundenlohn) * (1 + ferienPct / 100) * Math.max(0, stundenWoche) * 52) / 12;
  const r = lohnSchweiz({
    jahr, monatslohn: brutto, anzahlLoehne: modus === "monat" ? anzahl : 12, alter,
    nbuPct: stundenWoche < 8 && modus === "stunde" ? 0 : nbu, ktgPct: ktg,
    bvgEigenPct: bvgEigen.trim() === "" ? undefined : Number(bvgEigen.replace(",", ".")),
  });

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Mountain size={14} /> Schweiz · AHV · ALV · BVG · {jahr}</>} titel="Brutto Netto Rechner Schweiz" akzent={String(jahr)}>
        Vom Bruttolohn zum <strong className="text-[#16181D]">Nettolohn</strong>: alle Lohnabzüge für AHV/IV/EO, ALV,
        Pensionskasse (BVG), NBU und Krankentaggeld — mit 13. Monatslohn, Stundenlohn und den neuen Werten 2027.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Jahr">
                {([2026, 2027] as const).map((j) => (
                  <button key={j} type="button" role="radio" aria-checked={jahr === j} onClick={() => setJahr(j)} className={knopf(jahr === j)}>{j}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Lohnart">
                {([["monat", "Monatslohn"], ["stunde", "Stundenlohn"]] as const).map(([w, l]) => (
                  <button key={w} type="button" role="radio" aria-checked={modus === w} onClick={() => setModus(w)} className={knopf(modus === w)}>{l}</button>
                ))}
              </div>
              {modus === "monat" ? (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ch-lohn" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn / Monat (CHF)</label>
                    <input id="ch-lohn" type="number" inputMode="decimal" min={0} step={100} value={monatslohn} onChange={(e) => setMonatslohn(Number(e.target.value))} className={feld} />
                  </div>
                  <div>
                    <label htmlFor="ch-anzahl" className="block text-sm font-semibold text-black/70 mb-2">Monatslöhne</label>
                    <select id="ch-anzahl" value={anzahl} onChange={(e) => setAnzahl(Number(e.target.value) as 12 | 13)} className={feld}>
                      <option value={13}>13 (mit 13. Monatslohn)</option>
                      <option value={12}>12</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="ch-std" className="block text-sm font-semibold text-black/70 mb-2">CHF / Std.</label>
                    <input id="ch-std" type="number" inputMode="decimal" min={0} step={0.5} value={stundenlohn} onChange={(e) => setStundenlohn(Number(e.target.value))} className={feld} />
                  </div>
                  <div>
                    <label htmlFor="ch-woche" className="block text-sm font-semibold text-black/70 mb-2">Std. / Woche</label>
                    <input id="ch-woche" type="number" inputMode="decimal" min={0} max={60} value={stundenWoche} onChange={(e) => setStundenWoche(Number(e.target.value))} className={feld} />
                  </div>
                  <div>
                    <label htmlFor="ch-ferien" className="block text-sm font-semibold text-black/70 mb-2">Ferienwochen</label>
                    <select id="ch-ferien" value={ferienwochen} onChange={(e) => setFerienwochen(Number(e.target.value))} className={feld}>
                      {[4, 5, 6].map((f) => <option key={f} value={f}>{f}</option>)}
                    </select>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ch-alter" className="block text-sm font-semibold text-black/70 mb-2">Alter</label>
                  <input id="ch-alter" type="number" inputMode="numeric" min={17} max={70} value={alter} onChange={(e) => setAlter(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="ch-bvg" className="block text-sm font-semibold text-black/70 mb-2">BVG-Abzug % (optional)</label>
                  <input id="ch-bvg" type="text" inputMode="decimal" placeholder="BVG-Minimum" value={bvgEigen} onChange={(e) => setBvgEigen(e.target.value)} className={feld} />
                </div>
                <div>
                  <label htmlFor="ch-nbu" className="block text-sm font-semibold text-black/70 mb-2">NBU %</label>
                  <input id="ch-nbu" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={nbu} onChange={(e) => setNbu(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="ch-ktg" className="block text-sm font-semibold text-black/70 mb-2">Krankentaggeld %</label>
                  <input id="ch-ktg" type="number" inputMode="decimal" min={0} max={5} step={0.1} value={ktg} onChange={(e) => setKtg(Number(e.target.value))} className={feld} />
                </div>
              </div>
              <p className="text-xs text-black/60 leading-relaxed">
                NBU und Krankentaggeld sind Prämien Ihres Versicherers (Beispielwerte). Den genauen Pensionskassen-Abzug finden Sie
                auf der Lohnabrechnung — leer lassen rechnet mit dem BVG-Minimum (halbe Altersgutschrift).
              </p>
            </div>
          </Karte>

          <Karte titel="Ihr Nettolohn" icon={<Mountain size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label={modus === "stunde" ? `Bruttolohn / Monat (inkl. ${pct(ferienPct, 2)} Ferien)` : "Bruttolohn / Monat"} wert={formatCHF(r.monat.brutto)} />
              <Zeile label="AHV / IV / EO (5,3 %)" wert={`− ${formatCHF(r.monat.ahvIvEo)}`} />
              <Zeile label="ALV (1,1 %)" wert={`− ${formatCHF(r.monat.alv)}`} />
              <Zeile label={`Pensionskasse BVG${r.bvgAltersgutschriftPct ? ` (${r.bvgAltersgutschriftPct} % ÷ 2)` : ""}`} wert={`− ${formatCHF(r.monat.bvg)}`} />
              <Zeile label="Nichtberufsunfall (NBU)" wert={`− ${formatCHF(r.monat.nbu)}`} />
              <Zeile label="Krankentaggeld" wert={`− ${formatCHF(r.monat.ktg)}`} />
              <Hauptwert label="Nettolohn / Monat" wert={formatCHF(r.monat.netto)} />
              {r.netto13 > 0 && <Zeile label="13. Monatslohn netto" wert={formatCHF(r.netto13)} />}
              <Zeile label="Nettolohn / Jahr" wert={formatCHF(r.nettoJahr)} />
              <Zeile label="Abzüge gesamt" wert={pct(r.abzugQuotePct)} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                {r.unterBvgSchwelle
                  ? "Jahreslohn unter der BVG-Eintrittsschwelle — keine obligatorische Pensionskasse. "
                  : alter < 25
                  ? "Unter 25 Jahren gibt es noch keine Altersgutschriften, nur Risikobeiträge (meist klein). "
                  : ""}
                Ohne Quellensteuer: Schweizer und Personen mit C-Bewilligung zahlen die Einkommenssteuer über die Steuererklärung,
                nicht über den Lohn.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
