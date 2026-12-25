"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HeartPulse } from "lucide-react";
import { calculateNetto, formatEUR, type Steuerjahr, type Steuerklasse } from "@/lib/taxCalculator";
import { DURCHSCHNITT, KASSENLISTE, findKasse, guenstigsteKasse, satzImJahr } from "@/data/kassenliste";

/**
 * Netto ab Januar 2027 mit dem Zusatzbeitrag der eigenen Kasse, dazu der
 * Unterschied zu 2026, zum Durchschnitt und zur günstigsten bundesweiten Kasse.
 * Derselbe Rechner auf /brutto-netto-rechner-krankenkasse und auf jeder
 * /krankenkasse/<slug>-Seite.
 *
 * Gerechnet wird wie im Hauptrechner (Voreinstellung der Engine für 2027):
 * Lohnsteuer bis zur Steuerreform nach den Regeln 2026, Sozialabgaben 2027.
 */

const EIGENER_SATZ = "eigener-satz";
const BUND = guenstigsteKasse(2027);
const GRUPPEN = [
  { label: "Bundesweit wählbar", kassen: KASSENLISTE.filter((k) => k.offen === "bund") },
  { label: "In einzelnen Bundesländern", kassen: KASSENLISTE.filter((k) => k.offen !== "bund" && k.offen !== "betrieb") },
  { label: "Nur für Betriebsangehörige", kassen: KASSENLISTE.filter((k) => k.offen === "betrieb") },
];

const pct = (v: number) => v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
const zahl = (s: string, max: number) => {
  const v = parseFloat(s.replace(/\./g, "").replace(",", "."));
  return isNaN(v) || v < 0 ? 0 : Math.min(v, max);
};
/** "+12,00 €", "−3,50 €" oder "±0,00 €" */
const diff = (n: number) => (Math.abs(n) < 0.005 ? "±" : n > 0 ? "+" : "−") + formatEUR(Math.abs(n));
const farbe = (n: number) => (n >= 0.005 ? "text-emerald-700" : n <= -0.005 ? "text-[#E60A1C]" : "text-[#16181D]");

const feldCls =
  "w-full rounded-xl border border-black/[0.15] px-4 py-3 font-semibold text-[#16181D] bg-[#FFFFFF] focus:outline-none focus:border-[#E60A1C]";
const labelCls = "block text-sm font-semibold text-black/70 mb-2";

