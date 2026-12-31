"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { KG_AUSZAHLUNG_2027, KG_AUSZAHLUNG_MONATE_2027 } from "@/data/kindergeldAuszahlung";
import { WT, tag, wochentag } from "@/lib/feiertage";

/**
 * Endziffer wählen, zwölf Termine sehen. Der nächste Termin wird erst nach dem
 * Laden markiert: Das Datum des Aufrufs gehört nicht ins statische HTML.
 */
export default function EndzifferTermine() {
  const [ziffer, setZiffer] = useState(0);
  const [heute, setHeute] = useState<number | null>(null);
  useEffect(() => {
    const d = new Date();
    setHeute(tag(d.getFullYear(), d.getMonth() + 1, d.getDate()));
  }, []);

  const termine = KG_AUSZAHLUNG_2027[ziffer].tage.map((d, i) => ({ d, i, t: tag(2027, i + 1, d) }));
  const naechster = heute === null ? undefined : termine.find((x) => x.t >= heute);

  return (
    <section className="max-w-6xl mx-auto px-5 py-6">
      <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
          <CalendarCheck size={22} className="text-[#E60A1C]" /> Ihre Termine nach Endziffer
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-4">Letzte Ziffer der Kindergeldnummer wählen:</p>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-6" role="group" aria-label="Endziffer der Kindergeldnummer">
          {KG_AUSZAHLUNG_2027.map((z) => (
            <button
              key={z.endziffer}
              type="button"
              aria-pressed={z.endziffer === ziffer}
              onClick={() => setZiffer(z.endziffer)}
              className={`rounded-xl border py-3 font-mono font-bold text-lg transition-colors ${
                z.endziffer === ziffer ? "bg-[#E60A1C] border-[#E60A1C] text-white" : "bg-[#FFFFFF] border-black/[0.12] text-[#16181D] hover:border-[#E60A1C]"
              }`}
            >
              {z.endziffer}
            </button>
          ))}
        </div>
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2" aria-live="polite">
          {termine.map(({ d, i, t }) => {
            const aktiv = naechster?.i === i;
            return (
              <li key={i} className={`rounded-xl border px-4 py-3 ${aktiv ? "bg-emerald-50 border-emerald-500/40" : "bg-[#FFFFFF] border-black/[0.08]"}`}>
                <span className="block text-sm font-semibold text-black/70">{KG_AUSZAHLUNG_MONATE_2027[i]}</span>
                <span className="block font-mono font-bold text-[#16181D]">{WT[wochentag(t)]}, {d}.{i + 1}.2027</span>
                {aktiv && <span className="block text-xs font-semibold text-emerald-700">nächster Termin</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
