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
 * DATENSTAND: 3. August 2026, erneut geprüft am 1. Oktober 2026 — alle 19 Sätze
 * unverändert. Am 26. Oktober 2026 vier Kassen ergänzt, die in Google Trends
 * steigen (Salus BKK 3,29 %, pronova BKK 3,7 %, SBK 3,8 %, IKK Südwest 3,87 % seit
 * 1.4.2026) — übereinstimmend bei krankenkasseninfo.de und krankenkassen.de. Quellen: öffentliche Satzungsangaben der Kassen, gegengeprüft
 * über zwei unabhängige Vergleichsübersichten (krankenkasseninfo.de mit
 * unterjährigen Änderungen bis 1.10.2026, covago.de). Unterjährige Erhöhungen
 * 2026 gab es nur bei Kassen außerhalb dieser Auswahl (u. a. IKK classic
 * 1.8., IKK Südwest 1.4., BKK Herkules 1.10.).
 *
 * WARTUNG: Zusatzbeiträge können unterjährig geändert werden (die Kasse muss
 * dann ein Sonderkündigungsrecht einräumen). Diese Tabelle daher mindestens
 * quartalsweise gegen die Kassensatzungen prüfen und ZUSATZBEITRAG_STAND
 * mitziehen — die Seite weist den Datenstand sichtbar aus.
 *
 * SÄTZE 2027 (Stand 19.12.2026): Die Verwaltungsräte tagen zwischen dem 4. und
 * dem 19. Dezember 2026. Fest steht bisher nur, was in `zusatzbeitrag2027`
 * steht (KNAPPSCHAFT am 25.11., Audi BKK am 4.12., SBK, Mobil Krankenkasse und
 * pronova BKK am 8.12., AOK Rheinland-Pfalz/Saarland am 14.12., AOK Bayern, AOK
 * NordWest und BIG direkt gesund am 15.12., AOK Niedersachsen und hkk am 16.12.,
 * TK am 16.12., DAK, AOK Baden-Württemberg und AOK Hessen am 17.12., BARMER und
 * AOK PLUS am 18.12. — jeweils aus der
 * Mitteilung der Kasse selbst); alles andere sind
 * veröffentlichte Vorschläge von Vorstand oder Ausschuss und steht deshalb in
 * `zusatzbeitrag2027Plan` mit Gremium, Datum und Beschlusstermin.
 * Offene Termine, nach denen hier nachzutragen ist: KKH 19.12. (Startseite
 * am 19.12. morgens: "finale Entscheidung trifft der Verwaltungsrat am 19.12."); BKK firmus und HEK (17.12., am 18.12. morgens noch ohne
 * Beschlussmeldung — BKK firmus nennt auf ihrer Beitragsseite bereits 2,48 %),
 * IKK Südwest (Verwaltungsrat 15.12., Mitteilung nennt „stabil“, aber keine
 * Zahl), AOK Nordost, AOK Sachsen-Anhalt, Salus BKK und BKK24 ohne festen
 * Termin. Sobald eine Kasse beschließt:
 * Wert nach `zusatzbeitrag2027` verschieben, `zusatzbeitrag2027Plan` löschen
 * und ZUSATZBEITRAG_2027_STAND anheben.
 */

// 14.12.2026: Sätze 2026 von TK bis SBK erneut gegen die Gesamtliste auf
// krankenkasseninfo.de/krankenkassen/zusatzbeitrag/ geprüft — unverändert.
export const ZUSATZBEITRAG_STAND = "14. Dezember 2026";
export const ZUSATZBEITRAG_STAND_ISO = "2026-12-14";

/**
 * Datum, bis zu dem die Sätze 2027 (Feld `zusatzbeitrag2027` bzw.
 * `zusatzbeitrag2027Plan`) nachgeführt sind. Getrennt vom Stand der Sätze
 * 2026, weil im Dezember fast täglich eine Kasse beschließt — diese Zeile
 * steht sichtbar auf /zusatzbeitrag-2027 und auf jeder Kassenseite.
 */
export const ZUSATZBEITRAG_2027_STAND = "19. Dezember 2026";
export const ZUSATZBEITRAG_2027_STAND_ISO = "2026-12-19";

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

/**
 * Ergebnis des GKV-Schätzerkreises für 2027 (bekannt gegeben am 14.10.2026):
 * rechnerischer durchschnittlicher Zusatzbeitrag unverändert 2,9 %, Ausgaben
 * 378,1 Mrd. €. Grundlage der BMG-Festsetzung, selbst aber keine Festsetzung;
 * die Kassen setzen ihre eigenen Sätze im Dezember.
 * Quelle: BMG-Pressemitteilung vom 14.10.2026 („Der durchschnittliche
 * Zusatzbeitragssatz bleibt im kommenden Jahr stabil“) und Deutsches
 * Ärzteblatt vom 15.10.2026 (2,9 %, 378,1 Mrd. €).
 */
