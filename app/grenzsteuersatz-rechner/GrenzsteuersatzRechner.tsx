"use client";

import { useState } from "react";
import { Calculator, Info, Percent } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { AN_PAUSCHBETRAG, grenzsteuersatzRechnen, progressionsvorbehalt, type TarifJahr } from "@/lib/grenzsteuersatz";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function GrenzsteuersatzRechner() {
  const [zvE, setZvE] = useState(45000);
  const [splitting, setSplitting] = useState(false);
  const [kirche, setKirche] = useState(0);
  const [leistungen, setLeistungen] = useState(0);
  const [ohneLohn, setOhneLohn] = useState(false);

  const jahre: TarifJahr[] = [2026, 2027];
  const r = jahre.map((j) => grenzsteuersatzRechnen(j, zvE, splitting, kirche));
  const p = jahre.map((j) => progressionsvorbehalt(j, zvE, leistungen, splitting, ohneLohn ? AN_PAUSCHBETRAG[j] : 0));

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Percent size={14} /> § 32a EStG · 2027 & 2026</>} titel="Grenzsteuersatz-Rechner:" akzent="Ihr Steuersatz">
        Wie viel Steuer auf den <strong className="text-[#16181D]">nächsten Euro</strong> fällt, wie hoch Ihr
        Durchschnittssteuersatz ist und was der <strong className="text-[#16181D]">Progressionsvorbehalt</strong> bei Elterngeld,
        Arbeitslosen- oder Krankengeld kostet. 2027 gilt vorerst der Tarif 2026 weiter, der Reformentwurf steht daneben.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div>
                <label htmlFor="gs-zve" className="block text-sm font-semibold text-black/70 mb-2">Zu versteuerndes Einkommen / Jahr</label>
                <input id="gs-zve" type="number" inputMode="decimal" min={0} step={1000} value={zvE} onChange={(e) => setZvE(Number(e.target.value))} className={feld} />
                <p className="text-xs text-black/55 mt-1.5">Steht im Steuerbescheid. Faustregel für Angestellte: Jahresbrutto minus rund 20 % Sozialabgaben minus 1.266 € Pauschbeträge.</p>
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Veranlagung">
                {([[false, "Einzelveranlagung"], [true, "Zusammen (Splitting)"]] as const).map(([w, l]) => (
                  <button key={l} type="button" role="radio" aria-checked={splitting === w} onClick={() => setSplitting(w)}
                    className={`rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${splitting === w ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`}>
                    {l}
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor="gs-kirche" className="block text-sm font-semibold text-black/70 mb-2">Kirchensteuer</label>
                <select id="gs-kirche" value={kirche} onChange={(e) => setKirche(Number(e.target.value))} className={feld}>
                  <option value={0}>keine</option>
                  <option value={0.08}>8 % (Bayern, Baden-Württemberg)</option>
                  <option value={0.09}>9 % (übrige Länder)</option>
                </select>
              </div>
              <div className="border-t border-black/[0.08] pt-5">
                <label htmlFor="gs-leist" className="block text-sm font-semibold text-black/70 mb-2">Lohnersatzleistungen im Jahr (optional)</label>
                <input id="gs-leist" type="number" inputMode="decimal" min={0} step={500} value={leistungen} onChange={(e) => setLeistungen(Number(e.target.value))} className={feld} />
                <p className="text-xs text-black/55 mt-1.5">Elterngeld, Arbeitslosengeld I, Krankengeld, Kurzarbeitergeld, Mutterschaftsgeld, Altersteilzeit-Aufstockung.</p>
                <label className="flex items-start gap-2 text-sm text-black/75 mt-3">
                  <input type="checkbox" className="mt-1" checked={ohneLohn} onChange={(e) => setOhneLohn(e.target.checked)} />
                  Kein oder sehr wenig Arbeitslohn im Jahr (Pauschbetrag mindert die Leistungen)
                </label>
              </div>
            </div>
          </Karte>

          <Karte titel="Ihr Ergebnis" icon={<Percent size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Hauptwert label="Grenzsteuersatz 2026 und 2027 (geltender Tarif)" wert={pct(r[0].grenzPct, 2)} />
              <Zeile label="Grenzbelastung mit Soli und Kirchensteuer" wert={pct(r[0].grenzbelastungPct, 2)} />
              <Zeile label="Von 100 € mehr bleiben" wert={formatEUR(r[0].bleibtVon100)} />
              <Zeile label="Durchschnittssteuersatz" wert={pct(r[0].durchschnittPct, 2)} />
              <Zeile label="Einkommensteuer im Jahr" wert={formatEUR(r[0].est)} />
              <Zeile label="Tarifzone" wert={r[0].zone} />
              <div className="h-2" />
              <Zeile label="Grenzsteuersatz mit Steuerreform 2027 (Entwurf)" wert={pct(r[1].grenzPct, 2)} />
              <Zeile label="Einkommensteuer mit Steuerreform 2027 (Entwurf)" wert={formatEUR(r[1].est)} />
              {leistungen > 0 && (
                <>
                  <div className="h-2" />
                  <Zeile label="Besonderer Steuersatz (§ 32b)" wert={pct(p[0].besondererSatzPct, 4)} />
                  <Hauptwert label="Mehrsteuer durch Progressionsvorbehalt" wert={formatEUR(p[0].mehrsteuer)} ton="rot" />
                  <Zeile label="Mehrsteuer mit Steuerreform 2027 (Entwurf)" wert={formatEUR(p[1].mehrsteuer)} />
                </>
              )}
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Der Grenzsteuersatz ist der Tarifsatz auf den nächsten Euro, ohne Soli. Die Grenzbelastung enthält den Soli: Kurz über
                der Freigrenze kommen rund 5 Punkte dazu (11,9 % von 42 %). Progressionsvorbehalt ohne Soli und Kirchensteuer.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
