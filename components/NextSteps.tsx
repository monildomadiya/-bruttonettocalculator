"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, CalendarClock, Gauge, Landmark, ShieldPlus, Users, HeartPulse, Receipt, TrendingUp, type LucideIcon } from "lucide-react";
import { formatEUR, uebergangsbereich, SV_RECHENGROESSEN_2027_ENTWURF, VERSICHERUNGSPFLICHTGRENZE_2026, type Steuerjahr, type Steuerklasse } from "@/lib/taxCalculator";

type Step = { href: string; title: string; sub: string; icon: LucideIcon };

/**
 * "Passend zu Ihrem Ergebnis" — bis zu drei nächste Schritte, abgeleitet aus den
 * Eingaben im Rechner.
 *
 * Das Ergebnis ist der Moment, in dem die Aufgabe des Besuchers erledigt ist; ohne
 * Anschluss verlässt er die Seite. Die generische Linkliste "Ähnliche Rechner" am
 * Seitenende erreicht kaum jemand (auf der Startseite ~14 Bildschirme tief). Diese
 * Box steht direkt unter dem Ergebnis und nennt nur, was zum eingegebenen Fall
 * passt: Midijob-Spanne → Midijob-Rechner, über der JAEG → PKV/GKV, verheiratet →
 * Steuerklassenwechsel. An erster Stelle steht, was die Steuerreform 2027 im
 * eigenen Fall brächte — mit dem echten Betrag aus der Engine.
 *
 * Nur Deutsch: alle Zielseiten sind deutschsprachig. Klicks gehen als GA4-Event
 * `next_step_click` raus, damit sich messen lässt, welcher Schritt trägt.
 */
export default function NextSteps({
  brutto,
  jahr,
  steuerklasse,
  reformPlus,
}: {
  brutto: number;
  jahr: Steuerjahr;
  steuerklasse: Steuerklasse;
  /** Was die geplante Steuerreform im Monat bringt, nur die Steuer (wie `reformEntlastung`). */
  reformPlus: number;
}) {
  const pathname = usePathname() || "/";
  if (!(brutto > 0)) return null;

  const candidates: Step[] = [];

  const midijob = uebergangsbereich(jahr);

  candidates.push(
    {
      href: "/brutto-netto-rechner-2027",
      title: reformPlus >= 1
        ? `Steuerreform 2027: ${formatEUR(reformPlus)} mehr netto im Monat möglich`
        : "Was bringt mir die Steuerreform 2027?",
      sub: "Laut Gesetzentwurf, noch nicht beschlossen",
      icon: CalendarClock,
    },
    {
      href: "/sozialabgaben-rechner-2027",
      title: "Sozialabgaben 2027 im Detail",
      sub: "Neue Beitragsbemessungsgrenzen und Sätze nachrechnen",
      icon: Landmark,
    },
  );

  // Passt der Betrag zu einer Sonderregel, steht sie ganz oben.
  if (brutto <= midijob.untergrenze) {
    candidates.unshift({ href: "/minijob-rechner", title: "Minijob: was Sie wirklich behalten", sub: `Bis ${Math.floor(midijob.untergrenze)} € — Steuer, Rente und Befreiung prüfen`, icon: Gauge });
  } else if (brutto <= midijob.obergrenze) {
    candidates.unshift({ href: "/midijob-rechner", title: "Midijob: reduzierte Sozialabgaben", sub: `${formatEUR(brutto)} liegt im Übergangsbereich bis 2.000 €`, icon: Gauge });
  } else if (brutto > (jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF.versicherungspflichtgrenzeMonat : VERSICHERUNGSPFLICHTGRENZE_2026.monat)) {
    candidates.unshift({
      href: "/private-krankenversicherung-vs-gesetzlich",
      title: "PKV oder gesetzlich?",
      sub: `Sie liegen über der Versicherungspflichtgrenze ${jahr}`,
      icon: ShieldPlus,
    });
  }

  // Typical Ausbildungsvergütung range: the result above applies the Midijob rule,
  // which by law does not apply to Azubis (§ 20 Abs. 2a SGB IV).
  if (brutto > midijob.untergrenze && brutto <= 1400) {
    candidates.splice(1, 0, { href: "/ausbildung-brutto-netto-rechner", title: "In Ausbildung? Azubi-Netto berechnen", sub: "Für Azubis gilt der Midijob-Rabatt nicht", icon: Gauge });
  }

  if (steuerklasse === 3 || steuerklasse === 4 || steuerklasse === 5) {
    candidates.unshift({ href: "/steuerklassenwechsel-rechner", title: "Steuerklasse 3/5 oder 4/4?", sub: "Welche Kombination mehr Netto bringt", icon: Users });
  }

  candidates.push(
    { href: "/brutto-netto-rechner-krankenkasse", title: "Netto je Krankenkasse vergleichen", sub: "Der Zusatzbeitrag entscheidet mit über Ihr Netto", icon: HeartPulse },
    { href: "/steuerrueckerstattung-rechner", title: "Wie viel Steuer bekomme ich zurück?", sub: "Erstattung aus der Steuererklärung schätzen", icon: Receipt },
    { href: "/gehaltserhoehung-rechner", title: "Gehaltserhöhung: was kommt netto an?", sub: "Brutto-Plus in Netto-Plus umrechnen", icon: TrendingUp },
  );

  const steps = candidates.filter((s) => s.href !== pathname).slice(0, 3);

  const track = (href: string) => {
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    if (typeof gtag === "function") gtag("event", "next_step_click", { destination: href, source: pathname });
  };

  return (
    <nav aria-labelledby="next-steps-heading" className="mt-4 rounded-2xl border border-black/[0.10] bg-white p-4 sm:p-5 shadow-lg">
      <p id="next-steps-heading" className="mb-3 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest text-black/60">
        Passend zu Ihrem Ergebnis
      </p>
      <ul className="divide-y divide-black/[0.06]">
        {steps.map(({ href, title, sub, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              onClick={() => track(href)}
              className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-[#E60A1C]/25 bg-[#E60A1C]/10 text-[#E60A1C]">
                <Icon size={17} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm sm:text-base font-bold text-[#16181D] group-hover:text-[#E60A1C] transition-colors">{title}</span>
                <span className="block text-xs sm:text-sm text-black/60">{sub}</span>
              </span>
              <ChevronRight size={18} aria-hidden="true" className="flex-shrink-0 text-black/40 transition-transform group-hover:translate-x-0.5 group-hover:text-[#E60A1C]" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
