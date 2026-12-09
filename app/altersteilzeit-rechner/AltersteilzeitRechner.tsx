"use client";

import { useState } from "react";
import { Calculator, Hourglass, Info } from "lucide-react";
import { formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { altersteilzeitRechnen } from "@/lib/altersteilzeit";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function AltersteilzeitRechner() {
  const [brutto, setBrutto] = useState(4500);
  const [aufstockung, setAufstockung] = useState(20);
  const [rvPct, setRvPct] = useState(80);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [kinderlos, setKinderlos] = useState(false);
  const [kirche, setKirche] = useState(false);

  const r = altersteilzeitRechnen({
    vollzeitBrutto: Math.max(0, brutto), aufstockungPct: aufstockung, rvAufstockungPct: rvPct,
    steuerklasse: sk, kirche, kinderlosUeber23: kinderlos,
  });

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Hourglass size={14} /> AltTZG · Aufstockung steuerfrei</>} titel="Altersteilzeit-Rechner:" akzent="Ihr Netto">
        Was in der Altersteilzeit <strong className="text-[#16181D]">netto</strong> bleibt: halbes Gehalt plus steuerfreie
        Aufstockung, die zusätzlichen Rentenbeiträge des Arbeitgebers und die Steuernachzahlung durch den Progressionsvorbehalt.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="atz-brutto" className="block text-sm font-semibold text-black/70 mb-2">Vollzeit-Brutto / Monat</label>
                  <input id="atz-brutto" type="number" inputMode="decimal" min={0} step={100} value={brutto} onChange={(e) => setBrutto(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="atz-sk" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                  <select id="atz-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={feld}>
                    {[1, 2, 3, 4, 5, 6].map((k) => <option key={k} value={k}>Klasse {k}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="atz-auf" className="block text-sm font-semibold text-black/70 mb-2">Aufstockung (% des Teilzeit-Brutto)</label>
                  <input id="atz-auf" type="number" inputMode="decimal" min={20} max={60} step={1} value={aufstockung} onChange={(e) => setAufstockung(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="atz-rv" className="block text-sm font-semibold text-black/70 mb-2">Zusätzliche RV-Basis (%)</label>
                  <input id="atz-rv" type="number" inputMode="decimal" min={80} max={100} step={1} value={rvPct} onChange={(e) => setRvPct(Number(e.target.value))} className={feld} />
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-black/75">
                <label className="flex items-center gap-2"><input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} /> kinderlos</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} /> Kirchensteuer</label>
              </div>
              <p className="text-xs text-black/60 leading-relaxed">
                Gesetzliches Minimum: 20 % Aufstockung und Rentenbeiträge auf 80 % des Teilzeit-Brutto (§ 3 AltTZG). Viele
                Tarifverträge — etwa im öffentlichen Dienst oder in der Metall- und Elektroindustrie — zahlen mehr; den Wert finden Sie
                in Ihrer Altersteilzeit-Vereinbarung.
              </p>
            </div>
          </Karte>

          <Karte titel="Ihr Ergebnis" icon={<Hourglass size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Netto heute (Vollzeit)" wert={formatEUR(r.nettoVollzeit)} />
              <Zeile label="Teilzeit-Brutto (Regelarbeitsentgelt)" wert={formatEUR(r.regelarbeitsentgelt)} />
              <Zeile label="Netto aus dem Teilzeit-Brutto" wert={formatEUR(r.nettoTeilzeit)} />
              <Zeile label="+ Aufstockung (steuer- und beitragsfrei)" wert={formatEUR(r.aufstockung)} />
              <Hauptwert label="Netto in Altersteilzeit" wert={formatEUR(r.nettoAltersteilzeit)} />
              <Zeile label="im Vergleich zu Vollzeit" wert={pct(r.nettoQuotePct)} />
              <div className="h-2" />
              <Zeile label="Steuernachzahlung pro Jahr (Progressionsvorbehalt)" wert={formatEUR(r.progressionNachzahlungJahr)} />
              <Zeile label="Netto / Monat nach Nachzahlung" wert={formatEUR(r.nettoAltersteilzeit - r.progressionNachzahlungJahr / 12)} />
              <Zeile label="Extra-Rentenbeitrag des Arbeitgebers / Monat" wert={formatEUR(r.rvZusatzBeitragAg)} />
              <Zeile label="Rente aus 1 Jahr: Vollzeit → Altersteilzeit" wert={`${formatEUR(r.renteJeJahrVollzeit)} → ${formatEUR(r.renteJeJahrAltersteilzeit)}`} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Die Lohnsteuer berücksichtigt den Progressionsvorbehalt nicht — die Nachzahlung kommt mit der Steuererklärung
                (Pflicht ab 410 € Aufstockung im Jahr). Rente: Monatsrente pro Jahr Beschäftigung, Rentenwert 42,52 €.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
