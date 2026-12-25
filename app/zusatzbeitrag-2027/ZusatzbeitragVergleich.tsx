"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  KASSENLISTE,
  LAENDER,
  aenderung2027,
  guenstigsteKasse,
  istWaehlbar,
  satzImJahr,
  wahlgebiet,
  type KassenSatz,
} from "@/data/kassenliste";

/*
 * Alle gesetzlichen Kassen mit Satz 2026/2027 und dem eigenen Anteil in Euro.
 * Alle Zeilen stehen im ausgelieferten HTML; Filter blenden sie nur aus.
 * Kassen, die nur Betriebsangehörigen offenstehen, bilden einen eigenen Block am
 * Ende: Sonst stünde oben eine Kasse, die fast niemand wählen kann.
 */

type SortKey = "name" | "z26" | "z27" | "diff";
type Filter = "alle" | "hoeher" | "niedriger" | "gleich" | "offen";

const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";
const eur = (n: number) => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });
const punkte = (n: number) => `${n > 0 ? "+" : "−"}${Math.abs(n).toLocaleString("de-DE", { minimumFractionDigits: 2 })}`;
const feldCls =
  "w-full bg-[#FFFFFF] border border-black/[0.15] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none";
const labelCls = "block text-sm font-semibold text-black/70 mb-2";

const passt = (k: KassenSatz, f: Filter): boolean => {
  const d = aenderung2027(k);
  if (f === "alle") return true;
  if (f === "offen") return d === null;
  return d !== null && (f === "hoeher" ? d > 0 : f === "niedriger" ? d < 0 : d === 0);
};
const FILTER: { key: Filter; label: string }[] = [
  { key: "alle", label: "Alle" },
  { key: "hoeher", label: "Erhöhen" },
  { key: "niedriger", label: "Senken" },
  { key: "gleich", label: "Unverändert" },
  { key: "offen", label: "Noch offen" },
];

