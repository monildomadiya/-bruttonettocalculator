"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Gift, Calculator, ArrowRight, Info, ChevronDown } from "lucide-react";
import {
  BBG_2026,
  SV_RECHENGROESSEN_2027_ENTWURF as BBG_2027,
  formatEUR,
  type Steuerjahr,
  type Steuerklasse,
} from "@/lib/taxCalculator";
import { MONATE, nettoEinmalzahlung } from "@/lib/einmalzahlung";
import { BONUS_FAQS as faqs } from "./faqs";

/*
 * Rechenkern: lib/einmalzahlung.ts — dieselbe Funktion wie im Weihnachtsgeld-,
 * Urlaubsgeld- und Jahressonderzahlung-Rechner.
 */

const STEUERKLASSE_INFO: Record<Steuerklasse, string> = {
  1: "Klasse I — Ledig",
  2: "Klasse II — Alleinerziehend",
  3: "Klasse III — Verheiratet (höheres Einkommen)",
  4: "Klasse IV — Verheiratet (gleiches Einkommen)",
  5: "Klasse V — Verheiratet (geringeres Einkommen)",
  6: "Klasse VI — Zweiter Job",
};

export default function BonusSteuerrechner({
  stand,
  initialJahr = 2026,
}: { stand?: { iso: string; display: string }; initialJahr?: Steuerjahr } = {}) {
  const [jahr, setJahr] = useState<Steuerjahr>(initialJahr);
  const [brutto, setBrutto] = useState(4000);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kirche, setKirche] = useState(false);
  const [kinderlos, setKinderlos] = useState(true);
  const [monat, setMonat] = useState(12);
  const [bonus, setBonus] = useState(2000);

  const r = useMemo(
    () =>
      nettoEinmalzahlung({
        jahr,
        bruttoMonat: brutto,
        einmal: bonus,
        steuerklasse,
        kirche,
        kinderlosUeber23: kinderlos,
        auszahlungsMonat: monat,
      }),
    [jahr, brutto, steuerklasse, kirche, kinderlos, monat, bonus],
  );
  const maerzklausel = monat <= 3 && r.svBasisKvPv < r.einmal;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      {/* Hero */}
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Gift size={14} />
            Bonus · Prämie · 13. Gehalt · 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Bonus-{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              Steuerrechner
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie, wie viel von Ihrem Bonus, Urlaubsgeld oder 13. Gehalt nach Steuern
            und Sozialabgaben tatsächlich übrig bleibt.
          </p>
          <p className="mt-3 text-sm sm:text-base text-black/75">
            Weihnachtsgeld berechnen? →{" "}
            <Link href="/weihnachtsgeld-rechner" className="text-[#E60A1C] font-semibold hover:underline">
              Weihnachtsgeld-Rechner 2026
            </Link>
          </p>
          {stand && (
            <p className="mt-2 text-xs sm:text-sm text-black/60 font-medium">
              Aktualisiert am <time dateTime={stand.iso}>{stand.display}</time>
            </p>
          )}
        </div>
      </section>

      {/* Calculator */}
      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" />
              Ihre Angaben
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="bs-brutto" className="block text-sm font-semibold text-black/70 mb-2">Reguläres Bruttogehalt / Monat</label>
                <input
                  id="bs-brutto"
                  type="number"
                  value={brutto}
                  onChange={(e) => setBrutto(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label htmlFor="bs-bonus" className="block text-sm font-semibold text-black/70 mb-2">Bonus / Urlaubsgeld / Sonderzahlung (brutto)</label>
                <input
                  id="bs-bonus"
                  type="number"
                  value={bonus}
                  onChange={(e) => setBonus(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bs-monat" className="block text-sm font-semibold text-black/70 mb-2">Auszahlung im</label>
                  <select
                    id="bs-monat"
                    value={monat}
                    onChange={(e) => setMonat(Number(e.target.value))}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    {MONATE.map((m, i) => (
                      <option key={m} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bs-jahr" className="block text-sm font-semibold text-black/70 mb-2">Jahr</label>
                  <select
                    id="bs-jahr"
                    value={jahr}
                    onChange={(e) => setJahr(Number(e.target.value) as Steuerjahr)}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    <option value={2027}>2027</option>
                    <option value={2026}>2026</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="bs-steuerklasse" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                  <select
                    id="bs-steuerklasse"
                    value={steuerklasse}
                    onChange={(e) => setSteuerklasse(Number(e.target.value) as Steuerklasse)}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                  >
                    {([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => (
                      <option key={sk} value={sk}>{STEUERKLASSE_INFO[sk]}</option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col justify-end gap-2 pb-1">
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                    <input type="checkbox" checked={kinderlos} onChange={(e) => setKinderlos(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                    Kinderlos ab 23
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                    <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                    Kirchensteuer (9 %)
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Gift size={22} className="text-[#E60A1C]" />
              Netto-Bonus
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" />
              Lohnsteuer nach dem amtlichen Programmablaufplan, keine Steuerberatung
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Steuer auf Bonus</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEUR(r.steuerSumme)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Sozialabgaben auf Bonus</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEUR(r.svSumme)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Effektive Abgabenlast</span>
                <span className="text-lg font-extrabold text-[#16181D]">{r.abzugsQuotePct.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %</span>
              </div>
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">Netto-Bonus (was übrig bleibt)</span>
                <span className="text-2xl font-extrabold text-emerald-600">{formatEUR(r.netto)}</span>
              </div>
            </div>
            {(maerzklausel || r.naeherung) && (
              <p className="mt-3 text-xs text-black/60 leading-relaxed">
                {maerzklausel
                  ? "Zahlungen von Januar bis März, die über der anteiligen Beitragsbemessungsgrenze liegen, werden bei den Sozialabgaben dem Vorjahr zugerechnet, wenn Sie dort schon beschäftigt waren (Märzklausel, § 23a Abs. 4 SGB IV). Das ist hier nicht eingerechnet."
                  : "Im Übergangsbereich (Midijob) gelten für Einmalzahlungen Sonderregeln; die Sozialabgaben sind hier vereinfacht."}
              </p>
            )}

            <Link
              href="/"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
            >
              Reguläres Nettogehalt berechnen
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Explainer / SEO content */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Bonus &amp; Sonderzahlungen versteuern: Warum netto so wenig übrig bleibt
          </h2>
          <p>
            Einmalzahlungen wie <strong className="text-[#16181D]">Boni</strong>,{" "}
            <strong className="text-[#16181D]">Urlaubsgeld</strong>, Prämien oder das{" "}
            <strong className="text-[#16181D]">13. Monatsgehalt</strong> gelten steuerlich als „sonstige Bezüge".
            Sie werden nicht dem laufenden Monat, sondern dem gesamten Jahreseinkommen hinzugerechnet und
            nach der Jahreslohnsteuertabelle versteuert. Weil dadurch oft ein höherer Grenzsteuersatz greift,
            fühlt sich die Abzugslast beim Bonus spürbar höher an als beim normalen Gehalt.
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Fallen auf den Bonus auch Sozialabgaben an?</h3>
          <p>
            Ja — Bonus und Urlaubsgeld sind grundsätzlich sozialversicherungspflichtig, solange die
            jeweilige <strong className="text-[#16181D]">Beitragsbemessungsgrenze</strong> noch nicht erreicht ist.
            2027 liegt sie bei {BBG_2027.kvPvBbgJahr.toLocaleString("de-DE")} € im Jahr für Kranken- und
            Pflegeversicherung (2026: {BBG_2026.kvPvJahr.toLocaleString("de-DE")} €) und bei{" "}
            {BBG_2027.rvAlvBbgJahr.toLocaleString("de-DE")} € für Renten- und Arbeitslosenversicherung (2026:{" "}
            {BBG_2026.rvAlvJahr.toLocaleString("de-DE")} €). Maßgeblich ist der Anteil bis zum Auszahlungsmonat (§ 23a
            SGB IV). Auf den Teil darüber fallen keine Beiträge mehr an — netto bleibt dann relativ mehr übrig.
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-2xl p-5">
            <p className="font-mono text-[#16181D] text-sm mb-2">So rechnet der Bonus-Steuerrechner:</p>
            <p className="text-black/60 text-sm">
              Er vergleicht Ihre Jahreslohnsteuer <strong className="text-[#16181D]">mit</strong> und{" "}
              <strong className="text-[#16181D]">ohne</strong> Sonderzahlung, so wie es der Programmablaufplan des
              Bundesfinanzministeriums für sonstige Bezüge vorgibt. Die Differenz ist die Steuer auf den Bonus.
              2027 rechnen Arbeitgeber die Lohnsteuer vorerst weiter nach dem Plan 2026; nur die
              Beitragsbemessungsgrenzen und der Pflegezuschlag für Kinderlose sind neu.
            </p>
          </div>
          <p>
            Für die Steuer ist es egal, in welchem Monat der Bonus kommt: Es zählt der Jahresarbeitslohn. Bei den
            Sozialabgaben kann der Monat eine Rolle spielen, wenn Ihr Gehalt nahe an der Beitragsbemessungsgrenze
            liegt. Wählen Sie deshalb oben den Auszahlungsmonat.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zu Bonus &amp; Sonderzahlungen
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-5 pb-20">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#E60A1C]/20 via-[#E60A1C]/10 to-transparent border border-[#E60A1C]/30 rounded-3xl p-8 sm:p-12 text-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-[#E60A1C]/20 blur-3xl pointer-events-none" />
          <div className="relative">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">
              Weitere Gehaltsrechner entdecken
            </h2>
            <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">
              Abfindungsrechner, Firmenwagenrechner, Rentenrechner &amp; mehr —
              alle kostenlos und aktuell für 2027.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/abfindungsrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Abfindungsrechner
              </Link>
              <Link href="/firmenwagenrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Firmenwagenrechner
              </Link>
              <Link href="/" className="inline-flex items-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3 rounded-xl transition-all text-sm">
                <Calculator size={16} />
                Brutto-Netto-Rechner
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
