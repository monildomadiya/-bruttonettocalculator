"use client";

import { usePathname } from "next/navigation";
import RelatedCalculators from "./RelatedCalculators";
import { getRelatedCalculators } from "@/lib/related";

/**
 * Drops a topically-relevant "Ähnliche Rechner" internal-linking block at the
 * bottom of every content page automatically — no per-page wiring needed.
 *
 * Rendered once in the root layout (above the footer). The links are computed
 * from the current path and are present in the server-rendered HTML (usePathname
 * resolves during SSR), so they are fully crawlable and lift internal-link
 * equity, pages-per-session, and ad impressions per visit.
 *
 * Skipped where it doesn't belong: the homepage (already has the full hub),
 * legal/thin pages, the admin area, and the handful of pages that already ship
 * their own hand-curated related block.
 */

// Pages that already render their own <RelatedCalculators> with curated links.
const HAS_OWN_BLOCK = new Set([
  "/arbeitgeber-brutto-netto-rechner",
  "/arbeitslosengeld-rechner",
  "/firmenwagenrechner",
  "/mindestlohn",
  "/private-krankenversicherung-vs-gesetzlich",
  "/stundenlohn-rechner",
  "/weihnachtsgeld-rechner",
  // Expat-Seiten: eigener "Weitere"-Block in ihrer Sprache (components/expat).
  "/ro/calculator-salariu-germania",
  "/ro/clase-de-impozitare-germania",
  "/ro/salariu-minim-germania",
  "/tr/almanya-maas-hesaplama",
  "/tr/almanya-vergi-siniflari",
  "/tr/almanya-asgari-ucret",
  "/uk/kalkuliator-zarplaty-nimechchyna",
  "/uk/podatky-nimechchyna",
  "/uk/minimalna-zarplata-nimechchyna",
]);

// Pages where a related-tools block adds no value.
const EXCLUDED = new Set([
  "/",
  "/datenschutz",
  "/impressum",
  "/kontakt",
  "/ueber-uns",
]);

/** Überschrift und Linktext in der Sprache der Seite. */
const TEXTE: Record<string, { titel: string; link: string }> = {
  de: { titel: "Ähnliche Rechner & Tools", link: "Öffnen" },
  en: { titel: "Related calculators", link: "Open" },
  pl: { titel: "Inne kalkulatory", link: "Otwórz" },
};

/**
 * Whether the auto related-tools block renders on this path.
 */
export function hasRelatedTools(pathname: string): boolean {
  if (pathname.startsWith("/admin") || EXCLUDED.has(pathname) || HAS_OWN_BLOCK.has(pathname)) {
    return false;
  }
  return getRelatedCalculators(pathname, 6).length > 0;
}

export default function RelatedToolsAuto() {
  const pathname = usePathname() || "/";
  if (!hasRelatedTools(pathname)) return null;

  const links = getRelatedCalculators(pathname, 6);

  const sprache = TEXTE[pathname.split("/")[1]] ?? TEXTE.de;

  return (
    <RelatedCalculators
      title={sprache.titel}
      linkText={sprache.link}
      links={links}
      className="border-t border-black/[0.08] pt-10 mt-4"
    />
  );
}
