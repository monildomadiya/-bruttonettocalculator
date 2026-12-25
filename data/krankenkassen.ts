/**
 * Kassenindividuelle KV-Zusatzbeiträge 2026 (§ 242 SGB V).
 *
 * Der allgemeine Beitragssatz von 14,6 % ist für alle gesetzlichen Kassen
 * gleich (§ 241 SGB V). Unterschiede zwischen den Kassen entstehen
 * ausschließlich über den Zusatzbeitrag, den jede Kasse selbst festlegt.
 * Beide Sätze werden seit 2019 paritätisch getragen — für den Arbeitnehmer
 * zählt also die Hälfte.
 *
 * Der amtliche *durchschnittliche* Zusatzbeitrag 2026 liegt bei 2,9 %
 * (Bekanntmachung des BMG nach § 242a SGB V). Er ist nur ein Rechenwert für
 * die Prognose der Kassenfinanzen — er ist NICHT der Satz, den eine konkrete
 * Kasse erhebt. Genau das ist der Grund, warum viele Brutto-Netto-Rechner
 * (auch dieser, bis zu diesem Datenstand) beim eigenen Gehaltszettel
 * danebenliegen.
 *
 * DATENSTAND: Sätze 2026 am 14.12.2026 gegen krankenkasseninfo.de geprüft, am
 * 25.12.2026 mit data/kassenliste.ts abgeglichen (vier Portale, alle Kassen).
 *
 * WARTUNG: Zusatzbeiträge können unterjährig geändert werden (die Kasse muss
 * dann ein Sonderkündigungsrecht einräumen). Diese Tabelle daher mindestens
 * quartalsweise gegen die Kassensatzungen prüfen und ZUSATZBEITRAG_2027_STAND
 * mitziehen — die Seite weist den Datenstand sichtbar aus.
 *
 * SÄTZE 2027 (Stand 25.12.2026): `zusatzbeitrag2027` steht nur, wo die Kasse ihren
 * Satz selbst veröffentlicht hat; der Link daneben ist diese Veröffentlichung.
 * Ohne eigene Mitteilung mit Zahl: HEK (TK/HEK-Mitteilung vom 18.12. nennt den Satz,
 * keinen Beschluss) und Salus BKK (nur Portale) — beide bleiben
 * `zusatzbeitrag2027Plan`. Genehmigung der Aufsicht laut Kasse noch offen: Mobil
 * Krankenkasse, KNAPPSCHAFT, BKK24.
 *
 * Alle Kassen (auch ohne eigene Seite) stehen in data/kassenliste.ts. Beide Dateien
 * zusammen ändern: `npm run test:kassen` vergleicht die Sätze.
 */

/**
 * Datum, bis zu dem die Sätze 2027 (Feld `zusatzbeitrag2027` bzw.
 * `zusatzbeitrag2027Plan`) nachgeführt sind. Getrennt vom Stand der Sätze
 * 2026, weil im Dezember fast täglich eine Kasse beschließt — diese Zeile
 * steht sichtbar auf /zusatzbeitrag-2027 und auf jeder Kassenseite.
 */
export const ZUSATZBEITRAG_2027_STAND = "25. Dezember 2026";
export const ZUSATZBEITRAG_2027_STAND_ISO = "2026-12-25";

/** Amtlicher durchschnittlicher Zusatzbeitrag 2026 (§ 242a SGB V). */
export const DURCHSCHNITT_ZUSATZBEITRAG_2026 = 2.9;

/**
 * Amtlicher durchschnittlicher Zusatzbeitrag 2027 (§ 242a SGB V): vom BMG am
 * 30.10.2026 auf unveränderte 2,9 % festgelegt, auf Grundlage des
 * GKV-Schätzerkreises vom 14.10.2026. Reiner Rechenwert — die einzelnen
 * Kassen beschließen ihre eigenen Sätze im Dezember (Feld `zusatzbeitrag2027`).
 * Beleg und Datum stehen in `ZUSATZBEITRAG_2027_FESTLEGUNG`.
 */
export const ZUSATZBEITRAG_DURCHSCHNITT_2027: number | null = 2.9;

