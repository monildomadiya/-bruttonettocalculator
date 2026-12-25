"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Baby, Calculator, Info, CheckCircle2, AlertTriangle } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { KIZ, kinderzuschlagBerechnen } from "@/lib/kinderzuschlag";

const inputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";
const smallInputCls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-lg px-3 py-2 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";

interface Kind {
  alter: number;
  einkommen: number;
}

export default function KinderzuschlagRechner() {
  const [allein, setAllein] = useState(false);
  const [bruttoA, setBruttoA] = useState(2400);
  const [bruttoB, setBruttoB] = useState(0);
  const [miete, setMiete] = useState(900);
  const [sonstiges, setSonstiges] = useState(0);
  const [kinder, setKinder] = useState<Kind[]>([
    { alter: 4, einkommen: 0 },
    { alter: 8, einkommen: 0 },
  ]);

  const r = useMemo(
    () =>
      kinderzuschlagBerechnen({
        alleinerziehend: allein,
        bruttoA,
        bruttoB,
        kinderAlter: kinder.map((k) => k.alter),
        kindEinkommen: kinder.map((k) => k.einkommen),
        warmmiete: miete,
        sonstiges,
      }),
    [allein, bruttoA, bruttoB, kinder, miete, sonstiges],
  );

  const setAnzahl = (n: number) =>
    setKinder((ks) => (n > ks.length ? [...ks, ...Array.from({ length: n - ks.length }, () => ({ alter: 6, einkommen: 0 }))] : ks.slice(0, n)));
  const setKind = (idx: number, patch: Partial<Kind>) => setKinder((ks) => ks.map((k, i) => (i === idx ? { ...k, ...patch } : k)));

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-24 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Baby size={14} /> § 6a BKGG · bis {KIZ.hoechstbetrag} € je Kind
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Kinderzuschlag-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">2027</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Prüfen Sie, ob Ihnen Kinderzuschlag zusteht und wie hoch er ist. Der Rechner folgt dem Rechenweg der Familienkasse:
            Mindesteinkommen, Bedarf der Eltern mit Wohnanteil, Abschmelzung um 45 %.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6">
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Familienform">
                {[
                  { v: false, l: "Elternpaar" },
                  { v: true, l: "Alleinerziehend" },
                ].map((o) => (
                  <button
                    key={o.l}
                    type="button"
                    role="radio"
                    aria-checked={allein === o.v}
                    onClick={() => setAllein(o.v)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border ${allein === o.v ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-black/70 border-black/[0.12]"}`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="kiz-a" className="block text-sm font-semibold text-black/70 mb-2">
                  {allein ? "Ihr Bruttolohn / Monat" : "Bruttolohn Elternteil 1 / Monat"}
                </label>
                <input id="kiz-a" type="number" min={0} inputMode="decimal" value={bruttoA} onChange={(e) => setBruttoA(Number(e.target.value))} className={inputCls} />
              </div>
              {!allein && (
                <div>
                  <label htmlFor="kiz-b" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn Elternteil 2 / Monat</label>
                  <input id="kiz-b" type="number" min={0} inputMode="decimal" value={bruttoB} onChange={(e) => setBruttoB(Number(e.target.value))} className={inputCls} />
                </div>
              )}
              <div>
                <label htmlFor="kiz-miete" className="block text-sm font-semibold text-black/70 mb-2">Warmmiete der Familie / Monat</label>
                <input id="kiz-miete" type="number" min={0} inputMode="decimal" value={miete} onChange={(e) => setMiete(Number(e.target.value))} className={inputCls} />
              </div>
              <div>
                <label htmlFor="kiz-n" className="block text-sm font-semibold text-black/70 mb-2">Kinder mit Kindergeld im Haushalt</label>
                <select id="kiz-n" value={kinder.length} onChange={(e) => setAnzahl(Number(e.target.value))} className={inputCls}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                {kinder.map((k, i) => (
                  <div key={i} className="grid grid-cols-[auto_1fr_1.4fr] items-end gap-2">
                    <span className="text-sm font-bold text-black/60 pb-2">Kind {i + 1}</span>
                    <label className="text-xs font-semibold text-black/60">
                      Alter
                      <input type="number" min={0} max={24} value={k.alter} onChange={(e) => setKind(i, { alter: Number(e.target.value) })} className={smallInputCls} />
                    </label>
                    <label className="text-xs font-semibold text-black/60">
                      Unterhalt / UVG €
                      <input type="number" min={0} value={k.einkommen} onChange={(e) => setKind(i, { einkommen: Number(e.target.value) })} className={smallInputCls} />
                    </label>
                  </div>
                ))}
              </div>
              <div>
                <label htmlFor="kiz-sonst" className="block text-sm font-semibold text-black/70 mb-2">
                  Anderes Einkommen der Eltern (z. B. Arbeitslosengeld, Rente) / Monat
                </label>
                <input id="kiz-sonst" type="number" min={0} inputMode="decimal" value={sonstiges} onChange={(e) => setSonstiges(Number(e.target.value))} className={inputCls} />
              </div>
            </div>
          </div>

          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-3xl p-5 sm:p-8 shadow-sm" aria-live="polite">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-4 flex items-center gap-2">
              <Baby size={22} className="text-[#E60A1C]" /> Ihr Kinderzuschlag
            </h2>
            <div className={`rounded-2xl p-5 mb-5 ${r.kiz > 0 ? "bg-emerald-50 border border-emerald-200" : "bg-black/[0.03] border border-black/[0.08]"}`}>
              <div className="text-sm font-semibold text-black/60">Kinderzuschlag pro Monat</div>
              <div className="text-4xl sm:text-5xl font-extrabold font-mono mt-1">{formatEUR(r.kiz)}</div>
              {r.kiz > 0 && (
                <div className="text-sm text-black/60 mt-2">
                  {r.jeKind.map((v, i) => `Kind ${i + 1}: ${formatEUR(v)}`).join(" · ")} · plus {formatEUR(KIZ.kindergeld)} Kindergeld je Kind
                </div>
              )}
              {!r.mindesteinkommenErreicht && (
                <p className="text-sm font-semibold text-[#E60A1C] mt-2">
                  Mindesteinkommen nicht erreicht: Es werden mindestens {formatEUR(r.mindesteinkommen)} brutto im Monat verlangt.
                </p>
              )}
            </div>

            <div className="divide-y divide-black/[0.06] text-sm">
              <Zeile label="Nettoeinkommen der Eltern" wert={formatEUR(r.nettoEltern)} />
              <Zeile label="− Erwerbstätigenfreibeträge (§ 11b SGB II)" wert={formatEUR(r.freibetraege)} />
              <Zeile label="= Angerechnetes Erwerbseinkommen" wert={formatEUR(r.erwerbAngerechnet)} fett />
              <Zeile label={`Regelbedarf${r.mehrbedarf > 0 ? " + Mehrbedarf Alleinerziehende" : ""}`} wert={formatEUR(r.regelbedarfEltern + r.mehrbedarf)} />
              <Zeile label={`+ Wohnanteil der Eltern (${Math.round(r.wohnanteil * 100)} % der Warmmiete)`} wert={formatEUR(r.wohnkostenEltern)} />
              <Zeile label="= Gesamtbedarf der Eltern" wert={formatEUR(r.bedarfEltern)} fett />
              <Zeile label="Kinderzuschlag vor Elterneinkommen" wert={formatEUR(r.gesamtVorEltern)} />
              <Zeile label="− Minderung (45 % des Einkommens über dem Bedarf)" wert={formatEUR(r.minderungEltern)} />
            </div>

            {r.kiz > 0 && !r.hinweisWohngeld && (
              <p className="mt-4 text-sm text-emerald-800 flex gap-1.5">
                <CheckCircle2 size={15} className="flex-shrink-0 mt-0.5" /> Mit Kinderzuschlag und Kindergeld ist der Bedarf Ihrer Familie gedeckt.
                Prüfen Sie zusätzlich Wohngeld, beide Leistungen lassen sich kombinieren.
              </p>
            )}
            {r.hinweisWohngeld && (
              <p className="mt-4 text-sm text-amber-800 flex gap-1.5">
                <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                Ohne Wohngeld fehlen Ihrer Familie rund {formatEUR(r.bedarfFamilie - r.einkommenFamilie)} zum Grundsicherungsbedarf. Kinderzuschlag gibt es
                trotzdem, wenn Wohngeld die Lücke schließt (oder höchstens 100 € fehlen). Rechnen Sie Ihr{" "}
                <Link href="/wohngeld-rechner" className="font-semibold underline">Wohngeld</Link> aus; reicht beides nicht, ist{" "}
                <Link href="/buergergeld-rechner" className="font-semibold underline">Grundsicherungsgeld</Link> die richtige Leistung.
              </p>
            )}
            <p className="mt-4 text-xs text-black/50 flex gap-1.5">
              <Info size={13} className="flex-shrink-0 mt-0.5" />
              Nettolohn 2026, weil die sechs Monate vor dem Antrag zählen (Elternpaar: Klasse III bzw. IV/IV, Alleinerziehende:
              Klasse II). Ohne Vermögen und ohne Wohngeld.
              Den verbindlichen Betrag setzt die Familienkasse fest. Alle Angaben ohne Gewähr.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function Zeile({ label, wert, fett }: { label: string; wert: string; fett?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className={fett ? "font-bold text-[#16181D]" : "text-black/70"}>{label}</span>
      <span className={`font-mono ${fett ? "font-bold" : ""}`}>{wert}</span>
    </div>
  );
}
