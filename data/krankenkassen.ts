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
 * SÄTZE 2027 (Stand 14.12.2026): Die Verwaltungsräte tagen zwischen dem 4. und
 * dem 18. Dezember 2026. Beschlossen ist bisher nur, was in `zusatzbeitrag2027`
 * steht (KNAPPSCHAFT am 25.11., Audi BKK am 4.12., SBK und Mobil Krankenkasse
 * am 8.12. — jeweils aus der Pressemitteilung der Kasse selbst); alles andere sind
 * veröffentlichte Vorschläge von Vorstand oder Ausschuss und steht deshalb in
 * `zusatzbeitrag2027Plan` mit Gremium, Datum und Beschlusstermin.
 * Offene Termine, nach denen hier nachzutragen ist: BIG direkt gesund und
 * AOK Bayern 15.12., hkk 16.12., DAK und IKK classic 17.12., TK und Barmer
 * 18.12.; BKK24 im Dezember ohne festen Termin. Sobald eine Kasse beschließt:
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
export const ZUSATZBEITRAG_2027_STAND = "14. Dezember 2026";
export const ZUSATZBEITRAG_2027_STAND_ISO = "2026-12-14";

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
   * Änderung angekündigt, aber keine Zahl genannt hat (BKK24, BAHN-BKK).
   */
  satz?: number;
  /** Richtung — vor allem dann wichtig, wenn `satz` fehlt. */
  richtung?: "sinkt" | "steigt" | "unveraendert";
  /** Wer den Vorschlag gemacht hat ("Der Vorstand", "Der Haushaltsausschuss" …). */
  gremium: string;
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
      satz: 2.18, richtung: "unveraendert",
      gremium: "Die Kasse selbst (Zusage: höchstens 2,18 %)",
      bekanntgabe: "2. November 2026", bekanntgabeIso: "2026-11-02",
      beschlussAm: "17. Dezember 2026", beschlussAmIso: "2026-12-17",
      quelle: "https://www.bkk-firmus.de/unternehmen/aktuell/news-detail/bkk-firmus-weiter-auf-erfolgskurs-zusatzbeitrag-soll-2027-mindestens-konstant-bleiben",
      quelleName: "BKK firmus — Zusatzbeitrag soll 2027 mindestens konstant bleiben",
    },
  },
  { slug: "aok-rheinland-pfalz-saarland", name: "AOK Rheinland-Pfalz/Saarland", zusatzbeitrag: 2.47, art: "AOK", bundesweit: false, region: "Rheinland-Pfalz, Saarland" },
  {
    slug: "hkk", name: "hkk Krankenkasse", zusatzbeitrag: 2.59, art: "Ersatzkasse", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 2.59, richtung: "unveraendert", gremium: "Der Vorstand",
      bekanntgabe: "23. November 2026", bekanntgabeIso: "2026-11-23",
      beschlussAm: "16. Dezember 2026", beschlussAmIso: "2026-12-16",
      quelle: "https://www.hkk.de/presse/pressemitteilungen/2026-11-23-zusatzbeitrag-2027",
      quelleName: "hkk — Zusatzbeitrag 2027 (Pressemitteilung, 23.11.2026)",
    },
  },
  {
    slug: "audi-bkk", name: "Audi BKK", zusatzbeitrag: 2.6, art: "BKK", bundesweit: true,
    zusatzbeitrag2027: 2.6,
    zusatzbeitrag2027Bekanntgabe: "2026-12-04",
    zusatzbeitrag2027Quelle: "https://www.audibkk.de/portale/presse/default-583df158e2d1a6eb2e58fb1ebaf92bc2",
  },
  {
    slug: "tk", name: "Techniker Krankenkasse (TK)", zusatzbeitrag: 2.69, art: "Ersatzkasse", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 2.69, richtung: "unveraendert", gremium: "Der Vorstand",
      bekanntgabe: "21. November 2026", bekanntgabeIso: "2026-11-21",
      beschlussAm: "18. Dezember 2026", beschlussAmIso: "2026-12-18",
      quelle: "https://www.tk.de/presse/themen/gesundheitssystem/selbstverwaltung/zusatzbeitrag-2027-2229450",
      quelleName: "TK — TK-Zusatzbeitrag 2027 (Presse & Politik)",
    },
  },
  {
    slug: "aok-bayern", name: "AOK Bayern", zusatzbeitrag: 2.69, art: "AOK", bundesweit: false, region: "Bayern",
    zusatzbeitrag2027Plan: {
      satz: 2.69, richtung: "unveraendert", gremium: "Der Ausschuss Organisation und Finanzen des Verwaltungsrats",
      bekanntgabe: "2. Dezember 2026", bekanntgabeIso: "2026-12-02",
      beschlussAm: "15. Dezember 2026", beschlussAmIso: "2026-12-15",
      quelle: "https://www.aok.de/pp/bayern/pm/aok-bayern-ausschuss-empfiehlt-stabilen-zusatzbeitrag-fuer-2027/",
      quelleName: "AOK Bayern — Ausschuss empfiehlt stabilen Zusatzbeitrag für 2027",
    },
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
  { slug: "hek", name: "HEK — Hanseatische Krankenkasse", zusatzbeitrag: 2.89, art: "Ersatzkasse", bundesweit: true },
  { slug: "aok-hessen", name: "AOK Hessen", zusatzbeitrag: 2.98, art: "AOK", bundesweit: false, region: "Hessen" },
  { slug: "aok-niedersachsen", name: "AOK Niedersachsen", zusatzbeitrag: 2.98, art: "AOK", bundesweit: false, region: "Niedersachsen" },
  { slug: "aok-baden-wuerttemberg", name: "AOK Baden-Württemberg", zusatzbeitrag: 2.99, art: "AOK", bundesweit: false, region: "Baden-Württemberg" },
  { slug: "aok-nordwest", name: "AOK NordWest", zusatzbeitrag: 2.99, art: "AOK", bundesweit: false, region: "Westfalen-Lippe, Schleswig-Holstein" },
  { slug: "aok-plus", name: "AOK PLUS", zusatzbeitrag: 3.1, art: "AOK", bundesweit: false, region: "Sachsen, Thüringen" },
  {
    slug: "dak", name: "DAK-Gesundheit", zusatzbeitrag: 3.2, art: "Ersatzkasse", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 3.2, richtung: "unveraendert", gremium: "Der Vorstand",
      bekanntgabe: "26. November 2026", bekanntgabeIso: "2026-11-26",
      beschlussAm: "17. Dezember 2026", beschlussAmIso: "2026-12-17",
      quelle: "https://www.dak.de/presse/bundesthemen/politik-unternehmensnachrichten/dak-gesundheit-will-beitragssatz-2027-stabil-halten_236420",
      quelleName: "DAK-Gesundheit — will Beitragssatz 2027 stabil halten (26.11.2026)",
    },
  },
  {
    slug: "barmer", name: "BARMER", zusatzbeitrag: 3.29, art: "Ersatzkasse", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 3.29, richtung: "unveraendert", gremium: "Der Haupt- und Grundsatzausschuss des Verwaltungsrats",
      bekanntgabe: "25. November 2026", bekanntgabeIso: "2026-11-25",
      beschlussAm: "18. Dezember 2026", beschlussAmIso: "2026-12-18",
      quelle: "https://www.aerzteblatt.de/news/barmer-lasst-zusatzbeitrag-bei-329-prozent-ab940e8e-0499-4c7b-81db-e82e1b5701ed",
      quelleName: "Deutsches Ärzteblatt — Barmer lässt Zusatzbeitrag bei 3,29 Prozent",
    },
  },
  { slug: "salus-bkk", name: "Salus BKK", zusatzbeitrag: 3.29, art: "BKK", bundesweit: true },
  { slug: "aok-nordost", name: "AOK Nordost", zusatzbeitrag: 3.5, art: "AOK", bundesweit: false, region: "Berlin, Brandenburg, Mecklenburg-Vorpommern" },
  {
    slug: "big-direkt", name: "BIG direkt gesund", zusatzbeitrag: 3.69, art: "IKK", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 3.39, richtung: "sinkt", gremium: "Der Haushaltsausschuss",
      bekanntgabe: "2. Dezember 2026", bekanntgabeIso: "2026-12-02",
      beschlussAm: "15. Dezember 2026", beschlussAmIso: "2026-12-15",
      quelle: "https://www.big-direkt.de/de/presse/pressemitteilungen/big-direkt-gesund-will-zum-jahreswechsel-zusatzbeitrag-senken",
      quelleName: "BIG direkt gesund — will zum Jahreswechsel Zusatzbeitrag senken",
    },
  },
  {
    slug: "pronova-bkk", name: "pronova BKK", zusatzbeitrag: 3.7, art: "BKK", bundesweit: true,
    zusatzbeitrag2027Plan: {
      satz: 3.6, richtung: "sinkt", gremium: "Die Kasse (beabsichtigt, noch nicht beschlossen)",
      bekanntgabe: "November 2026", bekanntgabeIso: "2026-11-30",
      quelle: "https://www.gesetzlichekrankenkassen.de/kasse/219/Pronova+BKK",
      quelleName: "Gesetzliche Krankenkassen — Informationsblatt pronova BKK (3,60 % ab 1.1.2027 beabsichtigt)",
    },
  },
  { slug: "kkh", name: "KKH Kaufmännische Krankenkasse", zusatzbeitrag: 3.78, art: "Ersatzkasse", bundesweit: true },
  {
    slug: "sbk", name: "SBK Siemens-Betriebskrankenkasse", zusatzbeitrag: 3.8, art: "BKK", bundesweit: true,
    // Verwaltungsrat am 8.12.2026: Senkung von 3,8 auf 3,29 % zum 1.1.2027.
    zusatzbeitrag2027: 3.29,
    zusatzbeitrag2027Bekanntgabe: "2026-12-08",
    zusatzbeitrag2027Quelle: "https://www.sbk.org/presse/sbk-senkt-zusatzbeitrag-versicherte-profitieren-ab-2027-direkt/",
  },
  { slug: "ikk-suedwest", name: "IKK Südwest", zusatzbeitrag: 3.87, art: "IKK", bundesweit: false, region: "Hessen, Rheinland-Pfalz, Saarland" },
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
    // Einzige Kasse dieser Auswahl mit einem echten Beschluss für 2027 (Stand 7.12.2026):
    // die Vertreterversammlung der Deutschen Rentenversicherung Knappschaft-Bahn-See
    // hat am 25.11.2026 die Senkung von 4,3 auf 3,5 % festgesetzt.
    zusatzbeitrag2027: 3.5,
    zusatzbeitrag2027Bekanntgabe: "2026-11-25",
    zusatzbeitrag2027Quelle: "https://www.knappschaft.de/startseite/functions/aktuelle-meldungen/zusatzbeitrag2027",
    zusatzbeitrag2027Vorbehalt: "wirksam, sobald das Bundesamt für Soziale Sicherung den Satz genehmigt",
  },
  {
    slug: "bkk24", name: "BKK24", zusatzbeitrag: 4.39, art: "BKK", bundesweit: true,
    zusatzbeitrag2027Plan: {
      // Bewusst ohne `satz`: Die BKK24 hat eine Senkung angekündigt, aber keine
      // Zahl genannt. Eine Prozentzahl stünde hier nur, wenn die Kasse sie nennt.
      richtung: "sinkt", gremium: "Die Kasse selbst (Höhe noch offen)",
      bekanntgabe: "Oktober 2026", bekanntgabeIso: "2026-10-31",
      quelle: "https://www.bkk24.de/",
      quelleName: "BKK24 — angekündigte Senkung zum 1.1.2027, Verwaltungsratsbeschluss im Dezember",
    },
  },
];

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
