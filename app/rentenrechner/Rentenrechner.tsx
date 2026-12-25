"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PiggyBank, Calculator, ArrowRight, Info, ChevronDown } from "lucide-react";
import { SV_RECHENGROESSEN_2027_ENTWURF as SV_2027 } from "@/lib/taxCalculator";
import { DURCHSCHNITTSENTGELT_2027 } from "@/lib/dienstrad";
import { AKTUELLER_RENTENWERT_2026 } from "@/lib/renteNetto";
import { rentenFaqs, RV_ANTEIL_AN } from "./rentenFaqs";

function formatEuro(value: number): string {
  return value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

function formatPunkte(value: number, stellen: number): string {
  return value.toLocaleString("de-DE", { minimumFractionDigits: stellen, maximumFractionDigits: stellen });
}

export default function Rentenrechner() {
  const [brutto, setBrutto] = useState(4000);
  const [beitragsjahre, setBeitragsjahre] = useState(35);
  const [vorhandenePunkte, setVorhandenePunkte] = useState(0);
  // Vorläufiges Durchschnittsentgelt 2027 (SV-Rechengrößen-Verordnung 2027) und
  // aktueller Rentenwert seit 1.7.2026. Der neue Rentenwert gilt ab 1.7.2027.
  const [durchschnittsentgelt, setDurchschnittsentgelt] = useState(DURCHSCHNITTSENTGELT_2027);
  const [rentenwert, setRentenwert] = useState(AKTUELLER_RENTENWERT_2026);

  const result = useMemo(() => {
    const beitragspflichtig = Math.min(Math.max(0, brutto), SV_2027.rvAlvBbgMonat);
    const entgeltpunkteProJahr = durchschnittsentgelt > 0 ? (beitragspflichtig * 12) / durchschnittsentgelt : 0;
    const gesamtRentenpunkte = Math.max(0, vorhandenePunkte) + entgeltpunkteProJahr * Math.max(0, beitragsjahre);
    return {
      gedeckelt: brutto > SV_2027.rvAlvBbgMonat,
      rentenbeitragMonat: Math.round(beitragspflichtig * RV_ANTEIL_AN * 100) / 100,
      entgeltpunkteProJahr,
      renteJeJahr: entgeltpunkteProJahr * rentenwert,
      gesamtRentenpunkte,
      bruttoRenteMonat: gesamtRentenpunkte * rentenwert,
    };
  }, [brutto, beitragsjahre, vorhandenePunkte, durchschnittsentgelt, rentenwert]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      {/* Hero */}
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <PiggyBank size={14} />
            Gesetzliche Rente · Werte 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Rentenrechner 2027:{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              Rente aus dem Bruttogehalt
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Der Rechner zeigt, was Sie jeden Monat in die Rentenversicherung einzahlen, wie viele Rentenpunkte Ihr Gehalt
            bringt und welche gesetzliche Rente daraus wird.
          </p>
        </div>
      </section>

      {/* Calculator */}
      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" />
              Ihr Gehalt
            </h2>

            <div className="space-y-5">
              <div>
                <label htmlFor="rr-brutto" className="block text-sm font-semibold text-black/70 mb-2">Bruttogehalt im Monat (€)</label>
                <input
                  id="rr-brutto"
                  type="number"
                  inputMode="decimal"
                  value={brutto}
                  onChange={(e) => setBrutto(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label htmlFor="rr-jahre" className="block text-sm font-semibold text-black/70 mb-2">Jahre mit diesem Gehalt</label>
                <input
                  id="rr-jahre"
                  type="number"
                  inputMode="numeric"
                  value={beitragsjahre}
                  onChange={(e) => setBeitragsjahre(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label htmlFor="rr-punkte" className="block text-sm font-semibold text-black/70 mb-2">Schon gesammelte Rentenpunkte</label>
                <input
                  id="rr-punkte"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={vorhandenePunkte}
                  onChange={(e) => setVorhandenePunkte(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
                <p className="mt-1.5 text-xs text-black/50">Steht in Ihrer Renteninformation. Lassen Sie 0 stehen, wenn Sie das ganze Berufsleben schätzen.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="rr-durchschnitt" className="block text-xs font-semibold text-black/50 mb-2">Durchschnittsentgelt 2027 (Jahr)</label>
                  <input
                    id="rr-durchschnitt"
                    type="number"
                    value={durchschnittsentgelt}
                    onChange={(e) => setDurchschnittsentgelt(Number(e.target.value))}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-3 py-2.5 text-[#16181D] font-semibold text-sm focus:border-[#E60A1C] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="rr-rentenwert" className="block text-xs font-semibold text-black/50 mb-2">Aktueller Rentenwert (€)</label>
                  <input
                    id="rr-rentenwert"
                    type="number"
                    step="0.01"
                    value={rentenwert}
                    onChange={(e) => setRentenwert(Number(e.target.value))}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-3 py-2.5 text-[#16181D] font-semibold text-sm focus:border-[#E60A1C] outline-none"
                  />
                </div>
              </div>
              <p className="text-xs text-black/50 leading-relaxed">
                Beide Werte sind mit den amtlichen Zahlen vorbelegt: vorläufiges Durchschnittsentgelt 2027 und Rentenwert seit
                1. Juli 2026. Verbindlich ist Ihre Renteninformation.
              </p>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <PiggyBank size={22} className="text-[#E60A1C]" />
              Rentenversicherung &amp; Prognose
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" />
              Schätzung nach heutigen Werten, vor Krankenversicherung und Steuer
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Ihr Rentenbeitrag im Monat (9,3 %)</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEuro(result.rentenbeitragMonat)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Rentenpunkte pro Jahr</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatPunkte(result.entgeltpunkteProJahr, 3)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Ein Jahr Arbeit bringt an Monatsrente</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEuro(result.renteJeJahr)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Rentenpunkte gesamt</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatPunkte(result.gesamtRentenpunkte, 2)}</span>
              </div>
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">Geschätzte Bruttorente im Monat</span>
                <span className="text-2xl font-extrabold text-emerald-600">{formatEuro(result.bruttoRenteMonat)}</span>
              </div>
            </div>
            {result.gedeckelt && (
              <p className="mt-3 text-xs text-amber-700">
                Ihr Gehalt liegt über der Beitragsbemessungsgrenze von {formatEuro(SV_2027.rvAlvBbgMonat)}. Darüber fallen keine
                Beiträge an, es entstehen aber auch keine weiteren Rentenpunkte.
              </p>
            )}

            <Link
              href="/rente-brutto-netto-rechner"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#E60A1C] hover:underline"
            >
              Was davon netto bleibt: Rente brutto netto berechnen
              <ArrowRight size={14} />
            </Link>

            <Link
              href="/"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
            >
              Nettogehalt berechnen
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Explainer / SEO content */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Gesetzliche Rente berechnen: Von Entgeltpunkten zur Monatsrente
          </h2>
          <p>
            Ihre spätere <strong className="text-[#16181D]">gesetzliche Rente</strong> hängt nicht direkt von
            Ihrem Nettogehalt ab, sondern von <strong className="text-[#16181D]">Entgeltpunkten</strong>. Wer in
            einem Jahr genau das Durchschnittsentgelt aller Versicherten verdient, erhält einen Entgeltpunkt.
            2027 sind das vorläufig {DURCHSCHNITTSENTGELT_2027.toLocaleString("de-DE")} € brutto. Verdienen Sie mehr, gibt es
            anteilig mehr Punkte, bis zur Beitragsbemessungsgrenze.
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-2xl p-5">
            <p className="font-mono text-[#16181D] text-sm mb-2">Formel Monatsrente:</p>
            <p className="font-mono text-[#E60A1C] text-sm sm:text-base">
              Entgeltpunkte × aktueller Rentenwert
            </p>
            <p className="mt-3 text-black/60 text-sm">
              Beispiel: 35 Entgeltpunkte × {formatEuro(AKTUELLER_RENTENWERT_2026)} = {formatEuro(35 * AKTUELLER_RENTENWERT_2026)}{" "}
              Bruttorente im Monat. Davon gehen noch Kranken- und Pflegeversicherung und je nach Höhe Steuern ab.
            </p>
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">Wie viel zahlen Sie ein?</h3>
          <p>
            Der Beitrag zur gesetzlichen Rentenversicherung beträgt <strong className="text-[#16181D]">18,6 %</strong>{" "}
            des Bruttogehalts, 2027 bis zur Beitragsbemessungsgrenze von{" "}
            {SV_2027.rvAlvBbgJahr.toLocaleString("de-DE")} € im Jahr. Die Hälfte trägt der Arbeitgeber. Aus Ihrem eigenen Brutto
            zahlen Sie also <strong className="text-[#16181D]">9,3 %</strong>. Diesen Anteil zeigt der Rechner zusammen mit Ihrer
            voraussichtlichen Rente an.
          </p>
          <p>
            Wichtig: Die gesetzliche Rente unterliegt im Ruhestand der{" "}
            <strong className="text-[#16181D]">nachgelagerten Besteuerung</strong>. Wie viel davon steuerpflichtig ist, hängt
            vom Jahr des Rentenbeginns ab. Der Rechner ersetzt keine Beratung der Deutschen Rentenversicherung. Ab wann Sie ohne Abschlag in
            Rente gehen können, zeigt der{" "}
            <Link href="/renteneintrittsalter-rechner" className="text-[#E60A1C] font-semibold hover:underline">Renteneintrittsalter-Rechner</Link>.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zum Rentenrechner
        </h2>
        <div className="space-y-3">
          {rentenFaqs.map((faq, i) => (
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
              Weitere Rechner zur Rente
            </h2>
            <p className="text-black/65 mb-7 max-w-xl mx-auto text-sm sm:text-base">
              Wie viele Punkte ein Gehalt bringt, was ein früherer Rentenbeginn kostet und was von der Rente netto bleibt.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/rentenpunkte-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Rentenpunkte-Rechner
              </Link>
              <Link href="/rentenabschlag-rechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Rentenabschlag-Rechner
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