/**
 * Die BMG-Festlegung selbst — Datum und Beleg, damit die Seiten den Wert
 * zitieren können, statt ihn nur zu behaupten.
 * Quelle: BMG-Pressemitteilung vom 30.10.2026 („Zusatzbeitragssatz bleibt auch
 * 2027 stabil“), am selben Tag bestätigt vom vdek. Eine Fundstelle im
 * Bundesanzeiger nennen beide Mitteilungen nicht — deshalb steht hier die
 * Pressemitteilung und keine erfundene BAnz-Nummer.
 */
export const ZUSATZBEITRAG_2027_FESTLEGUNG = {
  wert: 2.9,
  datum: "30. Oktober 2026",
  iso: "2026-10-30",
  quelle: "https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt",
  quelleName: "BMG — Zusatzbeitragssatz bleibt auch 2027 stabil (30.10.2026)",
} as const;

/** Allgemeiner Beitragssatz der GKV (§ 241 SGB V) — für alle Kassen identisch. */
export const ALLGEMEINER_BEITRAGSSATZ = 14.6;

export type Kassenart = "AOK" | "BKK" | "IKK" | "Ersatzkasse" | "Knappschaft";

/**
 * Was eine Kasse für 2027 ANGEKÜNDIGT hat, bevor ihr Verwaltungsrat (bzw. die
 * Vertreterversammlung) verbindlich entscheidet.
 *
 * Warum das ein eigenes Feld bekommt: Die Kassen beschließen ihre Sätze erst
 * Mitte/Ende Dezember, gesucht wird nach "<kasse> zusatzbeitrag 2027" aber
 * schon seit November. In diesen Wochen veröffentlichen Vorstände und
 * Ausschüsse ihre Vorschläge per Pressemitteilung — das ist eine belegbare
 * Tatsache, keine Schätzung. Sie wird deshalb als Vorschlag MIT Gremium,
 * Datum und Beschlusstermin ausgewiesen und nie als geltender Satz. Sobald
 * der Beschluss vorliegt, wandert die Zahl nach `zusatzbeitrag2027` und
 * dieses Feld entfällt.
 */
export interface Zusatzbeitrag2027Plan {
  /**
   * Vorgeschlagener Satz in Prozent. Fehlt bewusst, wenn die Kasse eine
   * Änderung angekündigt, aber keine Zahl genannt hat.
   */
  satz?: number;
  /** Richtung — vor allem dann wichtig, wenn `satz` fehlt. */
  richtung?: "sinkt" | "steigt" | "unveraendert";
  /** Wer den Vorschlag gemacht hat ("Der Vorstand", "Der Haushaltsausschuss" …). */
  gremium: string;
  /**
   * Gesetzt, wenn die Zahl nur aus einem Vergleichsportal stammt und die Kasse
   * selbst nichts veröffentlicht hat. Die Seiten nennen dann das Portal als
   * Quelle, `bekanntgabe` ist dessen Stand.
   */
  ueberPortal?: string;
  /** Bekanntgabe des Vorschlags, lesbar und als ISO-Datum. */
  bekanntgabe: string;
  bekanntgabeIso: string;
  /** Sitzung, die verbindlich entscheidet; leer, wenn nur "im Dezember" bekannt ist. */
  beschlussAm?: string;
  beschlussAmIso?: string;
  /** Beleg. */
  quelle: string;
  quelleName: string;
}

