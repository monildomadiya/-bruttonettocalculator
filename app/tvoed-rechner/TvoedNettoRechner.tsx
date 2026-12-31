"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, Gift, Info } from "lucide-react";
import { formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { nettoMitZv, sonderzahlungMitZv, type ZvKasse } from "@/lib/zusatzversorgung";
import { TVOED_VKA_2026, JAHRESSONDERZAHLUNG_VKA_PROZENT, GUELTIG_AB } from "@/data/tvoed";
import { TVOED_SUE_2026 } from "@/data/tvoedSue";
import { TVOED_P_2026, pflegeJszProzent } from "@/data/tvoedPflege";
import KinderlosFeld from "@/components/KinderlosFeld";

/*
 * Interaktiver TVöD-Netto-Rechner. Nur Tabellen mit geprüfter Quelle:
 * TVöD VKA allgemein (data/tvoed.ts), SuE (data/tvoedSue.ts) und Pflege
 * (data/tvoedPflege.ts), alle gültig ab 1.5.2026. TVöD Bund fehlt bewusst — er hat
 * eigene Beträge und darf nicht abgeleitet werden.
 * Jahressonderzahlung VKA 85 % (auch S-Tabelle), Pflege P 5–P 8 90 %; Netto über
 * lib/zusatzversorgung. Voreinstellung ohne Zusatzversorgung: Kommunen sind
 * meist in einer ZVK mit eigenen Sätzen, die VBL-Werte gelten nur für VBL-Mitglieder.
 * Vereinfachung: Bemessung der JSZ mit dem aktuellen Monatsentgelt statt dem
 * Durchschnitt Juli bis September.
 */

type Tarif = "vka" | "sue" | "pflege";
const TARIFE: Record<Tarif, { label: string; gruppen: { slug: string; label: string; stufen: (number | null)[] }[] }> = {
  vka: { label: "TVöD VKA (allgemein, E 1 bis E 15Ü)", gruppen: TVOED_VKA_2026 },
  sue: { label: "TVöD SuE (Sozial- und Erziehungsdienst, S-Gruppen)", gruppen: TVOED_SUE_2026 },
  pflege: { label: "TVöD Pflege (P 5 bis P 16)", gruppen: TVOED_P_2026 },
};

const SK_LABEL: Record<Steuerklasse, string> = {
  1: "I — Ledig", 2: "II — Alleinerziehend", 3: "III — Verheiratet", 4: "IV — Verheiratet", 5: "V — Verheiratet", 6: "VI — Zweitjob",
};

const cls =
  "w-full bg-[#FFFFFF] border border-black/[0.12] rounded-xl px-3.5 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";

export default function TvoedNettoRechner() {
  const [tarif, setTarif] = useState<Tarif>("vka");
  const [slug, setSlug] = useState("e9b");
  const [stufe, setStufe] = useState(3);
  const [teilzeit, setTeilzeit] = useState(100);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);
  const [kasse, setKasse] = useState<ZvKasse>("ohne");

  const gruppen = TARIFE[tarif].gruppen;
  const gruppe = gruppen.find((g) => g.slug === slug) ?? gruppen[0];
  const belegte = gruppe.stufen.map((v, i) => ({ stufe: i + 1, v })).filter((x) => x.v !== null);
  const stufeEff = belegte.some((x) => x.stufe === stufe) ? stufe : belegte[0].stufe;
  const tabellenentgelt = gruppe.stufen[stufeEff - 1] ?? 0;
  const jszProzent = tarif === "pflege" ? pflegeJszProzent(Number(gruppe.slug.slice(1))) : JAHRESSONDERZAHLUNG_VKA_PROZENT;

  const r = useMemo(() => {
    const brutto = (tabellenentgelt * Math.min(100, Math.max(1, teilzeit))) / 100;
    const person = { steuerklasse: sk, kinderlos, kirche };
    const n = nettoMitZv(brutto, kasse, person);
    const jsz = (brutto * jszProzent) / 100;
    const jszNetto = sonderzahlungMitZv(brutto, jsz, kasse, person);
    return { brutto, n, jsz, jszNetto };
  }, [tabellenentgelt, teilzeit, sk, kirche, kinderlos, jszProzent, kasse]);

  return (
    <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-5 sm:p-8 shadow-sm">
      <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-1 flex items-center gap-2">
        <Calculator size={22} className="text-[#E60A1C]" /> TVöD-Rechner 2027: Netto berechnen
      </h2>
      <p className="text-sm text-black/60 mb-5">Tabellen vom {GUELTIG_AB}, die ab Januar 2027 weiter gelten. Entgeltgruppe, Stufe und Arbeitszeit wählen.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label htmlFor="tv-tarif" className="block text-sm font-semibold text-black/70 mb-1.5">Tabelle</label>
            <select
              id="tv-tarif"
              value={tarif}
              onChange={(e) => {
                const t = e.target.value as Tarif;
                setTarif(t);
                setSlug({ vka: "e9b", sue: "s8a", pflege: "p7" }[t]);
              }}
              className={cls}
            >
              {(Object.keys(TARIFE) as Tarif[]).map((t) => (
                <option key={t} value={t}>{TARIFE[t].label}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="tv-eg" className="block text-sm font-semibold text-black/70 mb-1.5">Entgeltgruppe</label>
              <select id="tv-eg" value={gruppe.slug} onChange={(e) => setSlug(e.target.value)} className={cls}>
                {gruppen.map((g) => (
                  <option key={g.slug} value={g.slug}>{g.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tv-stufe" className="block text-sm font-semibold text-black/70 mb-1.5">Stufe</label>
              <select id="tv-stufe" value={stufeEff} onChange={(e) => setStufe(Number(e.target.value))} className={cls}>
                {belegte.map((x) => (
                  <option key={x.stufe} value={x.stufe}>Stufe {x.stufe}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="tv-tz" className="block text-sm font-semibold text-black/70 mb-1.5">
              Arbeitszeit: {teilzeit} % {teilzeit < 100 ? "(Teilzeit)" : "(Vollzeit)"}
            </label>
            <input id="tv-tz" type="range" min={20} max={100} step={5} value={teilzeit} onChange={(e) => setTeilzeit(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label htmlFor="tv-sk" className="block text-sm font-semibold text-black/70 mb-1.5">Steuerklasse</label>
            <select id="tv-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={cls}>
              {([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((k) => (
                <option key={k} value={k}>{SK_LABEL[k]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tv-zv" className="block text-sm font-semibold text-black/70 mb-1.5">Zusatzversorgung (Betriebsrente)</label>
            <select id="tv-zv" value={kasse} onChange={(e) => setKasse(e.target.value as ZvKasse)} className={cls}>
              <option value="ohne">nicht abziehen (ZVK oder unbekannt)</option>
              <option value="west">VBL West, 1,81 %</option>
              <option value="ost">VBL Ost, 4,25 %</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
              <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
              Kirchensteuer (9 %)
            </label>
            <KinderlosFeld checked={kinderlos} onChange={setKinderlos} steuerklasse={sk} />
          </div>
        </div>

        <div className="space-y-3" aria-live="polite">
          <div className="rounded-2xl bg-emerald-50 border border-emerald-500/25 p-4">
            <p className="text-sm font-semibold text-black/70">
              {gruppe.label}, Stufe {stufeEff}{teilzeit < 100 ? `, ${teilzeit} %` : ""}: netto im Monat
            </p>
            <p className="text-3xl font-mono font-extrabold text-emerald-700 mt-1">{formatEUR(r.n.netto)}</p>
          </div>
          <div className="divide-y divide-black/[0.06] text-sm">
            {[
              { l: "Tabellenentgelt (Vollzeit)", v: tabellenentgelt },
              { l: "Brutto bei Ihrer Arbeitszeit", v: r.brutto },
              { l: "Lohnsteuer, Soli, Kirchensteuer", v: -r.n.steuer },
              { l: "Sozialabgaben", v: -r.n.sozialabgaben },
              ...(kasse === "ohne" ? [] : [{ l: "VBL-Eigenanteil", v: -r.n.eigenanteil }]),
            ].map((z) => (
              <div key={z.l} className="flex flex-wrap items-center justify-between gap-x-3 py-1.5">
                <span className="text-black/65">{z.l}</span>
                <span className="ml-auto font-mono tabular-nums">{z.v < 0 ? "−" : ""}{formatEUR(Math.abs(z.v))}</span>
              </div>
            ))}
          </div>
          <div className="rounded-2xl bg-[#F4F5F7] border border-black/[0.08] p-4 text-sm">
            <p className="font-bold text-[#16181D] flex items-center gap-1.5">
              <Gift size={15} className="text-[#E60A1C]" /> Jahressonderzahlung (November)
            </p>
            <p className="mt-1 text-black/70">
              {jszProzent} % = {formatEUR(r.jsz)} brutto, davon rund{" "}
              <strong className="text-[#16181D]">{formatEUR(r.jszNetto.netto)} netto</strong>. Genauer rechnet der{" "}
              <Link href="/weihnachtsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">Weihnachtsgeld-Rechner</Link>.
            </p>
          </div>
          <p className="text-xs text-black/50 flex gap-1.5">
            <Info size={13} className="flex-shrink-0 mt-0.5" />
            <span>
            {tarif === "pflege" && <><Link href="/tvoed-pflege-tabelle" className="text-[#E60A1C] font-semibold hover:underline">Mit Pflegezulage und Schichtzulage rechnen</Link>. </>}
            Ohne Zulagen und Zuschläge. {kasse === "ohne" ? "Zieht Ihr Arbeitgeber einen Eigenanteil zur Zusatzversorgung ab, ist das Netto entsprechend niedriger. " : ""}Netto wie ab Januar 2027 abgerechnet,
            Zusatzbeitrag 2,9 %. Alle Angaben ohne Gewähr.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
