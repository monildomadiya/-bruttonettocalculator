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
  "/": "2026-12-25",
  "/brutto-netto-rechner-2027": "2026-12-25",
  "/weihnachtsgeld-rechner": "2026-12-25",
  "/bonus-steuerrechner": "2026-12-30",
  "/brutto-netto-rechner-krankenkasse": "2026-12-25",
  "/sozialabgaben-rechner-2027": "2026-12-25",
  "/mindestlohn": "2026-12-25",
  "/abfindungsrechner": "2026-12-25",
  "/firmenwagenrechner": "2026-12-30",
  "/steuerklassenwechsel-rechner": "2026-12-25",
  "/steuerklasse-4-mit-faktor": "2026-12-25",
  "/rentenerhoehung-2027": "2026-12-30",
  "/steuerfreibetrag-2027": "2026-12-30",
  "/steuerfreibetrag-2026": "2026-12-30",
  "/rechner/netto-zu-brutto": "2026-12-30",
  "/rechner/brutto-zu-netto": "2026-12-30",
  "/beitragsbemessungsgrenze-2027": "2026-12-30",
  "/zusatzbeitrag-2027": "2026-12-25",
  "/pfaendungstabelle": "2026-12-30",
  "/steuerklassen": "2026-12-25",
  "/bafoeg-rechner": "2026-12-25",
  "/buergergeld-rechner": "2026-12-25",
  "/schonvermoegen-rechner": "2026-12-25",
  "/welche-steuerklasse-bin-ich": "2026-12-25",
  "/feiertage-2027": "2026-12-08",
  "/arbeitstage-2027": "2026-12-30",
  "/kalenderwochen-2027": "2026-12-30",
  "/aktivrente-rechner": "2026-12-25",
  "/muetterrente-rechner": "2026-12-30",
  "/altersteilzeit-rechner": "2026-12-30",
  "/kinderkrankengeld-rechner": "2026-12-30",
  "/pflegegeld-rechner": "2026-12-19",
  "/rentenbesteuerung-rechner": "2026-12-25",
  "/erwerbsminderungsrente-rechner": "2026-12-30",
  "/grenzsteuersatz-rechner": "2026-12-25",
  "/urlaubsabgeltung-rechner": "2026-12-25",
  "/brutto-netto-rechner-schweiz": "2026-12-30",
  "/bvg-abzug-rechner": "2026-12-30",
  "/ahv-abzug-schweiz": "2026-12-30",
  "/13-monatslohn-rechner-schweiz": "2026-12-30",
  "/rente-brutto-netto-rechner": "2026-12-30",
  "/minijob-rechner": "2026-12-25",
  "/pendlerpauschale-rechner": "2026-12-25",
  "/elterngeld-rechner": "2026-12-25",
  "/krankengeld-rechner": "2026-12-25",
  "/lohnfortzahlung-rechner": "2026-12-25",
  "/uebergangsgeld-rechner": "2026-12-25",
  "/uebergangsgebuehrnisse-rechner": "2026-12-25",
  "/uebergangsgeld-beamte-rechner": "2026-12-25",
  "/steuerrueckerstattung-rechner": "2026-12-30",
  "/arbeitslosengeld-rechner": "2026-12-30",
  "/jahressonderzahlung-rechner": "2026-12-30",
  "/kindergeld-rechner": "2026-12-31",
  "/kinderzuschlag-rechner": "2026-12-25",
  "/elternunterhalt-rechner": "2026-12-25",
  "/kinderbetreuungsgeld-rechner": "2026-12-30",
  "/schenkungssteuer-rechner-oesterreich": "2026-12-30",
  "/erbschaftssteuer-rechner-oesterreich": "2026-12-30",
  "/pendlerpauschale-rechner-oesterreich": "2026-12-30",
  "/familienbeihilfe-rechner-oesterreich": "2026-12-30",
  "/witwenpension-rechner-oesterreich": "2026-12-30",
  "/uebergangsgeld-rechner-oesterreich": "2026-12-30",
  "/rentenabschlag-rechner": "2026-12-25",
  "/teilrente-rechner": "2026-12-25",
  "/schenkungssteuer-rechner": "2026-12-18",
  "/erbschaftssteuer-rechner": "2026-12-18",
  "/lohnsteuerrechner": "2026-12-25",
  "/brutto-netto-rechner-vergleich": "2026-12-25",
  "/einkommensteuer-rechner-2027": "2026-12-25",
  "/teilzeit-rechner-oesterreich": "2026-12-30",
  "/pension-brutto-netto-rechner-oesterreich": "2026-12-30",
  "/netto-brutto-rechner-oesterreich": "2026-12-30",
  "/en/tax-classes-germany": "2026-12-25",
  "/en/average-salary-germany": "2026-12-25",
  "/zuschlaege-rechner": "2026-12-25",
  "/verpflegungsmehraufwand-rechner": "2026-12-19",
  "/ueberstunden-rechner": "2026-12-30",
  "/lehrer-gehalt-oesterreich": "2026-12-30",
  "/unterhaltsrechner": "2026-12-25",
  "/grundsicherung-rechner": "2026-12-25",
  "/einkommensteuer-rechner": "2026-12-17",
  "/lexikon": "2026-12-25",
  "/tvoed-rechner": "2026-12-31",
  "/brutto-netto-rechner-beamte": "2026-12-25",
  "/dienstrad-rechner": "2026-12-30",
  "/private-krankenversicherung-vs-gesetzlich": "2026-12-25",
  "/rentenpunkte-rechner": "2026-12-30",
  "/rentenrechner": "2026-12-30",
  "/riester-rechner": "2026-12-25",
  "/tv-l-rechner": "2026-12-31",
  "/kindergeld-auszahlungstermine-2027": "2026-12-31",
  "/auszahlungstermine-2027": "2026-12-31",
  "/tvoed-sue-tabelle": "2026-12-30",
  "/tvoed-pflege-tabelle": "2026-12-30",
  "/witwenrente-rechner": "2026-12-25",
  "/wohngeld-rechner": "2026-12-25",
  // Seit dem Engine-Stand vom 25.12.2026 unverändert, deshalb eigenes Datum:
  "/brueckentage-rechner": "2026-11-15",
  "/brutto-netto-rechner-oesterreich": "2026-12-30",
  "/brutto-netto-rechner-oesterreich-2027": "2026-12-30",
  "/durchschnittsgehalt-oesterreich": "2026-12-30",
  "/kuendigungsfrist-rechner": "2026-12-30",
  "/lohnsteuer-oesterreich": "2026-12-30",
  "/mindestlohn-oesterreich": "2026-12-30",
  "/renteneintrittsalter-rechner": "2026-12-30",
  "/urlaubsanspruch-rechner": "2026-12-30",
  "/stundenlohn-rechner": "2026-12-30",
  "/jahresgehalt-rechner": "2026-12-30",
  "/lohnabrechnung-rechner": "2026-12-30",
  "/gehaltserhoehung-rechner": "2026-12-30",
  "/mutterschutz-rechner": "2026-12-30",
  "/kurzarbeitergeld-rechner": "2026-12-30",
  "/werkstudent-rechner": "2026-12-30",
};

/**
 * Gemeinsamer redaktioneller Stand aller /krankenkasse/<slug>-Seiten (Abschnitt
 * „Zusatzbeitrag 2027“). Der Datenstand der Kassensätze bleibt davon getrennt
 * (ZUSATZBEITRAG_2027_STAND in data/krankenkassen.ts).
 */
export const KRANKENKASSE_SEITEN_STAND = "2026-12-25";

/** Stand der Seiten /tv-l/<gruppe>, /tvoed-sue/<gruppe> und /tvoed-pflege/<gruppe>. */
export const TARIF_SEITEN_STAND = "2026-12-31";

/** Stand der Feiertags- und Brückentage-Seiten je Bundesland (lib/feiertage.ts). */
export const FEIERTAGE_SEITEN_STAND = "2026-12-08";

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
