"use client";

import { useEffect, useMemo, useState } from "react";
import { Calculator, Info, TrendingDown, Scale, PiggyBank } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { rentenarten, formatAlter, formatMonatJahr, RENTE_MIN_JAHRGANG } from "@/lib/renteneintritt";
import { berechneRentenabschlag, formatAlterDativ, type AbschlagRentenart, type ZahlungsJahr } from "@/lib/rentenabschlag";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const num = (v: string) => Math.max(0, Number(v) || 0);
const pct = (x: number) => x.toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " %";
const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

function parseDatum(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.getFullYear() >= RENTE_MIN_JAHRGANG && d.getFullYear() <= 2000 ? d : null;
}

export default function RentenabschlagRechner() {
  const [geburtStr, setGeburtStr] = useState("1964-06-15");
  const [art, setArt] = useState<AbschlagRentenart>("langjaehrig");
  const [beginnKey, setBeginnKey] = useState("");
  const [rente, setRente] = useState(1500);
  const [aufhoeren, setAufhoeren] = useState(false);
  const [gehalt, setGehalt] = useState(45000);
  const [jahr, setJahr] = useState<ZahlungsJahr>(2027);

  const geburt = parseDatum(geburtStr);
  const info = useMemo(() => (geburt ? rentenarten(geburt).find((a) => a.key === art)! : null), [geburtStr, art]); // eslint-disable-line react-hooks/exhaustive-deps

  const monate = useMemo(() => {
    if (!info?.beginnFruehestens) return [];
    const out: Date[] = [];
    const d = new Date(info.beginnFruehestens);
    while (d <= info.beginnAbschlagsfrei) {
      out.push(new Date(d));
      d.setMonth(d.getMonth() + 1);
    }
    return out;
  }, [info]);

  useEffect(() => {
    if (monate.length && !monate.some((m) => key(m) === beginnKey)) setBeginnKey(key(monate[0]));
  }, [monate, beginnKey]);

  const beginn = monate.find((m) => key(m) === beginnKey) ?? monate[0];
  const r = useMemo(
    () =>
      geburt && beginn
        ? berechneRentenabschlag({ geburt, rentenart: art, beginn, renteOhneAbschlag: rente, gehaltJahr: aufhoeren ? gehalt : 0, zahlungsjahr: jahr })
        : null,
    [geburtStr, art, beginnKey, rente, aufhoeren, gehalt, jahr], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const idx = beginn ? monate.findIndex((m) => key(m) === key(beginn)) : 0;

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <TrendingDown size={14} /> 0,3 % je Monat · § 77 SGB VI
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Rentenabschlag-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2026/2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Was kostet die Rente mit 63 in Euro? Abschlag pro Monat, ab welchem Alter sich das Warten gelohnt hätte, und was der
            Ausgleich der Abschläge durch Sonderzahlung kostet.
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
                <label htmlFor="ra-geburt" className="block text-sm font-semibold text-black/70 mb-2">Geburtsdatum</label>
                <input id="ra-geburt" type="date" min={`${RENTE_MIN_JAHRGANG}-01-01`} max="2000-12-31" value={geburtStr} onChange={(e) => setGeburtStr(e.target.value)} className={inputCls} />
                {!geburt && <p className="text-xs text-amber-800 mt-1.5">Bitte ein Datum zwischen {RENTE_MIN_JAHRGANG} und 2000 eingeben.</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2" role="radiogroup" aria-label="Rentenart">
                {[
                  { v: "langjaehrig" as const, l: "35 Versicherungsjahre", s: "Rente ab 63" },
                  { v: "schwerbehindert" as const, l: "Schwerbehindert (GdB 50)", s: "35 Jahre, ab 62" },
                ].map((o) => (
                  <button
                    key={o.v}
                    type="button"
                    role="radio"
                    aria-checked={art === o.v}
                    onClick={() => setArt(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border text-left ${art === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                    <span className={`block text-xs font-semibold ${art === o.v ? "text-white/85" : "text-black/50"}`}>{o.s}</span>
                  </button>
                ))}
              </div>
              {info && monate.length > 0 && (
                <div>
                  <label htmlFor="ra-beginn" className="block text-sm font-semibold text-black/70 mb-2">Gewünschter Rentenbeginn</label>
                  <select id="ra-beginn" value={beginn ? key(beginn) : ""} onChange={(e) => setBeginnKey(e.target.value)} className={inputCls}>
                    {monate.map((m, i) => {
                      const mo = monate.length - 1 - i;
                      return (
                        <option key={key(m)} value={key(m)}>
                          {formatMonatJahr(m)} — {mo === 0 ? "ohne Abschlag" : `${pct(mo * 0.3)} Abschlag`}
                        </option>
                      );
                    })}
                  </select>
                  <p className="text-xs text-black/50 mt-1.5">
                    Frühestens {formatMonatJahr(info.beginnFruehestens!)} (mit {formatAlter(info.alterFruehestens!)}), ohne Abschlag ab{" "}
                    {formatMonatJahr(info.beginnAbschlagsfrei)} (mit {formatAlter(info.alterAbschlagsfrei)}).
                  </p>
                </div>
              )}
              <div>
                <label htmlFor="ra-rente" className="block text-sm font-semibold text-black/70 mb-2">Erwartete Rente ohne Abschlag (brutto/Monat)</label>
                <input id="ra-rente" type="number" min={0} step={50} inputMode="decimal" value={rente} onChange={(e) => setRente(num(e.target.value))} className={inputCls} />
                <p className="text-xs text-black/50 mt-1.5">
                  Aus Ihrer Renteninformation: „Höhe Ihrer künftigen Regelaltersrente“ (bei Schwerbehinderung der Wert der Rentenauskunft).
                </p>
              </div>

              <details className="border-t border-black/[0.08] pt-4" open={aufhoeren}>
                <summary className="text-sm font-bold cursor-pointer">Fehlende Beiträge und Ausgleichszahlung</summary>
                <label className="flex items-start gap-2 text-sm mt-3 cursor-pointer">
                  <input type="checkbox" checked={aufhoeren} onChange={(e) => setAufhoeren(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
                  <span>Ich höre mit dem Rentenbeginn auf zu arbeiten (die Renteninformation rechnet mit Beiträgen bis zur Regelaltersgrenze)</span>
                </label>
                {aufhoeren && (
                  <label className="block text-xs font-semibold text-black/60 mt-3">
                    Bruttojahresgehalt zuletzt
                    <input type="number" min={0} step={1000} value={gehalt} onChange={(e) => setGehalt(num(e.target.value))} className={smallCls} />
                  </label>
                )}
                <label className="block text-xs font-semibold text-black/60 mt-3">
                  Jahr der Ausgleichszahlung
                  <select value={jahr} onChange={(e) => setJahr(Number(e.target.value) as ZahlungsJahr)} className={smallCls}>
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                  </select>
                </label>
              </details>
            </div>
          </div>

          <div className="space-y-5" aria-live="polite">
            {r && (
              <>
                <div className="rounded-3xl p-6 sm:p-8 text-white shadow-sm" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
                  <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">
                    Rente ab {beginn ? formatMonatJahr(beginn) : ""} (brutto)
                  </div>
                  <div className="text-4xl sm:text-5xl font-extrabold mt-2 tabular-nums">{formatEUR(r.renteMit)}</div>
                  <div className="text-sm opacity-90 mt-1">
                    {r.monateVorzeitig === 0
                      ? "ohne Abschlag"
                      : `${r.monateVorzeitig} Monate früher · ${pct(r.abschlagProzent)} Abschlag = ${formatEUR(r.abschlagEuro)} weniger im Monat, lebenslang`}
                    {r.lueckeEuro > 0 && <> · dazu {formatEUR(r.lueckeEuro)} durch fehlende Beiträge</>}
                  </div>
                </div>

                <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-sm">
                  <h3 className="font-extrabold text-base mb-4">So wird gerechnet</h3>
                  <dl className="text-sm tabular-nums divide-y divide-black/[0.06]">
                    <div className="flex justify-between gap-3 py-2"><dt>Rente ohne Abschlag ({r.epOhne.toLocaleString("de-DE", { maximumFractionDigits: 2 })} Entgeltpunkte)</dt><dd className="font-semibold whitespace-nowrap">{formatEUR(r.renteOhne)}</dd></div>
                    {r.lueckeEuro > 0 && (
                      <div className="flex justify-between gap-3 py-2"><dt>− fehlende Beiträge ({r.monateVorzeitig} Monate, {r.epLuecke.toLocaleString("de-DE", { maximumFractionDigits: 2 })} EP)</dt><dd className="font-semibold whitespace-nowrap">− {formatEUR(r.lueckeEuro)}</dd></div>
                    )}
                    <div className="flex justify-between gap-3 py-2"><dt>× Zugangsfaktor {r.zugangsfaktor.toLocaleString("de-DE", { minimumFractionDigits: 3 })} ({r.monateVorzeitig} × 0,3 %)</dt><dd className="font-semibold whitespace-nowrap">− {formatEUR(r.abschlagEuro)}</dd></div>
                    <div className="flex justify-between gap-3 py-2.5 font-extrabold text-base text-[#E60A1C]"><dt>Rente mit Abschlag</dt><dd className="whitespace-nowrap">{formatEUR(r.renteMit)}</dd></div>
                  </dl>
                </div>

                {r.monateVorzeitig > 0 && (
                  <div className="bg-white border border-black/[0.08] rounded-3xl p-5 shadow-sm text-sm">
                    <h3 className="font-extrabold text-base mb-2 flex items-center gap-1.5"><Scale size={16} className="text-[#E60A1C]" /> Lohnt sich die frühe Rente?</h3>
                    <p className="text-black/70 leading-relaxed">
                      Bis {formatMonatJahr(r.art.beginnAbschlagsfrei)} bekommen Sie zusammen <strong>{formatEUR(r.vorsprung)}</strong> Rente, die
                      Sie beim Warten nicht hätten. Danach fehlen jeden Monat {formatEUR(r.renteOhne - r.renteMit)}.{" "}
                      {r.breakEvenAlter && (
                        <>
                          Der Vorsprung ist mit <strong>{formatAlterDativ(r.breakEvenAlter)}</strong> aufgebraucht — wer älter wird, hätte mit
                          dem Warten mehr bekommen.
                        </>
                      )}
                    </p>
                    <p className="text-xs text-black/50 mt-2">Brutto und ohne Rentenerhöhungen; Steuern und Krankenversicherung verschieben den Punkt kaum.</p>
                  </div>
                )}

                {r.monateVorzeitig > 0 && (
                  <div className="bg-white border border-black/[0.08] rounded-3xl p-5 shadow-sm text-sm">
                    <h3 className="font-extrabold text-base mb-2 flex items-center gap-1.5"><PiggyBank size={16} className="text-[#E60A1C]" /> Abschlag ausgleichen (§ 187a SGB VI)</h3>
                    <p className="text-black/70 leading-relaxed">
                      Um die {formatEUR(r.abschlagEuro)} Abschlag vollständig auszugleichen, zahlen Sie {r.ausgleich.jahr} rund{" "}
                      <strong>{formatEUR(r.ausgleich.betrag)}</strong> an die Rentenversicherung ({formatEUR(r.ausgleich.kostenJeEp)} je
                      gemindertem Entgeltpunkt, {r.ausgleich.epMinderung.toLocaleString("de-DE", { maximumFractionDigits: 2 })} Punkte).
                      {r.ausgleich.amortisationMonate !== null && (
                        <> Brutto hat sich das nach {Math.floor(r.ausgleich.amortisationMonate / 12)} Jahren und {r.ausgleich.amortisationMonate % 12} Monaten Rentenbezug zurückgeholt.</>
                      )}{" "}
                      Teilzahlungen sind möglich, die Zahlung ist als Altersvorsorgeaufwand steuerlich absetzbar.
                    </p>
                  </div>
                )}

                {idx > 0 && (
                  <p className="text-xs text-black/55 px-1">
                    Jeden Monat, den Sie später gehen, sinkt der Abschlag um 0,3 Punkte — bei Ihrer Rente um rund {formatEUR(r.renteOhne * 0.003)}.
                  </p>
                )}
              </>
            )}

            <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
              <Info size={12} className="flex-shrink-0 mt-0.5" />
              Nach § 77 und § 187a SGB VI, Rentenwert 42,52 € (seit 1.7.2026), Beitragssatz 18,6 %, vorläufiges Durchschnittsentgelt
              2026 51.944 € / 2027 53.452 €. Ohne Rentenerhöhungen und Steuern. Die Rente für besonders langjährig Versicherte (45 Jahre)
              hat keinen Abschlag. Verbindlich rechnet die Deutsche Rentenversicherung (Rentenauskunft, Auskunft zur Ausgleichszahlung ab 50).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
