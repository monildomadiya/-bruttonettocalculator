"use client";

import { useMemo, useState } from "react";
import { CalendarCheck, Calculator } from "lucide-react";
import { Hauptwert, Karte, Zeile, feld } from "@/components/ToolKit";
import { LAENDER, arbeitstageZwischen, tag, type Land } from "@/lib/feiertage";

/** Ab 2026: Einmalige Feiertage früherer Jahre (Berlin, 8. Mai 2025) kennt lib/feiertage.ts nicht. */
const MAX_TAGE = 3660;
const zuTag = (iso: string): number | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m && Number(m[1]) >= 2026 ? tag(Number(m[1]), Number(m[2]), Number(m[3])) : null;
};
const zahl = (n: number, d = 0) => n.toLocaleString("de-DE", { maximumFractionDigits: d });

export default function ArbeitstageRechner() {
  const [von, setVon] = useState("2027-01-01");
  const [bis, setBis] = useState("2027-12-31");
  const [land, setLand] = useState<Land>("NW");
  const [wochenstunden, setWochenstunden] = useState(40);
  const [urlaub, setUrlaub] = useState(0);

  const r = useMemo(() => {
    const a = zuTag(von), b = zuTag(bis);
    if (a === null || b === null || b < a || b - a > MAX_TAGE) return null;
    return arbeitstageZwischen(a, b, land);
  }, [von, bis, land]);
  const netto = r ? Math.max(0, r.tage - Math.max(0, urlaub || 0)) : 0;
  const label = "block text-sm font-semibold text-black/70 mb-2";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Karte titel="Zeitraum und Bundesland" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="at-von" className={label}>Von</label>
              <input id="at-von" type="date" min="2026-01-01" value={von} onChange={(e) => setVon(e.target.value)} className={feld} />
            </div>
            <div>
              <label htmlFor="at-bis" className={label}>Bis (einschließlich)</label>
              <input id="at-bis" type="date" min="2026-01-01" value={bis} onChange={(e) => setBis(e.target.value)} className={feld} />
            </div>
          </div>
          <div>
            <label htmlFor="at-land" className={label}>Bundesland</label>
            <select id="at-land" value={land} onChange={(e) => setLand(e.target.value as Land)} className={feld}>
              {LAENDER.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="at-std" className={label}>Stunden pro Woche</label>
              <input id="at-std" type="number" inputMode="decimal" min={0} max={60} value={wochenstunden}
                onChange={(e) => setWochenstunden(Number(e.target.value))} className={feld} />
            </div>
            <div>
              <label htmlFor="at-urlaub" className={label}>Urlaubstage abziehen</label>
              <input id="at-urlaub" type="number" inputMode="numeric" min={0} value={urlaub}
                onChange={(e) => setUrlaub(Number(e.target.value))} className={feld} />
            </div>
          </div>
        </div>
      </Karte>
      <Karte titel="Ergebnis" icon={<CalendarCheck size={22} className="text-[#E60A1C]" />} live>
        {r ? (
          <div className="space-y-3">
            <Hauptwert label="Arbeitstage (Montag bis Freitag)" wert={zahl(netto)} />
            <Zeile label="Arbeitsstunden" wert={`${zahl(netto * (Math.max(0, wochenstunden || 0) / 5), 1)} h`} />
            <Zeile label="Feiertage unter der Woche" wert={zahl(r.feiertageUnterDerWoche)} />
            <Zeile label="Kalendertage" wert={zahl(r.kalendertage)} />
          </div>
        ) : (
          <p className="text-sm text-black/60">
            Bitte ein gültiges Anfangs- und Enddatum ab 2026 eingeben. Das Ende darf nicht vor dem Anfang liegen, der Zeitraum höchstens zehn Jahre umfassen.
          </p>
        )}
      </Karte>
    </div>
  );
}
