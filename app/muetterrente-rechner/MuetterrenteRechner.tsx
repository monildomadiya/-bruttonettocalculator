"use client";

import { useState } from "react";
import { Baby, Calculator, Info } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import { MUETTERRENTE, kindererziehungsPunkte, muetterrenteRechnen } from "@/lib/muetterrente";
import { Hauptwert, Karte, ToolHero, Zeile, feld } from "@/components/ToolKit";

export default function MuetterrenteRechner() {
  const [kinderVor, setKinderVor] = useState(2);
  const [kinderNach, setKinderNach] = useState(0);
  const [rente, setRente] = useState(1100);
  const [beginn, setBeginn] = useState(2018);
  const [kirche, setKirche] = useState(0);

  const r = muetterrenteRechnen({ kinderVor1992: kinderVor, bruttoRente: rente, rentenbeginn: beginn, kirchensteuer: kirche });
  const epAlt = kindererziehungsPunkte(kinderVor, kinderNach, false);
  const epNeu = kindererziehungsPunkte(kinderVor, kinderNach, true);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Baby size={14} /> Mütterrente III · ab 1.1.2027</>} titel="Mütterrente-Rechner 2027:" akzent="wie viel mehr Rente?">
        Für jedes <strong className="text-[#16181D]">vor 1992 geborene Kind</strong> gibt es ab 2027 einen halben
        Rentenpunkt mehr. Hier sehen Sie den Zuschlag brutto und netto, die Nachzahlung für 2027 und Ihre
        Kindererziehungs-Punkte.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mr-vor" className="block text-sm font-semibold text-black/70 mb-2">Kinder geboren vor 1992</label>
                  <input id="mr-vor" type="number" inputMode="numeric" min={0} max={15} value={kinderVor} onChange={(e) => setKinderVor(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="mr-nach" className="block text-sm font-semibold text-black/70 mb-2">Kinder ab 1992</label>
                  <input id="mr-nach" type="number" inputMode="numeric" min={0} max={15} value={kinderNach} onChange={(e) => setKinderNach(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="mr-rente" className="block text-sm font-semibold text-black/70 mb-2">Heutige Bruttorente / Monat</label>
                  <input id="mr-rente" type="number" inputMode="decimal" min={0} step={50} value={rente} onChange={(e) => setRente(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="mr-beginn" className="block text-sm font-semibold text-black/70 mb-2">Rentenbeginn (Jahr)</label>
                  <input id="mr-beginn" type="number" inputMode="numeric" min={1990} max={2040} value={beginn} onChange={(e) => setBeginn(Number(e.target.value))} className={feld} />
                </div>
                <div className="col-span-2">
                  <label htmlFor="mr-kirche" className="block text-sm font-semibold text-black/70 mb-2">Kirchensteuer</label>
                  <select id="mr-kirche" value={kirche} onChange={(e) => setKirche(Number(e.target.value))} className={feld}>
                    <option value={0}>keine</option>
                    <option value={0.08}>8 % (Bayern, Baden-Württemberg)</option>
                    <option value={0.09}>9 % (übrige Länder)</option>
                  </select>
                </div>
              </div>
              <p className="text-xs text-black/60 leading-relaxed">
                Zählen Sie nur Kinder, für die Ihnen die Erziehungszeit zugeordnet ist — in der Regel der Mutter. Wer noch keine
                Rente bezieht, trägt 0 € ein: Der Zuschlag wird dann bei Rentenbeginn automatisch eingerechnet.
              </p>
            </div>
          </Karte>

          <Karte titel="Ihr Ergebnis" icon={<Baby size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Zusätzliche Rentenpunkte" wert={r.plusEp.toLocaleString("de-DE", { maximumFractionDigits: 1 })} />
              <Hauptwert label="Mehr Rente brutto / Monat" wert={formatEUR(r.plusBrutto)} />
              {rente > 0 && (
                <>
                  <Zeile label="davon Kranken- und Pflegeversicherung" wert={`− ${formatEUR(r.abzuegeKvPv)}`} />
                  <Zeile label="davon Steuer (Tarif 2027)" wert={`− ${formatEUR(r.abzuegeSteuer)}`} />
                  <Zeile label="Mehr Rente netto / Monat" wert={formatEUR(r.plusNetto)} />
                </>
              )}
              <div className="h-2" />
              <Zeile label="Nachzahlung für 2027 (brutto, mindestens)" wert={formatEUR(r.nachzahlung2027Brutto)} />
              {rente > 0 && <Zeile label="Nachzahlung netto, ungefähr" wert={formatEUR(r.nachzahlung2027Netto)} />}
              <Zeile label="Kindererziehungs-Punkte bisher → ab 2027" wert={`${epAlt.toLocaleString("de-DE")} → ${epNeu.toLocaleString("de-DE")}`} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Rentenwert {formatEUR(MUETTERRENTE.rentenwert)} ({MUETTERRENTE.rentenwertGueltig}). Anspruch ab {MUETTERRENTE.anspruchAb}, Auszahlung{" "}
                {MUETTERRENTE.auszahlung}. Steigt der Rentenwert zum 1.7.2027, fällt die Nachzahlung entsprechend höher aus.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
