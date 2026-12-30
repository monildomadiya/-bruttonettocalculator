"use client";

import { useEffect, useState } from "react";
import { CalendarSearch } from "lucide-react";
import { Hauptwert, Karte, Zeile, feld } from "@/components/ToolKit";
import { WT_LANG, fmt, isoWoche, tag, wochentag } from "@/lib/feiertage";

const zuTag = (iso: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m && Number(m[1]) >= 1900 ? tag(Number(m[1]), Number(m[2]), Number(m[3])) : null;
};

export default function KwRechner() {
  // Fester Startwert für das statische HTML, heutiges Datum erst im Browser.
  const [datumIso, setDatumIso] = useState("2027-01-04");
  const [heute, setHeute] = useState<string | null>(null);
  useEffect(() => {
    const d = new Date();
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    setHeute(iso);
    setDatumIso(iso);
  }, []);

  const t = zuTag(datumIso);
  const w = t === null ? null : isoWoche(t);
  const istHeute = heute !== null && heute === datumIso;

  return (
    <Karte titel="Kalenderwoche berechnen" icon={<CalendarSearch size={22} className="text-[#E60A1C]" />} live>
      <label htmlFor="kw-datum" className="block text-sm font-semibold text-black/70 mb-2">Datum</label>
      <input id="kw-datum" type="date" value={datumIso} onChange={(e) => setDatumIso(e.target.value)} className={feld} />
      {heute && !istHeute && (
        <button type="button" onClick={() => setDatumIso(heute)} className="mt-2 text-sm font-semibold text-[#E60A1C] hover:underline">
          Heute einsetzen
        </button>
      )}
      <div className="mt-5 space-y-3">
        {w && t !== null ? (
          <>
            <Hauptwert label={istHeute ? "Aktuelle Kalenderwoche (heute)" : "Kalenderwoche"} wert={`KW ${w.nummer} / ${w.jahr}`} />
            <Zeile label="Wochentag" wert={WT_LANG[wochentag(t)]} />
            <Zeile label="Woche von Montag bis Sonntag" wert={`${fmt(w.montag)} – ${fmt(w.sonntag)}`} />
            <Zeile label="Gerade oder ungerade" wert={w.nummer % 2 === 0 ? "gerade Woche" : "ungerade Woche"} />
          </>
        ) : (
          <p className="text-sm text-black/60">Bitte ein vollständiges Datum eingeben.</p>
        )}
      </div>
    </Karte>
  );
}
