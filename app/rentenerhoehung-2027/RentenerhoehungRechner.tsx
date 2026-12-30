"use client";

import { useState } from "react";
import { Calculator, TrendingUp } from "lucide-react";
import { Hauptwert, Karte, ToolHero, Zeile, feld } from "@/components/ToolKit";
import { PROGNOSE_PROZENT, rentenerhoehungRechnen } from "@/lib/rentenerhoehung";
import { formatEUR } from "@/lib/taxCalculator";

const label = "block text-sm font-semibold text-black/70 mb-2";
/** Liest auch „1.234,56“ und „1.500“: Punkte vor drei Ziffern sind Tausenderpunkte. */
const zahl = (s: string) => Number(s.trim().replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")) || 0;
const komma = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 2 });

export default function RentenerhoehungRechner() {
  const [rente, setRente] = useState("1500");
  const [prozent, setProzent] = useState(komma(PROGNOSE_PROZENT));
  const [beginn, setBeginn] = useState(2018);
  const [zusatz, setZusatz] = useState("2,9");
  const [kinderlos, setKinderlos] = useState(false);
  const [kirche, setKirche] = useState(false);

  const brutto = Math.min(10000, Math.max(0, zahl(rente)));
  const p = Math.min(20, Math.max(0, zahl(prozent)));
  const r = rentenerhoehungRechnen({
    bruttoRenteMonat: brutto,
    prozent: p,
    rentenbeginn: beginn,
    kinderlos,
    zusatzbeitrag: Math.min(10, Math.max(0, zahl(zusatz))) / 100,
    kirchensteuer: kirche ? 0.09 : 0,
  });

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><TrendingUp size={14} /> Prognose: +{komma(PROGNOSE_PROZENT)} %</>} titel="Rentenerhöhung" akzent="2027">
        Wie viel mehr Rente gibt es <strong className="text-[#16181D]">ab 1. Juli 2027</strong>? Rente eingeben und sehen, was
        brutto dazukommt und was nach Krankenkasse, Pflege und Steuer übrig bleibt.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-4 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div>
                <label htmlFor="re-rente" className={label}>Bruttorente im Monat (€)</label>
                <input id="re-rente" type="text" inputMode="decimal" value={rente} onChange={(e) => setRente(e.target.value)} className={feld} />
              </div>
              <div>
                <label htmlFor="re-prozent" className={label}>Erhöhung in Prozent</label>
                <input id="re-prozent" type="text" inputMode="decimal" value={prozent} onChange={(e) => setProzent(e.target.value)} className={feld} />
                <p className="text-xs text-black/55 mt-1.5">Voreingestellt ist die Prognose der Bundesregierung. Festgelegt wird der Wert im Frühjahr 2027.</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="re-beginn" className={label}>Rentenbeginn</label>
                  <select id="re-beginn" value={beginn} onChange={(e) => setBeginn(Number(e.target.value))} className={feld}>
                    <option value={2005}>2005 oder früher</option>
                    {Array.from({ length: 22 }, (_, i) => 2006 + i).reverse().map((j) => <option key={j} value={j}>{j}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="re-zusatz" className={label}>Zusatzbeitrag (%)</label>
                  <input id="re-zusatz" type="text" inputMode="decimal" value={zusatz} onChange={(e) => setZusatz(e.target.value)} className={feld} />
                </div>
              </div>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Kinderlos (Pflegebeitrag 4,5 statt 3,6 %)
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Kirchensteuerpflichtig (9 %)
                </label>
              </div>
            </div>
          </Karte>

          <Karte titel="Ab Juli 2027" icon={<TrendingUp size={22} className="text-[#E60A1C]" />} live>
            {brutto > 0 ? (
              <div className="space-y-2.5">
                <Hauptwert label="Mehr netto im Monat" wert={`+${formatEUR(r.plusNetto)}`} />
                <Zeile label="Mehr brutto im Monat" wert={`+${formatEUR(r.plusBrutto)}`} />
                <Zeile label="Neue Bruttorente" wert={formatEUR(r.nachher.brutto)} />
                <Zeile label="Neue Nettorente" wert={formatEUR(r.nachher.netto)} />
                <Zeile label="Nettorente bisher" wert={formatEUR(r.vorher.netto)} />
                <Zeile label="Davon mehr Kranken- und Pflegebeitrag" wert={`−${formatEUR(r.plusKvPv)}`} />
                <Zeile label="Davon mehr Einkommensteuer" wert={`−${formatEUR(r.plusSteuer)}`} />
                <Zeile label="Plus brutto von Juli bis Dezember 2027" wert={formatEUR(r.plus2027Brutto)} />
                <p className="text-xs text-black/60 px-1 leading-relaxed">
                  Gesetzlich krankenversichert (KVdR), keine weiteren Einkünfte. Die Steuer wird nicht von der Rente einbehalten,
                  sondern über die Steuererklärung fällig. Gerechnet mit dem Tarif aus dem Gesetzentwurf 2027.
                </p>
              </div>
            ) : (
              <p className="text-sm text-black/60">Geben Sie Ihre monatliche Bruttorente ein. Sie steht im letzten Rentenbescheid.</p>
            )}
          </Karte>
        </div>
      </section>
    </div>
  );
}
