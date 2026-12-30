"use client";

import { useMemo, useState } from "react";
import { Calculator, Plus, Trash2, Info, Baby } from "lucide-react";
import { AT_AKTUELL, formatEURat as eur } from "@/lib/oesterreich";
import { familienbeihilfeAT, FBH_AT, type KindAT } from "@/lib/familienbeihilfeAT";

const selectCls =
  "w-full px-2.5 py-2 rounded-lg border border-black/[0.14] text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-[#E60A1C]/30";
const ALTER = Array.from({ length: 26 }, (_, i) => i);

export default function FamilienbeihilfeRechnerAT() {
  const [kinder, setKinder] = useState<KindAT[]>([{ alter: 2 }, { alter: 7 }]);
  const [mehrkind, setMehrkind] = useState(false);
  const r = useMemo(() => familienbeihilfeAT(kinder, { mehrkindzuschlag: mehrkind }), [kinder, mehrkind]);
  const set = (i: number, k: Partial<KindAT>) => setKinder((ks) => ks.map((x, j) => (j === i ? { ...x, ...k } : x)));
  const fbPlus = kinder.reduce((s, k, i) => s + (!r.proKind[i]?.anspruch ? 0 : k.alter < 18 ? AT_AKTUELL.familienbonus.unter18 : AT_AKTUELL.familienbonus.ab18), 0);

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-3 sm:px-5 -mt-6 sm:-mt-10 pb-12 relative z-10 scroll-mt-24">
      <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] gap-5 items-start">
        <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card space-y-4">
          <h2 className="font-display font-extrabold text-lg flex items-center gap-2">
            <Calculator size={18} className="text-[#E60A1C]" /> Ihre Kinder
          </h2>
          {kinder.map((k, i) => (
            <div key={i} className="border border-black/[0.08] rounded-2xl p-3 space-y-2">
              <div className="flex items-end gap-2">
                <label className="flex-1 text-xs font-semibold text-black/60">
                  Kind {i + 1}: Alter
                  <select value={k.alter} onChange={(e) => set(i, { alter: Number(e.target.value) })} className={selectCls}>
                    {ALTER.map((a) => (
                      <option key={a} value={a}>{a === 0 ? "unter 1 Jahr" : `${a} Jahre`}</option>
                    ))}
                  </select>
                </label>
                {kinder.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Kind ${i + 1} entfernen`}
                    onClick={() => setKinder((ks) => ks.filter((_, j) => j !== i))}
                    className="p-2 rounded-lg border border-black/[0.12] text-black/50 hover:text-[#E60A1C]"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {k.alter >= 18 && (
                  <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                    <input type="checkbox" checked={!!k.inAusbildung} onChange={(e) => set(i, { inAusbildung: e.target.checked })} className="w-4 h-4 accent-[#E60A1C]" />
                    in Ausbildung / Studium
                  </label>
                )}
                <label className="flex items-center gap-1.5 text-xs cursor-pointer">
                  <input type="checkbox" checked={!!k.behindert} onChange={(e) => set(i, { behindert: e.target.checked })} className="w-4 h-4 accent-[#E60A1C]" />
                  erheblich behindert
                </label>
              </div>
            </div>
          ))}
          {kinder.length < 10 && (
            <button
              type="button"
              onClick={() => setKinder((ks) => [...ks, { alter: 0 }])}
              className="w-full rounded-xl border border-dashed border-black/[0.2] py-2.5 text-sm font-bold text-black/70 flex items-center justify-center gap-1.5 hover:border-[#E60A1C] hover:text-[#E60A1C]"
            >
              <Plus size={16} /> Kind hinzufügen
            </button>
          )}
          {r.berechtigt >= 3 && (
            <label className="flex items-start gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={mehrkind} onChange={(e) => setMehrkind(e.target.checked)} className="mt-0.5 w-4 h-4 accent-[#E60A1C]" />
              <span>Familieneinkommen im Vorjahr höchstens {eur(FBH_AT.mehrkindEinkommensgrenze)} (Mehrkindzuschlag)</span>
            </label>
          )}
        </div>

        <div className="space-y-5" aria-live="polite">
          <div className="rounded-3xl p-6 sm:p-8 text-white shadow-card" style={{ background: "linear-gradient(135deg,#E60A1C,#FF2436)" }}>
            <div className="text-xs font-mono uppercase tracking-wider opacity-90 font-bold">Familienbeihilfe + Kinderabsetzbetrag</div>
            <div className="text-4xl sm:text-5xl font-display font-extrabold mt-2 tabular-nums">{eur(r.monat)}</div>
            <div className="text-sm opacity-90 mt-1">
              pro Monat · {eur(r.jahr)} im Jahr
              {r.schulstartgeld > 0 && <> (inkl. {eur(r.schulstartgeld)} Schulstartgeld im August)</>}
            </div>
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-6 shadow-card">
            <h3 className="font-display font-extrabold text-base mb-3 flex items-center gap-1.5">
              <Baby size={16} className="text-[#E60A1C]" /> Pro Kind und Monat
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm tabular-nums min-w-[480px]">
                <thead>
                  <tr className="text-left text-xs text-black/55 border-b border-black/[0.08]">
                    <th className="py-2 pr-2">Kind</th>
                    <th className="py-2 px-2 text-right">Grundbetrag</th>
                    <th className="py-2 px-2 text-right">Geschwister</th>
                    {r.proKind.some((k) => k.behinderung > 0) && <th className="py-2 px-2 text-right">Behinderung</th>}
                    <th className="py-2 px-2 text-right">KAB</th>
                    <th className="py-2 pl-2 text-right">Summe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/[0.06]">
                  {r.proKind.map((k) => (
                    <tr key={k.index} className={k.anspruch ? "" : "text-black/40"}>
                      <td className="py-2 pr-2 font-semibold">Kind {k.index} ({k.alter} J.)</td>
                      {k.anspruch ? (
                        <>
                          <td className="py-2 px-2 text-right">{eur(k.grund)}</td>
                          <td className="py-2 px-2 text-right">{k.geschwister > 0 ? `+ ${eur(k.geschwister)}` : "–"}</td>
                          {r.proKind.some((x) => x.behinderung > 0) && <td className="py-2 px-2 text-right">{k.behinderung > 0 ? `+ ${eur(k.behinderung)}` : "–"}</td>}
                          <td className="py-2 px-2 text-right">+ {eur(k.kab)}</td>
                          <td className="py-2 pl-2 text-right font-bold">{eur(k.monat)}</td>
                        </>
                      ) : (
                        <td colSpan={5} className="py-2 px-2 text-right text-xs">kein Anspruch{k.alter >= 18 && k.alter < 24 ? " (nicht in Ausbildung)" : ""}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {r.mehrkindMonat > 0 && (
              <p className="text-sm text-black/70 mt-3">
                Dazu Mehrkindzuschlag {eur(r.mehrkindMonat)} im Monat, ausgezahlt nach der Arbeitnehmerveranlagung (im Jahr enthalten).
              </p>
            )}
          </div>

          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 shadow-card text-sm text-black/70 leading-relaxed">
            <strong className="text-[#16181D]">Zusätzlich: Familienbonus Plus.</strong> Er senkt die Lohnsteuer um bis zu{" "}
            {eur(fbPlus)} im Jahr ({eur(AT_AKTUELL.familienbonus.unter18)} je Kind unter 18, {eur(AT_AKTUELL.familienbonus.ab18)} ab 18 mit
            Familienbeihilfe), wenn genug Lohnsteuer anfällt. Den Effekt aufs Gehalt zeigt der Brutto-Netto-Rechner Österreich.
          </div>

          <p className="text-[11px] text-black/45 flex items-start gap-1.5 px-1">
            <Info size={12} className="flex-shrink-0 mt-0.5" />
            Beträge laut Bundeskanzleramt, für 2025, 2026 und 2027 gleich. KAB = Kinderabsetzbetrag, wird mit der Familienbeihilfe
            ausgezahlt. Ab 18 nur in Ausbildung, bis 24 (erheblich behindert bis 25). Schulstartgeld für Kinder, die im Jahr 6 bis 15
            werden. Angaben ohne Gewähr.
          </p>
        </div>
      </div>
    </section>
  );
}