export default function ZusatzbeitragVergleich({
  mitSeite,
  bbgMonat2026,
  bbgMonat2027,
}: {
  /** Slugs der Kassen mit eigener Seite /krankenkasse/<slug>. */
  mitSeite: string[];
  bbgMonat2026: number;
  bbgMonat2027: number;
}) {
  const [brutto, setBrutto] = useState("4000");
  const [land, setLand] = useState("");
  const [slug, setSlug] = useState("");
  const [suche, setSuche] = useState("");
  const [filter, setFilter] = useState<Filter>("alle");
  const [sort, setSort] = useState<{ key: SortKey; auf: boolean }>({ key: "z27", auf: true });

  const b = useMemo(() => {
    const v = parseFloat(brutto.replace(/\./g, "").replace(",", "."));
    return isNaN(v) || v < 0 ? 0 : v;
  }, [brutto]);
  const anteil = (satz: number, bbg: number) => (Math.min(b, bbg) * satz) / 200;

  const seiten = useMemo(() => new Set(mitSeite), [mitSeite]);
  const landName = LAENDER.find((l) => l.kz === land)?.name;
  const guenstigste = guenstigsteKasse(2027, land || undefined);
  const meine = KASSENLISTE.find((k) => k.slug === slug);

  const zeilen = useMemo(() => {
    const wert = (k: KassenSatz): number | string =>
      sort.key === "name" ? k.name.toLowerCase() : sort.key === "z26" ? k.z26 : sort.key === "z27" ? k.z27 ?? 99 : aenderung2027(k) ?? 99;
    const text = suche.trim().toLowerCase();
    return KASSENLISTE.filter((k) => passt(k, filter) && (!land || istWaehlbar(k, land)) && (!text || k.name.toLowerCase().includes(text))).sort((x, y) => {
      const p = wert(x), q = wert(y);
      const c = typeof p === "string" ? p.localeCompare(q as string, "de") : p - (q as number);
      return (sort.auf ? c : -c) || x.name.localeCompare(y.name, "de");
    });
  }, [filter, land, suche, sort]);
  const gruppen = [
    { titel: null, kassen: zeilen.filter((k) => k.offen !== "betrieb") },
    { titel: "Nur für Beschäftigte der Trägerunternehmen und ihre Familien", kassen: zeilen.filter((k) => k.offen === "betrieb") },
  ];

  const SortKopf = ({ k, label }: { k: SortKey; label: string }) => (
    <button
      type="button"
      onClick={() => setSort((s) => (s.key === k ? { key: k, auf: !s.auf } : { key: k, auf: true }))}
      className="inline-flex items-center gap-1 font-bold hover:text-[#E60A1C]"
      aria-label={`Nach ${label} sortieren`}
    >
      {label}
      {sort.key === k ? sort.auf ? <ArrowUp size={12} /> : <ArrowDown size={12} /> : <ArrowUpDown size={12} className="opacity-40" />}
    </button>
  );

  const alt = meine ? anteil(meine.z26, bbgMonat2026) : 0;
  const neu = meine ? anteil(satzImJahr(meine, 2027), bbgMonat2027) : 0;
  const besser = meine ? neu - anteil(satzImJahr(guenstigste, 2027), bbgMonat2027) : 0;

  return (
    <div id="vergleich" className="scroll-mt-24">
      <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-5 sm:p-7 shadow-sm mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="zb-brutto" className={labelCls}>Ihr Bruttogehalt im Monat</label>
            <input id="zb-brutto" inputMode="decimal" value={brutto} onChange={(e) => setBrutto(e.target.value)} className={feldCls} />
          </div>
          <div>
            <label htmlFor="zb-kasse" className={labelCls}>Ihre Krankenkasse</label>
            <select id="zb-kasse" value={slug} onChange={(e) => setSlug(e.target.value)} className={feldCls}>
              <option value="">Kasse wählen</option>
              {KASSENLISTE.map((k) => (
                <option key={k.slug} value={k.slug}>{k.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="zb-land" className={labelCls}>Ihr Bundesland</label>
            <select id="zb-land" value={land} onChange={(e) => setLand(e.target.value)} className={feldCls}>
              <option value="">Alle Bundesländer</option>
              {LAENDER.map((l) => (
                <option key={l.kz} value={l.kz}>{l.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div aria-live="polite">
          {meine && (
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#F4F5F7] border border-black/[0.08] p-4">
                <p className="text-sm text-black/70">
                  Ihr Anteil 2027 bei {pct(satzImJahr(meine, 2027))}
                  {meine.z27 === null ? " (Satz 2026, der neue ist noch offen)" : ""}
                </p>
                <p className="text-2xl font-mono font-extrabold text-[#16181D] mt-1">{eur(neu)} im Monat</p>
                <p className="text-sm text-black/60 mt-1">
                  {Math.abs(neu - alt) < 0.005 ? "So viel wie 2026." : `2026 waren es ${eur(alt)}, also ${eur(Math.abs(neu - alt))} ${neu > alt ? "weniger" : "mehr"}.`}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-500/25 p-4">
                <p className="text-sm text-black/70">
                  Wechsel zur {guenstigste.name} ({pct(satzImJahr(guenstigste, 2027))})
                </p>
                <p className="text-2xl font-mono font-extrabold text-emerald-700 mt-1">
                  {besser > 0.005 ? `${eur(besser)} weniger im Monat` : "kein Vorteil"}
                </p>
                <p className="text-sm text-black/60 mt-1">
                  {besser > 0.005
                    ? `${eur(besser * 12)} im Jahr, vor Steuern. Günstigste Kasse ${landName ? `in ${landName}` : "mit bundesweiter Öffnung"}.`
                    : `Günstiger ist ${landName ? `in ${landName}` : "bundesweit"} keine frei wählbare Kasse.`}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Nach Änderung filtern">
          {FILTER.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3.5 py-2 rounded-full text-sm font-bold border transition-colors ${
                filter === f.key ? "bg-[#E60A1C] text-white border-transparent" : "bg-[#FFFFFF] text-black/70 border-black/[0.12] hover:border-black/30"
              }`}
            >
              {f.label} ({KASSENLISTE.filter((k) => passt(k, f.key)).length})
            </button>
          ))}
        </div>
        <input
          type="search"
          value={suche}
          onChange={(e) => setSuche(e.target.value)}
          placeholder="Kasse suchen"
          aria-label="Kasse suchen"
          className="lg:ml-auto lg:w-56 bg-[#FFFFFF] border border-black/[0.15] rounded-xl px-4 py-2.5 text-[#16181D] focus:border-[#E60A1C] outline-none"
        />
      </div>

      <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse text-[13px] sm:text-base">
          <caption className="text-left px-3 sm:px-5 py-3 text-sm text-black/60">
            {zeilen.length} {zeilen.length === 1 ? "Kasse" : "Kassen"}
            {landName ? `, wählbar in ${landName}` : ""}. Ihr Anteil bei {eur(b)} brutto, die andere Hälfte zahlt der Arbeitgeber.
          </caption>
          <thead>
            <tr className="bg-[#F1F3F5] border-y border-black/[0.10] text-xs sm:text-sm text-black/70">
              <th scope="col" className="py-3 pl-3 pr-1 sm:px-5"><SortKopf k="name" label="Krankenkasse" /></th>
              <th scope="col" className="hidden sm:table-cell py-3 px-3 text-right"><SortKopf k="z26" label="2026" /></th>
              <th scope="col" className="py-3 px-1.5 sm:px-3 text-right"><SortKopf k="z27" label="2027" /></th>
              <th scope="col" className="hidden sm:table-cell py-3 px-3 text-right"><SortKopf k="diff" label="Änderung" /></th>
              <th scope="col" className="py-3 pl-1.5 pr-3 sm:px-5 text-right font-bold">Ihr Anteil</th>
            </tr>
          </thead>
          {gruppen.map((g) =>
            g.kassen.length === 0 ? null : (
              <tbody key={g.titel ?? "frei"} className="divide-y divide-black/[0.07]">
                {g.titel && (
                  <tr className="bg-[#F8F9FA]">
                    <th scope="colgroup" colSpan={5} className="py-2.5 px-3 sm:px-5 text-sm font-bold text-black/70">{g.titel}</th>
                  </tr>
                )}
                {g.kassen.map((k) => {
                  const d = aenderung2027(k);
                  const farbe = d === null || d === 0 ? "text-black/60" : d > 0 ? "text-rose-700" : "text-emerald-700";
                  return (
                    <tr key={k.slug} className={k.slug === slug ? "bg-amber-50" : undefined}>
                      <th scope="row" className="py-3 pl-3 pr-1 sm:px-5 font-normal hyphens-auto">
                        {seiten.has(k.slug) ? (
                          <Link href={`/krankenkasse/${k.slug}`} className="font-semibold text-[#16181D] underline decoration-black/20 underline-offset-2 hover:text-[#E60A1C]">{k.name}</Link>
                        ) : (
                          <span className="font-semibold text-[#16181D]">{k.name}</span>
                        )}
                        <span className="block text-xs text-black/55 mt-0.5">
                          {k.offen === "betrieb" ? "" : wahlgebiet(k)}
                          {k.hinweis ? `${k.offen === "betrieb" ? "" : ". "}${k.hinweis}` : ""}
                        </span>
                      </th>
                      <td className="hidden sm:table-cell py-3 px-3 text-right font-mono text-black/70 whitespace-nowrap">{pct(k.z26)}</td>
                      <td className="py-3 px-1.5 sm:px-3 text-right whitespace-nowrap">
                        {k.z27 === null ? <span className="text-black/55">offen</span> : <strong className="font-mono">{pct(k.z27)}</strong>}
                        {k.status === "geplant" && <span className="block text-xs text-black/55">geplant</span>}
                        <span className={`block sm:hidden text-xs ${farbe}`}>
                          {d === null ? `2026: ${pct(k.z26)}` : d === 0 ? "unverändert" : `${punkte(d)} Punkte`}
                        </span>
                      </td>
                      <td className={`hidden sm:table-cell py-3 px-3 text-right whitespace-nowrap ${farbe} ${d ? "font-mono font-bold" : ""}`}>
                        {d === null ? "offen" : d === 0 ? "unverändert" : punkte(d)}
                      </td>
                      <td className="py-3 pl-1.5 pr-3 sm:px-5 text-right font-mono whitespace-nowrap">{k.z27 === null ? "–" : eur(anteil(k.z27, bbgMonat2027))}</td>
                    </tr>
                  );
                })}
              </tbody>
            ),
          )}
        </table>
        {zeilen.length === 0 && <p className="px-5 py-6 text-black/60">Keine Kasse gefunden. Prüfen Sie Suche, Filter und Bundesland.</p>}
      </div>
    </div>
  );
}
