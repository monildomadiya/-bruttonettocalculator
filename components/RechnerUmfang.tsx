import Link from "next/link";
import { Check, Minus } from "lucide-react";
import type { ReactNode } from "react";

/**
 * "Was der Rechner berücksichtigt — und was nicht."
 *
 * WARUM
 * Die beiden stärksten Konkurrenten auf "brutto netto rechner 2027"
 * (finanz.de, deutschland-rechner.de) führen beide einen solchen Block, wir
 * bislang nicht. Er leistet drei Dinge gleichzeitig:
 *  1. Vertrauen: Grenzen offen benennen ist ein E-E-A-T-Signal, kein Nachteil.
 *  2. Zitierbarkeit: Antwortmaschinen zitieren ausdrückliche Umfangsangaben
 *     ("eingerechnet ist …") deutlich lieber als Fließtext.
 *  3. Interne Links: Jeder nicht eingerechnete Fall zeigt auf den Rechner, der
 *     ihn kann — aus einer Einschränkung wird ein Einstieg.
 *
 * Deshalb nimmt `nicht` bevorzugt Einträge mit `href`.
 */

export interface UmfangEintrag {
  text: string;
  /** Interner Pfad zum Rechner, der genau diesen Fall abdeckt. */
  href?: string;
  /** Linktext, wenn er nicht am Ende von `text` stehen soll. */
  linkLabel?: string;
}

interface Props {
  /** Überschrift; Standard passt für die Brutto-Netto-Rechner. */
  heading?: string;
  /** Kurze Einordnung über den beiden Spalten. */
  intro?: ReactNode;
  eingerechnet: UmfangEintrag[];
  nicht: UmfangEintrag[];
  /** Rechtsgrundlagen / Quellenzeile unter dem Block. */
  grundlage?: string;
}

function Eintrag({ e }: { e: UmfangEintrag }) {
  if (!e.href) return <>{e.text}</>;
  return (
    <>
      {e.text}{" "}
      <Link href={e.href} className="text-[#E60A1C] font-semibold hover:underline">
        {e.linkLabel ?? "zum Rechner"}
      </Link>
    </>
  );
}

export default function RechnerUmfang({
  heading = "Was der Rechner berücksichtigt — und was nicht",
  intro,
  eingerechnet,
  nicht,
  grundlage,
}: Props) {
  return (
    <section data-section="" className="max-w-6xl mx-auto px-5 pt-4 pb-12 sm:pb-16">
      <div className="rounded-3xl border border-black/[0.08] bg-white p-5 sm:p-9">
        <h2 id="umfang" className="font-display text-display-md font-extrabold text-[#16181D] mb-3">
          {heading}
        </h2>
        {intro && <p className="text-base text-black/70 max-w-3xl leading-relaxed mb-7">{intro}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest font-bold text-emerald-700 mb-4">
              <Check size={16} /> Eingerechnet
            </h3>
            <ul className="space-y-3 text-sm text-black/75 leading-relaxed">
              {eingerechnet.map((e) => (
                <li key={e.text} className="flex gap-2.5">
                  <Check size={16} className="shrink-0 mt-0.5 text-emerald-600" />
                  <span>
                    <Eintrag e={e} />
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest font-bold text-black/50 mb-4">
              <Minus size={16} /> Nicht eingerechnet
            </h3>
            <ul className="space-y-3 text-sm text-black/75 leading-relaxed">
              {nicht.map((e) => (
                <li key={e.text} className="flex gap-2.5">
                  <Minus size={16} className="shrink-0 mt-0.5 text-black/35" />
                  <span>
                    <Eintrag e={e} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {grundlage && (
          <p className="mt-8 pt-5 border-t border-black/[0.07] text-xs text-black/55 leading-relaxed">
            <strong className="text-black/70">Grundlage:</strong> {grundlage}
          </p>
        )}
      </div>
    </section>
  );
}
