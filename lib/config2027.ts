/**
 * Zentrale Schalter und Statuszeilen für die Werte 2027/2028.
 *
 * Jede geplante Aktualisierung nach dem Start ist hier eine Ein-Zeilen-Änderung:
 *
 *   Wann                                   Änderung
 *   ─────────────────────────────────────  ──────────────────────────────────────
 *   nach jedem Verfahrensschritt           VERFAHRENSSCHRITT (→ LEGISLATION_STATUS) und
 *   (nächster: 2./3. Lesung im Bundestag,  lastUpdated der betroffenen Seiten in
 *   erwartet 14.-18.12.2026)               lib/pageDates.ts anheben
 *   [erledigt 30.10.2026]                  ZUSATZBEITRAG_DURCHSCHNITT_2027 in
 *                                          data/krankenkassen.ts = 2,9
 *   [erledigt 7.12.2026]                   TABLE_TITLE_2027_FIRST = true
 *   BMF veröffentlicht den PAP 2027        Engine prüfen, dann LST_2027_OFFICIAL = true
 *   [erledigt 7.12.2026: Bundesrat hat     BBG_2027_STATUS, BBG_2027_FINAL
 *    am 20.11.2026 zugestimmt]
 *   Dez. 2026: Verwaltungsräte der Kassen  zusatzbeitrag2027 je Kasse in
 *   beschließen die Sätze 2027             data/krankenkassen.ts (Termine stehen
 *                                          dort im Kopfkommentar)
 *
 * Die Zahlen selbst stehen weiter in der Engine (`lib/taxCalculator.ts`) —
 * hier stehen nur Status, Wortlaut und Schalter.
 */
import { ENTWURF, SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";

/**
 * Letzter Verfahrensschritt — nach der 2./3. Lesung hier anpassen.
 *
 * Stand 8.12.2026: Die ursprünglich für November geplante Schlussabstimmung
 * wurde verschoben, weil Existenzminimumbericht und Steuerprogressionsbericht
 * noch fehlten. Finanzminister Klingbeil sagte am 5. Dezember 2026, der
 * Bundestag könne das Gesetz „nächste Woche“ beschließen — auf der amtlichen
 * Tagesordnung der 114. bis 116. Sitzung (9. bis 11. Dezember 2026, Stand
 * 7.12.2026, 14.45 Uhr) steht es aber nicht. Damit bleibt nur die letzte
 * Sitzungswoche des Jahres vom 14. bis 18. Dezember 2026; der Bundesrat tagt
 * am 18. Dezember 2026 zum letzten Mal in diesem Jahr. Geprüft an
 * https://www.bundestag.de/parlament/plenum/tagesordnungen
 */
const VERFAHRENSSCHRITT =
  "Anhörung im Finanzausschuss am 4. November 2026; in der Sitzungswoche vom 9. bis 11. Dezember 2026 stand das Gesetz nicht auf der Tagesordnung, die 2./3. Lesung wird daher in der letzten Sitzungswoche des Jahres (14. bis 18. Dezember 2026) erwartet, der Bundesrat tagt am 18. Dezember 2026";

/**
 * Stand des Gesetzgebungsverfahrens zum Einkommensteuerreformgesetz 2027.
 * Wird auf jeder Seite gezeigt, die die Reform erwähnt.
 * Quelle: BT-Drucksache 21/8235 vom 28.09.2026, https://dserver.bundestag.de/btd/21/082/2108235.pdf
 */
export const LEGISLATION_STATUS = {
  drucksache: "BT-Drs. 21/8235",
  /** "2027 nach Regierungsentwurf (BT-Drs. 21/8235) — Anhörung im Finanzausschuss am 4. November 2026, 2./3. Lesung im Bundestag steht aus" */
  short: `2027 nach Regierungsentwurf (BT-Drs. 21/8235) · ${VERFAHRENSSCHRITT}`,
  /** Nur der Verfahrensschritt, für Meta-Beschreibungen (dort ist Platz knapp). */
  schritt: VERFAHRENSSCHRITT,
  quelle: ENTWURF.quelle,
} as const;

/**
 * Beitragsbemessungsgrenzen 2027 endgültig? Solange `false`, steht unter jeder
 * BBG-Tabelle 2027 der Hinweis aus BBG_2027_STATUS. Quelle der Werte:
 * SV_RECHENGROESSEN_2027_ENTWURF (Referentenentwurf BMAS vom 21.09.2026,
 * Kabinettsbeschluss vom 07.10.2026 mit denselben Werten).
 */
export const BBG_2027_FINAL = true;

/**
 * Verfahrensstand der Sozialversicherungsrechengrößen-Verordnung 2027 — eine
 * Stelle für jeden Satz, der sagt, wie verbindlich die Grenzen 2027 sind.
 *
 * Stand 7.12.2026: Der Bundesrat hat der Verordnung am 20. November 2026
 * zugestimmt (BR-Drs. 576/26); die Werte stehen damit fest und gelten ab dem
 * 1. Januar 2027. Die Fundstelle im Bundesgesetzblatt war am 7.12.2026 noch
 * nicht veröffentlicht — deshalb steht hier die Mitteilung der Deutschen
 * Rentenversicherung vom Tag der Zustimmung und keine erfundene BGBl-Nummer.
 * Die Zahlen selbst sind gegenüber Referentenentwurf und Kabinettsbeschluss
 * unverändert geblieben (siehe SV_RECHENGROESSEN_2027_ENTWURF).
 */
export const BBG_2027_STATUS = {
  /** Für Badges und Tabellenzellen. */
  kurz: "Bundesrat 20.11.2026",
  /** Für Fließtext: „Die Grenzen sind …“ */
  satz: "am 20. November 2026 vom Bundesrat beschlossen und gelten ab 1. Januar 2027",
  /** Für Quellenangaben. */
  quelleName: "Sozialversicherungsrechengrößen 2027: Bundesrat stimmt zu (DRV, 20.11.2026)",
  quelle:
    "https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/261120-sv-rechengroessen-vo-2027.html",
  datum: "2026-11-20",
} as const;

/**
 * Hat das BMF den amtlichen Programmablaufplan 2027 veröffentlicht? Solange
 * `false`, ist die Lohnsteuertabelle 2027 als „vorläufig“ gekennzeichnet
 * (Titel, H1, Hinweis).
 */
export const LST_2027_OFFICIAL = false;

/**
 * Brutto-Netto-Tabelle: 2027 zuerst im Titel (ab Dezember 2026, wenn die
 * Suchen nach 2027 die nach 2026 überholen).
 */
export const TABLE_TITLE_2027_FIRST = true;

/**
 * Gesetzlicher Mindestlohn je Stunde.
 * 2026: 13,90 €, 2027: 14,60 € — Beschluss der Mindestlohnkommission vom
 * 27.06.2025, per Verordnung der Bundesregierung verbindlich gemacht.
 * https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mindestlohn/mindestlohn.html
 */
export const MINDESTLOHN = { 2026: 13.9, 2027: 14.6 } as const;

/**
 * Minijob-Grenze (Geringfügigkeitsgrenze), § 8 Abs. 1a SGB IV:
 * Mindestlohn × 130 ÷ 3, auf volle Euro aufgerundet → 603 € (2026), 633 € (2027).
 */
export const MINIJOB_GRENZE = {
  2026: Math.ceil((MINDESTLOHN[2026] * 130) / 3),
  2027: Math.ceil((MINDESTLOHN[2027] * 130) / 3),
} as const;
