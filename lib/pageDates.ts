/**
 * Ein Datum pro Seite.
 *
 * `PAGE_LAST_UPDATED` hält für jede Seite, deren Inhalt seit dem letzten
 * Engine-Stand redaktionell geändert wurde, ein eigenes, von Hand gesetztes
 * Datum (ISO). Dasselbe Datum speist
 *   - die sichtbare Zeile „Aktualisiert am …“ bzw. die Byline,
 *   - `dateModified` im JSON-LD der Seite,
 *   - `<lastmod>` dieser URL in der Sitemap (app/sitemap.ts).
 *
 * Seiten ohne Eintrag fallen auf `siteConfig.lastUpdatedISO` zurück — das
 * ebenfalls von Hand gesetzte Datum des letzten Engine-Stands.
 *
 * Regeln: Nie `new Date()` für ein angezeigtes „aktualisiert“-Datum. Ein Datum
 * nur dann auf heute setzen, wenn die Seite inhaltlich tatsächlich geändert
 * wurde.
 */
import { siteConfig } from "@/lib/authors";

export const PAGE_LAST_UPDATED: Record<string, string> = {
  "/": "2026-12-19",
  "/brutto-netto-rechner-2027": "2026-12-19",
  "/weihnachtsgeld-rechner": "2026-12-17",
  "/bonus-steuerrechner": "2026-10-05",
  "/brutto-netto-rechner-krankenkasse": "2026-12-19",
  "/sozialabgaben-rechner-2027": "2026-12-19",
  "/mindestlohn": "2026-10-23",
  "/abfindungsrechner": "2026-10-06",
  "/firmenwagenrechner": "2026-10-05",
  "/steuerklassenwechsel-rechner": "2026-10-05",
  "/steuerklasse-4-mit-faktor": "2026-12-18",
  "/beitragsbemessungsgrenze-2027": "2026-12-16",
  "/zusatzbeitrag-2027": "2026-12-19",
  "/pfaendungstabelle": "2026-10-25",
  "/steuerklassen": "2026-10-25",
  "/bafoeg-rechner": "2026-10-25",
  "/buergergeld-rechner": "2026-12-19",
  "/schonvermoegen-rechner": "2026-10-25",
  "/welche-steuerklasse-bin-ich": "2026-10-25",
  "/feiertage-2027": "2026-12-08",
  "/arbeitstage-2027": "2026-12-08",
  "/kalenderwochen-2027": "2026-12-08",
  "/aktivrente-rechner": "2026-12-08",
  "/muetterrente-rechner": "2026-12-09",
  "/altersteilzeit-rechner": "2026-12-09",
  "/kinderkrankengeld-rechner": "2026-12-09",
  "/pflegegeld-rechner": "2026-12-19",
  "/rentenbesteuerung-rechner": "2026-12-17",
  "/erwerbsminderungsrente-rechner": "2026-12-17",
  "/grenzsteuersatz-rechner": "2026-12-09",
  "/urlaubsabgeltung-rechner": "2026-12-09",
  "/brutto-netto-rechner-schweiz": "2026-12-09",
  "/bvg-abzug-rechner": "2026-12-09",
  "/ahv-abzug-schweiz": "2026-12-09",
  "/13-monatslohn-rechner-schweiz": "2026-12-09",
  "/rente-brutto-netto-rechner": "2026-12-14",
  "/minijob-rechner": "2026-12-14",
  "/pendlerpauschale-rechner": "2026-10-06",
  "/elterngeld-rechner": "2026-10-25",
  "/krankengeld-rechner": "2026-12-19",
  "/lohnfortzahlung-rechner": "2026-12-19",
  "/uebergangsgeld-rechner": "2026-12-19",
  "/uebergangsgebuehrnisse-rechner": "2026-12-19",
  "/uebergangsgeld-beamte-rechner": "2026-12-19",
  "/steuerrueckerstattung-rechner": "2026-10-06",
  "/arbeitslosengeld-rechner": "2026-10-06",
  "/jahressonderzahlung-rechner": "2026-10-06",
  "/kindergeld-rechner": "2026-12-16",
  "/kinderzuschlag-rechner": "2026-12-18",
  "/elternunterhalt-rechner": "2026-12-19",
  "/kinderbetreuungsgeld-rechner": "2026-12-18",
  "/schenkungssteuer-rechner-oesterreich": "2026-12-18",
  "/erbschaftssteuer-rechner-oesterreich": "2026-12-18",
  "/pendlerpauschale-rechner-oesterreich": "2026-12-18",
  "/familienbeihilfe-rechner-oesterreich": "2026-12-18",
  "/witwenpension-rechner-oesterreich": "2026-12-19",
  "/uebergangsgeld-rechner-oesterreich": "2026-12-19",
  "/rentenabschlag-rechner": "2026-12-19",
  "/teilrente-rechner": "2026-12-19",
  "/schenkungssteuer-rechner": "2026-12-18",
  "/erbschaftssteuer-rechner": "2026-12-18",
  "/lohnsteuerrechner": "2026-10-25",
  "/brutto-netto-rechner-vergleich": "2026-11-15",
  "/einkommensteuer-rechner-2027": "2026-12-16",
  "/teilzeit-rechner-oesterreich": "2026-12-16",
  "/pension-brutto-netto-rechner-oesterreich": "2026-12-18",
  "/netto-brutto-rechner-oesterreich": "2026-12-18",
  "/en/tax-classes-germany": "2026-12-18",
  "/en/average-salary-germany": "2026-12-19",
  "/zuschlaege-rechner": "2026-12-19",
  "/verpflegungsmehraufwand-rechner": "2026-12-19",
  "/ueberstunden-rechner": "2026-12-19",
  "/lehrer-gehalt-oesterreich": "2026-12-16",
  "/unterhaltsrechner": "2026-12-17",
  "/grundsicherung-rechner": "2026-12-19",
  "/einkommensteuer-rechner": "2026-12-17",
  "/lexikon": "2026-12-19",
  "/tvoed-rechner": "2026-12-07",
};

/**
 * Gemeinsamer redaktioneller Stand aller /krankenkasse/<slug>-Seiten (Abschnitt
 * „Zusatzbeitrag 2027“). Der Datenstand der Kassensätze bleibt davon getrennt
 * (ZUSATZBEITRAG_STAND in data/krankenkassen.ts).
 */
export const KRANKENKASSE_SEITEN_STAND = "2026-12-19";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** "2026-10-05" → "5. Oktober 2026" — ohne Date/Intl (keine Zeitzonen, kein Hydration-Mismatch). */
export function formatDatumDe(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${MONATE[m - 1]} ${y}`;
}

export interface PageStand {
  iso: string;
  display: string;
}

/** Stand einer Seite: eigener Eintrag oder der allgemeine Engine-Stand. */
export function pageStand(path: string): PageStand {
  const iso = PAGE_LAST_UPDATED[path] ?? siteConfig.lastUpdatedISO;
  return { iso, display: formatDatumDe(iso) };
}
