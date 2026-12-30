"use client";

import { useMemo, useState } from "react";
import { Calculator, Info, Scale } from "lucide-react";
import { Hauptwert, Karte, Zeile, feld } from "@/components/ToolKit";
import { calculateNetto, formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { SEITENJAHR } from "@/lib/seitenjahr";
import { PFAENDUNG, pfaendbarerBetrag, pfaendungsfreibetrag } from "@/lib/pfaendung";

const knopf = (aktiv: boolean) =>
  `rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${aktiv ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-[#FFFFFF] text-[#16181D] border-black/[0.10]"}`;

export default function PfaendungsRechner() {
  const [modus, setModus] = useState<"netto" | "brutto">("netto");
  const [netto, setNetto] = useState(2500);
  const [brutto, setBrutto] = useState(3700);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [personen, setPersonen] = useState(0);

  const nettoAusBrutto = useMemo(
    () =>
      calculateNetto({
        bruttoMonat: Math.max(0, brutto), jahr: SEITENJAHR, steuerklasse: sk, verheiratet: sk >= 3 && sk <= 5,
        // Wer Unterhalt für ein Kind zahlt, zahlt keinen Kinderlosenzuschlag; ohne Unterhaltspflicht gilt er.
        kinderlosUeber23: personen === 0 && sk !== 2, kirche: false,
      }).nettoMonat,
    [brutto, sk, personen],
  );
  const lohn = Math.max(0, modus === "netto" ? netto || 0 : nettoAusBrutto);
  const pfaendbar = pfaendbarerBetrag(lohn, personen);

  return (
    <section id="rechner" className="max-w-6xl mx-auto px-5 pt-2 pb-8 sm:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Karte titel="Pfändungsrechner" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Lohn angeben als">
              {(["netto", "brutto"] as const).map((m) => (
                <button key={m} type="button" role="radio" aria-checked={modus === m} onClick={() => setModus(m)} className={knopf(modus === m)}>
                  {m === "netto" ? "Netto eingeben" : "Brutto eingeben"}
                </button>
              ))}
            </div>
            {modus === "netto" ? (
              <div>
                <label htmlFor="pf-netto" className="block text-sm font-semibold text-black/70 mb-2">Nettolohn pro Monat (€)</label>
                <input id="pf-netto" type="number" inputMode="decimal" min={0} step={10} value={netto} onChange={(e) => setNetto(Number(e.target.value))} className={feld} />
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn (€)</label>
                  <input id="pf-brutto" type="number" inputMode="decimal" min={0} step={50} value={brutto} onChange={(e) => setBrutto(Number(e.target.value))} className={feld} />
                </div>
                <div>
                  <label htmlFor="pf-sk" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                  <select id="pf-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={feld}>
                    {[1, 2, 3, 4, 5, 6].map((k) => <option key={k} value={k}>Klasse {k}</option>)}
                  </select>
                </div>
              </div>
            )}
            <div>
              <label htmlFor="pf-personen" className="block text-sm font-semibold text-black/70 mb-2">Personen, denen Sie Unterhalt zahlen</label>
              <select id="pf-personen" value={personen} onChange={(e) => setPersonen(Number(e.target.value))} className={feld}>
                {[0, 1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n === 0 ? "keine" : n === 5 ? "5 oder mehr" : n}</option>
                ))}
              </select>
            </div>
            <p className="text-xs text-black/60 leading-relaxed">
              Es zählen Ehepartner, eingetragene Lebenspartner und Kinder, denen Sie tatsächlich Unterhalt leisten. Urlaubsgeld,
              Spesen und die Hälfte der Überstundenvergütung sind unpfändbar und gehören nicht in den Nettolohn.
            </p>
          </div>
        </Karte>

        <Karte titel="Ergebnis" icon={<Scale size={22} className="text-[#E60A1C]" />} live>
          <div className="space-y-2.5">
            {modus === "brutto" && <Zeile label={`Nettolohn ${SEITENJAHR}`} wert={formatEUR(nettoAusBrutto)} />}
            <Zeile label="Pfändungsfreibetrag" wert={formatEUR(pfaendungsfreibetrag(personen))} />
            <Hauptwert label="Pfändbar pro Monat" wert={formatEUR(pfaendbar)} ton={pfaendbar > 0 ? "rot" : "gruen"} />
            <Hauptwert label="Ihnen bleiben" wert={formatEUR(lohn - pfaendbar)} />
            <p className="flex gap-2 text-xs text-black/60 px-1 leading-relaxed">
              <Info size={13} className="flex-shrink-0 mt-0.5" />
              <span>
                {pfaendbar === 0
                  ? "Von diesem Lohn darf nichts gepfändet werden."
                  : lohn > PFAENDUNG.grenzeVollPfaendbar
                    ? `Der Teil über ${formatEUR(PFAENDUNG.grenzeVollPfaendbar)} ist voll pfändbar.`
                    : "Gerechnet wie in der amtlichen Tabelle, die den Nettolohn auf volle 10 € abrundet."}{" "}
                Gilt vom {PFAENDUNG.gueltigAb} bis {PFAENDUNG.gueltigBis}. Bei Unterhaltsschulden darf mehr gepfändet werden
                (§ 850d ZPO).
              </span>
            </p>
          </div>
        </Karte>
      </div>
    </section>
  );
}
