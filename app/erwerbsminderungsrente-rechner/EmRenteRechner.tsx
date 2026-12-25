"use client";

import { useState } from "react";
import { Accessibility, Calculator, Info } from "lucide-react";
import { formatEUR, type Steuerjahr } from "@/lib/taxCalculator";
import { EM, emRenteRechnen } from "@/lib/emRente";
import { Hauptwert, Karte, ToolHero, Zeile, feld, pct } from "@/components/ToolKit";

export default function EmRenteRechner() {
  const [jahr, setJahr] = useState<Steuerjahr>(2027);
  const [art, setArt] = useState<"voll" | "teil">("voll");
  const [alter, setAlter] = useState(52);
  const [ep, setEp] = useState(0);
  const [brutto, setBrutto] = useState(3500);
  const [jahre, setJahre] = useState(30);
  const [kinderlos, setKinderlos] = useState(false);

  const r = emRenteRechnen({ jahr, alter, bisherigeEp: ep || undefined, bruttoMonat: brutto, beitragsjahre: jahre, art, kinderlos });
  const zb = EM.zurechnungBis[jahr];
  const zbText = `${Math.floor(zb)} Jahre ${Math.round((zb % 1) * 12)} Monate`;

  const knopf = (aktiv: boolean) =>
    `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><Accessibility size={14} /> § 43 SGB VI · Rentenbeginn 2027 &amp; 2026</>} titel="Erwerbsminderungsrente-Rechner:" akzent="brutto & netto">
        Schätzen Sie Ihre <strong className="text-[#16181D]">EM-Rente</strong> mit Zurechnungszeit bis {zbText}, Abschlag bis
        10,8 % und dem Betrag, der nach Kranken-, Pflegeversicherung und Steuer übrig bleibt.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Rentenbeginn">
                {([2027, 2026] as const).map((j) => (
                  <button key={j} type="button" role="radio" aria-checked={jahr === j} onClick={() => setJahr(j)} className={knopf(jahr === j)}>Beginn {j}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Rentenart">
                {([["voll", "volle EM-Rente"], ["teil", "teilweise EM-Rente"]] as const).map(([v, l]) => (
                  <button key={v} type="button" role="radio" aria-checked={art === v} onClick={() => setArt(v)} className={knopf(art === v)}>{l}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="em-alter" className="block text-sm font-semibold text-black/70 mb-2">Alter bei Rentenbeginn</label>
                  <input id="em-alter" type="number" inputMode="decimal" min={18} max={66} step={0.5} value={alter} onChange={(e) => setAlter(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="em-ep" className="block text-sm font-semibold text-black/70 mb-2">Entgeltpunkte bisher (optional)</label>
                  <input id="em-ep" type="number" inputMode="decimal" min={0} step={0.5} value={ep} onChange={(e) => setEp(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="em-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttogehalt / Monat</label>
                  <input id="em-brutto" type="number" inputMode="decimal" min={0} step={100} value={brutto} onChange={(e) => setBrutto(Number(e.target.value))} className={feld} disabled={ep > 0} />
                </div>
                <div>
                  <label htmlFor="em-jahre" className="block text-sm font-semibold text-black/70 mb-2">Beitragsjahre bisher</label>
                  <input id="em-jahre" type="number" inputMode="numeric" min={0} max={50} value={jahre} onChange={(e) => setJahre(Number(e.target.value))} className={feld} disabled={ep > 0} />
                </div>
              </div>
              <label className="flex items-start gap-3 text-sm text-black/75">
                <input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} className="mt-1 h-4 w-4 accent-[#E60A1C]" />
                kinderlos (Pflege-Zuschlag)
              </label>
              <p className="text-xs text-black/60 leading-relaxed">
                Die Entgeltpunkte stehen in Ihrer Renteninformation. Ohne Angabe schätzen wir sie aus Gehalt und Beitragsjahren
                (Durchschnittsentgelt {jahr}: {EM.durchschnittsentgelt[jahr].toLocaleString("de-DE")} €).
              </p>
            </div>
          </Karte>

          <Karte titel="Ihre EM-Rente" icon={<Accessibility size={22} className="text-[#E60A1C]" />} live>
            <div className="space-y-2.5">
              <Zeile label="Entgeltpunkte bisher" wert={r.epBisher.toLocaleString("de-DE", { maximumFractionDigits: 2 })} />
              <Zeile label={`+ Zurechnungszeit (${Math.round(r.zurechnungMonate)} Monate)`} wert={r.epZurechnung.toLocaleString("de-DE", { maximumFractionDigits: 2 })} />
              <Zeile label="Abschlag" wert={`− ${pct(r.abschlag * 100)}`} />
              <Zeile label="Ohne Abschlag wären es" wert={formatEUR(r.ohneAbschlag)} />
              <Hauptwert label={`${art === "voll" ? "Volle" : "Teilweise"} EM-Rente brutto / Monat`} wert={formatEUR(r.brutto)} />
              <Zeile label="Kranken- und Pflegeversicherung" wert={`− ${formatEUR(r.kvPv)}`} />
              <Zeile label={jahr === 2027 ? "Steuer (Entwurf 2027)" : "Steuer (Tarif 2026)"} wert={`− ${formatEUR(r.steuer)}`} />
              <Zeile label="EM-Rente netto / Monat" wert={formatEUR(r.netto)} />
              <div className="h-2" />
              <Zeile
                label={art === "voll" ? `Hinzuverdienst erlaubt ${jahr}` : `Hinzuverdienst mindestens ${jahr}`}
                wert={`${formatEUR(art === "voll" ? r.hinzuverdienst.voll : r.hinzuverdienst.teilMindestens)} / Jahr`}
              />
              <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
                <Info size={13} className="flex-shrink-0 mt-0.5" />
                Rentenwert {formatEUR(EM.rentenwert)} seit 1.7.2026. Schätzung mit vereinfachter Gesamtleistungsbewertung; den
                verbindlichen Betrag nennt die Rentenversicherung im Bescheid.
              </p>
            </div>
          </Karte>
        </div>
      </section>
    </div>
  );
}
