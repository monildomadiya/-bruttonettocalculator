"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeEuro, Calculator, Info, ChevronDown, ArrowRight, TriangleAlert } from "lucide-react";
import { formatEUR } from "@/lib/taxCalculator";
import {
  AKTIVRENTE_FREIBETRAG_MONAT,
  aktivrenteTabelle,
  calculateAktivrente,
} from "@/lib/aktivrente";

const faqs = [
  {
    q: "Wie viel ist bei der Aktivrente steuerfrei?",
    a: "Bis zu 2.000 € Arbeitslohn pro Monat (§ 3 Nr. 21 EStG). Der Freibetrag gilt seit dem 1. Januar 2026 und ist monatsbezogen: Wer in einem Monat nur 1.200 € verdient, verliert die restlichen 800 € — sie lassen sich nicht in einen anderen Monat verschieben und auch nicht aufs Jahr addieren.",
  },
  {
    q: "Wer bekommt die Aktivrente?",
    a: "Arbeitnehmer, die die Regelaltersgrenze erreicht haben und weiter in einem Beschäftigungsverhältnis arbeiten, für das der Arbeitgeber Rentenversicherungsbeiträge zahlt. Eine Rente müssen Sie dafür nicht beziehen. Ausgeschlossen sind Selbständige, Beamte, Minijobber und Abgeordnete. Der Freibetrag gilt nur in einem Dienstverhältnis.",
  },
  {
    q: "Ist die Aktivrente auch sozialabgabenfrei?",
    a: "Nein. Die Aktivrente ist ein Steuerfreibetrag, kein Beitragsfreibetrag. Kranken- und Pflegebeiträge fallen auf den gesamten Lohn weiter an. Wer eine Vollrente bezieht und die Regelaltersgrenze erreicht hat, zahlt allerdings keinen eigenen Beitrag zur Renten- und Arbeitslosenversicherung mehr; der Arbeitgeber zahlt seinen Anteil trotzdem.",
  },
  {
    q: "Warum sinkt die Steuer um mehr als 2.000 € im Jahr?",
    a: "Weil 2.000 € im Monat freigestellt werden, also bis zu 24.000 € im Jahr — und zwar an der Spitze Ihres Einkommens. Rente und Lohn addieren sich im progressiven Tarif. Fällt der Lohn als steuerpflichtiges Einkommen weg, entfällt genau der am höchsten besteuerte Teil.",
  },
  {
    q: "Lohnt sich die Aktivrente neben einer vollen Rente?",
    a: "Steuerlich fast immer, weil der Freibetrag den höchstbesteuerten Teil des Einkommens trifft. Zu prüfen bleiben zwei Dinge: Der steuerfreie Lohn erhöht trotzdem das Einkommen für Wohngeld, und die Beiträge auf den steuerfreien Teil sind nicht als Sonderausgaben abziehbar (§ 10 Abs. 2 EStG). Wer den Rentenbeginn aufschiebt, bleibt rentenversicherungspflichtig und erhöht so die späteren Ansprüche.",
  },
];

const RENTENBEGINN_JAHRE = [2021, 2022, 2023, 2024, 2025, 2026, 2027];

