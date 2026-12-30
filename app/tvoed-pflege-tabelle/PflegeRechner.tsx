"use client";

import { useMemo, useState } from "react";
import { Calculator, HeartPulse } from "lucide-react";
import KinderlosFeld from "@/components/KinderlosFeld";
import { Hauptwert, Karte, ToolHero, Zeile, feld } from "@/components/ToolKit";
import { PFLEGEZULAGE, SCHICHTZULAGE, TVOED_P_2026, WECHSELSCHICHTZULAGE, pflegeJszProzent } from "@/data/tvoedPflege";
import { nettoEinmalzahlung } from "@/lib/einmalzahlung";
import { SEITENJAHR } from "@/lib/seitenjahr";
import { calculateNetto, formatEUR, type Steuerklasse } from "@/lib/taxCalculator";

const label = "block text-sm font-semibold text-black/70 mb-2";
const SCHICHT = { keine: 0, schicht: SCHICHTZULAGE, wechsel: WECHSELSCHICHTZULAGE } as const;

export default function PflegeRechner() {
  const [slug, setSlug] = useState("p7");
  const [stufe, setStufe] = useState(3);
  const [zeit, setZeit] = useState("100");
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [pflege, setPflege] = useState(true);
  const [schicht, setSchicht] = useState<keyof typeof SCHICHT>("keine");
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);

  const gruppe = TVOED_P_2026.find((g) => g.slug === slug)!;
  const belegt = gruppe.stufen.flatMap((v, i) => (v === null ? [] : [i + 1]));
  const st = belegt.includes(stufe) ? stufe : belegt[0];
  const prozent = Math.min(100, Math.max(0, Number(zeit.replace(",", ".")) || 0));
  const runden = (n: number) => Math.round(n * prozent) / 100;

  const tabelle = runden(gruppe.stufen[st - 1]!);
  const zulagen = (pflege ? runden(PFLEGEZULAGE) : 0) + runden(SCHICHT[schicht]);
  const brutto = tabelle + zulagen;
  const jszSatz = pflegeJszProzent(gruppe.nr);
  const jsz = tabelle * (jszSatz / 100);

  const r = useMemo(() => {
    const person = { jahr: SEITENJAHR, steuerklasse: sk, kinderlosUeber23: kinderlos && sk !== 2, kirche } as const;
    return {
      n: calculateNetto({ ...person, bruttoMonat: brutto, verheiratet: sk === 3 || sk === 4 || sk === 5 }),
      sonder: nettoEinmalzahlung({ ...person, bruttoMonat: brutto, einmal: jsz, auszahlungsMonat: 11 }),
    };
  }, [brutto, jsz, sk, kirche, kinderlos]);

  return (
    <div className="bg-[#F4F5F7] text-[#16181D]">
      <ToolHero badge={<><HeartPulse size={14} /> P 5 bis P 16</>} titel="TVöD Pflege Tabelle" akzent="2027">
        Was Pflegekräfte in kommunalen Kliniken und Heimen verdienen: <strong className="text-[#16181D]">brutto und netto</strong> nach
        Gruppe und Stufe, mit Pflegezulage und Schichtzulage.
      </ToolHero>

      <section className="max-w-6xl mx-auto px-5 pt-4 pb-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Karte titel="Ihre Angaben" icon={<Calculator size={22} className="text-[#E60A1C]" />}>
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="pf-eg" className={label}>Entgeltgruppe</label>
                  <select id="pf-eg" value={slug} onChange={(e) => setSlug(e.target.value)} className={feld}>
                    {TVOED_P_2026.map((g) => <option key={g.slug} value={g.slug}>{g.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pf-stufe" className={label}>Stufe</label>
                  <select id="pf-stufe" value={st} onChange={(e) => setStufe(Number(e.target.value))} className={feld}>
                    {belegt.map((s) => <option key={s} value={s}>Stufe {s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="pf-zeit" className={label}>Arbeitszeit in Prozent (Vollzeit = 100)</label>
                <input id="pf-zeit" type="text" inputMode="decimal" value={zeit} onChange={(e) => setZeit(e.target.value)} className={feld} />
              </div>
              <div>
                <label htmlFor="pf-schicht" className={label}>Schichtdienst</label>
                <select id="pf-schicht" value={schicht} onChange={(e) => setSchicht(e.target.value as keyof typeof SCHICHT)} className={feld}>
                  <option value="keine">keine Schichtzulage</option>
                  <option value="schicht">ständige Schichtarbeit ({SCHICHTZULAGE} €)</option>
                  <option value="wechsel">ständige Wechselschicht ({WECHSELSCHICHTZULAGE} €)</option>
                </select>
              </div>
              <div>
                <label htmlFor="pf-sk" className={label}>Steuerklasse</label>
                <select id="pf-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={feld}>
                  <option value={1}>I (ledig)</option>
                  <option value={2}>II (alleinerziehend)</option>
                  <option value={3}>III (verheiratet, höheres Gehalt)</option>
                  <option value={4}>IV (verheiratet)</option>
                  <option value={5}>V (verheiratet, kleineres Gehalt)</option>
                  <option value={6}>VI (Zweitjob)</option>
                </select>
              </div>
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={pflege} onChange={(e) => setPflege(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Pflegezulage ({formatEUR(PFLEGEZULAGE)} in Vollzeit)
                </label>
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Kirchensteuerpflichtig (9 %)
                </label>
                <KinderlosFeld checked={kinderlos} onChange={setKinderlos} steuerklasse={sk} />
              </div>
            </div>
          </Karte>

          <Karte titel={`${gruppe.label} Stufe ${st}`} icon={<HeartPulse size={22} className="text-[#E60A1C]" />} live>
            {prozent > 0 ? (
              <div className="space-y-2.5">
                <Hauptwert label="Netto im Monat" wert={formatEUR(r.n.nettoMonat)} />
                <Zeile label="Tabellenentgelt" wert={formatEUR(tabelle)} />
                <Zeile label="Zulagen" wert={formatEUR(zulagen)} />
                <Zeile label="Brutto im Monat" wert={formatEUR(brutto)} />
                <Zeile label="Sozialabgaben" wert={`−${formatEUR(r.n.sv.summeMonat)}`} />
                <Zeile label={kirche ? "Steuern mit Kirchensteuer" : "Lohnsteuer und Soli"} wert={`−${formatEUR(r.n.steuer.summeMonat)}`} />
                <Zeile label={`Jahressonderzahlung (${jszSatz} %) brutto`} wert={formatEUR(jsz)} />
                <Zeile label="Jahressonderzahlung netto" wert={formatEUR(r.sonder.netto)} />
                <Zeile label="Jahresbrutto mit Sonderzahlung" wert={formatEUR(brutto * 12 + jsz)} />
                <p className="text-xs text-black/60 px-1 leading-relaxed">
                  Netto wie ab Januar 2027 abgerechnet, Zusatzbeitrag 2,9 %. Zuschläge für Nacht, Sonntag und Feiertag kommen dazu.
                  Die Jahressonderzahlung ist aus dem Tabellenentgelt gerechnet.
                </p>
              </div>
            ) : (
              <p className="text-sm text-black/70">Bitte eine Arbeitszeit zwischen 1 und 100 Prozent eingeben.</p>
            )}
          </Karte>
        </div>
      </section>
    </div>
  );
}
