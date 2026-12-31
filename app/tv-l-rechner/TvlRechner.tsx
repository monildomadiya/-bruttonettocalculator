"use client";

import { useMemo, useState } from "react";
import { Landmark, Calculator, Info } from "lucide-react";
import { formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { nettoMitZv, sonderzahlungMitZv, type ZvKasse } from "@/lib/zusatzversorgung";
import { jszProzent } from "@/data/jahressonderzahlung";
import { TVL_2026, TVL_2027 } from "@/data/tvl";
import KinderlosFeld from "@/components/KinderlosFeld";

const feld =
  "w-full bg-[#FFFFFF] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";

export default function TvlRechner() {
  const [slug, setSlug] = useState("e9b");
  const [stufe, setStufe] = useState(3);
  const [teilzeit, setTeilzeit] = useState(100);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);
  const [kasse, setKasse] = useState<ZvKasse>("west");

  const gruppe = TVL_2026.find((g) => g.slug === slug)!;
  const belegt = gruppe.stufen.map((v, i) => (v == null ? null : i + 1)).filter((v): v is number => v != null);
  const st = belegt.includes(stufe) ? stufe : belegt[0];
  const anteil = Math.min(100, Math.max(1, teilzeit)) / 100;
  const bruttoAus = (tabelle: typeof TVL_2026) =>
    Math.round((tabelle.find((g) => g.slug === slug)?.stufen[st - 1] ?? 0) * anteil * 100) / 100;
  const bisFebruar = bruttoAus(TVL_2026);
  const abMaerz = bruttoAus(TVL_2027);
  // Bemessung ist der Durchschnitt Juli bis September, also die Tabelle ab März.
  const prozent = jszProzent("tvl", gruppe.eg);
  const jsz = abMaerz * (prozent / 100);

  const r = useMemo(() => {
    const person = { steuerklasse: sk, kinderlos, kirche };
    return {
      spalten: [
        { titel: "Jan./Feb.", brutto: bisFebruar, n: nettoMitZv(bisFebruar, kasse, person) },
        { titel: "ab März", brutto: abMaerz, n: nettoMitZv(abMaerz, kasse, person) },
      ],
      sonder: sonderzahlungMitZv(abMaerz, jsz, kasse, person),
    };
  }, [bisFebruar, abMaerz, jsz, sk, kirche, kinderlos, kasse]);
  const minus = (n: number) => `−${formatEUR(n)}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Landmark size={14} /> +2,0 % ab 1. März 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            TV-L-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Brutto und <strong className="text-[#16181D]">Netto im öffentlichen Dienst der Länder</strong> nach
            Entgeltgruppe und Stufe, mit VBL-Abzug: für Januar und Februar, ab der Erhöhung im März und mit Jahressonderzahlung.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Eingruppierung
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="tvl-eg" className="block text-sm font-semibold text-black/70 mb-2">Entgeltgruppe</label>
                  <select id="tvl-eg" value={slug} onChange={(e) => setSlug(e.target.value)} className={feld}>
                    {TVL_2026.map((g) => <option key={g.slug} value={g.slug}>{g.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="tvl-stufe" className="block text-sm font-semibold text-black/70 mb-2">Stufe</label>
                  <select id="tvl-stufe" value={st} onChange={(e) => setStufe(Number(e.target.value))} className={feld}>
                    {belegt.map((s) => <option key={s} value={s}>Stufe {s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="tvl-tz" className="block text-sm font-semibold text-black/70 mb-2">Arbeitszeit (Vollzeit = 100 %)</label>
                <input id="tvl-tz" type="number" min={1} max={100} value={teilzeit} onChange={(e) => setTeilzeit(Number(e.target.value))} className={feld} />
              </div>
              <div>
                <label htmlFor="tvl-sk" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                <select id="tvl-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={feld}>
                  <option value={1}>I — ledig</option>
                  <option value={2}>II — alleinerziehend</option>
                  <option value={3}>III — verheiratet, Hauptverdiener</option>
                  <option value={4}>IV — verheiratet</option>
                  <option value={5}>V — verheiratet, Zweitverdiener</option>
                  <option value={6}>VI — Zweitjob</option>
                </select>
              </div>
              <div>
                <label htmlFor="tvl-zv" className="block text-sm font-semibold text-black/70 mb-2">Zusatzversorgung (Betriebsrente)</label>
                <select id="tvl-zv" value={kasse} onChange={(e) => setKasse(e.target.value as ZvKasse)} className={feld}>
                  <option value="west">VBL West, 1,81 % (NRW, Bayern, BW, Niedersachsen …)</option>
                  <option value="ost">VBL Ost, 4,25 % (Sachsen, Thüringen, Brandenburg …)</option>
                  <option value="ohne">ohne Zusatzversorgung</option>
                </select>
              </div>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Kirchensteuerpflichtig (9 %)
                </label>
                <KinderlosFeld checked={kinderlos} onChange={setKinderlos} steuerklasse={sk} />
              </div>
            </div>
          </div>

          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Landmark size={22} className="text-[#E60A1C]" /> {gruppe.label} Stufe {st}
            </h2>
            <div className="flex items-center gap-2 mb-5 text-xs text-amber-700 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" /> Netto wie ab Januar 2027 abgerechnet, Zusatzbeitrag 2,9 %. Keine Steuerberatung.
            </div>
            <div className="space-y-2.5" aria-live="polite">
              <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-xl overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/60">
                      <th scope="col" className="py-2.5 px-3 text-left">2027</th>
                      {r.spalten.map((s) => <th key={s.titel} scope="col" className="py-2.5 px-3 text-right whitespace-nowrap">{s.titel}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    {[
                      { l: teilzeit < 100 ? `Brutto, ${teilzeit} %` : "Brutto", w: (i: number) => formatEUR(r.spalten[i].brutto) },
                      { l: "Sozialabgaben", w: (i: number) => minus(r.spalten[i].n.sozialabgaben) },
                      { l: kirche ? "Steuern mit Kirche" : "Lohnsteuer, Soli", w: (i: number) => minus(r.spalten[i].n.steuer) },
                      ...(kasse === "ohne" ? [] : [{ l: "VBL-Eigenanteil", w: (i: number) => minus(r.spalten[i].n.eigenanteil) }]),
                    ].map((z) => (
                      <tr key={z.l}>
                        <th scope="row" className="py-2.5 px-3 text-left font-medium text-black/70">{z.l}</th>
                        {[0, 1].map((i) => <td key={i} className="py-2.5 px-3 text-right font-mono whitespace-nowrap">{z.w(i)}</td>)}
                      </tr>
                    ))}
                    <tr className="bg-emerald-50">
                      <th scope="row" className="py-3 px-3 text-left font-bold text-[#16181D]">Netto / Monat</th>
                      {r.spalten.map((s) => (
                        <td key={s.titel} className="py-3 px-3 text-right font-mono font-extrabold text-emerald-700 whitespace-nowrap">{formatEUR(s.n.netto)}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <Zeile label={`Jahressonderzahlung (${prozent.toLocaleString("de-DE")} %) brutto / netto`} wert={`${formatEUR(jsz)} / ${formatEUR(r.sonder.netto)}`} />
              <Zeile label="Jahresbrutto 2027 mit Sonderzahlung" wert={formatEUR(bisFebruar * 2 + abMaerz * 10 + jsz)} fett />
              <p className="text-xs text-black/60 px-1 leading-relaxed">
                Die Jahressonderzahlung kommt mit dem Novembergehalt; Bemessungsgrundlage ist der Durchschnitt Juli bis
                September, das Netto daraus ist auf wenige Euro genau. Zulagen, Zuschläge und Überstunden sind nicht enthalten.
                Hamburg und das Saarland haben eigene Zusatzversorgungskassen mit anderen Sätzen.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Zeile({ label, wert, fett }: { label: string; wert: string; fett?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-2.5">
      <span className="text-black/70 text-sm font-medium">{label}</span>
      <span className={`ml-auto font-mono text-[#16181D] whitespace-nowrap ${fett ? "text-lg font-extrabold" : "text-sm sm:text-base font-bold"}`}>{wert}</span>
    </div>
  );
}