export interface Krankenkasse {
  /** URL-/Query-tauglicher Schlüssel. */
  slug: string;
  name: string;
  /** Zusatzbeitrag 2026 in Prozent (z. B. 2.69). */
  zusatzbeitrag: number;
  /**
   * Zusatzbeitrag ab 1.1.2027 in Prozent — erst eintragen, wenn die Kasse ihn
   * beschlossen und veröffentlicht hat (in der Regel im Dezember). Ohne Wert
   * zeigt die Seite "noch nicht festgelegt", nie eine Schätzung.
   */
  zusatzbeitrag2027?: number;
  /** Datum, an dem die Kasse ihren Satz 2027 veröffentlicht hat (ISO), zusammen mit `zusatzbeitrag2027` pflegen. */
  zusatzbeitrag2027Bekanntgabe?: string;
  /** Beleg für den Satz 2027 (Satzung/Pressemitteilung der Kasse). */
  zusatzbeitrag2027Quelle?: string;
  /** Einschränkung eines beschlossenen Satzes, z. B. die noch fehlende Genehmigung der Aufsicht. */
  zusatzbeitrag2027Vorbehalt?: string;
  /**
   * Der ANGEKÜNDIGTE Satz 2027, solange der verbindliche Beschluss aussteht —
   * siehe `Zusatzbeitrag2027Plan`. Bewusst getrennt von `zusatzbeitrag2027`:
   * Der Rechner rechnet nur mit beschlossenen Sätzen, die Seite darf den
   * angekündigten aber nennen, weil genau danach gesucht wird.
   */
  zusatzbeitrag2027Plan?: Zusatzbeitrag2027Plan;
  /** Kassenart nach SGB V (§§ 143 ff.). */
  art: Kassenart;
  /** Bundesweit wählbar oder nur in bestimmten Regionen geöffnet. */
  bundesweit: boolean;
  /** Kurzhinweis zur Region/Besonderheit, wenn nicht bundesweit. */
  region?: string;
}

/**
 * Kassen mit eigener Seite (/krankenkasse/<slug>), aufsteigend nach Satz 2026.
 * Die vollständige Liste aller Kassen steht in data/kassenliste.ts.
 */
