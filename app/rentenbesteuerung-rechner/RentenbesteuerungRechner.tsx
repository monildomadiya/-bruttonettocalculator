"use client";

import { useState } from "react";
import { Calculator, Info, Landmark } from "lucide-react";
import { formatEUR, type Steuerjahr } from "@/lib/taxCalculator";
import { rentenbesteuerungRechnen } from "@/lib/rentenbesteuerung";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function RentenbesteuerungRechner() {
  const [jahr, setJahr] = useState<Steuerjahr>(2026);
  const [rente, setRente] = useState(1700);
  const [beginn, setBeginn] = useState(2022);
  const [erste, setErste] = useState(0);
  const [lohn, setLohn] = useState(0);
  const [weitere, setWeitere] = useState(0);
  const [verh, setVerh] = useState(false);
  const [partner, setPartner] = useState(0);
  const [kirche, setKirche] = useState(0);

  const r = rentenbesteuerungRechnen({
    jahr, bruttoRenteMonat: rente, rentenbeginn: beginn, ersteJahresrente: erste || undefined,
    arbeitslohnJahr: lohn, weitereEinkuenfteJahr: weitere, verheiratet: verh, partnerZvEJahr: partner, kirchensteuer: kirche,
  });

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;
  const zahl = (id: string, label: string, wert: number, set: (n: number) => void, step = 50) => (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-black/70 mb-2">{label}</label>
      <input id={id} type="number" inputMode="decimal" min={0} step={step} value={wert} onChange={(e) => set(Number(e.target.value))} className={feld} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Landmark size={14} /> § 22 EStG · Steuerjahr 2026 &amp; 2027</>} titel="Rentenbesteuerung-Rechner:" akzent="Steuer auf die Rente">
        Muss ich als Rentner Steuern zahlen — und wie viel? Mit <strong className="text-[#16181D]">Rentenfreibetrag</strong>,
        Besteuerungsanteil, Teilrente plus Gehalt und Splitting für Ehepaare.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Steuerjahr">
                {([2026, 2027] as const).map((j) => (
                  <button key={j} type="button" role="radio" aria-checked={jahr === j} onClick={() => setJahr(j)} className={knopf(jahr === j)}>Steuerjahr {j}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {zahl("rb-rente", "Gesetzliche Bruttorente / Monat", rente, setRente)}
                <div>
                  <label htmlFor="rb-beginn" className="block text-sm font-semibold text-black/70 mb-2">Rentenbeginn (Jahr)</label>
                  <input id="rb-beginn" type="number" inputMode="numeric" min={1990} max={2040} value={beginn} onChange={(e) => setBeginn(Number(e.target.value))} className={feld} />
                </div>
                {zahl("rb-erste", "Jahresrente im 1. vollen Rentenjahr (optional)", erste, setErste, 100)}
                {zahl("rb-lohn", "Arbeitslohn brutto / Jahr", lohn, setLohn, 500)}
                {zahl("rb-weitere", "Weitere Einkünfte / Jahr (Miete, Betriebsrente …)", weitere, setWeitere, 100)}
                <div>
                  <label htmlFor="rb-kirche" className="block text-sm font-semibold text-black/70 mb-2">Kirchensteuer</label>
                  <select id="rb-kirche" value={kirche} onChange={(e) => setKirche(Number(e.target.value))} className={feld}>
                    <option value={0}>keine</option>
                    <option value={0.08}>8 % (BY, BW)</option>
                    <option value={0.09}>9 %</option>
                  </select>
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm text-black/75">
                <input type="checkbox" checked={verh} onChange={(e) => setVerh(e.target.checked)} className="mt-1 h-4 w-4 accent-[#E60A1C]" />
                verheiratet, Zusammenveranlagung (Splitting)
              </label>
              {verh && zahl("rb-partner", "Zu versteuerndes Einkommen des Partners / Jahr", partner, setPartner, 500)}
            </div>
          </Karte>

          <Karte titel="Ihre Steuer auf die Rente" icon={<Landmark size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Jahresrente brutto" wert={formatEUR(r.jahresrente)} />
              <Zeile label={`Besteuerungsanteil (Rentenbeginn ${beginn})`} wert={pct(r.besteuerungsanteilProzent)} />
              <Zeile label="Rentenfreibetrag (steuerfrei)" wert={formatEUR(r.rentenfreibetrag)} />
              <Zeile label="Kranken- & Pflegeversicherung (absetzbar)" wert={`− ${formatEUR(r.kvPvRenteJahr)}`} />
              <Zeile label={verh ? "Zu versteuerndes Einkommen (gemeinsam)" : "Zu versteuerndes Einkommen"} wert={formatEUR(r.zvE)} />
              <Hauptwert label="Steuer im Jahr (ESt + Soli + KiSt)" wert={formatEUR(r.steuerJahr)} ton={r.steuerJahr > 0 ? "rot" : "gruen"} />
              <Zeile label="pro Monat" wert={formatEUR(r.steuerMonat)} />
              {(lohn > 0 || weitere > 0 || verh) && <Zeile label="davon wegen der Rente" wert={formatEUR(r.steuerAufRenteJahr)} />}
              <Zeile label="Steuererklärung Pflicht?" wert={r.erklaerungPflichtig ? "ja, voraussichtlich" : "nein, voraussichtlich nicht"} />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Grundfreibetrag {formatEUR(r.grundfreibetrag)}{r.istEntwurf ? " (2027 nach Regierungsentwurf)" : ""}. Ohne
                Angabe der ersten Jahresrente rechnen wir den Freibetrag aus der heutigen Rente — bei älteren Renten fällt die Steuer
                dann etwas zu niedrig aus.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