export default function AktivrenteRechner() {
  const [lohnMonat, setLohnMonat] = useState(2000);
  const [renteMonat, setRenteMonat] = useState(1500);
  const [rentenbeginn, setRentenbeginn] = useState(2026);
  const [jahr, setJahr] = useState<2026 | 2027>(2026);
  const [kinderlos, setKinderlos] = useState(false);
  const [kirchensteuer, setKirchensteuer] = useState(0);
  const [offen, setOffen] = useState<number | null>(0);

  const r = useMemo(
    () => calculateAktivrente({ lohnMonat, renteMonat, rentenbeginn, jahr, kinderlos, kirchensteuer }),
    [lohnMonat, renteMonat, rentenbeginn, jahr, kinderlos, kirchensteuer],
  );

  const tabelle = useMemo(
    () => aktivrenteTabelle({ renteMonat, rentenbeginn, jahr, kinderlos, kirchensteuer }),
    [renteMonat, rentenbeginn, jahr, kinderlos, kirchensteuer],
  );

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#16181D]">
      <section className="tool-hero relative overflow-hidden border-b border-black/[0.08]">
        <div className="absolute inset-0 bg-gradient-to-b from-[#E60A1C]/[8%] via-transparent to-transparent pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-48 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-5 pt-6 pb-4 sm:py-28 text-center">
          <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-3 sm:mb-6">
            <BadgeEuro size={14} /> § 3 Nr. 21 EStG · gilt seit 1.1.2026
          </div>
          {/*
            H1 nennt beide Jahre fest und folgt nicht dem Jahr-Schalter: Titel
            und H1 müssen übereinstimmen (sonst CTR-Verlust, vgl. die
            Startseite "Brutto Netto Rechner 2027 & 2026").
          */}
          <h1 className="font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight mb-3 sm:mb-6 leading-tight">
            Aktivrente-Rechner{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#E60A1C] to-[#FF4D5E]">
              2027 &amp; 2026
            </span>
          </h1>
          <p className="text-base sm:text-xl text-black/70 max-w-3xl mx-auto leading-relaxed">
            Wer nach der Regelaltersgrenze weiterarbeitet, verdient bis{" "}
            <strong className="text-[#16181D]">2.000 € im Monat steuerfrei</strong>. Der Rechner zeigt, wie viel
            Steuer die Aktivrente spart und was von Lohn und Rente zusammen{" "}
            <strong className="text-[#16181D]">netto</strong> bleibt.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 pt-2 pb-12 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Inputs */}
          <div className="bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-5 sm:p-9">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6 flex items-center gap-2">
              <Calculator size={22} className="text-[#E60A1C]" /> Ihre Angaben
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2" htmlFor="ar-lohn">
                  Arbeitslohn (€ pro Monat, brutto)
                </label>
                <input
                  id="ar-lohn"
                  type="number"
                  min={0}
                  step={50}
                  value={lohnMonat}
                  onChange={(e) => setLohnMonat(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
                <p className="text-xs text-black/50 mt-1">
                  Steuerfrei sind höchstens {formatEUR(AKTIVRENTE_FREIBETRAG_MONAT)} im Monat.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2" htmlFor="ar-rente">
                  Gesetzliche Bruttorente (€ pro Monat)
                </label>
                <input
                  id="ar-rente"
                  type="number"
                  min={0}
                  step={50}
                  value={renteMonat}
                  onChange={(e) => setRenteMonat(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 font-bold text-lg focus:border-[#E60A1C] outline-none"
                />
                <p className="text-xs text-black/50 mt-1">
                  0 € eingeben, wenn Sie den Rentenbeginn aufschieben ·{" "}
                  <Link href="/rente-brutto-netto-rechner" className="text-[#E60A1C] font-semibold hover:underline">
                    Rente netto berechnen
                  </Link>
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-black/70 mb-2" htmlFor="ar-beginn">
                    Rentenbeginn
                  </label>
                  <select
                    id="ar-beginn"
                    value={rentenbeginn}
                    onChange={(e) => setRentenbeginn(Number(e.target.value))}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 font-bold focus:border-[#E60A1C] outline-none"
                  >
                    {RENTENBEGINN_JAHRE.map((j) => (
                      <option key={j} value={j}>
                        {j}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-black/50 mt-1">
                    Besteuerungsanteil: {r.besteuerungsanteilProzent.toLocaleString("de-DE")} %
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-black/70 mb-2" htmlFor="ar-jahr">
                    Steuerjahr
                  </label>
                  <select
                    id="ar-jahr"
                    value={jahr}
                    onChange={(e) => setJahr(Number(e.target.value) as 2026 | 2027)}
                    className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 font-bold focus:border-[#E60A1C] outline-none"
                  >
                    <option value={2026}>2026 (amtlich)</option>
                    <option value={2027}>2027 (Entwurf)</option>
                  </select>
                  <p className="text-xs text-black/50 mt-1">
                    {r.istEntwurf ? "Tarif nach Gesetzentwurf" : "Amtlicher Tarif"}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-black/70 mb-2" htmlFor="ar-kirche">
                  Kirchensteuer
                </label>
                <select
                  id="ar-kirche"
                  value={kirchensteuer}
                  onChange={(e) => setKirchensteuer(Number(e.target.value))}
                  className="w-full bg-[#F4F5F7] border border-black/[0.10] rounded-xl px-4 py-3 font-bold focus:border-[#E60A1C] outline-none"
                >
                  <option value={0}>keine</option>
                  <option value={0.08}>8 % (BY, BW)</option>
                  <option value={0.09}>9 % (übrige Länder)</option>
                </select>
              </div>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={kinderlos}
                  onChange={(e) => setKinderlos(e.target.checked)}
                  className="w-5 h-5 accent-[#E60A1C]"
                />
                <span className="text-sm font-semibold text-black/70">
                  kinderlos (Zuschlag in der Pflegeversicherung)
                </span>
              </label>
            </div>
          </div>

          {/* Result */}
          <div className="bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-9 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-extrabold mb-6">Ihr Ergebnis</h2>

            <div className="rounded-2xl bg-[#E60A1C]/[7%] border border-[#E60A1C]/25 p-5 mb-5">
              <p className="text-sm font-semibold text-black/60 mb-1">Steuerersparnis durch die Aktivrente</p>
              <p className="text-4xl sm:text-5xl font-extrabold text-[#E60A1C] leading-none">
                {formatEUR(r.ersparnisJahr)}
              </p>
              <p className="text-sm text-black/60 mt-2">
                im Jahr · {formatEUR(r.ersparnisMonat)} pro Monat
              </p>
            </div>

            <dl className="divide-y divide-black/[0.07] text-sm">
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Steuerfreier Lohn</dt>
                <dd className="font-bold">
                  {formatEUR(r.freibetragGenutztMonat)} / Monat
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Steuerpflichtiger Lohn</dt>
                <dd className="font-bold">{formatEUR(r.lohnUeberFreibetragMonat)} / Monat</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Steuer ohne Aktivrente</dt>
                <dd className="font-bold">{formatEUR(r.ohne.steuerJahr)} / Jahr</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Steuer mit Aktivrente</dt>
                <dd className="font-bold text-[#E60A1C]">{formatEUR(r.mit.steuerJahr)} / Jahr</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Kranken- und Pflegebeitrag Lohn</dt>
                <dd className="font-bold">{formatEUR(r.svLohnMonat)} / Monat</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-black/60">Kranken- und Pflegebeitrag Rente</dt>
                <dd className="font-bold">{formatEUR(r.svRenteMonat)} / Monat</dd>
              </div>
              <div className="flex justify-between py-3 text-base">
                <dt className="font-bold">Netto aus Lohn und Rente</dt>
                <dd className="font-extrabold">{formatEUR(r.mit.nettoMonat)} / Monat</dd>
              </div>
            </dl>

            {r.freibetragUngenutztMonat > 0 && (
              <div className="mt-5 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm">
                <TriangleAlert size={18} className="shrink-0 text-amber-600 mt-0.5" />
                <p className="text-black/70">
                  <strong>{formatEUR(r.freibetragUngenutztMonat)} des Freibetrags verfallen jeden Monat.</strong>{" "}
                  Der Freibetrag ist monatsbezogen — nicht genutzte Beträge lassen sich weder vortragen noch
                  aufs Jahr addieren. Bei {formatEUR(AKTIVRENTE_FREIBETRAG_MONAT)} Monatslohn wäre er voll
                  ausgeschöpft.
                </p>
              </div>
            )}

            {r.svLohnMonat === 0 && lohnMonat > 0 && renteMonat > 0 && (
              <p className="mt-4 text-xs text-black/50">
                Auf den Lohn fallen keine Kranken- und Pflegebeiträge mehr an: Die Rente schöpft die
                Beitragsbemessungsgrenze von {formatEUR(r.kvPvBbgJahr / 12)} im Monat bereits aus (Rangfolge
                nach § 238 SGB V).
              </p>
            )}

            {r.istEntwurf && (
              <p className="mt-4 text-xs text-black/50">
                Für 2027 rechnet der Tarif nach dem Regierungsentwurf des Einkommensteuerreformgesetzes; der
                Freibetrag von {formatEUR(AKTIVRENTE_FREIBETRAG_MONAT)} selbst ist geltendes Recht und vom
                Entwurf nicht betroffen.
              </p>
            )}
          </div>
        </div>

        {/* Vergleichstabelle */}
        <div className="mt-10 bg-white border border-black/[0.08] rounded-3xl p-5 sm:p-8 overflow-x-auto">
          <h2 className="text-xl sm:text-2xl font-extrabold mb-2">
            Aktivrente {jahr}: Ersparnis nach Monatslohn
          </h2>
          <p className="text-sm text-black/60 mb-5">
            Bei {formatEUR(renteMonat)} Bruttorente, Rentenbeginn {rentenbeginn}
            {kinderlos ? ", kinderlos" : ", mit Kindern"}
            {kirchensteuer > 0 ? `, Kirchensteuer ${(kirchensteuer * 100).toLocaleString("de-DE")} %` : ", ohne Kirchensteuer"}.
          </p>
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">
              Steuerersparnis durch die Aktivrente nach Höhe des Monatslohns
            </caption>
            <thead>
              <tr className="text-left border-b border-black/10">
                <th scope="col" className="py-2.5 pr-4 font-bold">Lohn / Monat</th>
                <th scope="col" className="py-2.5 pr-4 font-bold">davon steuerfrei</th>
                <th scope="col" className="py-2.5 pr-4 font-bold">Steuer ohne</th>
                <th scope="col" className="py-2.5 pr-4 font-bold">Steuer mit</th>
                <th scope="col" className="py-2.5 pr-4 font-bold">Ersparnis / Jahr</th>
                <th scope="col" className="py-2.5 font-bold">Netto / Monat</th>
              </tr>
            </thead>
            <tbody>
              {tabelle.map((z) => (
                <tr
                  key={z.lohnMonat}
                  className={`border-b border-black/[0.06] ${z.lohnMonat === lohnMonat ? "bg-[#E60A1C]/[6%]" : ""}`}
                >
                  <td className="py-2.5 pr-4 font-semibold">{formatEUR(z.lohnMonat)}</td>
                  <td className="py-2.5 pr-4">{formatEUR(z.steuerfreiMonat)}</td>
                  <td className="py-2.5 pr-4">{formatEUR(z.steuerOhne)}</td>
                  <td className="py-2.5 pr-4">{formatEUR(z.steuerMit)}</td>
                  <td className="py-2.5 pr-4 font-bold text-[#E60A1C]">{formatEUR(z.ersparnisJahr)}</td>
                  <td className="py-2.5 font-semibold">{formatEUR(z.nettoMitMonat)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-black/50 mt-4">
            Gerechnet mit dem ermäßigten Krankenversicherungssatz von 14,0 % (kein Krankengeldanspruch,
            § 243 SGB V), dem durchschnittlichen Zusatzbeitrag von 2,9 % und ohne Arbeitnehmerbeiträge zur
            Renten- und Arbeitslosenversicherung — so wird eine Beschäftigung nach der Regelaltersgrenze mit
            Vollrente abgerechnet.
          </p>
        </div>

        {/* FAQ */}
        <div className="mt-10">
          <h2 className="text-xl sm:text-2xl font-extrabold mb-5 flex items-center gap-2">
            <Info size={20} className="text-[#E60A1C]" /> Häufige Fragen zur Aktivrente
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => (
              <div key={f.q} className="bg-white border border-black/[0.08] rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOffen(offen === i ? null : i)}
                  aria-expanded={offen === i}
                  className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-bold"
                >
                  {f.q}
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform ${offen === i ? "rotate-180" : ""}`}
                  />
                </button>
                {offen === i && <p className="px-5 pb-5 text-sm text-black/70 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/blog/aktivrente"
            className="inline-flex items-center gap-2 rounded-xl bg-[#16181D] px-5 py-3 text-sm font-bold text-white hover:bg-black"
          >
            Ratgeber: Aktivrente im Detail <ArrowRight size={16} />
          </Link>
          <Link
            href="/rente-brutto-netto-rechner"
            className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
          >
            Rente brutto netto <ArrowRight size={16} />
          </Link>
          <Link
            href="/renteneintrittsalter-rechner"
            className="inline-flex items-center gap-2 rounded-xl border border-black/[0.12] px-5 py-3 text-sm font-bold hover:border-[#E60A1C]"
          >
            Regelaltersgrenze berechnen <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
