"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Umbrella, Calculator, ArrowRight, Info, ChevronDown } from "lucide-react";
import { calculateNetto, SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";
import { SEITENJAHR } from "@/lib/seitenjahr";

type Steuerklasse = 1 | 2 | 3 | 4 | 5 | 6;

const STEUERKLASSE_INFO: Record<Steuerklasse, string> = {
  1: "Klasse I — Ledig",
  2: "Klasse II — Alleinerziehend",
  3: "Klasse III — Verheiratet (höheres Einkommen)",
  4: "Klasse IV — Verheiratet (gleiches Einkommen)",
  5: "Klasse V — Verheiratet (geringeres Einkommen)",
  6: "Klasse VI — Zweiter Job",
};

function formatEuro(value: number): string {
  return value.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}

const faqs = [
  {
    q: "Wie viel Arbeitslosengeld (ALG I) bekomme ich?",
    a: "Das Arbeitslosengeld I beträgt 60 % Ihres pauschalierten Nettoentgelts der letzten 12 Monate — bzw. 67 %, wenn Sie mindestens ein Kind haben (erhöhter Leistungssatz). Die Bundesagentur für Arbeit nutzt dafür ein pauschaliertes Nettoentgelt, das sich von Ihrem individuellen Netto geringfügig unterscheiden kann.",
  },
  {
    q: "Wie lange bekomme ich Arbeitslosengeld?",
    a: "Die Bezugsdauer richtet sich nach Ihrem Alter und der Dauer der vorherigen Beschäftigung: zwischen 6 Monaten (mind. 12 Monate versichert) und bis zu 24 Monaten (ab 58 Jahren mit entsprechend langer Beschäftigungszeit).",
  },
  {
    q: "Wann überweist die Arbeitsagentur das Arbeitslosengeld?",
    a: "Arbeitslosengeld wird monatlich nachträglich gezahlt (§ 337 Abs. 2 SGB III): Das Geld für einen Monat überweist die Agentur für Arbeit zum Monatsende, auf dem Konto ist es meist am letzten Bankarbeitstag des Monats oder in den ersten Tagen des Folgemonats. Die erste Zahlung kommt erst, wenn der Antrag bewilligt ist; Zeiten davor werden nachgezahlt. Ruht der Anspruch, etwa wegen einer Sperrzeit, beginnt die Zahlung entsprechend später.",
  },
  {
    q: "Wird eine Abfindung auf das Arbeitslosengeld angerechnet?",
    a: "Nein, die Abfindung selbst kürzt das Arbeitslosengeld nicht und erhöht auch nicht das Bemessungsentgelt. Endet das Arbeitsverhältnis aber vor Ablauf der ordentlichen Kündigungsfrist, ruht der Anspruch für eine gewisse Zeit (§ 158 SGB III), und wer ohne wichtigen Grund einen Aufhebungsvertrag unterschreibt, riskiert eine Sperrzeit von bis zu zwölf Wochen (§ 159 SGB III). Was von der Abfindung netto bleibt, zeigt der Abfindungsrechner.",
  },
  {
    q: "Ist dieser Rechner rechtsverbindlich?",
    a: "Nein. Dieser Rechner liefert einen Näherungswert auf Basis Ihres geschätzten Nettogehalts. Die tatsächliche Höhe des Arbeitslosengeldes wird von der Agentur für Arbeit anhand des pauschalierten Nettoentgelts nach der Leistungsentgeltverordnung verbindlich festgestellt.",
  },
];

export default function ArbeitslosengeldRechner({ content }: { content?: React.ReactNode }) {
  const [brutto, setBrutto] = useState(3500);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(1);
  const [kind, setKind] = useState(false);

  const result = useMemo(() => {
    // ALG I wird NICHT als 60/67 % des tatsächlichen Kontonettos berechnet,
    // sondern nach der Methode der Bundesagentur für Arbeit:
    //  1. Bemessungsentgelt = beitragspflichtiges Brutto, gedeckelt auf die
    //     Beitragsbemessungsgrenze der Arbeitslosenversicherung (2027: 8.850 €/Monat, 2026: 8.450 €).
    //  2. Pauschaliertes Leistungsentgelt = Bemessungsentgelt − 20 % Sozial-
    //     versicherungspauschale − fiktive Lohnsteuer (nach Steuerklasse, ohne
    //     Kirchensteuer) − Soli. Die fiktive Lohnsteuer stammt aus der zentralen
    //     Engine (kirche = false), damit die Beträge konsistent bleiben.
    //  3. Leistungssatz = 60 % (bzw. 67 % mit Kind) des Leistungsentgelts.
    //  Maßgeblich sind Lohnsteuer und Grenze zu Beginn des Jahres, in dem der
    //  Anspruch entsteht (§ 153 Abs. 1 SGB III) — hier 2027.
    const bemessungsentgeltMonat = Math.min(brutto, SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgMonat);

    const steuerBasis = calculateNetto({
      bruttoMonat: bemessungsentgeltMonat,
      jahr: SEITENJAHR,
      verheiratet: steuerklasse === 3 || steuerklasse === 5,
      kinderlosUeber23: false,
      kirche: false,
      steuerklasse,
    });
    const svPauschale = bemessungsentgeltMonat * 0.20;
    const fiktiveLohnsteuer = steuerBasis.steuer.summeMonat; // ESt + Soli, ohne Kirche
    const leistungsentgeltMonat = Math.max(0, bemessungsentgeltMonat - svPauschale - fiktiveLohnsteuer);

    const satz = kind ? 0.67 : 0.60;
    const algMonat = leistungsentgeltMonat * satz;

    return { bemessungsentgeltMonat, leistungsentgeltMonat, satz, algMonat };
  }, [brutto, steuerklasse, kind]);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      {/* Hero */}
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <Umbrella size={14} />
            ALG I · Orientierungswert 2027
          </div>
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            ALG-1-Rechner 2027:{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              Höhe des Arbeitslosengeldes
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Berechnen Sie Ihr voraussichtliches <strong className="text-[#16181D]">Arbeitslosengeld I</strong> für
            2027 auf Basis Ihres letzten Bruttogehalts – mit Bemessungsentgelt, pauschaliertem Leistungsentgelt
            und Leistungssatz (60&nbsp;% bzw. 67&nbsp;% mit Kind).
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
              Ihr letztes Gehalt
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Bruttogehalt / Monat (letzte 12 Monate)</label>
                <input
                  type="number"
                  value={brutto}
                  onChange={(e) => setBrutto(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2">Steuerklasse</label>
                <select
                  value={steuerklasse}
                  onChange={(e) => setSteuerklasse(Number(e.target.value) as Steuerklasse)}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 text-[#16181D] font-semibold focus:border-[#E60A1C] outline-none"
                >
                  {([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => (
                    <option key={sk} value={sk}>{STEUERKLASSE_INFO[sk]}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-5">
                <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
                  <input type="checkbox" checked={kind} onChange={(e) => setKind(e.target.checked)} className="accent-[#E60A1C] w-4 h-4" />
                  Mindestens ein Kind (erhöhter Satz 67 %)
                </label>
              </div>
              <p className="text-xs text-black/50">
                Hinweis: Kirchensteuer spielt beim ALG&nbsp;I keine Rolle – die Bundesagentur rechnet mit einem
                pauschalierten Nettoentgelt.
              </p>
            </div>
          </div>

          {/* Results */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-7 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#16181D] mb-2 flex items-center gap-2">
              <Umbrella size={22} className="text-[#E60A1C]" />
              Geschätztes Arbeitslosengeld
            </h2>
            <div className="flex items-center gap-2 mb-6 text-xs text-amber-600/80 bg-amber-50 border border-amber-500/20 rounded-xl px-3 py-2">
              <Info size={13} className="flex-shrink-0" />
              Näherungswert — keine Rechtsgrundlage, siehe FAQ
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Bemessungsentgelt / Monat <span className="text-black/40">(gedeckelt)</span></span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEuro(result.bemessungsentgeltMonat)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Pauschaliertes Leistungsentgelt / Monat</span>
                <span className="text-lg font-extrabold text-[#16181D]">{formatEuro(result.leistungsentgeltMonat)}</span>
              </div>
              <div className="flex items-center justify-between bg-black/[0.04] border border-black/[0.08] rounded-xl px-5 py-4">
                <span className="text-black/70 text-sm font-medium">Leistungssatz</span>
                <span className="text-lg font-extrabold text-[#16181D]">{Math.round(result.satz * 100)} %</span>
              </div>
              <div className="flex items-center justify-between bg-[#E60A1C]/10 border border-[#E60A1C]/25 rounded-xl px-5 py-4">
                <span className="text-black/80 text-sm font-semibold">Arbeitslosengeld I / Monat (ca.)</span>
                <span className="text-2xl font-extrabold text-emerald-600">{formatEuro(result.algMonat)}</span>
              </div>
            </div>

            <Link
              href="/"
              className="mt-5 w-full flex items-center justify-center gap-2 bg-[#E60A1C] hover:bg-[#FF2436] text-white font-bold px-6 py-3.5 rounded-xl transition-all text-sm"
            >
              Nettogehalt exakt berechnen
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Server-rendered SEO content (Kurzantwort, Bemessungsentgelt, examples, source) */}
      {content}

      {/* Explainer / SEO content */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6">
        <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-10 text-black/70 text-sm sm:text-base leading-relaxed space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            Arbeitslosengeld I berechnen: 60 % oder 67 % vom Leistungsentgelt
          </h2>
          <p>
            Das <strong className="text-[#16181D]">Arbeitslosengeld I (ALG I)</strong> ersetzt einen Teil Ihres
            bisherigen Einkommens. Es beträgt <strong className="text-[#16181D]">60 % Ihres pauschalierten
            Nettoentgelts</strong> der letzten 12 Monate — bzw. <strong className="text-[#16181D]">67 %</strong>,
            wenn Sie mindestens ein Kind haben (erhöhter Leistungssatz). Anders als beim Gehalt zahlen Sie
            auf ALG I keine Lohnsteuer, es unterliegt aber dem Progressionsvorbehalt.
          </p>
          <h3 className="text-lg sm:text-xl font-bold text-[#16181D]">So funktioniert die Berechnung</h3>
          <p>
            Die Bundesagentur für Arbeit ermittelt zunächst ein <strong className="text-[#16181D]">pauschaliertes
            Nettoentgelt</strong> aus Ihrem Bruttolohn — abzüglich einer pauschalen 20-%-Sozialversicherungs­pauschale,
            der fiktiven Lohnsteuer nach Ihrer Steuerklasse und des Solidaritätszuschlags. Von diesem Leistungsentgelt
            erhalten Sie dann 60 % bzw. 67 %. Weil pauschaliert und auf die Beitragsbemessungsgrenze gedeckelt
            gerechnet wird, kann Ihr ALG I von 60 % Ihres tatsächlichen Nettogehalts abweichen — der Rechner liefert
            eine realistische Orientierung, ist aber keine verbindliche Auskunft der Bundesagentur.
          </p>
          <div className="bg-[#FFFFFF] border border-black/[0.08] rounded-2xl p-5">
            <p className="text-black/60 text-sm">
              <strong className="text-[#16181D]">Bezugsdauer:</strong> Wie lange Sie ALG I bekommen, hängt von
              Alter und Versicherungszeit ab — von <strong className="text-[#16181D]">6 Monaten</strong> (mind.
              12 Monate versichert) bis zu <strong className="text-[#16181D]">24 Monaten</strong> (ab 58 Jahren
              mit entsprechend langer Beschäftigung).
            </p>
          </div>
          <p>
            Voraussetzung ist eine <strong className="text-[#16181D]">Anwartschaftszeit</strong> von mindestens
            12 Monaten sozialversicherungspflichtiger Beschäftigung innerhalb der letzten 30 Monate. Geben Sie
            oben Ihr durchschnittliches Bruttogehalt ein, um Ihren voraussichtlichen monatlichen Leistungssatz
            zu sehen.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section data-section="" className="max-w-6xl mx-auto px-5 py-6 pb-12">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-8">
          Häufige Fragen zum Arbeitslosengeld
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
              Firmenwagenrechner, Rentenrechner, Mindestlohn &amp; Pfändungstabelle —
              alle kostenlos und aktuell für 2027.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/firmenwagenrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Firmenwagenrechner
              </Link>
              <Link href="/rentenrechner" className="inline-flex items-center gap-2 bg-black/[0.05] hover:bg-black/[0.06] border border-black/[0.10] text-[#16181D] font-bold px-6 py-3 rounded-xl transition-all text-sm">
                Rentenrechner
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