export const KRANKENKASSEN_2026: Krankenkasse[] = [
  {
    slug: "bkk-firmus", name: "BKK firmus", zusatzbeitrag: 2.18, art: "BKK", bundesweit: false,
    region: "Baden-Württemberg, Bayern, Berlin, Bremen, Hamburg, Hessen, Niedersachsen, Nordrhein-Westfalen, Sachsen, Sachsen-Anhalt",
    // PM der Kasse vom 17.12.2026: Verwaltungsrat setzt den Satz ab 1.1.2027 auf 2,48 % fest.
    zusatzbeitrag2027: 2.48,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.bkk-firmus.de/unternehmen/presse/presse-detail/bkk-firmus-bleibt-auch-in-2027-guenstig",
  },
  {
    slug: "aok-rheinland-pfalz-saarland", name: "AOK Rheinland-Pfalz/Saarland", zusatzbeitrag: 2.47, art: "AOK", bundesweit: false, region: "Rheinland-Pfalz, Saarland",
    // Verwaltungsrat am 14.12.2026: von 2,47 auf 2,68 % — die erste Erhöhung dieser Auswahl.
    zusatzbeitrag2027: 2.68,
    zusatzbeitrag2027Bekanntgabe: "2026-12-14",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/rps/pm/zusatzbeitrag-2027/",
  },
  {
    slug: "tui-bkk", name: "TUI BKK", zusatzbeitrag: 2.5, art: "BKK", bundesweit: true,
    // Beitragsübersicht der Kasse für Firmenkunden, gelesen am 25.12.2026: Zusatzbeitrag 2,70 v. H.
    zusatzbeitrag2027: 2.7,
    zusatzbeitrag2027Quelle: "https://www.tui-bkk.de/firmenkunden/beitragsgroessen-termine-und-formulare",
  },
  {
    slug: "hkk", name: "hkk Krankenkasse", zusatzbeitrag: 2.59, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 16.12.2026, PM der Kasse vom 17.12.2026: unverändert 2,59 %.
    zusatzbeitrag2027: 2.59,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.hkk.de/presse/pressemitteilungen/2026-12-17-preisfuehrerschaft-2027",
  },
  {
    slug: "audi-bkk", name: "Audi BKK", zusatzbeitrag: 2.6, art: "BKK", bundesweit: true,
    zusatzbeitrag2027: 2.6,
    zusatzbeitrag2027Bekanntgabe: "2026-12-04",
    zusatzbeitrag2027Quelle: "https://www.audibkk.de/portale/presse/default-583df158e2d1a6eb2e58fb1ebaf92bc2",
  },
  {
    slug: "tk", name: "Techniker Krankenkasse (TK)", zusatzbeitrag: 2.69, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 16.12.2026, PM der Kasse vom selben Tag: bleibt 2027 stabil bei 2,69 %.
    zusatzbeitrag2027: 2.69,
    zusatzbeitrag2027Bekanntgabe: "2026-12-16",
    zusatzbeitrag2027Quelle: "https://www.tk.de/presse/themen/gesundheitssystem/selbstverwaltung/zusatzbeitrag-2027-stabil-2231500",
  },
  {
    slug: "aok-bayern", name: "AOK Bayern", zusatzbeitrag: 2.69, art: "AOK", bundesweit: false, region: "Bayern",
    // Verwaltungsrat, Meldung der Kasse vom 15.12.2026: unverändert 2,69 %.
    zusatzbeitrag2027: 2.69,
    zusatzbeitrag2027Bekanntgabe: "2026-12-15",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pk/bayern/news/verwaltungsrat-beschliesst-stabilen-zusatzbeitrag-2027/",
  },
  {
    slug: "aok-sachsen-anhalt", name: "AOK Sachsen-Anhalt", zusatzbeitrag: 2.89, art: "AOK", bundesweit: false, region: "Sachsen-Anhalt",
    // PM der Kasse vom 8.10.2026: Zusatzbeitrag 2027 unverändert 2,89 %, gesamt 17,49 % ab 1.1.2027.
    zusatzbeitrag2027: 2.89,
    zusatzbeitrag2027Bekanntgabe: "2026-10-08",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/sachsen-anhalt/pm/zusatzbeitrag-der-aok-sachsen-anhalt-bleibt-stabil/",
  },
  {
    slug: "hek", name: "HEK Hanseatische Krankenkasse", zusatzbeitrag: 2.89, art: "Ersatzkasse", bundesweit: true,
    // Gemeinsame PM von TK und HEK vom 18.12.2026: Fusion zum 1.7.2027 in Vorbereitung (dann 2,69 %).
    // Der HEK-Satz „liegt bei 2,89 %“; einen Beschluss zum Satz 2027 nennt sie nicht, deshalb Plan.
    zusatzbeitrag2027Plan: {
      satz: 2.89, richtung: "unveraendert", gremium: "Die Kasse selbst (gemeinsame Mitteilung mit der TK)",
      bekanntgabe: "18. Dezember 2026", bekanntgabeIso: "2026-12-18",
      quelle: "https://www.tk.de/presse/themen/gesundheitssystem/tk-und-hek-streben-fusion-an-2231626",
      quelleName: "TK und HEK streben Fusion an (18.12.2026)",
    },
  },
  {
    slug: "aok-hessen", name: "AOK Hessen", zusatzbeitrag: 2.98, art: "AOK", bundesweit: false, region: "Hessen",
    // Verwaltungsrat am 17.12.2026 (Haushaltsplan 2027): Anhebung von 2,98 auf 3,18 % zum Jahreswechsel.
    zusatzbeitrag2027: 3.18,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/hessen/nachricht/haushaltsplaene-verabschiedet/",
  },
  {
    slug: "aok-niedersachsen", name: "AOK Niedersachsen", zusatzbeitrag: 2.98, art: "AOK", bundesweit: false, region: "Niedersachsen",
    // PM der Kasse vom 16.12.2026: Senkung auf 2,79 % ab 1.1.2027.
    zusatzbeitrag2027: 2.79,
    zusatzbeitrag2027Bekanntgabe: "2026-12-16",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/niedersachsen/pm/aok-niedersachsen-senkt-den-beitragssatz/",
  },
  {
    slug: "aok-baden-wuerttemberg", name: "AOK Baden-Württemberg", zusatzbeitrag: 2.99, art: "AOK", bundesweit: false, region: "Baden-Württemberg",
    // Verwaltungsrat am 17.12.2026, PM der Kasse: Zusatzbeitragssatz bleibt bei 2,99 %.
    zusatzbeitrag2027: 2.99,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/bw/pm/beitragssatz-2027/",
  },
  {
    slug: "aok-nordwest", name: "AOK NordWest", zusatzbeitrag: 2.99, art: "AOK", bundesweit: false, region: "Westfalen-Lippe, Schleswig-Holstein",
    // PM vom 15.12.2026 zur Haushaltssitzung des Verwaltungsrats: Die Kasse „garantiert“ den
    // stabilen Satz (2,99 %, gesamt 17,59 %) ab 1.1.2027.
    zusatzbeitrag2027: 2.99,
    zusatzbeitrag2027Bekanntgabe: "2026-12-15",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/nordwest/pm/aok-verwaltungsrat-reformen-gesundheitswesen-2026/",
  },
  {
    slug: "aok-plus", name: "AOK PLUS", zusatzbeitrag: 3.1, art: "AOK", bundesweit: false, region: "Sachsen, Thüringen",
    // Verwaltungsrat am 18.12.2026 in Weimar: Anhebung von 3,1 auf 3,38 % zum 1.1.2027.
    zusatzbeitrag2027: 3.38,
    zusatzbeitrag2027Bekanntgabe: "2026-12-18",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/plus/medieninformationen/verwaltungsrat-beschliesst-zusatzbeitragssatz/",
  },
  {
    slug: "bosch-bkk", name: "Bosch BKK", zusatzbeitrag: 3.18, art: "BKK", bundesweit: false,
    region: "alle Bundesländer außer Bremen und Schleswig-Holstein",
    // Beitragsseite der Kasse: Verwaltungsrat am 8.12.2026, Zusatzbeitrag bleibt bei 3,18 %.
    zusatzbeitrag2027: 3.18,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://www.bosch-bkk.de/beitraege-und-tarife/mitgliedschaft-und-beitraege/",
  },
  {
    slug: "dak", name: "DAK-Gesundheit", zusatzbeitrag: 3.2, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 17.12.2026, PM der Kasse: Zusatzbeitrag bleibt stabil bei 3,2 %.
    zusatzbeitrag2027: 3.2,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.dak.de/presse/bundesthemen/politik-unternehmensnachrichten/dak-gesundheit-haelt-beitragssatz-2027-stabil_241038",
  },
  {
    slug: "aok-bremen-bremerhaven", name: "AOK Bremen/Bremerhaven", zusatzbeitrag: 3.29, art: "AOK", bundesweit: false, region: "Bremen",
    // Verwaltungsrat am 15.12.2026: Zusatzbeitrag bleibt bei 3,29 %.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-15",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pk/bremen/news/zusatzbeitrag-bleibt-2027-stabil/",
  },
  {
    slug: "aok-rheinland-hamburg", name: "AOK Rheinland/Hamburg", zusatzbeitrag: 3.29, art: "AOK", bundesweit: false, region: "Rheinland, Hamburg",
    // PM vom 17.12.2026 zum Haushalt 2027: Zusatzbeitrag bleibt bei 3,29 %.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/rh/pm/finanzierung-der-gesetzlichen-krankenversicherung-dauerhaft-sichern/",
  },
  {
    slug: "barmer", name: "BARMER", zusatzbeitrag: 3.29, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 18.12.2026 in Berlin: Beitragssatz bleibt stabil (3,29 %), Sitzungsbericht der Kasse.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-18",
    zusatzbeitrag2027Quelle: "https://www.barmer.de/ueberuns/verwaltungsrat/sitzungen/berichte-und-termine-2026-1491120",
  },
  {
    slug: "salus-bkk", name: "Salus BKK", zusatzbeitrag: 3.29, art: "BKK", bundesweit: true,
    // Zwei Portale führen den Satz als unverändert; eine Mitteilung der Kasse fehlt — deshalb nicht „steht fest“.
    zusatzbeitrag2027Plan: {
      satz: 3.29, richtung: "unveraendert", gremium: "Die Kasse", ueberPortal: "gesetzlichekrankenkassen.de",
      bekanntgabe: "16. Dezember 2026", bekanntgabeIso: "2026-12-16",
      quelle: "https://www.gesetzlichekrankenkassen.de/kasse/78/Salus+BKK",
      quelleName: "gesetzlichekrankenkassen.de — Salus BKK: gleichbleibender Zusatzbeitrag über den Jahreswechsel hinaus",
    },
  },
  {
    slug: "ikk-gesund-plus", name: "IKK gesund plus", zusatzbeitrag: 3.39, art: "IKK", bundesweit: true,
    // PM vom 15.12.2026: Haushalt 2027 beschlossen, Beitragssatz aus der Fusion mit der IKK Brandenburg
    // und Berlin (1.10.2026) bestätigt; die Beitragsseite der Kasse nennt 3,39 %.
    zusatzbeitrag2027: 3.39,
    zusatzbeitrag2027Bekanntgabe: "2026-12-15",
    zusatzbeitrag2027Quelle: "https://www.ikk-gesundplus.de/fileadmin/redaktion/ikk-gesundplus.de/dokumente/Pressemitteilungen/PM_2026-12-15_VWR_Haushalt_Stabilitaet.pdf",
  },
  {
    slug: "aok-nordost", name: "AOK Nordost", zusatzbeitrag: 3.5, art: "AOK", bundesweit: false, region: "Berlin, Brandenburg, Mecklenburg-Vorpommern",
    // PM vom 18.12.2026: Verwaltungsrat beschließt den Haushalt 2027, Zusatzbeitrag unverändert 3,5 %.
    zusatzbeitrag2027: 3.5,
    zusatzbeitrag2027Bekanntgabe: "2026-12-18",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/nordost/pm/haushalt-zusatzbeitrag/",
  },
  {
    slug: "novitas-bkk", name: "novitas bkk", zusatzbeitrag: 3.6, art: "BKK", bundesweit: true,
    // Beitragsseite der Kasse: ab 1.1.2027 weiterhin 3,6 %.
    zusatzbeitrag2027: 3.6,
    zusatzbeitrag2027Quelle: "https://www.novitas-bkk.de/de/leistungen-mitgliedschaft/beitragssatz",
  },
  {
    slug: "bahn-bkk", name: "BAHN-BKK", zusatzbeitrag: 3.65, art: "BKK", bundesweit: true,
    // Verwaltungsrat am 10.12.2026: Senkung von 3,65 auf 3,1 % zum 1.1.2027.
    zusatzbeitrag2027: 3.1,
    zusatzbeitrag2027Bekanntgabe: "2026-12-10",
    zusatzbeitrag2027Quelle: "https://www.presseportal.de/pm/53127/6407865",
  },
  {
    slug: "big-direkt", name: "BIG direkt gesund", zusatzbeitrag: 3.69, art: "IKK", bundesweit: true,
    // Verwaltungsrat am 15.12.2026: Senkung von 3,69 auf 3,39 %.
    zusatzbeitrag2027: 3.39,
    zusatzbeitrag2027Bekanntgabe: "2026-12-15",
    zusatzbeitrag2027Quelle: "https://www.big-direkt.de/de/verwaltungsrat-beschliesst-big-direkt-gesund-senkt-zusatzbeitrag-auf-339-prozent",
  },
  {
    slug: "pronova-bkk", name: "pronova BKK", zusatzbeitrag: 3.7, art: "BKK", bundesweit: true,
    // Vorschlag des Vorstands am 2.12.2026, laut Update der Kasse vom 8.12.2026 vom Verwaltungsrat
    // angenommen: Senkung von 3,7 auf 3,6 % zum 1.1.2027.
    zusatzbeitrag2027: 3.6,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://www.pronovabkk.de/unternehmen/presse/pressemitteilungen/pressemitteilungen-2026/26-12-02-zusatzbeitragssenkung.html",
  },
  {
    slug: "kkh", name: "KKH Kaufmännische Krankenkasse", zusatzbeitrag: 3.78, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 19.12.2026, PM vom 21.12.2026: Zusatzbeitrag bleibt bei 3,78 %.
    zusatzbeitrag2027: 3.78,
    zusatzbeitrag2027Bekanntgabe: "2026-12-21",
    zusatzbeitrag2027Quelle: "https://www.kkh.de/presse/pressemeldungen/beitrag2027",
  },
  {
    slug: "vivida-bkk", name: "vivida bkk", zusatzbeitrag: 3.79, art: "BKK", bundesweit: true,
    // Beitragsseite der Kasse: Senkung um 0,2 Punkte auf 3,59 % zum 1.1.2027.
    zusatzbeitrag2027: 3.59,
    zusatzbeitrag2027Quelle: "https://www.vividabkk.de/de/leistungen/zusatzbeitrag",
  },
  {
    slug: "sbk", name: "SBK Siemens-Betriebskrankenkasse", zusatzbeitrag: 3.8, art: "BKK", bundesweit: true,
    // Verwaltungsrat am 8.12.2026: Senkung von 3,8 auf 3,29 % zum 1.1.2027.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://www.sbk.org/presse/sbk-senkt-zusatzbeitrag-versicherte-profitieren-ab-2027-direkt/",
  },
  {
    slug: "ikk-classic", name: "IKK classic", zusatzbeitrag: 3.85, art: "IKK", bundesweit: true,
    // Verwaltungsrat am 17.12.2026: Satz bleibt stabil (3,85 % seit 1.8.2026, davor 3,4 %).
    zusatzbeitrag2027: 3.85,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.ikk-classic.de/presse/pressemitteilungen/beschluesse-verwaltungsratssitzung",
  },
  {
    slug: "mhplus", name: "mhplus Krankenkasse", zusatzbeitrag: 3.86, art: "BKK", bundesweit: false,
    region: "alle Bundesländer außer Brandenburg und Sachsen-Anhalt",
    // Mitteilung der Kasse: Senkung um 0,32 Punkte auf 3,54 % zum 1.1.2027.
    zusatzbeitrag2027: 3.54,
    zusatzbeitrag2027Quelle: "https://www.mhplus-krankenkasse.de/senkung-zusatzbeitrag",
  },
  {
    slug: "ikk-suedwest", name: "IKK Südwest", zusatzbeitrag: 3.87, art: "IKK", bundesweit: false, region: "Hessen, Rheinland-Pfalz, Saarland",
    // Verwaltungsrat am 15.12.2026, PM vom 17.12.2026: Zusatzbeitrag stabil (3,87 % laut Beitragsseite).
    zusatzbeitrag2027: 3.87,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.ikk-suedwest.de/2026/12/ikk-suedwest-baut-zusatzleistungen-2027-aus/",
  },
  {
    slug: "mobil-krankenkasse", name: "Mobil Krankenkasse", zusatzbeitrag: 3.89, art: "BKK", bundesweit: true,
    // Verwaltungsrat am 8.12.2026: Senkung von 3,89 auf 3,69 % zum 1.1.2027,
    // die Genehmigung durch das BAS steht laut Kasse noch aus.
    zusatzbeitrag2027: 3.69,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://mobil-krankenkasse.de/unternehmen/presse/pressemeldungen/Zusatzbeitragssatz-2027.html",
    zusatzbeitrag2027Vorbehalt: "wirksam, sobald das Bundesamt für Soziale Sicherung den Satz genehmigt",
  },
  {
    slug: "heimat-krankenkasse", name: "Heimat Krankenkasse", zusatzbeitrag: 3.9, art: "BKK", bundesweit: true,
    // Mitteilung der Kasse: Verwaltungsrat beschließt unverändert 3,9 % ab 1.1.2027.
    zusatzbeitrag2027: 3.9,
    zusatzbeitrag2027Quelle: "https://www.heimat-krankenkasse.de/zusatzbeitrag-bleibt-stabil/",
  },
  {
    slug: "viactiv", name: "VIACTIV Krankenkasse", zusatzbeitrag: 4.19, art: "BKK", bundesweit: true,
    // Seite der Kasse, gelesen am 25.12.2026: 3,89 % ab 2027, 2026 noch 4,19 %.
    zusatzbeitrag2027: 3.89,
    zusatzbeitrag2027Quelle: "https://www.viactiv.de/arbeitgeber/faq/was-ist-der-zusatzbeitrag",
  },
  {
    slug: "knappschaft", name: "KNAPPSCHAFT", zusatzbeitrag: 4.3, art: "Knappschaft", bundesweit: true,
    // Erster Beschluss dieser Auswahl für 2027: die Vertreterversammlung der Deutschen Rentenversicherung Knappschaft-Bahn-See
    // hat am 25.11.2026 die Senkung von 4,3 auf 3,5 % festgesetzt.
    zusatzbeitrag2027: 3.5,
    zusatzbeitrag2027Bekanntgabe: "2026-11-25",
    zusatzbeitrag2027Quelle: "https://www.knappschaft.de/startseite/functions/aktuelle-meldungen/zusatzbeitrag2027",
    zusatzbeitrag2027Vorbehalt: "wirksam, sobald das Bundesamt für Soziale Sicherung den Satz genehmigt",
  },
  {
    slug: "bkk24", name: "BKK24", zusatzbeitrag: 4.39, art: "BKK", bundesweit: true,
    // Mitteilung der Kasse vom 21.12.2026: 3,84 % ab 1.1.2027, Zustimmung der Aufsicht steht aus.
    zusatzbeitrag2027: 3.84,
    zusatzbeitrag2027Bekanntgabe: "2026-12-21",
    zusatzbeitrag2027Quelle: "https://www.bkk24.de/lbl/ratgeber-gesundheit/artikel-lesen/bkk24-plant-senkung-des-zusatzbeitrages",
    zusatzbeitrag2027Vorbehalt: "wirksam, sobald die Aufsichtsbehörde zustimmt",
  },
];

