import Link from "next/link";
import { CalendarClock, CheckCircle2, Clock } from "lucide-react";
import Section from "@/components/ui/Section";
import { formatDatumDe } from "@/lib/pageDates";
import {
  DURCHSCHNITT_ZUSATZBEITRAG_2026,
  ZUSATZBEITRAG_DURCHSCHNITT_2027,
  ZUSATZBEITRAG_2027_SCHAETZERKREIS as SK,
  ZUSATZBEITRAG_2027_FESTLEGUNG as FESTLEGUNG,
  zeitpunkt,
  type Krankenkasse,
} from "@/data/krankenkassen";
import { SV_RECHENGROESSEN_2027_ENTWURF, formatEUR } from "@/lib/taxCalculator";

// Geschütztes Leerzeichen: "3,1 %" darf nicht zwischen Zahl und Prozentzeichen umbrechen.
const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + " %";

/**
 * Abschnitt "Zusatzbeitrag 2027" für die Kassenseiten und den Krankenkassen-Hub.
 *
 * Warum jetzt schon: 2026 stiegen die Kassen-Suchen ("bkk firmus zusatzbeitrag
 * 2026" +350 %) genau in den Wochen, in denen die Sätze bekannt wurden. Die
 * Seiten sollen für "<kasse> zusatzbeitrag 2027" bereitstehen, BEVOR die Zahlen
 * kommen — und dann nur noch Daten bekommen, keinen neuen Text.
 *
 * Regel: Es wird nie ein Kassensatz 2027 geschätzt. Bekannt ist er erst, wenn
 * `zusatzbeitrag2027` bzw. `ZUSATZBEITRAG_DURCHSCHNITT_2027` in
 * data/krankenkassen.ts gepflegt ist; bis dahin steht "noch nicht festgelegt".
 */
