/**
 * Zentrale Schalter und Statuszeilen für die Werte 2027/2028.
 *
 * Jede geplante Aktualisierung nach dem Start ist hier eine Ein-Zeilen-Änderung:
 *
 *   Wann                                   Änderung
 *   ─────────────────────────────────────  ──────────────────────────────────────
 *   nach jedem Verfahrensschritt           VERFAHRENSSCHRITT (→ LEGISLATION_STATUS) und
 *   (nächster: 2./3. Lesung im Bundestag,  lastUpdated der betroffenen Seiten in
 *   frühestens Januar 2027)                lib/pageDates.ts anheben; mit dem
 *                                          Beschluss auch LOHNSTEUER_AB_JANUAR_2027
 *   [erledigt 30.10.2026]                  ZUSATZBEITRAG_DURCHSCHNITT_2027 in
 *                                          data/krankenkassen.ts = 2,9
 *   [erledigt 7.12.2026]                   TABLE_TITLE_2027_FIRST = true
 *   Reform verkündet und PAP 2027 da       STANDARD_SZENARIO_2027 (lib/taxCalculator.ts),
 *                                          NETTO_2027 und LST_2027_OFFICIAL umstellen,
 *                                          vorher Tarif und PAP 2027 gegen die Engine prüfen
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
 * Stand 16.12.2026: Auf der amtlichen Tagesordnung der 117. bis 119. Sitzung
 * (16. bis 18. Dezember 2026, Stand 15.12.2026, 19.15 Uhr) steht das Gesetz
 * nicht. Das sind die letzten Sitzungen des Jahres, der Bundesrat tagt am
 * 18. Dezember zum letzten Mal. Ein Termin für die 2./3. Lesung ist nicht
 * bekannt; ein späterer Beschluss kann rückwirkend zum 1.1.2027 gelten.
 * Geprüft an https://www.bundestag.de/parlament/plenum/tagesordnungen
 */
const VERFAHRENSSCHRITT = "die 2./3. Lesung im Bundestag steht noch aus, ein Termin ist nicht bekannt";

/**
 * Übergangsregelung für den Lohnsteuerabzug ab Januar 2027.
 * BMF-Schreiben vom 4.12.2026 (IV C 5 - S 2361/00025/017/034): Bis zu einem
 * noch festzulegenden Termin nach Veröffentlichung des PAP 2027 rechnen
 * Arbeitgeber mit dem Programmablaufplan 2026 (BMF 12.11.2025); danach ist der
 * Lohnsteuerabzug grundsätzlich zu korrigieren (§ 41c EStG).
 */
export const LOHNSTEUER_AB_JANUAR_2027 = {
  datum: "4. Dezember 2026",
  iso: "2026-12-04",
  satz:
    "Nach dem Schreiben des Bundesfinanzministeriums vom 4. Dezember 2026 berechnen Arbeitgeber die Lohnsteuer ab Januar 2027 vorerst mit dem Programmablaufplan 2026 weiter. Wird die Reform später beschlossen, wird der Lohnsteuerabzug in der Regel nachträglich korrigiert",
  quelleName: "Haufe — BMF: Berechnung der Lohnsteuer ab Januar 2027",
  quelle: "https://www.haufe.de/steuern/finanzverwaltung/bmf-berechnung-der-lohnsteuer-ab-januar-2027_164_705028.html",
} as const;

/**
 * „Netto 2027“ heißt auf der ganzen Website: so, wie Arbeitgeber ab Januar 2027
 * abrechnen (STANDARD_SZENARIO_2027 in lib/taxCalculator.ts). Hier stehen die
 * Sätze dazu — für Fußnoten unter Tabellen und für Antworten im Fließtext. Seiten,
 * die die Steuerreform zeigen, nennen sie ausdrücklich „mit Steuerreform (Entwurf)“.
 */
export const NETTO_2027 = {
  /** Badge, Spaltenkopf, Zusatz in Klammern. */
  kurz: "Abrechnung ab Januar 2027",
  /** Fließtext, FAQ. */
  satz: "Gerechnet ist 2027 so, wie Arbeitgeber ab Januar abrechnen: die Lohnsteuer vorerst weiter nach den amtlichen Regeln 2026 (BMF-Schreiben vom 4. Dezember 2026), die Sozialabgaben mit den Werten 2027.",
  /** Fußnote unter Tabellen. */
  fussnote:
    "2027 wie ab Januar abgerechnet: Lohnsteuer vorerst weiter nach dem Programmablaufplan 2026 (BMF-Schreiben vom 4. Dezember 2026), Sozialabgaben mit den Werten 2027 (Beitragsbemessungsgrenzen 6.375 € und 8.850 €, Pflegezuschlag für Kinderlose 0,9 %). Die Steuerreform 2027 ist noch nicht beschlossen und nicht eingerechnet.",
} as const;

/**
 * Pflegeversicherung: Der Bundestag hat das Pflegeneuordnungsgesetz am
 * 11.12.2026 beschlossen (Kinderlosenzuschlag 0,9 statt 0,6 Punkte ab
 * 1.1.2027), der Bundesrat hat es am 18.12.2026 passieren lassen (1071. Sitzung,
 * TOP 50; BundesratKOMPAKT: Kinderlose zahlen damit 4,5 % statt 4,2 %).
 * Nächster Schritt: Verkündung im BGBl. — dann kurz/satz um die Fundstelle ergänzen.
 */
export const PFLEGE_2027_STATUS = {
  kurz: "beschlossen (Bundesrat 18.12.2026)",
  satz: "Das Pflegeneuordnungsgesetz ist beschlossen: Der Bundestag hat es am 11. Dezember 2026 verabschiedet, der Bundesrat hat es am 18. Dezember 2026 passieren lassen",
  quelle: "https://www.bundesrat.de/DE/plenum/bundesrat-kompakt/26/1071/1071-node.html",
  quelleName: "Bundesrat — BundesratKOMPAKT, 1071. Sitzung am 18.12.2026",
} as const;

/**
 * Stand des Gesetzgebungsverfahrens zum Einkommensteuerreformgesetz 2027.
 * Wird auf jeder Seite gezeigt, die die Reform erwähnt.
 * Quelle: BT-Drucksache 21/8235 vom 28.09.2026, https://dserver.bundestag.de/btd/21/082/2108235.pdf
 */
export const LEGISLATION_STATUS = {
  drucksache: "BT-Drs. 21/8235",
  /** Eine Zeile für den Seitenkopf: lang schiebt sie auf dem Handy den Rechner nach unten. */
  kopf: "Steuerreform nach dem Gesetzentwurf (BT-Drs. 21/8235), noch nicht beschlossen",
  /** Ein Absatz, ohne Schlusspunkt. */
  short: `Die Steuerreform 2027 ist noch nicht beschlossen: ${VERFAHRENSSCHRITT}. Bis dahin berechnen Arbeitgeber die Lohnsteuer nach den Regeln 2026`,
  /** Nur der Verfahrensschritt, für Fließtext nach einem Doppelpunkt. */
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
