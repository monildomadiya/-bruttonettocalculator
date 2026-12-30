"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Receipt, Calculator, Info, ChevronDown, ArrowRight, PiggyBank } from "lucide-react";
import { formatEUR, type Steuerklasse } from "@/lib/taxCalculator";
import { berechneErstattung } from "@/lib/steuererstattung";
import { ERSTATTUNG_FAQS as faqs } from "./faqs";

const eingabe =
  "w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none";

export default function SteuerrueckerstattungRechner() {
  const [bruttoMonat, setBruttoMonat] = useState(3750);
  const [monate, setMonate] = useState(12);
  const [sk, setSk] = useState<Steuerklasse>(1);
  const [werbungskosten, setWerbungskosten] = useState(1800);
  const [sonderausgaben, setSonderausgaben] = useState(0);
  const [handwerkerlohn, setHandwerkerlohn] = useState(0);
  const [lohnersatz, setLohnersatz] = useState(0);
  const [kirche, setKirche] = useState(false);

  const r = useMemo(
    () => berechneErstattung({ bruttoMonat, monate, steuerklasse: sk, werbungskosten, sonderausgaben, handwerkerlohn, lohnersatz, kirche }),
    [bruttoMonat, monate, sk, werbungskosten, sonderausgaben, handwerkerlohn, lohnersatz, kirche],
  );
  const nachzahlung = r.gesamt < -0.5;
  const nurKosten = sk >= 5;

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Receipt size={14} /> Steuererklärung · Erstattung · 2026
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Steuerrückerstattung{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">Rechner</span>
            <span className="block text-xl sm:text-3xl lg:text-4xl font-bold text-black/75 mt-2">Lohnt sich die Steuererklärung?</span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wie viel Steuer bekomme ich zurück? Schätzen Sie Ihre mögliche{" "}
            <strong className="text-[#16181D]">Steuererstattung</strong> für 2026, auch wenn Sie nur einen Teil des Jahres gearbeitet haben:
            im Durchschnitt sind es <strong className="text-[#16181D]">1.240 €</strong>.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="se-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttolohn pro Monat (€)</label>
                  <input id="se-brutto" type="number" inputMode="decimal" min={0} value={bruttoMonat} onChange={(e) => setBruttoMonat(Number(e.target.value))} className={eingabe} />
                </div>
                <div>
                  <label htmlFor="se-monate" className="block text-sm font-semibold text-black/70 mb-2">Monate gearbeitet 2026</label>
                  <select id="se-monate" value={nurKosten ? 12 : monate} disabled={nurKosten} onChange={(e) => setMonate(Number(e.target.value))} className={`${eingabe} disabled:opacity-60`}>
                    {Array.from({ length: 12 }, (_, i) => 12 - i).map((m) => (
                      <option key={m} value={m}>{m === 12 ? "12 (ganzes Jahr)" : m}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="se-sk" className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                <select id="se-sk" value={sk} onChange={(e) => setSk(Number(e.target.value) as Steuerklasse)} className={eingabe}>
                  <option value={1}>I — Alleinstehend</option>
                  <option value={2}>II — Alleinerziehend</option>
                  <option value={3}>III — Verheiratet, Partner ohne Einkommen</option>
                  <option value={4}>IV — Verheiratet (gleiches Einkommen)</option>
                  <option value={5}>V — Verheiratet (geringeres Einkommen)</option>
                  <option value={6}>VI — Zweitjob</option>
                </select>
              </div>
              <div>
                <label htmlFor="se-wk" className="block text-sm font-semibold text-black/70 mb-2">Werbungskosten gesamt (€)</label>
                <input id="se-wk" type="number" inputMode="decimal" min={0} value={werbungskosten} onChange={(e) => setWerbungskosten(Number(e.target.value))} className={eingabe} />
                <p className="text-xs text-black/60 mt-1">
                  Fahrtkosten (<Link href="/pendlerpauschale-rechner" className="text-[#E60A1C] font-semibold hover:underline">Pendlerpauschale</Link>),
                  Arbeitsmittel, Homeoffice, Fortbildung. Nur der Teil über 1.230 € wirkt zusätzlich.
                </p>
              </div>
              <div>
                <label htmlFor="se-sa" className="block text-sm font-semibold text-black/70 mb-2">Sonderausgaben &amp; Sonstiges (€)</label>
                <input id="se-sa" type="number" inputMode="decimal" min={0} value={sonderausgaben} onChange={(e) => setSonderausgaben(Number(e.target.value))} className={eingabe} />
                <p className="text-xs text-black/60 mt-1">Spenden, Riester, außergewöhnliche Belastungen (über den Pauschalen)</p>
              </div>
              <div>
                <label htmlFor="se-hw" className="block text-sm font-semibold text-black/70 mb-2">Arbeitslohn der Handwerker (€)</label>
                <input id="se-hw" type="number" inputMode="decimal" min={0} value={handwerkerlohn} onChange={(e) => setHandwerkerlohn(Number(e.target.value))} className={eingabe} />
                <p className="text-xs text-black/60 mt-1">Ohne Material, per Überweisung bezahlt: 20 % gehen direkt von der Steuer ab, höchstens 1.200 €.</p>
              </div>
              {!nurKosten && (
                <div>
                  <label htmlFor="se-le" className="block text-sm font-semibold text-black/70 mb-2">Elterngeld, Arbeitslosengeld, Krankengeld 2026 (€)</label>
                  <input id="se-le" type="number" inputMode="decimal" min={0} value={lohnersatz} onChange={(e) => setLohnersatz(Number(e.target.value))} className={eingabe} />
                  <p className="text-xs text-black/60 mt-1">Steuerfrei, erhöht aber den Steuersatz (Progressionsvorbehalt).</p>
                </div>
              )}
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input type="checkbox" checked={kirche} onChange={(e) => setKirche(e.target.checked)}
                  className="w-5 h-5 accent-[#E60A1C]" />
                <span className="text-sm font-semibold text-black/70">Kirchensteuerpflichtig (9 %)</span>
              </label>
            </div>
          </div>

          {/* Result */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <PiggyBank size={22} className="text-[#E60A1C]" /> Ihre geschätzte Erstattung
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" /> Vereinfachte Schätzung — keine Steuerberatung
            </div>
            <div className={`border rounded-2xl px-6 py-6 text-center mb-4 ${nachzahlung ? "bg-[#E60A1C]/[0.06] border-[#E60A1C]/25" : "bg-emerald-50 border-emerald-500/25"}`} aria-live="polite">
              <div className="text-sm font-semibold text-black/60 mb-1">{nachzahlung ? "Voraussichtliche Nachzahlung" : "Mögliche Steuerrückerstattung"}</div>
              <div className={`text-4xl sm:text-5xl font-mono font-extrabold ${nachzahlung ? "text-[#E60A1C]" : "text-emerald-600"}`}>{formatEUR(Math.abs(r.gesamt))}</div>
              <div className="text-xs text-black/60 mt-2">
                {nurKosten
                  ? "Nur die Wirkung Ihrer Kosten: In Klasse V und VI entscheidet der Lohn des Partners bzw. des Hauptjobs mit, eine Steuererklärung ist hier Pflicht."
                  : monate < 12
                    ? `davon ${formatEUR(r.ausFehlendenMonaten)}, weil Sie nur ${monate === 1 ? "einen Monat" : `${monate} Monate`} gearbeitet haben`
                    : nachzahlung
                      ? "weil Lohnersatzleistungen den Steuersatz auf Ihren Lohn erhöhen"
                      : `aus ${formatEUR(r.zusatz)} zusätzlich absetzbaren Kosten`}
              </div>
            </div>
            <div className="space-y-3">
              {!nurKosten && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                    <span className="text-black/70 text-sm font-medium">Einbehaltene Lohnsteuer (mit Soli, Kirchensteuer)</span>
                    <span className="text-base font-mono font-extrabold text-[#16181D] ml-auto">{formatEUR(r.einbehalten)}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                    <span className="text-black/70 text-sm font-medium">Tatsächlich fällige Steuer</span>
                    <span className="text-base font-mono font-extrabold text-[#16181D] ml-auto">{formatEUR(r.festgesetzt)}</span>
                  </div>
                </>
              )}
              <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Differenz Einkommensteuer</span>
                <span className="text-base font-mono font-extrabold text-[#16181D] ml-auto">{formatEUR(r.est)}</span>
              </div>
              {Math.abs(r.soli) > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Differenz Solidaritätszuschlag</span>
                <span className="text-base font-mono font-extrabold text-[#16181D] ml-auto">{formatEUR(r.soli)}</span>
              </div>
              )}
              {kirche && (
              <div className="flex flex-wrap items-center justify-between gap-x-3 bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-3.5">
                <span className="text-black/70 text-sm font-medium">Differenz Kirchensteuer</span>
                <span className="text-base font-mono font-extrabold text-[#16181D] ml-auto">{formatEUR(r.kirchensteuer)}</span>
              </div>
              )}
            </div>
            {lohnersatz > 410 && !nurKosten && (
              <p className="mt-3 text-xs text-black/60 leading-relaxed">Bei mehr als 410 € Lohnersatzleistungen im Jahr müssen Sie eine Steuererklärung abgeben (§ 46 Abs. 2 Nr. 1 EStG).</p>
            )}
            <Link href="/gehaltsrechner" className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm">
              Netto-Gehalt berechnen <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">Steuererklärung 2026: So holen Sie Ihre Erstattung</h2>
          <p>
            Die meisten Arbeitnehmer bekommen mit der <strong className="text-[#16181D]">Steuererklärung</strong> Geld
            zurück, im Schnitt <strong className="text-[#16181D]">1.240 €</strong> (<a href="https://www.destatis.de/DE/Themen/Staat/Steuern/Lohnsteuer-Einkommensteuer/im-fokus-steuererklaerung.html" className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">Statistisches Bundesamt</a>, Steuerjahr 2022). Der
            Grund: Ihr Arbeitgeber zieht die Lohnsteuer nur mit dem pauschalen Arbeitnehmer-Pauschbetrag von
            <strong className="text-[#16181D]"> 1.230 €</strong> ab. Alles, was Sie darüber hinaus an
            <strong className="text-[#16181D]"> Werbungskosten</strong> und <strong className="text-[#16181D]">Sonderausgaben</strong>
            nachweisen, senkt Ihr zu versteuerndes Einkommen — und die zu viel gezahlte Steuer wird erstattet.
          </p>
          <p>
            Wie hoch die Erstattung ausfällt, hängt von Ihrem persönlichen{" "}
            <Link href="/lohnsteuerrechner" className="text-[#E60A1C] font-semibold hover:underline">Grenzsteuersatz</Link> ab:
            Bei 30 % Grenzsteuersatz bringen 1.000 € zusätzliche Werbungskosten rund 300 € zurück. Typische Posten sind
            die <Link href="/pendlerpauschale-rechner" className="text-[#E60A1C] font-semibold hover:underline">Pendlerpauschale</Link>,
            Arbeitsmittel, die Homeoffice-Pauschale (6 €/Tag, max. 1.260 €), Fortbildungen und Bewerbungskosten.
          </p>
          <p>
            <strong className="text-[#16181D]">Fristen:</strong> Die Pflicht-Steuererklärung für 2026 ist bis zum
            2. August 2027 abzugeben, mit Steuerberater oder Lohnsteuerhilfeverein bis zum 29. Februar 2028. Eine
            freiwillige Erklärung lohnt sich fast immer und ist bis zu 4 Jahre rückwirkend möglich. Prüfen Sie auch
            einen <Link href="/steuerklassenwechsel-rechner" className="text-[#E60A1C] font-semibold hover:underline">Steuerklassenwechsel</Link>,
            wenn Sie verheiratet sind.
          </p>
        </div>
      </section>

      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">Häufige Fragen zur Steuerrückerstattung</h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group bg-[#F4F5F7] border border-black/[0.08] rounded-2xl overflow-hidden">
              <summary className="flex items-center justify-between px-6 py-5 cursor-pointer list-none hover:bg-black/[0.04] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronDown size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-6 pb-5 pt-1 text-black/65 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">{faq.a}</div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