/**
 * Satz 2027 für Anzeige und Vergleich: der festgelegte, sonst der angekündigte.
 * Wer ihn zeigt, muss `fest` mit ausweisen — ein Plan ist kein geltender Satz.
 */
export function satz2027(k: Krankenkasse): { satz: number; fest: boolean } | null {
  if (k.zusatzbeitrag2027 !== undefined) return { satz: k.zusatzbeitrag2027, fest: true };
  if (k.zusatzbeitrag2027Plan?.satz !== undefined) return { satz: k.zusatzbeitrag2027Plan.satz, fest: false };
  return null;
}

/** Kurznamen, wie gesucht wird ("tk zusatzbeitrag 2027", "kkh beitragssatz"). */
const KURZNAME: Record<string, string> = {
  tk: "TK",
  hek: "HEK",
  hkk: "hkk",
  kkh: "KKH",
  dak: "DAK",
  "big-direkt": "BIG direkt",
  sbk: "SBK",
};

export function kurzName(k: Krankenkasse): string {
  return KURZNAME[k.slug] ?? k.name;
}

/**
 * Woher ein angekündigter Satz kommt, als ganzer Satz. Bei Portalwerten steht
 * ausdrücklich dabei, dass die Kasse selbst noch nichts veröffentlicht hat.
 */