export default function Zusatzbeitrag2027Ausblick({
  kasse,
  aufVergleichsseite = false,
}: {
  kasse?: Krankenkasse;
  /** Auf /zusatzbeitrag-2027 selbst: kein Link auf die eigene Seite. */
  aufVergleichsseite?: boolean;
}) {
  const kasseSatz2027 = kasse?.zusatzbeitrag2027;
  const plan = kasse?.zusatzbeitrag2027Plan;
  const durchschnitt2027 = ZUSATZBEITRAG_DURCHSCHNITT_2027;
  const bbgMonat2027 = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr / 12;
  // Nominativ — "die Kasse" ist feminin, auch "die TK", "die hkk", "die Audi BKK".
  const subjekt = kasse ? `die ${kasse.name}` : "Ihre Kasse";

  // Steht der Satz fest und steigt er nicht, erübrigen sich Kündigungsfrist und Erhöhungstabelle.
  const keineErhoehung = kasse !== undefined && kasseSatz2027 !== undefined && kasseSatz2027 <= kasse.zusatzbeitrag;

  const schritte = [
    {
      datum: SK.datum,
      text: `Der GKV-Schätzerkreis hat die Finanzen der Krankenkassen für 2027 prognostiziert: rechnerischer Durchschnitt unverändert ${pct(SK.wert)}.`,
      erledigt: true,
    },
    {
      datum: durchschnitt2027 !== null ? FESTLEGUNG.datum : "bis 1. November 2026",
      text:
        durchschnitt2027 !== null
          ? `Das Bundesgesundheitsministerium hat den durchschnittlichen Zusatzbeitrag 2027 auf ${pct(durchschnitt2027)} festgelegt (2026: ${pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}).`
          : `Das Bundesgesundheitsministerium gibt den durchschnittlichen Zusatzbeitrag 2027 bekannt (§ 242a SGB V). 2026 lag er bei ${pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}.`,
      erledigt: durchschnitt2027 !== null,
    },
    {
      datum:
        kasseSatz2027 !== undefined && kasse?.zusatzbeitrag2027Bekanntgabe
          ? formatDatumDe(kasse.zusatzbeitrag2027Bekanntgabe)
          : (plan?.beschlussAm ?? "bis Ende Dezember 2026"),
      text:
        kasseSatz2027 !== undefined
          ? `${kasse ? `Die ${kasse.name}` : "Die Kasse"} hat ihren Satz für 2027 bekannt gegeben: ${pct(kasseSatz2027)}.`
          : plan
            ? `Der Verwaltungsrat ${kasse ? `der ${kasse.name}` : "der Kasse"} entscheidet über den Vorschlag${plan.satz !== undefined ? ` von ${pct(plan.satz)}` : ""}. Fällt der Satz höher aus als 2026, muss die Kasse Sie vorher schriftlich informieren und auf Ihr Sonderkündigungsrecht hinweisen.`
            : `Jede Kasse beschließt ihren eigenen Satz für 2027. Erhöht ${subjekt} ihn, muss sie Sie vorher schriftlich informieren und auf Ihr Sonderkündigungsrecht hinweisen.`,
      erledigt: kasseSatz2027 !== undefined,
    },
    {
      datum: "bis 31. Januar 2027",
      text: "Bei einer Erhöhung zum 1. Januar können Sie bis Ende Januar kündigen und zu einer günstigeren Kasse wechseln (§ 175 Abs. 4 SGB V).",
      erledigt: false,
    },
  ];

  const erhoehungen = [0.2, 0.5, 0.8];
  const gehaelter = [3000, 4500, bbgMonat2027];

  return (
    <Section
      id="zusatzbeitrag-2027"
      variant="muted"
      eyebrow="Ausblick 2027"
      eyebrowIcon={CalendarClock}
      title={kasse ? `${kasse.name}: Zusatzbeitrag 2027` : "Zusatzbeitrag 2027"}
      prose
    >
      <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4 sm:p-5">
        {kasse ? (
          kasseSatz2027 !== undefined ? (
            <p className="text-[#16181D]">
              <strong>Ab 1. Januar 2027: {pct(kasseSatz2027)}</strong> (2026: {pct(kasse.zusatzbeitrag)}).{" "}
              {kasseSatz2027 < kasse.zusatzbeitrag
                ? `Das sind ${pct(kasse.zusatzbeitrag - kasseSatz2027).replace(" %", " Prozentpunkte")} weniger.`
                : kasseSatz2027 > kasse.zusatzbeitrag
                  ? `Das sind ${pct(kasseSatz2027 - kasse.zusatzbeitrag).replace(" %", " Prozentpunkte")} mehr — eine Erhöhung löst Ihr Sonderkündigungsrecht aus.`
                  : "Der Satz bleibt unverändert."}
              {kasse.zusatzbeitrag2027Vorbehalt ? ` Der Satz ist beschlossen und ${kasse.zusatzbeitrag2027Vorbehalt}.` : null}
              {kasse.zusatzbeitrag2027Quelle ? (
                <>
                  {" "}
                  <a href={kasse.zusatzbeitrag2027Quelle} rel="noopener nofollow" target="_blank" className="text-[#E60A1C] font-semibold hover:underline">
                    Quelle: Mitteilung der {kasse.name}
                  </a>
                </>
              ) : null}
            </p>
          ) : plan ? (
            // Angekündigt, aber noch nicht beschlossen. Der Vorschlag steht hier
            // mit Gremium und Beschlusstermin — als Tatsache über eine
            // Ankündigung, nicht als geltender Satz.
            <p className="text-[#16181D]">
              {plan.satz !== undefined ? (
                <>
                  <strong>Für 2027 geplant: {pct(plan.satz)}</strong> (2026: {pct(kasse.zusatzbeitrag)}).{" "}
                </>
              ) : (
                <>
                  <strong>
                    Für 2027 ist eine {plan.richtung === "sinkt" ? "Senkung" : "Änderung"} angekündigt, die Höhe
                    ist noch offen
                  </strong>{" "}
                  (2026: {pct(kasse.zusatzbeitrag)}).{" "}
                </>
              )}
              {plan.gremium} hat das {zeitpunkt(plan.bekanntgabe)} mitgeteilt.{" "}
              {plan.beschlussAm
                ? `Verbindlich wird es erst mit dem Beschluss am ${plan.beschlussAm} — bis dahin gilt der Satz für 2026 weiter.`
                : "Verbindlich wird es erst mit dem Beschluss des Verwaltungsrats im Dezember — bis dahin gilt der Satz für 2026 weiter."}{" "}
              <a href={plan.quelle} rel="noopener nofollow" target="_blank" className="text-[#E60A1C] font-semibold hover:underline">
                Quelle: {plan.quelleName}
              </a>
            </p>
          ) : (
            <p className="text-[#16181D]">
              <strong>Noch nicht festgelegt.</strong> 2026 erhebt die {kasse.name} {pct(kasse.zusatzbeitrag)}. Den
              Satz für 2027 beschließt die Kasse in der Regel im Dezember — wir tragen ihn hier ein, sobald er
              veröffentlicht ist, und schätzen ihn bis dahin nicht.
            </p>
          )
        ) : (
          <p className="text-[#16181D]">
            {durchschnitt2027 !== null ? (
              <>
                <strong>Durchschnitt 2027: {pct(durchschnitt2027)}</strong> (2026: {pct(DURCHSCHNITT_ZUSATZBEITRAG_2026)}). Die
                Sätze der einzelnen Kassen folgen bis Ende Dezember.
              </>
            ) : (
              <>
                <strong>Schätzerkreis: {pct(SK.wert)}.</strong> Der GKV-Schätzerkreis hat am {SK.datum} einen
                rechnerischen Durchschnitt von unverändert {pct(SK.wert)} ermittelt; amtlich gibt ihn das
                Bundesgesundheitsministerium bis zum 1. November 2026 bekannt. Die Sätze der einzelnen Kassen folgen
                im Dezember und können darüber liegen.
              </>
            )}
          </p>
        )}
      </div>

      <ol className="space-y-3">
        {schritte.filter((s) => !(keineErhoehung && s.datum.startsWith("bis 31."))).map((s) => (
          <li key={s.datum} className="flex gap-3">
            {s.erledigt ? (
              <CheckCircle2 size={20} className="text-emerald-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <Clock size={20} className="text-black/35 flex-shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <span>
              <strong className="text-[#16181D]">{s.datum}:</strong> {s.text}
            </span>
          </li>
        ))}
      </ol>

      {!keineErhoehung && (
      <div>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#16181D] mb-2">
          {kasseSatz2027 !== undefined ? "Was die Erhöhung kostet" : "Was eine Erhöhung Sie kosten würde"}
        </h3>
        <p className="mb-3">
          Den Zusatzbeitrag teilen sich Arbeitnehmer und Arbeitgeber. Ihr Anteil pro Monat bei einer Erhöhung um …
        </p>
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm sm:text-base">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-3 px-2 sm:px-4">Brutto / Monat</th>
                {erhoehungen.map((e) => (
                  <th key={e} className="py-3 px-2 sm:px-4 text-right">
                    +{e.toLocaleString("de-DE")} Pp.
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {gehaelter.map((g) => (
                <tr key={g}>
                  <td className="py-3 px-2 sm:px-4 font-mono font-bold text-[#16181D] whitespace-nowrap">
                    {g === bbgMonat2027 ? `ab ${formatEUR(g)}` : formatEUR(g)}
                  </td>
                  {erhoehungen.map((e) => (
                    <td key={e} className="py-3 px-2 sm:px-4 text-right font-mono whitespace-nowrap">
                      {formatEUR((Math.min(g, bbgMonat2027) * e) / 100 / 2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-black/50 mt-2">
          Arbeitnehmeranteil = Brutto × Erhöhung ÷ 2, höchstens bis zur Beitragsbemessungsgrenze 2027 von{" "}
          {formatEUR(bbgMonat2027)} im Monat (Rechengrößen-Verordnung 2027, vom Bundesrat am 20.11.2026 beschlossen).
        </p>
      </div>
      )}

      <p>
        Alle Sozialabgaben 2027 auf einmal — Zusatzbeitrag, höhere Beitragsbemessungsgrenzen und Rentenbeitrag —
        rechnet der{" "}
        <Link href="/sozialabgaben-rechner-2027" className="text-[#E60A1C] font-semibold hover:underline">
          Sozialabgaben-Rechner 2027
        </Link>
        {kasse ? (
          <>
            ; Ihr Netto mit dem Satz jeder Kasse zeigt der{" "}
            <Link href="/brutto-netto-rechner-krankenkasse" className="text-[#E60A1C] font-semibold hover:underline">
              Brutto-Netto-Rechner mit Krankenkasse
            </Link>
          </>
        ) : null}
        .
        {!aufVergleichsseite && (
          <>
            {" "}Die Sätze 2027 aller Kassen, sobald sie feststehen, finden Sie in der Übersicht{" "}
            <Link href="/zusatzbeitrag-2027" className="text-[#E60A1C] font-semibold hover:underline">
              Zusatzbeitrag 2027: alle Krankenkassen im Vergleich
            </Link>
            .
          </>
        )}
      </p>
    </Section>
  );
}