export const ZUSATZBEITRAG_2027_SCHAETZERKREIS = {
  wert: 2.9,
  datum: "14. Oktober 2026",
  iso: "2026-10-14",
  quelle: "https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/ergebnisse-gkv-schaetzerkreis-zusatzbeitragssatz",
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
 * Auswahl der bekanntesten Kassen sowie der günstigsten und teuersten Kasse
 * am Markt. Kein Anspruch auf Vollständigkeit — es gibt rund 95 gesetzliche
 * Krankenkassen; die Spanne 2026 reicht von 2,18 % bis 4,39 %.
 */
export const KRANKENKASSEN_2026: Krankenkasse[] = [
  {
    slug: "bkk-firmus", name: "BKK firmus", zusatzbeitrag: 2.18, art: "BKK", bundesweit: true,
    zusatzbeitrag2027Plan: {
      // Die Beitragsseite der Kasse nennt seit dem 17.12.2026 2,48 % (Beispielrechnung mit BBG 2027),
      // eine Beschlussmeldung des Verwaltungsrats fehlt — deshalb Plan, nicht „steht fest“.
      satz: 2.48, richtung: "steigt", gremium: "Die Kasse selbst (Beitragsseite, ohne Beschlussmeldung)",
      bekanntgabe: "18. Dezember 2026", bekanntgabeIso: "2026-12-18",
      quelle: "https://www.bkk-firmus.de/leistungen/beitragssaetze/zusatzbeitrag",
      quelleName: "BKK firmus — Zusatzbeitrag (Beitragsseite der Kasse: 2,48 %)",
    },
  },
  {
    slug: "aok-rheinland-pfalz-saarland", name: "AOK Rheinland-Pfalz/Saarland", zusatzbeitrag: 2.47, art: "AOK", bundesweit: false, region: "Rheinland-Pfalz, Saarland",
    // Verwaltungsrat am 14.12.2026: von 2,47 auf 2,68 % — die erste Erhöhung dieser Auswahl.
    zusatzbeitrag2027: 2.68,
    zusatzbeitrag2027Bekanntgabe: "2026-12-14",
    zusatzbeitrag2027Quelle: "https://www.aok.de/pp/rps/pm/zusatzbeitrag-2027/",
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
    zusatzbeitrag2027Plan: {
      // Die PM nennt keinen Verwaltungsratsbeschluss, nur die Zusage der Kasse —
      // deshalb Vorschlag und nicht `zusatzbeitrag2027`.
      satz: 2.89, richtung: "unveraendert", gremium: "Die Kasse selbst",
      bekanntgabe: "8. Oktober 2026", bekanntgabeIso: "2026-10-08",
      quelle: "https://www.aok.de/pp/sachsen-anhalt/pm/zusatzbeitrag-der-aok-sachsen-anhalt-bleibt-stabil/",
      quelleName: "AOK Sachsen-Anhalt — Zusatzbeitrag bleibt 2027 stabil bei 2,89 % (8.10.2026)",
    },
  },
  {
    slug: "hek", name: "HEK — Hanseatische Krankenkasse", zusatzbeitrag: 2.89, art: "Ersatzkasse", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 2.89, richtung: "unveraendert", gremium: "Die Kasse", ueberPortal: "gesetzlichekrankenkassen.de",
      bekanntgabe: "19. Dezember 2026", bekanntgabeIso: "2026-12-19",
      beschlussAm: "17. Dezember 2026", beschlussAmIso: "2026-12-17",
      quelle: "https://www.gesetzlichekrankenkassen.de/kasse/25/HEK++Hanseatische+Krankenkasse",
      quelleName: "gesetzlichekrankenkassen.de — HEK: gleichbleibender Zusatzbeitrag über den Jahreswechsel hinaus (Stand 19.12.2026)",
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
    slug: "dak", name: "DAK-Gesundheit", zusatzbeitrag: 3.2, art: "Ersatzkasse", bundesweit: true,
    // Verwaltungsrat am 17.12.2026, PM der Kasse: Zusatzbeitrag bleibt stabil bei 3,2 %.
    zusatzbeitrag2027: 3.2,
    zusatzbeitrag2027Bekanntgabe: "2026-12-17",
    zusatzbeitrag2027Quelle: "https://www.dak.de/presse/bundesthemen/politik-unternehmensnachrichten/dak-gesundheit-haelt-beitragssatz-2027-stabil_241038",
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
    slug: "aok-nordost", name: "AOK Nordost", zusatzbeitrag: 3.5, art: "AOK", bundesweit: false, region: "Berlin, Brandenburg, Mecklenburg-Vorpommern",
    // Nur das Portal führt den Satz (19.12.2026) als gleichbleibend; eine Mitteilung der Kasse fehlt.
    zusatzbeitrag2027Plan: {
      satz: 3.5, richtung: "unveraendert", gremium: "Die Kasse", ueberPortal: "gesetzlichekrankenkassen.de",
      bekanntgabe: "19. Dezember 2026", bekanntgabeIso: "2026-12-19",
      quelle: "https://www.gesetzlichekrankenkassen.de/zusatzbeitrag/zusatzbeitrag.html",
      quelleName: "gesetzlichekrankenkassen.de — AOK Nordost: gleichbleibender Zusatzbeitrag über den Jahreswechsel hinaus",
    },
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
    zusatzbeitrag2027Plan: {
      // Startseite der KKH (undatiert, gelesen am 16.12.2026): „KKH plant mit stabilem Zusatzbeitrag 2027“.
      satz: 3.78, richtung: "unveraendert", gremium: "Die Kasse selbst",
      bekanntgabe: "Dezember 2026", bekanntgabeIso: "2026-12-16",
      beschlussAm: "19. Dezember 2026", beschlussAmIso: "2026-12-19",
      quelle: "https://www.kkh.de/",
      quelleName: "KKH — plant mit stabilem Zusatzbeitrag 2027",
    },
  },
  {
    slug: "sbk", name: "SBK Siemens-Betriebskrankenkasse", zusatzbeitrag: 3.8, art: "BKK", bundesweit: true,
    // Verwaltungsrat am 8.12.2026: Senkung von 3,8 auf 3,29 % zum 1.1.2027.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://www.sbk.org/presse/sbk-senkt-zusatzbeitrag-versicherte-profitieren-ab-2027-direkt/",
  },
  {
    slug: "ikk-suedwest", name: "IKK Südwest", zusatzbeitrag: 3.87, art: "IKK", bundesweit: false, region: "Hessen, Rheinland-Pfalz, Saarland",
    // PM der Kasse vom 17.12.2026: Verwaltungsrat am 15.12.2026, Zusatzbeitrag „stabil“ — ohne Zahl,
    // deshalb weiter Plan (stabil = Satz 2026, 3,87 %) und nicht „steht fest“.
    zusatzbeitrag2027Plan: {
      satz: 3.87, richtung: "unveraendert", gremium: "Die Kasse selbst (Mitteilung ohne Zahl)",
      bekanntgabe: "17. Dezember 2026", bekanntgabeIso: "2026-12-17",
      quelle: "https://www.ikk-suedwest.de/2026/12/ikk-suedwest-baut-zusatzleistungen-2027-aus/",
      quelleName: "IKK Südwest — baut Zusatzleistungen 2027 aus, Zusatzbeitrag bleibt stabil (17.12.2026)",
    },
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
    // Die Senkung kündigte die Kasse am 29.9.2026 selbst an (ohne Zahl), die 3,84 % nennen die Portale:
    // „beabsichtigt, nicht beschlossen“ bzw. „vorbehaltlich der Genehmigung“.
    zusatzbeitrag2027Plan: {
      satz: 3.84, richtung: "sinkt", gremium: "Die Kasse", ueberPortal: "gesetzlichekrankenkassen.de",
      bekanntgabe: "16. Dezember 2026", bekanntgabeIso: "2026-12-16",
      quelle: "https://www.gesetzlichekrankenkassen.de/kasse/75/BKK24",
      quelleName: "gesetzlichekrankenkassen.de — BKK24: 3,84 % ab 1.1.2027 (Stand 19.12.2026, ohne Mitteilung der Kasse)",
    },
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

/** Beschlusstermin, solange er noch bevorsteht. */
export function kommenderBeschluss(plan: Zusatzbeitrag2027Plan | undefined): string | undefined {
  return plan?.beschlussAmIso && plan.beschlussAmIso > ZUSATZBEITRAG_2027_STAND_ISO ? plan.beschlussAm : undefined;
}

/** "am 5. Dezember 2026" bzw. "im Dezember 2026", wenn nur der Monat bekannt ist. */
export function zeitpunkt(datum: string): string {
  return `${/^\d/.test(datum) ? "am" : "im"} ${datum}`;
}

export const GUENSTIGSTE_KASSE = KRANKENKASSEN_2026[0];
export const TEUERSTE_KASSE = KRANKENKASSEN_2026[KRANKENKASSEN_2026.length - 1];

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