export function planHerkunft(plan: Zusatzbeitrag2027Plan): string {
  return plan.ueberPortal
    ? `Den Wert nennt das Vergleichsportal ${plan.ueberPortal} (Stand ${plan.bekanntgabe}); eine Mitteilung der Kasse selbst mit dieser Zahl liegt uns nicht vor.`
    : `${plan.gremium} hat das ${zeitpunkt(plan.bekanntgabe)} mitgeteilt.`;
}

/**
 * Wann der Verwaltungsrat entscheidet. Ist der Sitzungstag erreicht, ohne dass
 * ein Ergebnis eingetragen wurde, steht das so da — sonst kündigt die Seite am
 * Tag danach eine Entscheidung an, die schon gefallen ist.
 */
export function planTermin(plan: Zusatzbeitrag2027Plan): string {
  if (!plan.beschlussAm) return "Ein Beschluss ist noch nicht veröffentlicht.";
  return plan.beschlussAmIso && plan.beschlussAmIso <= ZUSATZBEITRAG_2027_STAND_ISO
    ? `Sitzungstermin des Verwaltungsrats war der ${plan.beschlussAm}, ein Ergebnis ist noch nicht veröffentlicht (Stand ${ZUSATZBEITRAG_2027_STAND}).`
    : `Verbindlich entscheidet der Verwaltungsrat am ${plan.beschlussAm}.`;
}

/** "am 5. Dezember 2026" bzw. "im Dezember 2026", wenn nur der Monat bekannt ist. */
export function zeitpunkt(datum: string): string {
  return `${/^\d/.test(datum) ? "am" : "im"} ${datum}`;
}

/** Gesamtbeitragssatz (AG + AN) einer Kasse in Prozent. */
export function gesamtbeitragssatz(zusatzbeitrag: number): number {
  return ALLGEMEINER_BEITRAGSSATZ + zusatzbeitrag;
}

/** Arbeitnehmeranteil am KV-Beitrag in Prozent (paritätische Teilung). */
export function arbeitnehmeranteilProzent(zusatzbeitrag: number): number {
  return gesamtbeitragssatz(zusatzbeitrag) / 2;
}

export function findKrankenkasse(slug: string): Krankenkasse | undefined {
  return KRANKENKASSEN_2026.find((k) => k.slug === slug);
}