export default function KrankenkassenRechner({ initialSlug = "tk" }: { initialSlug?: string }) {
  const [bruttoStr, setBruttoStr] = useState("4000");
  const [slug, setSlug] = useState(initialSlug);
  const [satzStr, setSatzStr] = useState("2,9");
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kinder, setKinder] = useState(0);

  const brutto = zahl(bruttoStr, 100000);
  const kasse = findKasse(slug);
  const eigener = zahl(satzStr.replace(".", ","), 10);
  const satz27 = kasse ? satzImJahr(kasse, 2027) : eigener;
  const satz26 = kasse ? kasse.z26 : eigener;

  const r = useMemo(() => {
    const rechne = (jahr: Steuerjahr, satz: number) =>
      calculateNetto({
        bruttoMonat: brutto,
        jahr,
        steuerklasse,
        verheiratet: steuerklasse === 3 || steuerklasse === 4 || steuerklasse === 5,
        // Steuerklasse II gibt es nur mit Kind.
        kinderlosUeber23: kinder === 0 && steuerklasse !== 2,
        pvKinderUnter25: kinder,
        kirche: false,
        kvZusatzbeitrag: satz / 100,
      });
    const neu = rechne(2027, satz27);
    return {
      netto: neu.nettoMonat,
      kv: neu.sv.kranken / 12,
      pv: neu.sv.pflege / 12,
      zu2026: neu.nettoMonat - rechne(2026, satz26).nettoMonat,
      zuSchnitt: neu.nettoMonat - rechne(2027, DURCHSCHNITT[2027]).nettoMonat,
      wechsel: rechne(2027, BUND.z27!).nettoMonat - neu.nettoMonat,
      jeZehntel: (neu.nettoMonat - rechne(2027, satz27 + 0.1).nettoMonat) * 12,
    };
  }, [brutto, satz26, satz27, steuerklasse, kinder]);

  const hinweis =
    kasse?.status === "offen"
      ? `Der Satz 2027 der ${kasse.name} ist noch nicht bekannt. Gerechnet wird mit dem bisherigen Satz.`
      : kasse?.status === "geplant"
        ? `${pct(satz27)} sind für 2027 angekündigt, ein Beschluss der ${kasse.name} ist noch nicht veröffentlicht.`
        : null;

  const zeilen = [
    { label: "Krankenversicherung (Ihr Anteil)", wert: formatEUR(r.kv), cls: "text-[#16181D]" },
    { label: "Pflegeversicherung (Ihr Anteil)", wert: formatEUR(r.pv), cls: "text-[#16181D]" },
    {
      label: satz26 === satz27 ? "Netto gegenüber 2026" : `Netto gegenüber 2026 (damals ${pct(satz26)})`,
      wert: diff(r.zu2026),
      cls: farbe(r.zu2026),
    },
    { label: `Netto gegenüber dem Durchschnitt (${pct(DURCHSCHNITT[2027])})`, wert: diff(r.zuSchnitt), cls: farbe(r.zuSchnitt) },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-5 sm:p-8 shadow-sm space-y-5">
        <p className="text-lg sm:text-xl font-extrabold text-[#16181D] flex items-center gap-2">
          <HeartPulse size={20} className="text-[#E60A1C]" aria-hidden="true" /> Ihre Angaben
        </p>
        <div>
          <label htmlFor="kk-brutto" className={labelCls}>Bruttogehalt im Monat (€)</label>
          <input id="kk-brutto" inputMode="decimal" value={bruttoStr} onChange={(e) => setBruttoStr(e.target.value)} className={`${feldCls} text-lg font-mono font-bold`} />
        </div>
        <div>
          <label htmlFor="kk-kasse" className={labelCls}>Krankenkasse</label>
          <select id="kk-kasse" value={slug} onChange={(e) => setSlug(e.target.value)} className={feldCls}>
            <option value={EIGENER_SATZ}>Anderer Zusatzbeitrag</option>
            {GRUPPEN.map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.kassen.map((k) => (
                  <option key={k.slug} value={k.slug}>
                    {k.name}: {pct(satzImJahr(k, 2027))}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        {!kasse && (
          <div>
            <label htmlFor="kk-satz" className={labelCls}>Zusatzbeitrag (%)</label>
            <input id="kk-satz" inputMode="decimal" value={satzStr} onChange={(e) => setSatzStr(e.target.value)} className={`${feldCls} text-lg font-mono font-bold`} />
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="kk-sk" className={labelCls}>Steuerklasse</label>
            <select id="kk-sk" value={steuerklasse} onChange={(e) => setSteuerklasse(Number(e.target.value) as Steuerklasse)} className={feldCls}>
              {["I", "II", "III", "IV", "V", "VI"].map((n, i) => (
                <option key={n} value={i + 1}>Steuerklasse {n}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="kk-kinder" className={labelCls}>Kinder</label>
            <select id="kk-kinder" value={kinder} onChange={(e) => setKinder(Number(e.target.value))} className={feldCls}>
              <option value={0}>Keine</option>
              <option value={1}>1 Kind</option>
              <option value={2}>2 unter 25 Jahren</option>
              <option value={3}>3 unter 25 Jahren</option>
              <option value={4}>4 unter 25 Jahren</option>
              <option value={5}>5 und mehr unter 25</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-[#F4F5F7] border border-black/[0.10] rounded-3xl p-5 sm:p-8 shadow-sm" aria-live="polite">
        <div className="bg-[#16181D] text-white rounded-2xl px-5 py-4 mb-4">
          <p className="text-sm text-white/75">Ihr Netto im Monat ab Januar 2027</p>
          <p className="font-mono font-extrabold text-3xl mt-0.5">{formatEUR(r.netto)}</p>
          <p className="text-sm text-white/75 mt-0.5">
            {kasse ? kasse.name : "Eigener Satz"}, Zusatzbeitrag {pct(satz27)}
          </p>
        </div>
        <dl className="bg-[#FFFFFF] rounded-2xl border border-black/[0.08] divide-y divide-black/[0.07] text-sm sm:text-base">
          {zeilen.map((z) => (
            <div key={z.label} className="flex justify-between gap-3 px-4 py-3">
              <dt className="text-black/75">{z.label}</dt>
              <dd className={`font-mono font-bold whitespace-nowrap ${z.cls}`}>{z.wert}</dd>
            </div>
          ))}
        </dl>
        {r.wechsel >= 0.005 && (
          <p className="mt-4 rounded-2xl border border-emerald-600/25 bg-emerald-50 px-4 py-3 text-sm sm:text-base text-[#16181D]">
            Mit der {BUND.name} ({pct(BUND.z27!)}) hätten Sie <strong>{formatEUR(r.wechsel)} im Monat</strong> mehr netto, im Jahr{" "}
            {formatEUR(r.wechsel * 12)}.{" "}
            <Link href="/zusatzbeitrag-2027" className="font-semibold text-[#E60A1C] hover:underline">Alle Kassen vergleichen</Link>
          </p>
        )}
        {hinweis && <p className="mt-3 text-sm text-black/75">{hinweis}</p>}
        <p className="mt-3 text-xs text-black/60 leading-relaxed">
          Je 0,1 Prozentpunkte Zusatzbeitrag ändert sich Ihr Netto um {formatEUR(r.jeZehntel)} im Jahr.{" "}
          {kinder === 0 && steuerklasse !== 2 ? "Kinderlose ab 23 zahlen 2027 zusätzlich 0,3 Prozentpunkte mehr für die Pflege. " : ""}
          Ohne Kirchensteuer. Lohnsteuer wie 2026, bis die Steuerreform beschlossen ist, Sozialabgaben mit den Werten 2027. Keine
          Steuerberatung.
        </p>
      </div>
    </div>
  );
}
