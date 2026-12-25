/**
 * Brutto-Netto-Rechner — Berechnungslogik
 *
 * Grundlage 2026: § 32a EStG i.d.F. ab Veranlagungszeitraum 2026
 * (BMF, Amtliches Lohnsteuer-Handbuch LStH 2026, § 32a).
 * Sozialversicherungs-Rechengrößen 2026: Sozialversicherungsrechengrößen-Verordnung 2026.
 *
 * Lohnsteuer, Soli und die Bemessungsgrundlage der Kirchensteuer folgen Schritt
 * für Schritt dem amtlichen Programmablaufplan (PAP) des BMF für den maschinellen
 * Lohnsteuerabzug 2026 — inklusive Vorsorgepauschale (§ 39b Abs. 2 Satz 5 Nr. 3
 * EStG) und aller Rundungen (`lohnsteuerJahr`). `npm run test:pap` führt den
 * amtlichen Pseudocode (scripts/pap/Lohnsteuer2026.xml) aus und vergleicht ihn
 * centgenau mit dieser Datei. Wer hier etwas ändert: den Test laufen lassen.
 *
 * Bis 24.12.2026 zog die Engine statt der Vorsorgepauschale die tatsächlichen
 * Sozialabgaben vom Brutto ab (KV mit 14,6 statt 14,0 %, dazu die volle ALV).
 * Das zu versteuernde Einkommen war dadurch zu klein und das Netto 10–45 € im
 * Monat zu hoch.
 *
 * Nicht abgebildet: Versorgungsbezüge, Altersentlastungsbetrag, Wochen- und
 * Tageslohn, Hinzurechnungsbeträge. Der Rechner ersetzt keine Steuerberatung
 * und keine verbindliche Lohnabrechnung.
 *
 * ── Steuerjahr 2027/2028: Regierungsentwurf EStRefG 2027 ──────────────────
 * Am 02.09.2026 hat das Bundeskabinett den Regierungsentwurf eines Einkommen-
 * steuerreformgesetzes 2027 (EStRefG 2027) beschlossen. Er fasst § 32a Absatz 1
 * EStG für die Veranlagungszeiträume 2027 (Artikel 1) und 2028 (Artikel 2)
 * jeweils neu. Die Tarife in `TARIF_2027_ENTWURF` und `TARIF_2028_ENTWURF` sind
 * die wörtlichen Zahlenwerte dieses Entwurfs in der Fassung der Bundestags-
 * Drucksache 21/8235 vom 28.09.2026 — nicht modelliert, nicht abgeleitet.
 * Gegenüber dem Referentenentwurf vom 18.08.2026 sind die Tarifeckwerte gleich
 * geblieben; geändert hat der Regierungsentwurf nur die Anschlusskonstanten der
 * 45-%- und 47-%-Zone um wenige Cent (2027: 18.741,73 → 18.741,70 und
 * 24.341,73 → 24.341,68; 2028: 18.805,52 → 18.805,49 und 24.405,52 → 24.405,47).
 * Wer diese Werte anfasst: gegen die aktuelle Drucksache prüfen, nicht gegen
 * den Referentenentwurf.
 *
 * Der Entwurf ändert dabei die *Form* des Tarifs: neben der 45-%-Zone gibt es
 * erstmals eine dritte Spitzenzone mit 47 % ab 280.000 € zvE. Der Tarif lässt
 * sich deshalb nicht mehr über `makeTarif()` aus drei Eckwerten ableiten.
 *
 * Gerechnet wird weiterhin in drei ausgewiesenen Szenarien (siehe `Szenario`),
 * weil ein Regierungsentwurf noch kein geltendes Recht ist:
 *   - "ohneReform"  → geltender Tarif 2026 fortgeschrieben (Untergrenze,
 *                     falls das Verfahren scheitert)
 *   - "entwurf2027" → Artikel 1 EStRefG 2027, wirksam ab VZ 2027
 *   - "stufe2028"   → Artikel 2 EStRefG 2027, wirksam ab VZ 2028
 *
 * Stand des Verfahrens siehe `components/Reform2027Status.tsx`.
 *
 * Januar 2027: Solange das EStRefG 2027 nicht verkündet ist, rechnen Arbeitgeber
 * die Lohnsteuer nach dem BMF-Schreiben vom 4.12.2026 mit dem PAP 2026 weiter,
 * die Sozialabgaben dagegen schon mit den Werten 2027. Das ist `jahr: 2027` mit
 * `szenario: "ohneReform"` — seit 25.12.2026 die Voreinstellung für 2027, siehe
 * `STANDARD_SZENARIO_2027`.
 */

export type Steuerjahr = 2026 | 2027;

/**
 * Reformszenario für das Steuerjahr 2027. Für `jahr: 2026` ohne Wirkung —
 * dort gilt immer der amtliche Tarif 2026.
 */
export type Szenario = "ohneReform" | "entwurf2027" | "stufe2028";

/**
 * Szenario für `jahr: 2027`, wenn der Aufrufer keines nennt: das, was ab Januar
 * 2027 tatsächlich vom Lohn abgeht (PAP 2026 + Sozialabgaben 2027).
 *
 * Ist das EStRefG 2027 verkündet und hat das BMF den PAP 2027 veröffentlicht,
 * hier auf "entwurf2027" stellen — alle Rechner, Tabellen und Texte ohne eigenes
 * Szenario ziehen mit. Vorher den Tarif gegen die Endfassung prüfen (der
 * Finanzausschuss kann ihn ändern) und `scripts/pap.test.mts` um den PAP 2027
 * erweitern. Seiten, die ausdrücklich die Reform zeigen, nennen ihr Szenario selbst.
 */
export const STANDARD_SZENARIO_2027: Szenario = "ohneReform";

/**
 * Sozialabgaben im Steuerjahr 2027.
 *
 * "entwurf" (Default seit 23.10.2026) rechnet wie der Lohnsteuer-
 * Programmablaufplan 2027 im Entwurf des BMF vom 08.10.2026:
 *  - Beitragsbemessungsgrenzen der Rechengrößen-Verordnung 2027
 *    (Kabinettsbeschluss 07.10.2026, SV_RECHENGROESSEN_2027_ENTWURF),
 *  - Pflege-Zuschlag für Kinderlose 0,9 statt 0,6 Punkte
 *    (Regierungsentwurf Pflegeneuordnungsgesetz, Kabinett 30.09.2026),
 *  - übrige Sätze wie 2026 (Ø-Zusatzbeitrag 2,9 %, vom BMG am 30.10.2026
 *    festgelegt, RV 18,6 %, ALV 2,6 %, PV-Grundbeitrag 3,6 %).
 * "beschlossen" rechnet zum Vergleich mit den amtlichen Werten 2026 weiter —
 * für den Fall, dass Bundesrat oder Bundestag die Werte 2027 nicht beschließen.
 */
export type Sv2027 = "beschlossen" | "entwurf";

export type Steuerklasse = 1 | 2 | 3 | 4 | 5 | 6;

export interface CalculatorInput {
  bruttoMonat: number;    // Monatliches Bruttogehalt in EUR
  jahr: Steuerjahr;
  verheiratet: boolean;   // Splittingverfahren (abgeleitet aus SK)
  kinderlosUeber23: boolean; // Pflegeversicherungszuschlag
  kirche: boolean;
  kirchensteuerSatz?: number; // 0.08 oder 0.09, default 0.09
  steuerklasse?: Steuerklasse; // 1–6, default 1
  sachsen?: boolean; // Sachsen: AN trägt 0,5 % höheren Pflegeversicherungs-Eigenanteil
  /**
   * Kassenindividueller KV-Zusatzbeitrag als Dezimalwert (z. B. 0.0269 für die
   * TK). Ohne Angabe wird der amtliche Durchschnittswert 2026 von 2,9 %
   * (§ 242a SGB V, Bekanntmachung des BMG) verwendet — so rechnen alle
   * bestehenden Aufrufer unverändert weiter. Der Zusatzbeitrag wird seit 2019
   * paritätisch getragen, in die AN-Belastung fließt also die Hälfte ein.
   */
  kvZusatzbeitrag?: number;
  /**
   * Reformszenario für `jahr: 2027`. Ohne Angabe gilt
   * `STANDARD_SZENARIO_2027` — die Abrechnung nach geltendem Recht. Für
   * `jahr: 2026` wirkungslos.
   */
  szenario?: Szenario;
  /** Nur für `jahr: 2027` wirksam, Default "entwurf". Siehe `Sv2027`. */
  sv2027?: Sv2027;
  /**
   * Beschäftigung zur Berufsausbildung (Azubi). Zwei Sonderregeln aus § 20 SGB IV:
   *  - Abs. 2a: der Übergangsbereich (Midijob) gilt NICHT — volle AN-Beiträge
   *    auch bei 603,01–2.000 €;
   *  - Abs. 3: bis 325 € im Monat (Geringverdienergrenze) trägt der Arbeitgeber
   *    den gesamten SV-Beitrag allein, inkl. Kinderlosenzuschlag.
   * Ohne Angabe `false` — alle bestehenden Aufrufer rechnen unverändert.
   */
  auszubildend?: boolean;
  /**
   * Anzahl der Kinder unter 25 Jahren für den Beitragsabschlag in der
   * Pflegeversicherung (§ 55 Abs. 3 Satz 4 SGB XI): ab dem 2. bis zum 5. Kind
   * je 0,25 Beitragssatzpunkte weniger, nur auf den Arbeitnehmeranteil. Den
   * Kinderlosenzuschlag steuert weiterhin `kinderlosUeber23`. Ohne Angabe kein
   * Abschlag — alle bestehenden Aufrufer rechnen unverändert.
   */
  pvKinderUnter25?: number;
  /**
   * Zahl der Kinderfreibeträge (Lohnsteuerabzugsmerkmal, z. B. 0,5 je Kind in
   * Klasse I/II, 1,0 je Kind in III/IV). Wirkt nur auf Soli und Kirchensteuer:
   * § 51a Abs. 2a EStG — deren Bemessungsgrundlage ist die Lohnsteuer auf das
   * zvE abzüglich Kinderfreibetrag und BEA-Freibetrag, in Klasse I–III je
   * Zähler doppelt, in Klasse IV einfach; Klasse V/VI ohne. Die Lohnsteuer
   * selbst bleibt unverändert (Kinder wirken dort über das Kindergeld).
   * Ohne Angabe 0 — alle bestehenden Aufrufer rechnen unverändert.
   */
  kinderfreibetraege?: number;
  /**
   * Monatsbeitrag zur privaten Kranken- und Pflegeversicherung (gesamt). Ist er
   * gesetzt (> 0), entfallen die GKV- und SPV-Beiträge; der Arbeitgeber zahlt
   * einen Zuschuss nach § 257 Abs. 2 SGB V / § 61 SGB XI: halber allgemeiner
   * Beitragssatz plus halber Ø-Zusatzbeitrag bzw. AG-Anteil PV, je bis zur
   * BBG, höchstens die Hälfte der Prämie. Der Eigenanteil (Prämie − Zuschuss)
   * geht in die Vorsorgepauschale ein (PAP: PKPV abzüglich PKPVAGZ) und mindert
   * so die Lohnsteuer — unter der Annahme, die Prämie sei vollständig
   * Basisabsicherung.
   */
  pkvBeitragMonat?: number;
  /**
   * Lohnsteuer-Freibetrag pro Jahr aus den ELStAM (§ 39a EStG, z. B. für
   * Fahrtkosten über dem Arbeitnehmer-Pauschbetrag). Mindert das zvE für
   * Lohnsteuer, Soli und Kirchensteuer, nicht die Sozialabgaben. Ohne Angabe 0.
   */
  freibetragJahr?: number;
}

/**
 * Jahresarbeitsentgeltgrenze (Versicherungspflichtgrenze, § 6 Abs. 1 Nr. 1 SGB V)
 * 2026: 77.400 € (SV-Rechengrößenverordnung 2026). Erst darüber können
 * Angestellte in die PKV wechseln. 2027: SV_RECHENGROESSEN_2027_ENTWURF.
 */
export const VERSICHERUNGSPFLICHTGRENZE_2026 = { jahr: 77400, monat: 6450 } as const;

/** PV-Abschlag je Kind ab dem 2. bis zum 5. Kind unter 25 (§ 55 Abs. 3 Satz 4 SGB XI). */
export const PV_ABSCHLAG_JE_KIND = 0.0025;

/** Geringverdienergrenze für Auszubildende, § 20 Abs. 3 Satz 1 Nr. 1 SGB IV. */
export const AZUBI_GERINGVERDIENERGRENZE = 325;

export interface CalculatorResult {
  bruttoJahr: number;
  bruttoMonat: number;
  sv: {
    rente: number;
    arbeitslosen: number;
    kranken: number;
    pflege: number;
    summeMonat: number;
    /** Zwölf Monatsbeträge, jeder Zweig je Monat kaufmännisch auf Cent gerundet. */
    summeJahr: number;
    /**
     * Die tatsächlich angewandten Arbeitnehmer-Beitragssätze in Prozent.
     * KV und PV sind nicht konstant — die KV hängt am gewählten kassen-
     * individuellen Zusatzbeitrag, die PV an Kinderlosigkeit und Sachsen.
     * Ohne diese Werte müsste die Oberfläche pauschale Sätze anzeigen, die
     * dann nicht zur ausgewiesenen Summe passen.
     */
    krankenSatzAnPct: number;
    pflegeSatzAnPct: number;
    /** Nur bei PKV: Arbeitgeberzuschuss pro Monat (Prämie − Zuschuss steht in `kranken`). */
    pkvZuschussMonat?: number;
  };
  steuer: {
    /**
     * Zu versteuernder Jahresbetrag des Lohnsteuerabzugs: Jahresbrutto minus
     * Freibetrag, Arbeitnehmer- und Sonderausgaben-Pauschbetrag (beide nicht in
     * Klasse VI) und Vorsorgepauschale. In Klasse II VOR Abzug des
     * Entlastungsbetrags (4.260 €) — den zieht `steuerNachKlasse` ab.
     */
    zvE: number;
    /** Vorsorgepauschale nach § 39b Abs. 2 Satz 5 Nr. 3 EStG (PAP: VSP). */
    vorsorgepauschaleJahr: number;
    /** Zwölf Monatsbeträge der Lohnsteuer (Monatsbetrag auf Cent abgerundet). */
    einkommensteuerJahr: number;
    soliJahr: number;
    kirchensteuerJahr: number;
    summeJahr: number;
    summeMonat: number;
  };
  nettoJahr: number;
  nettoMonat: number;
  grenzsteuersatzPct: number;
  durchschnittssteuersatzPct: number;
}

// --- 2026 Rechengrößen (amtlich) ---
export const RECHENGROESSEN_2026 = {
  kvPvBbgJahr: 69750, // Beitragsbemessungsgrenze KV/PV
  rvAlvBbgJahr: 101400, // Beitragsbemessungsgrenze RV/ALV
  kvSatz: 0.146,
  // Ermäßigter Beitragssatz ohne Krankengeld (§ 243 SGB V): maßgeblich für die
  // Vorsorgepauschale im Lohnsteuerabzug, nicht für den Beitrag selbst.
  kvSatzErmaessigt: 0.14,
  kvZusatzbeitragDurchschnitt: 0.029,
  pvSatzBasis: 0.036,
  pvZuschlagKinderlos: 0.006, // ab 23 Jahre ohne Kinder: 3.6% -> 4.2%
  // § 58 SGB XI: Grundbeitrag paritätisch, also je 1,8 % bei 3,6 %. In Sachsen
  // trägt der AN einen Prozentpunkt allein → AG 1,3 % / AN 2,3 %. Der
  // Kinderlosenzuschlag geht immer allein zulasten des Arbeitnehmers.
  pvAgAnteil: 0.018,
  pvAgAnteilSachsen: 0.013,
  rvSatz: 0.186,
  alvSatz: 0.026,
  werbungskostenPauschale: 1230,
  sonderausgabenPauschale: 36,
};

/**
 * Gesetzliche Krankenversicherung 2026 — allgemeiner Beitragssatz und der
 * amtliche durchschnittliche Zusatzbeitrag (§ 241, § 242a SGB V). Beide Sätze
 * werden paritätisch von Arbeitnehmer und Arbeitgeber getragen; der
 * kassenindividuelle Zusatzbeitrag ersetzt dabei den Durchschnittswert.
 */
export const KV_2026 = {
  allgemeinerBeitragssatz: RECHENGROESSEN_2026.kvSatz, // 14,6 %
  durchschnittlicherZusatzbeitrag: RECHENGROESSEN_2026.kvZusatzbeitragDurchschnitt, // 2,9 %
} as const;

/**
 * Beitragsbemessungsgrenzen 2026 (§ 159 SGB VI, § 6 SGB V) und die daraus
 * folgenden Arbeitnehmer-Beitragssätze. Wird u. a. für Einmalzahlungen
 * (sonstige Bezüge) gebraucht: Sozialabgaben fallen nur an, soweit das
 * Jahresentgelt die jeweilige Grenze noch nicht ausgeschöpft hat.
 *
 * AN-Anteile: KV 7,3 % + halber Zusatzbeitrag 1,45 % = 8,75 %,
 * PV 1,8 %, RV 9,3 %, ALV 1,3 % → zusammen 21,15 %.
 */
export const BBG_2026 = {
  kvPvJahr: RECHENGROESSEN_2026.kvPvBbgJahr, // 69.750 €
  rvAlvJahr: RECHENGROESSEN_2026.rvAlvBbgJahr, // 101.400 €
  anSatzKv: RECHENGROESSEN_2026.kvSatz / 2 + RECHENGROESSEN_2026.kvZusatzbeitragDurchschnitt / 2,
  anSatzPv: RECHENGROESSEN_2026.pvAgAnteil, // paritätisch, ohne Kinderlosenzuschlag
  anSatzRv: RECHENGROESSEN_2026.rvSatz / 2,
  anSatzAlv: RECHENGROESSEN_2026.alvSatz / 2,
} as const;

/**
 * Rechengrößen der Sozialversicherung 2027 — Sozialversicherungsrechengrößen-
 * Verordnung 2027: Referentenentwurf des BMAS vom 21.09.2026, vom
 * Bundeskabinett am 07.10.2026 und vom Bundesrat am 20.11.2026 (BR-Drs. 576/26)
 * jeweils mit denselben Werten beschlossen. Sie gelten ab 1.1.2027; der Name
 * dieser Konstante ("…_ENTWURF") stammt noch aus der Entwurfsphase und bleibt
 * nur, um die Aufrufer nicht anzufassen. Status: `BBG_2027_STATUS` in
 * lib/config2027.ts.
 *
 * Zugrunde liegt die Lohnentwicklung 2025 von 4,38 %. Die Grenzen für Kranken-
 * und Pflegeversicherung steigen zusätzlich um 300 € monatlich über die
 * Lohnentwicklung hinaus.
 *
 * Seit 23.10.2026 Voreinstellung für `jahr: 2027` (`sv2027: "entwurf"`), so
 * wie der PAP-2027-Entwurf des BMF; `sv2027: "beschlossen"` rechnet zum
 * Vergleich mit den amtlichen Werten 2026 (siehe `RECHENGROESSEN_2026`).
 */
/**
 * Pflege-Zuschlag für Kinderlose ab 1.1.2027: 0,9 statt 0,6 Beitragssatzpunkte
 * (Pflegeneuordnungsgesetz, BT-Drs. 21/8869; ebenso im PAP-2027-Entwurf des
 * BMF). Grundbeitrag unverändert 3,6 %, im Gesetz festgeschrieben.
 *
 * Verfahren: Kabinett 30.09.2026, 1. Lesung 05.11.2026, Anhörung im
 * Gesundheitsausschuss 25.11.2026, vom Bundestag am 11.12.2026 beschlossen
 * (116. Sitzung, Drs. 21/8869 und 21/9361), Bundesrat hat es am 18.12.2026
 * passieren lassen (1071. Sitzung, TOP 50). Offen ist nur noch die Verkündung —
 * Stand: PFLEGE_2027_STATUS in lib/config2027.ts.
 */
export const PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF = 0.009;

export const SV_RECHENGROESSEN_2027_ENTWURF = {
  stand: "2026-09-21",
  quelle:
    "https://www.bmas.de/DE/Service/Presse/Meldungen/2026/referentenentwurf-zur-sozialversicherungsrechengroessen-verordnung-2027.html",
  /** Kabinettsbeschluss — Werte unverändert gegenüber dem Referentenentwurf. */
  kabinett: "2026-10-07",
  quelleKabinett:
    "https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2026/bundeskabinett-beschliesst-sozialversicherungsrechengroessen-2027.html",
  lohnentwicklung2025: 0.0438,
  bezugsgroesseMonat: 4130,
  bezugsgroesseJahr: 49560,
  rvAlvBbgMonat: 8850,
  rvAlvBbgJahr: 106200,
  knappschaftBbgMonat: 10900,
  knappschaftBbgJahr: 130800,
  kvPvBbgMonat: 6375,
  kvPvBbgJahr: 76500,
  versicherungspflichtgrenzeMonat: 7012.5,
  versicherungspflichtgrenzeJahr: 84150,
  durchschnittsentgeltVorlaeufig2027: 53452,
  durchschnittsentgeltEndgueltig2025: 49147,
} as const;

/**
 * Betriebliche Altersvorsorge (bAV) / Entgeltumwandlung 2026
 * (§ 3 Nr. 63 EStG, § 1 Abs. 1 Nr. 9 SvEV). Beiträge sind bis 8 % der
 * Beitragsbemessungsgrenze RV (West) steuerfrei und bis 4 % sozialabgabenfrei.
 * BBG-RV 2026: 101.400 €/Jahr → 4 % = 338 €/Monat, 8 % = 676 €/Monat.
 */
export const BAV_2026 = {
  bbgRvJahr: 101400,
  svFreiProzent: 0.04,     // sozialabgabenfrei bis 4 % BBG-RV
  steuerFreiProzent: 0.08, // steuerfrei bis 8 % BBG-RV
} as const;

/**
 * Midijob / Übergangsbereich 2026 (§ 20 Abs. 2a SGB IV).
 *
 * Für Monatsentgelte von 603,01 € bis 2.000 € werden die
 * Arbeitnehmer-Sozialversicherungsbeiträge nicht vom vollen Bruttoentgelt,
 * sondern von einer reduzierten "beitragspflichtigen Einnahme" berechnet. Das
 * entlastet Geringverdiener; der Arbeitgeber trägt den Differenzbetrag.
 *
 * Faktor F 2026: 0,6619. Die beiden linearen Formeln unten sind die amtliche
 * geschlossene Form für die 2026-Grenzen (603,01 € / 2.000 €). Amtlicher
 * Prüfpunkt bei 1.200 €: Gesamt-BE 1.083,25 €, AN-BE 854,69 €.
 * Quelle: Deutsche Rentenversicherung, Übergangsbereich/Gleitzone 2026.
 */
export const UEBERGANGSBEREICH_2026 = {
  untergrenze: 603, // Minijob-Grenze; Midijob beginnt bei 603,01 €
  obergrenze: 2000,
  faktorF: 0.6619,
} as const;

/**
 * Übergangsbereich 2027: Die Untergrenze ist die Geringfügigkeitsgrenze, und die
 * ist seit 2024 dynamisch an den Mindestlohn gekoppelt (§ 8 Abs. 1a SGB IV:
 * Mindestlohn × 130 ÷ 3, aufgerundet). Mit dem bereits verordneten Mindestlohn
 * 2027 von 14,60 € ergibt das 632,67 → 633 €. Die Obergrenze bleibt 2.000 €.
 *
 * Faktor F 2027: 0,7683 — amtlich seit der BMAS-Mitteilung „Das ändert sich im
 * neuen Jahr“ vom 21.12.2026 (https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2026/das-aendert-sich-im-neuen-jahr.html).
 * Er springt von 0,6619, weil der Pauschalbeitrag zur Krankenversicherung im
 * Minijob von 13 % auf 17,5 % steigt: (15 % RV + 17,5 % KV) ÷ 42,3 %. F wirkt nur
 * auf die *Gesamt*-Bemessung, also auf den Arbeitgeberanteil; der Abzug beim
 * Arbeitnehmer hängt allein an den beiden Grenzen.
 */
export const UEBERGANGSBEREICH_2027 = {
  untergrenze: 633,
  obergrenze: 2000,
  faktorF: 0.7683,
} as const;

export function uebergangsbereich(jahr: Steuerjahr = 2026) {
  return jahr === 2027 ? UEBERGANGSBEREICH_2027 : UEBERGANGSBEREICH_2026;
}

/** Ist das Monatsbrutto im Übergangsbereich (Midijob) des jeweiligen Jahres? */
export function isMidijob(bruttoMonat: number, jahr: Steuerjahr = 2026): boolean {
  const { untergrenze, obergrenze } = uebergangsbereich(jahr);
  return bruttoMonat > untergrenze && bruttoMonat <= obergrenze;
}

/** Ist das Monatsbrutto im Übergangsbereich (Midijob) 2026? */
export function isMidijob2026(bruttoMonat: number): boolean {
  return isMidijob(bruttoMonat, 2026);
}

/**
 * Beitragspflichtige Einnahme des Arbeitnehmers (Bemessungsgrundlage für die
 * AN-Beiträge) im Übergangsbereich, § 20 Abs. 2a Satz 6 SGB IV:
 *
 *   OG ÷ (OG − G) × AE − G ÷ (OG − G) × OG
 *
 * mit G = Geringfügigkeitsgrenze, OG = 2.000 €, AE = Arbeitsentgelt.
 * 2026 (G = 603): 1,43163922691 × AE − 863,2784538207 → bei 1.200 € = 854,69 €.
 * 2027 (G = 633): 1,46305779079 × AE − 926,1155815655 → bei 1.200 € = 829,55 €.
 */
export function midijobArbeitnehmerBemessungMonat(bruttoMonat: number, jahr: Steuerjahr = 2026): number {
  const { untergrenze: g, obergrenze: og } = uebergangsbereich(jahr);
  return (og / (og - g)) * bruttoMonat - (g / (og - g)) * og;
}

/**
 * Gesamte beitragspflichtige Einnahme (AG + AN) im Übergangsbereich,
 * § 20 Abs. 2a Satz 1 SGB IV:
 *
 *   BE = F × G + (OG ÷ (OG − G) − G ÷ (OG − G) × F) × (AE − G)
 *
 * Kurzformeln: 2026 1,1459372226 × AE − 291,8744452399 (bei 1.200 € = 1.083,25 €),
 * 2027 1,10729049 × AE − 214,5809802 (Haufe, Jahreswechsel 2026/2027, 4.3).
 */
export function midijobGesamtBemessungMonat(bruttoMonat: number, jahr: Steuerjahr = 2026): number {
  const { untergrenze: g, obergrenze: og, faktorF: f } = uebergangsbereich(jahr);
  return f * g + (og / (og - g) - (g / (og - g)) * f) * (bruttoMonat - g);
}

export function estFormel2026(zvE: number): number {
  const x = Math.floor(zvE);
  if (x <= 12348) return 0;
  if (x <= 17799) {
    const y = (x - 12348) / 10000;
    return (914.51 * y + 1400) * y;
  }
  if (x <= 69878) {
    const z = (x - 17799) / 10000;
    return (173.1 * z + 2397) * z + 1034.87;
  }
  if (x <= 277825) {
    return 0.42 * x - 11135.63;
  }
  return 0.45 * x - 19470.38;
}

export function grenzsteuersatz2026(zvE: number): number {
  const x = Math.floor(zvE);
  if (x <= 12348) return 0;
  if (x <= 17799) {
    const y = (x - 12348) / 10000;
    // Ableitung von (914.51*y + 1400)*y nach x (dy/dx = 1/10000)
    return (2 * 914.51 * y + 1400) / 10000;
  }
  if (x <= 69878) {
    const z = (x - 17799) / 10000;
    return (2 * 173.1 * z + 2397) / 10000;
  }
  if (x <= 277825) return 0.42;
  return 0.45;
}

/**
 * Tarifeckwerte des Einkommensteuertarifs nach § 32a EStG.
 * `gfb` = Grundfreibetrag, `e1`/`e2` = Ende der ersten/zweiten Progressionszone,
 * `topStart` = Beginn der Reichensteuer (45 %).
 */
export interface Tarif {
  gfb: number;
  e1: number;
  e2: number;
  topStart: number;
  a1: number; // quadratischer Koeffizient Zone 1
  b2: number; // linearer Koeffizient Zone 2 (= 10.000 × Grenzsteuersatz bei e1)
  a2: number; // quadratischer Koeffizient Zone 2
  c: number;  // ESt bei e1 (Stetigkeit Zone 1 → 2)
  c3: number; // Abzugsbetrag 42 %-Zone
  c4: number; // Abzugsbetrag 45 %-Zone
  /**
   * Letzter Euro der 45 %-Zone. Nur gesetzt, wenn der Tarif eine dritte
   * Spitzenzone hat (47 % ab `top2Start` + 1) — das ist erst im
   * Entwurf des EStRefG 2027 der Fall. Ohne diesen Wert gilt die
   * 45 %-Zone wie bisher nach oben offen.
   */
  top2Start?: number;
  c5?: number; // Abzugsbetrag 47 %-Zone
}

/**
 * Leitet einen vollständigen § 32a-Tarif aus den drei Eckwerten ab.
 *
 * Konstruktionsprinzip (entspricht der gesetzlichen Systematik): Die
 * Grenzsteuersätze an den Tarifecken bleiben fest — 14 % am Grundfreibetrag,
 * 23,97 % am Ende der ersten Zone, 42 % am Ende der zweiten Zone, 45 % ab
 * `topStart`. Verschieben sich die Eckwerte, werden die Polynomkoeffizienten
 * so nachgeführt, dass Steuerbetrag und Grenzsteuersatz stetig bleiben.
 *
 * Verifikation gegen den amtlichen Tarif 2026 — `makeTarif(12348, 17799, 69878)`
 * liefert a1 = 914,51 / a2 = 173,11 / c = 1.034,87 / c3 = 11.135,7 / c4 = 19.470,4
 * gegenüber den Gesetzeswerten 914,51 / 173,1 / 1.034,87 / 11.135,63 / 19.470,38.
 */
export function makeTarif(gfb: number, e1: number, e2: number, topStart = 277825): Tarif {
  const y1 = (e1 - gfb) / 10000;
  const z2 = (e2 - e1) / 10000;
  const b2 = 2397; // Grenzsteuersatz 23,97 % am Ende der ersten Progressionszone
  const a1 = (b2 - 1400) / (2 * y1); // Eintrittssatz 14 % → linearer Term 1400
  const a2 = (4200 - b2) / (2 * z2); // Austrittssatz 42 % am Ende der zweiten Zone
  const c = (a1 * y1 + 1400) * y1;
  const estAtE2 = (a2 * z2 + b2) * z2 + c;
  const c3 = 0.42 * e2 - estAtE2;
  const c4 = c3 + 0.03 * topStart;
  return { gfb, e1, e2, topStart, a1, b2, a2, c, c3, c4 };
}

/** Jahres-ESt für einen beliebigen abgeleiteten Tarif. */
export function estFuerTarif(t: Tarif, zvE: number): number {
  const x = Math.floor(zvE);
  if (x <= t.gfb) return 0;
  if (x <= t.e1) {
    const y = (x - t.gfb) / 10000;
    return (t.a1 * y + 1400) * y;
  }
  if (x <= t.e2) {
    const z = (x - t.e1) / 10000;
    return (t.a2 * z + t.b2) * z + t.c;
  }
  if (x <= t.topStart) return 0.42 * x - t.c3;
  if (t.top2Start !== undefined && x > t.top2Start) return 0.47 * x - t.c5!;
  return 0.45 * x - t.c4;
}

/** Grenzsteuersatz (als Dezimalwert) für einen beliebigen abgeleiteten Tarif. */
export function grenzsteuersatzFuerTarif(t: Tarif, zvE: number): number {
  const x = Math.floor(zvE);
  if (x <= t.gfb) return 0;
  if (x <= t.e1) {
    const y = (x - t.gfb) / 10000;
    return (2 * t.a1 * y + 1400) / 10000;
  }
  if (x <= t.e2) {
    const z = (x - t.e1) / 10000;
    return (2 * t.a2 * z + t.b2) / 10000;
  }
  if (x <= t.topStart) return 0.42;
  if (t.top2Start !== undefined && x > t.top2Start) return 0.47;
  return 0.45;
}

/**
 * Quelle aller 2027/2028-Werte in diesem Modul.
 *
 * Regierungsentwurf eines Einkommensteuerreformgesetzes 2027 (EStRefG 2027),
 * vom Bundeskabinett beschlossen am 02.09.2026, dem Bundestag zugeleitet als
 * Drucksache 21/8235 vom 28.09.2026. Er übernimmt die Tarifeckwerte des
 * Referentenentwurfs (BMF, Bearbeitungsstand 18.08.2026 07:19) unverändert.
 * Artikel 1 wirkt ab dem Veranlagungszeitraum 2027, Artikel 2 ab 2028.
 */
export const ENTWURF = {
  kurzname: "EStRefG 2027",
  langname: "Regierungsentwurf eines Einkommensteuerreformgesetzes 2027",
  stand: "2026-09-02",
  quelle: "https://dserver.bundestag.de/btd/21/082/2108235.pdf",
  drucksache: "BT-Drucksache 21/8235",
  pressemitteilung: "https://www.bundesregierung.de/breg-de/aktuelles/einkommensteuerreform-2027-2451192",
  referentenentwurf:
    "https://www.bundesfinanzministerium.de/Content/DE/Gesetzestexte/Gesetze_Gesetzesvorhaben/Abteilungen/Abteilung_IV/21_Legislaturperiode/2026-08-18-EStReformG-2027/1-Referentenentwurf.pdf",
} as const;

/**
 * Grundfreibetrag nach § 32a Absatz 1 Nummer 1 EStG.
 * 2027/2028 wörtlich aus dem Entwurf (Art. 1 Nr. 4 bzw. Art. 2 Nr. 2) —
 * nicht geschätzt und nicht aus dem Tarif 2026 fortgeschrieben.
 */
export const GRUNDFREIBETRAG = {
  amtlich2026: 12348,
  entwurf2027: 12564,
  stufe2028: 12900,
} as const;

/**
 * Arbeitnehmer-Pauschbetrag, § 9a Satz 1 Nummer 1 Buchstabe a EStG.
 * 1.230 € → 1.430 € ab VZ 2027 (Art. 1 Nr. 2 des Entwurfs).
 */
export const ARBEITNEHMER_PAUSCHBETRAG = { amtlich2026: 1230, reform: 1430 } as const;

/**
 * Kindergeld je Kind und Monat, § 66 Absatz 1 EStG
 * (Art. 1 Nr. 9 bzw. Art. 2 Nr. 5 des Entwurfs).
 */
export const KINDERGELD = { amtlich2026: 259, entwurf2027: 267, stufe2028: 272 } as const;

/**
 * Kinderfreibetrag je Elternteil für das sächliche Existenzminimum,
 * § 32 Absatz 6 Satz 1 EStG (Art. 1 Nr. 3 bzw. Art. 2 Nr. 1 des Entwurfs).
 * Der Freibetrag für Betreuung, Erziehung und Ausbildung bleibt unverändert.
 */
export const KINDERFREIBETRAG = { amtlich2026: 3414, entwurf2027: 3564, stufe2028: 3654 } as const;
export const BETREUUNGSFREIBETRAG = 1464;

/**
 * § 32a Absatz 1 EStG in der Fassung des Artikels 1 EStRefG 2027 (ab VZ 2027).
 * Wörtliche Zahlenwerte des Entwurfs:
 *
 *   bis 12.564 €            → 0
 *   12.565 € – 17.799 €     → (952,24 · y + 1.400) · y
 *   17.800 € – 70.600 €     → (170,74 · z + 2.397) · z + 993,86
 *   70.601 € – 249.999 €    → 0,42 · x − 11.241,73
 *   250.000 € – 279.999 €   → 0,45 · x − 18.741,70
 *   ab 280.000 €            → 0,47 · x − 24.341,68
 *
 * mit y = (x − 12.564)/10.000 und z = (x − 17.799)/10.000.
 *
 * Neu gegenüber 2026 ist die dritte Spitzenzone: die Reichensteuer greift
 * schon ab 250.000 € statt ab 277.826 €, darüber kommt ein Satz von 47 %.
 * Dieser Tarif ist deshalb als Literal hinterlegt und nicht über `makeTarif`
 * abgeleitet — die Ableitung kennt nur zwei Spitzenzonen.
 */
export const TARIF_2027_ENTWURF: Tarif = {
  gfb: 12564,
  e1: 17799,
  e2: 70600,
  a1: 952.24,
  b2: 2397,
  a2: 170.74,
  c: 993.86,
  topStart: 249999,
  c3: 11241.73,
  c4: 18741.7,
  top2Start: 279999,
  c5: 24341.68,
};

/**
 * § 32a Absatz 1 EStG in der Fassung des Artikels 2 EStRefG 2027 (ab VZ 2028).
 * Zweite Stufe: nur der Grundfreibetrag und die davon abhängigen
 * Anschlusskonstanten ändern sich; die Eckwerte 17.799 / 70.600 / 250.000 /
 * 280.000 € bleiben gegenüber 2027 unverändert.
 */
export const TARIF_2028_ENTWURF: Tarif = {
  gfb: 12900,
  e1: 17799,
  e2: 70600,
  a1: 1017.55,
  b2: 2397,
  a2: 170.74,
  c: 930.08,
  topStart: 249999,
  c3: 11305.52,
  c4: 18805.49,
  top2Start: 279999,
  c5: 24405.47,
};

/* ── Rundung wie im Programmablaufplan ─────────────────────────────────────
 * Der PAP rechnet mit Dezimalzahlen. Das Epsilon fängt nur binäre Reste ab
 * (0,42 · x − 11.135,63 kann als …,9999999998 herauskommen). */
const EPS = 1e-7;
/** Auf volle Euro abrunden. */
const euroAb = (n: number) => Math.floor(n + EPS);
/** Auf volle Euro aufrunden. */
const euroAuf = (n: number) => Math.ceil(n - EPS);
/** Auf Cent abrunden (Bruchteile eines Cents bleiben außer Ansatz). */
const centAb = (n: number) => Math.floor(n * 100 + EPS) / 100;
/** Kaufmännisch auf Cent runden (Sozialversicherungsbeiträge, § 2 BVV). */
const centRund = (n: number) => Math.round(n * 100 + EPS) / 100;
export const rundeCent = centRund;

/**
 * Grenzbeträge der Steuerklassen V und VI, § 39b Abs. 2 Satz 7 EStG.
 * 2026: PAP 2026 (W1STKL5, W2STKL5, W3STKL5). 2027/2028: Art. 1 Nr. 6 bzw.
 * Art. 2 Nr. 3 EStRefG 2027 (BT-Drs. 21/8235) — dort mit einer vierten Grenze,
 * ab der 47 % gelten.
 */
export interface GrenzenKlasse56 {
  w1: number;
  w2: number;
  w3: number;
  w4: number;
}
const STKL56_2026: GrenzenKlasse56 = { w1: 14071, w2: 34939, w3: 222260, w4: Infinity };
const STKL56_2027_ENTWURF: GrenzenKlasse56 = { w1: 14251, w2: 35299, w3: 200000, w4: 224000 };
const STKL56_2028_ENTWURF: GrenzenKlasse56 = { w1: 14528, w2: 35299, w3: 200000, w4: 224000 };

/**
 * Lohnsteuer der Steuerklassen V und VI (§ 39b Abs. 2 Satz 7 EStG), exakt nach
 * dem Programmablaufplan (MST5_6 / UP5_6): das Doppelte der Differenz zwischen
 * der Tarifsteuer auf das 1,25-fache und das 0,75-fache des zvE, mindestens
 * 14 %; über W1 höchstens 42 % Grenzbelastung, über W2 42 %, über W3 45 %
 * (Entwurf 2027: über W4 47 %). Jeder Schritt wird auf volle Euro abgerundet.
 */
export function lohnsteuerKlasse56(
  zvE: number,
  est: (zvE: number) => number = estFormel2026,
  w: GrenzenKlasse56 = STKL56_2026
): number {
  const tarif = (x: number) => euroAb(est(euroAb(x)));
  const up56 = (zx: number) => Math.max(euroAb(zx * 0.14), (tarif(zx * 1.25) - tarif(zx * 0.75)) * 2);
  const zzx = euroAb(Math.max(0, zvE));
  if (zzx > w.w2) {
    let st = euroAb(up56(w.w2) + (Math.min(zzx, w.w3) - w.w2) * 0.42);
    if (zzx > w.w3) st = euroAb(st + (Math.min(zzx, w.w4) - w.w3) * 0.45);
    if (zzx > w.w4) st = euroAb(st + (zzx - w.w4) * 0.47);
    return st;
  }
  const st = up56(zzx);
  if (zzx > w.w1) return Math.min(euroAb(up56(w.w1) + (zzx - w.w1) * 0.42), st);
  return st;
}

/**
 * Auflösung von Steuerjahr + Szenario zu den steuerlich wirksamen Parametern.
 * Für 2026 und für 2027 ohne Reform gilt der amtliche Tarif 2026.
 */
export function resolveSteuerkontext(jahr: Steuerjahr, szenario: Szenario = STANDARD_SZENARIO_2027) {
  const amtlich = {
    est: estFormel2026,
    grenz: grenzsteuersatz2026,
    werbungskostenPauschale: ARBEITNEHMER_PAUSCHBETRAG.amtlich2026,
    soliFaktor: 1,
    stkl56: STKL56_2026,
    grundfreibetrag: GRUNDFREIBETRAG.amtlich2026,
    kindergeld: KINDERGELD.amtlich2026,
    kinderfreibetrag: KINDERFREIBETRAG.amtlich2026,
    istEntwurf: false,
  };

  if (jahr === 2026 || szenario === "ohneReform") return amtlich;

  const zweiteStufe = szenario === "stufe2028";
  const tarif = zweiteStufe ? TARIF_2028_ENTWURF : TARIF_2027_ENTWURF;
  return {
    est: (zvE: number) => estFuerTarif(tarif, zvE),
    grenz: (zvE: number) => grenzsteuersatzFuerTarif(tarif, zvE),
    werbungskostenPauschale: ARBEITNEHMER_PAUSCHBETRAG.reform,
    /*
     * Der Entwurf ändert das Solidaritätszuschlaggesetz nicht — es steht in
     * seiner Artikelliste schlicht nicht drin. Die Freigrenze bleibt hier
     * deshalb auf dem Stand 2026. (Eine frühere Fassung dieses Moduls hat sie
     * proportional mit dem Grundfreibetrag verschoben; das war eine Annahme,
     * die der Entwurf nicht deckt.)
     */
    soliFaktor: 1,
    stkl56: zweiteStufe ? STKL56_2028_ENTWURF : STKL56_2027_ENTWURF,
    grundfreibetrag: tarif.gfb,
    kindergeld: zweiteStufe ? KINDERGELD.stufe2028 : KINDERGELD.entwurf2027,
    kinderfreibetrag: zweiteStufe ? KINDERFREIBETRAG.stufe2028 : KINDERFREIBETRAG.entwurf2027,
    istEntwurf: true,
  };
}

// Solidaritätszuschlag (§§ 3, 4 SolZG): 5,5 % der Steuer, in der Milderungszone
// höchstens 11,9 % des Betrags über der Freigrenze (bis 2020 waren es 20 %).
// Freigrenze 2026: 20.350 € ESt (Einzelveranlagung) / 40.700 € (Splitting)
// — § 3 Abs. 3 SolZG, angehoben von 19.950 €/39.900 € (2025). Bruchteile eines
// Cents bleiben außer Ansatz. `faktor` skaliert die Freigrenze; der Entwurf
// EStRefG 2027 ändert das SolzG nicht, dort bleibt es deshalb bei 1.
export const SOLI_FREIGRENZE_2026 = { einzel: 20350, splitting: 40700 } as const;
export const SOLI_SATZ = 0.055;
export const SOLI_MILDERUNG = 0.119;
export function soliBerechnen(estJahr: number, verheiratet: boolean, faktor = 1): number {
  const freigrenze = (verheiratet ? SOLI_FREIGRENZE_2026.splitting : SOLI_FREIGRENZE_2026.einzel) * faktor;
  if (estJahr <= freigrenze) return 0;
  return Math.min(centAb(estJahr * SOLI_SATZ), centAb((estJahr - freigrenze) * SOLI_MILDERUNG));
}

/**
 * Jahres-Einkommensteuer für ein gegebenes zu versteuerndes Einkommen (zvE)
 * nach Steuerklasse (2026, § 32a EStG). Additive Hilfsfunktion für Tools, die
 * eine Steuer-Differenz brauchen (z. B. der Steuerrückerstattungs-Rechner:
 * ESt(zvE) − ESt(zvE − zusätzliche Werbungskosten) = Erstattung). Spiegelt die
 * Steuerklassen-Behandlung von `calculateNetto` für die relevanten Klassen.
 */
export function einkommensteuerFuerZvE(zvE: number, steuerklasse: Steuerklasse = 1): number {
  const z = Math.max(0, zvE);
  switch (steuerklasse) {
    case 3:
      return 2 * euroAb(estFormel2026(z / 2)); // Splitting
    case 2:
      return euroAb(estFormel2026(Math.max(0, z - ENTLASTUNGSBETRAG_KLASSE_2))); // Alleinerziehende
    default:
      return euroAb(estFormel2026(z)); // I, IV (und Näherung für V/VI bei der Erstattungs-Differenz)
  }
}

/** Entlastungsbetrag für Alleinerziehende in Klasse II (§ 24b EStG, PAP: EFA). */
export const ENTLASTUNGSBETRAG_KLASSE_2 = 4260;
/** Sonderausgaben-Pauschbetrag (§ 10c EStG, PAP: SAP). */
const SONDERAUSGABEN_PAUSCHBETRAG = RECHENGROESSEN_2026.sonderausgabenPauschale;
/** Höchstbetrag für KV, PV und ALV in der Vergleichsrechnung (PAP: MVSPHB). */
const VORSORGE_HOECHSTBETRAG = 1900;

export interface SteuerJahr {
  /** Jahreslohnsteuer in vollen Euro (PAP: LSTJAHR). */
  estJahr: number;
  /** Jahressteuer nach Kinderfreibeträgen — Basis für Soli und Kirchensteuer (PAP: JBMG). */
  bemessungZuschlagJahr: number;
  soliJahr: number;
  kirchensteuerJahr: number;
  summeJahr: number;
}

/**
 * Jahres-Lohnsteuer, Soli und Kirchensteuer nach Steuerklasse aus dem zu
 * versteuernden Jahresbetrag (PAP: UPMLST, UPTAB26, MST5_6, MSOLZ).
 *
 * `zvE` ist `CalculatorResult.steuer.zvE` bzw. `LohnsteuerErgebnis.zvE`: in
 * Klasse II vor dem Entlastungsbetrag, in Klasse VI ohne Pauschbeträge.
 */
export function steuerNachKlasse(opts: {
  zvE: number;
  steuerklasse: Steuerklasse;
  jahr: Steuerjahr;
  szenario?: Szenario;
  kirche: boolean;
  kirchensteuerSatz?: number;
  /** Zahl der Kinderfreibeträge, siehe CalculatorInput.kinderfreibetraege. */
  kinderfreibetraege?: number;
}): SteuerJahr {
  const ctx = resolveSteuerkontext(opts.jahr, opts.szenario);
  const sk = opts.steuerklasse;
  const splitting = sk === 3 ? 2 : 1;
  const entlastung = sk === 2 ? ENTLASTUNGSBETRAG_KLASSE_2 : 0;

  const jahressteuer = (zvE: number) => {
    const z = zvE - entlastung;
    if (z < 1) return 0;
    const x = euroAb(z / splitting);
    return sk >= 5 ? lohnsteuerKlasse56(x, ctx.est, ctx.stkl56) : euroAb(ctx.est(x)) * splitting;
  };
  const estJahr = jahressteuer(opts.zvE);

  // § 51a Abs. 2a EStG: Bemessungsgrundlage für Soli und Kirchensteuer ist die
  // Lohnsteuer auf das zvE abzüglich der Kinderfreibeträge (Klasse I–III je
  // Zähler doppelt, IV einfach, V/VI keine).
  const zaehler = sk >= 5 ? 0 : Math.max(0, opts.kinderfreibetraege ?? 0);
  const kfb = euroAb(zaehler * (sk === 4 ? 1 : 2) * (ctx.kinderfreibetrag + BETREUUNGSFREIBETRAG));
  const bemessungZuschlagJahr = kfb > 0 ? jahressteuer(opts.zvE - kfb) : estJahr;

  const soliJahr = soliBerechnen(bemessungZuschlagJahr, sk === 3, ctx.soliFaktor);
  const kirchensteuerJahr = opts.kirche ? centAb(bemessungZuschlagJahr * (opts.kirchensteuerSatz ?? 0.09)) : 0;
  return {
    estJahr,
    bemessungZuschlagJahr,
    soliJahr,
    kirchensteuerJahr,
    summeJahr: estJahr + soliJahr + kirchensteuerJahr,
  };
}

/** Arbeitnehmeranteil Pflegeversicherung als Dezimalwert (§§ 55, 58 SGB XI). */
function pvSatzArbeitnehmer(o: {
  kinderlosUeber23: boolean;
  zuschlagKinderlos: number;
  sachsen?: boolean;
  pvKinderUnter25?: number;
}): number {
  const r = RECHENGROESSEN_2026;
  // Arbeitgeberanteil PV: die Hälfte des Grundbeitrags (1,8 % bei 3,6 %); den
  // Kinderlosenzuschlag trägt der AN allein. Sachsen-Sonderfall: der AN trägt
  // einen Prozentpunkt allein, AG daher nur 1,3 %.
  const grund = r.pvSatzBasis - (o.sachsen ? r.pvAgAnteilSachsen : r.pvAgAnteil);
  if (o.kinderlosUeber23) return grund + o.zuschlagKinderlos;
  const kinderU25 = Math.max(0, Math.floor(o.pvKinderUnter25 ?? 0));
  return grund - (kinderU25 >= 2 ? PV_ABSCHLAG_JE_KIND * (Math.min(kinderU25, 5) - 1) : 0);
}

export interface LohnsteuerInput {
  /** Steuerpflichtiger Jahresarbeitslohn (PAP: ZRE4J). */
  arbeitslohnJahr: number;
  /**
   * Arbeitslohn, nach dem sich die Vorsorgepauschale richtet (PAP: ZRE4VP).
   * Weicht nur bei Entschädigungen nach § 24 Nr. 1 EStG ab, auf die keine
   * Sozialabgaben anfallen (Abfindung). Ohne Angabe = `arbeitslohnJahr`.
   */
  vorsorgeLohnJahr?: number;
  steuerklasse: Steuerklasse;
  jahr: Steuerjahr;
  szenario?: Szenario;
  sv2027?: Sv2027;
  kinderlosUeber23: boolean;
  pvKinderUnter25?: number;
  sachsen?: boolean;
  kvZusatzbeitrag?: number;
  /**
   * Gesetzt (auch 0) = nicht gesetzlich krankenversichert: Eigenanteil der
   * privaten Basis-Kranken- und Pflegeversicherung im Jahr (PAP: PKPV − PKPVAGZ).
   */
  pkvEigenanteilJahr?: number;
  /** Beamte, Werkstudenten in der ALV usw. (PAP: KRV bzw. ALV). Default true. */
  rentenversicherungspflichtig?: boolean;
  arbeitslosenversicherungspflichtig?: boolean;
  /** Lohnsteuer-Freibetrag pro Jahr (§ 39a EStG). */
  freibetragJahr?: number;
  kinderfreibetraege?: number;
  kirche: boolean;
  kirchensteuerSatz?: number;
}

export interface LohnsteuerErgebnis extends SteuerJahr {
  vorsorgepauschaleJahr: number;
  zvE: number;
}

/**
 * Vorsorgepauschale nach § 39b Abs. 2 Satz 5 Nr. 3 EStG (PAP: UPEVP, MVSPKVPV,
 * MVSPHB), in vollen Euro:
 *  - Rente: 9,3 % bis zur BBG RV,
 *  - Kranken und Pflege: 7,0 % (halber ermäßigter Satz) + halber Zusatzbeitrag
 *    + Arbeitnehmeranteil PV bis zur BBG KV; privat Versicherte: Eigenanteil der
 *    Basisbeiträge (nicht in Klasse VI),
 *  - Arbeitslosenversicherung nur in der Vergleichsrechnung: Rente + höchstens
 *    1.900 € für KV, PV und ALV zusammen, wenn das günstiger ist (nicht in
 *    Klasse VI).
 * Die Mindestvorsorgepauschale (12 %, höchstens 1.900/3.000 €) gibt es seit
 * 1.1.2026 nicht mehr.
 *
 * Maßgeblich ist immer das volle Brutto — auch im Übergangsbereich (Midijob).
 * Rechengrößen: PAP 2026 für 2026 und für 2027 ohne Reform (so rechnen die
 * Arbeitgeber im Januar 2027), sonst die Werte 2027 wie im PAP-Entwurf.
 */
export function vorsorgepauschale(i: Omit<LohnsteuerInput, "arbeitslohnJahr" | "kirche"> & { lohnJahr: number }): number {
  const r = RECHENGROESSEN_2026;
  const werte2027 =
    i.jahr === 2027 && (i.szenario ?? STANDARD_SZENARIO_2027) !== "ohneReform" && (i.sv2027 ?? "entwurf") === "entwurf";
  const kvPvBbg = werte2027 ? SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr : r.kvPvBbgJahr;
  const rvAlvBbg = werte2027 ? SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr : r.rvAlvBbgJahr;
  const lohn = centAb(Math.max(0, i.lohnJahr));

  const rente = i.rentenversicherungspflichtig === false ? 0 : centAb((Math.min(lohn, rvAlvBbg) * r.rvSatz) / 2);
  let krankenPflege: number;
  if (i.pkvEigenanteilJahr !== undefined) {
    krankenPflege = i.steuerklasse === 6 ? 0 : centAb(Math.max(0, i.pkvEigenanteilJahr));
  } else {
    const satz =
      (r.kvSatzErmaessigt + (i.kvZusatzbeitrag ?? r.kvZusatzbeitragDurchschnitt)) / 2 +
      pvSatzArbeitnehmer({
        kinderlosUeber23: i.kinderlosUeber23,
        zuschlagKinderlos: werte2027 ? PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF : r.pvZuschlagKinderlos,
        sachsen: i.sachsen,
        pvKinderUnter25: i.pvKinderUnter25,
      });
    krankenPflege = centAb(Math.min(lohn, kvPvBbg) * satz);
  }

  const vsp = euroAuf(krankenPflege + rente);
  if (i.arbeitslosenversicherungspflichtig === false || i.steuerklasse === 6) return vsp;
  const alv = centAb((Math.min(lohn, rvAlvBbg) * r.alvSatz) / 2);
  return Math.max(vsp, euroAuf(rente + Math.min(VORSORGE_HOECHSTBETRAG, alv + krankenPflege)));
}

/**
 * Lohnsteuer, Soli und Kirchensteuer auf einen Jahresarbeitslohn nach dem
 * amtlichen Programmablaufplan (MRE4ABZ, MZTABFB, MLSTJAHR, MSOLZ).
 */
export function lohnsteuerJahr(i: LohnsteuerInput): LohnsteuerErgebnis {
  const ctx = resolveSteuerkontext(i.jahr, i.szenario);
  const sk = i.steuerklasse;
  const lohn = centAb(Math.max(0, i.arbeitslohnJahr));
  const vorsorgepauschaleJahr = vorsorgepauschale({ ...i, lohnJahr: i.vorsorgeLohnJahr ?? lohn });
  const nachFreibetrag = Math.max(0, centAb(Math.max(0, lohn - Math.max(0, i.freibetragJahr ?? 0))));
  const pauschbetraege =
    sk === 6 ? 0 : Math.min(ctx.werbungskostenPauschale, euroAuf(nachFreibetrag)) + SONDERAUSGABEN_PAUSCHBETRAG;
  const zvE = Math.max(0, nachFreibetrag - pauschbetraege - vorsorgepauschaleJahr);
  return {
    vorsorgepauschaleJahr,
    zvE,
    ...steuerNachKlasse({
      zvE,
      steuerklasse: sk,
      jahr: i.jahr,
      szenario: i.szenario,
      kirche: i.kirche,
      kirchensteuerSatz: i.kirchensteuerSatz,
      kinderfreibetraege: i.kinderfreibetraege,
    }),
  };
}

export interface SonstigerBezugSteuer {
  lohnsteuer: number;
  soli: number;
  kirchensteuer: number;
  summe: number;
}

/**
 * Steuer auf einen sonstigen Bezug (Weihnachtsgeld, Bonus, Abfindung …) nach
 * § 39b Abs. 3 EStG und PAP MSONST: Jahreslohnsteuer mit minus ohne den Bezug,
 * die Vorsorgepauschale wird für beide Jahreslöhne neu gerechnet.
 *
 * Soli: volle 5,5 % der Lohnsteuer auf den Bezug, sobald die Jahressteuer (nach
 * Kinderfreibeträgen) die Freigrenze übersteigt — ohne Milderungszone (§ 4
 * Satz 3 SolZG). Kirchensteuer: Satz auf die Lohnsteuer des Bezugs;
 * Kinderfreibeträge wirken hier nicht.
 *
 * `entschaedigung`: Abfindung nach § 24 Nr. 1 EStG (PAP: SONSTENT) — darauf gibt
 * es keine Sozialabgaben, sie erhöht deshalb die Vorsorgepauschale nicht.
 */
export function lohnsteuerSonstigerBezug(
  i: LohnsteuerInput & { sonstigerBezug: number; entschaedigung?: boolean }
): SonstigerBezugSteuer {
  const { sonstigerBezug, entschaedigung, ...basis } = i;
  const bezug = Math.max(0, sonstigerBezug);
  const vorsorgeOhne = basis.vorsorgeLohnJahr ?? basis.arbeitslohnJahr;
  const ohne = lohnsteuerJahr(basis);
  const mit = lohnsteuerJahr({
    ...basis,
    arbeitslohnJahr: basis.arbeitslohnJahr + bezug,
    vorsorgeLohnJahr: vorsorgeOhne + (entschaedigung ? 0 : bezug),
  });
  const lohnsteuer = Math.max(0, mit.estJahr - ohne.estJahr);
  const { soliFaktor } = resolveSteuerkontext(basis.jahr, basis.szenario);
  const freigrenze =
    (basis.steuerklasse === 3 ? SOLI_FREIGRENZE_2026.splitting : SOLI_FREIGRENZE_2026.einzel) * soliFaktor;
  const soli = mit.bemessungZuschlagJahr > freigrenze ? centAb(lohnsteuer * SOLI_SATZ) : 0;
  const kirchensteuer = basis.kirche ? centAb(lohnsteuer * (basis.kirchensteuerSatz ?? 0.09)) : 0;
  return { lohnsteuer, soli, kirchensteuer, summe: lohnsteuer + soli + kirchensteuer };
}

export function calculateNetto(input: CalculatorInput): CalculatorResult {
  const bruttoJahr = input.bruttoMonat * 12;
  const r = RECHENGROESSEN_2026; // Beitragssätze 2026, unverändert auch 2027
  const jahr = input.jahr ?? 2026;
  const sk = input.steuerklasse ?? 1;

  // Sozialversicherung (Arbeitnehmeranteil), je Monat und Zweig auf Cent gerundet.
  // Im Midijob-Übergangsbereich (2026: 603,01–2.000 €, 2027: 633,01–2.000 €)
  // werden die AN-Beiträge von der reduzierten beitragspflichtigen Einnahme
  // berechnet, sonst vom Brutto.
  const svBemessungMonat = input.auszubildend
    ? (input.bruttoMonat <= AZUBI_GERINGVERDIENERGRENZE ? 0 : input.bruttoMonat)
    : isMidijob(input.bruttoMonat, jahr)
    ? centRund(Math.max(0, midijobArbeitnehmerBemessungMonat(input.bruttoMonat, jahr)))
    : input.bruttoMonat;

  // Beitragsbemessungsgrenzen und Kinderlosenzuschlag: 2027 nach der
  // Rechengrößen-Verordnung 2027 und dem Pflegeneuordnungsgesetz.
  const svEntwurf = jahr === 2027 && (input.sv2027 ?? "entwurf") === "entwurf";
  const kvPvBbgMonat = (svEntwurf ? SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr : r.kvPvBbgJahr) / 12;
  const rvAlvBbgMonat = (svEntwurf ? SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr : r.rvAlvBbgJahr) / 12;
  const kvPvBemessung = Math.min(svBemessungMonat, kvPvBbgMonat);
  const rvAlvBemessung = Math.min(svBemessungMonat, rvAlvBbgMonat);

  const zusatzbeitrag = input.kvZusatzbeitrag ?? r.kvZusatzbeitragDurchschnitt;
  const kvSatzAn = (r.kvSatz + zusatzbeitrag) / 2;
  const pvSatzAn = pvSatzArbeitnehmer({
    kinderlosUeber23: input.kinderlosUeber23,
    zuschlagKinderlos: svEntwurf ? PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF : r.pvZuschlagKinderlos,
    sachsen: input.sachsen,
    pvKinderUnter25: input.pvKinderUnter25,
  });

  // Private Kranken-/Pflegeversicherung: Eigenanteil statt GKV/SPV-Beitrag.
  const pkvPraemie = Math.max(0, input.pkvBeitragMonat ?? 0);
  const pkv = pkvPraemie > 0;
  const pvAgAnteil = input.sachsen ? r.pvAgAnteilSachsen : r.pvAgAnteil;
  const pkvZuschussMonat = pkv
    ? centRund(
        Math.min(
          pkvPraemie / 2,
          kvPvBbgMonat * (r.kvSatz / 2 + r.kvZusatzbeitragDurchschnitt / 2 + pvAgAnteil)
        )
      )
    : 0;
  const krankenMonat = pkv ? pkvPraemie - pkvZuschussMonat : centRund(kvPvBemessung * kvSatzAn);
  const pflegeMonat = pkv ? 0 : centRund(kvPvBemessung * pvSatzAn);
  const renteMonat = centRund((rvAlvBemessung * r.rvSatz) / 2);
  const arbeitslosenMonat = centRund((rvAlvBemessung * r.alvSatz) / 2);
  const svSummeMonat = centRund(krankenMonat + pflegeMonat + renteMonat + arbeitslosenMonat);

  // Lohnsteuer, Soli, Kirchensteuer nach dem amtlichen Programmablaufplan;
  // Monatsbeträge = Jahresbetrag ÷ 12, auf Cent abgerundet (PAP: UPANTEIL).
  const lst = lohnsteuerJahr({
    arbeitslohnJahr: bruttoJahr,
    steuerklasse: sk,
    jahr,
    szenario: input.szenario,
    sv2027: input.sv2027,
    kinderlosUeber23: input.kinderlosUeber23,
    pvKinderUnter25: input.pvKinderUnter25,
    sachsen: input.sachsen,
    kvZusatzbeitrag: input.kvZusatzbeitrag,
    pkvEigenanteilJahr: pkv ? (pkvPraemie - pkvZuschussMonat) * 12 : undefined,
    freibetragJahr: input.freibetragJahr,
    kinderfreibetraege: input.kinderfreibetraege,
    kirche: input.kirche,
    kirchensteuerSatz: input.kirchensteuerSatz,
  });
  const steuer = steuerJeMonat(lst, input.kirche, input.kirchensteuerSatz);

  const nettoMonat = centRund(input.bruttoMonat - svSummeMonat - steuer.summe);
  const ctx = resolveSteuerkontext(jahr, input.szenario);
  const zvE = lst.zvE;

  return {
    bruttoJahr,
    bruttoMonat: input.bruttoMonat,
    sv: {
      rente: renteMonat * 12,
      arbeitslosen: arbeitslosenMonat * 12,
      kranken: krankenMonat * 12,
      pflege: pflegeMonat * 12,
      summeMonat: svSummeMonat,
      summeJahr: svSummeMonat * 12,
      krankenSatzAnPct: pkv ? 0 : kvSatzAn * 100,
      pflegeSatzAnPct: pkv ? 0 : pvSatzAn * 100,
      ...(pkv ? { pkvZuschussMonat } : {}),
    },
    steuer: {
      zvE,
      vorsorgepauschaleJahr: lst.vorsorgepauschaleJahr,
      einkommensteuerJahr: steuer.lohnsteuer * 12,
      soliJahr: steuer.soli * 12,
      kirchensteuerJahr: steuer.kirchensteuer * 12,
      summeJahr: steuer.summe * 12,
      summeMonat: steuer.summe,
    },
    nettoJahr: nettoMonat * 12,
    nettoMonat,
    grenzsteuersatzPct: ctx.grenz(sk === 3 ? zvE / 2 : zvE) * 100,
    durchschnittssteuersatzPct: zvE > 0 ? (lst.estJahr / zvE) * 100 : 0,
  };
}

/** Monatsbeträge aus den Jahreswerten: je 1/12, Bruchteile eines Cents entfallen. */
function steuerJeMonat(
  jahr: SteuerJahr,
  kirche: boolean,
  kirchensteuerSatz = 0.09
): { lohnsteuer: number; soli: number; kirchensteuer: number; summe: number } {
  const lohnsteuer = centAb(jahr.estJahr / 12);
  const soli = centAb(jahr.soliJahr / 12);
  const kirchensteuer = kirche ? centAb(centAb(jahr.bemessungZuschlagJahr / 12) * kirchensteuerSatz) : 0;
  return { lohnsteuer, soli, kirchensteuer, summe: centRund(lohnsteuer + soli + kirchensteuer) };
}

/**
 * Reverse calculation (Netto → Brutto).
 *
 * There is no closed-form inverse of the payroll calculation: the wage-tax tariff
 * (§ 32a EStG) is progressive and several contributions cap out at the
 * Beitragsbemessungsgrenzen, so `nettoMonat` is a piecewise-nonlinear function of
 * `bruttoMonat`. Apart from tiny steps it is monotonically increasing, so we invert
 * it with a bounded bisection that reuses the exact same forward engine
 * (`calculateNetto`). The steps come from the official rounding: the annual wage tax
 * is a whole euro amount, i.e. the monthly net drops by up to 8 cents whenever it
 * moves up by one euro. After the bisection we therefore walk up cent by cent until
 * the target is really reached.
 *
 * Returns the lowest gross monthly amount (in that neighbourhood) whose net result
 * reaches (>=) the requested net. The `reachable` flag is false when the requested
 * net exceeds what the search ceiling can produce.
 */
export interface ReverseInput extends Omit<CalculatorInput, "bruttoMonat"> {
  nettoMonatZiel: number; // gewünschtes monatliches Nettogehalt in EUR
}

export interface ReverseResult {
  bruttoMonat: number;
  reachable: boolean;
  forward: CalculatorResult; // full forward breakdown for the solved gross
}

const REVERSE_MAX_BRUTTO_MONAT = 500000; // search ceiling (matches the calculator's realistic range)

export function solveBruttoForNetto(input: ReverseInput, tolerance = 0.01): ReverseResult {
  const { nettoMonatZiel, ...rest } = input;
  const netAt = (bruttoMonat: number) =>
    calculateNetto({ ...rest, bruttoMonat }).nettoMonat;

  if (nettoMonatZiel <= 0) {
    return { bruttoMonat: 0, reachable: true, forward: calculateNetto({ ...rest, bruttoMonat: 0 }) };
  }

  // Gross is always >= net, so start the lower bound at the target itself.
  let lo = nettoMonatZiel;
  let hi = Math.max(nettoMonatZiel * 2, 1000);
  while (netAt(hi) < nettoMonatZiel && hi < REVERSE_MAX_BRUTTO_MONAT) {
    hi = Math.min(hi * 2, REVERSE_MAX_BRUTTO_MONAT);
  }

  const reachable = netAt(hi) >= nettoMonatZiel - tolerance;

  // Bisection: converge hi onto the lowest gross that still reaches the target.
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (netAt(mid) < nettoMonatZiel) lo = mid;
    else hi = mid;
    if (hi - lo < tolerance / 10) break;
  }

  let cent = Math.round(hi * 100);
  if (reachable) {
    for (let i = 0; i < 100 && netAt(cent / 100) < nettoMonatZiel - 0.004; i++) cent++;
  }
  const bruttoMonat = cent / 100;
  return { bruttoMonat, reachable, forward: calculateNetto({ ...rest, bruttoMonat }) };
}

// --- Beamte (civil servants) ---
// Beamte zahlen keine Sozialversicherungsbeiträge (keine RV/ALV/GKV/SPV auf
// Dienstbezüge); sie sichern sich privat (PKV) ab und erhalten Beihilfe.
// Lohnsteuerabzug seit 1.1.2026: Die Mindestvorsorgepauschale (12 %, höchstens
// 1.900 € bzw. 3.000 € in Klasse III) ist weggefallen. Angesetzt werden nur noch
// die Beiträge zur privaten Basis-Kranken- und Pflegeversicherung, die der
// Versicherer elektronisch meldet (PAP 2026: PKPV, nicht in Klasse VI). Der
// Rechner behandelt die eingegebene Prämie vollständig als Basisabsicherung.
export interface BeamtenInput {
  bruttoMonat: number;      // Dienstbezüge (Grundgehalt + Zulagen) pro Monat
  steuerklasse?: Steuerklasse;
  kirche: boolean;
  kirchensteuerSatz?: number; // 0.08 oder 0.09, default 0.09
  pkvMonat?: number;        // private Kranken-/Pflegeversicherung (Eigenanteil) pro Monat
  jahr?: Steuerjahr;        // default 2026
  szenario?: Szenario;      // nur für 2027, default STANDARD_SZENARIO_2027
}

export interface BeamtenResult {
  bruttoMonat: number;
  bruttoJahr: number;
  vorsorgepauschaleJahr: number;
  steuer: {
    zvE: number;
    einkommensteuerJahr: number;
    soliJahr: number;
    kirchensteuerJahr: number;
    summeJahr: number;
    summeMonat: number;
  };
  pkvMonat: number;
  nettoVorPkvMonat: number; // Netto nach Steuern, vor PKV-Prämie
  nettoVorPkvJahr: number;
  nettoMonat: number;       // Netto nach Steuern und PKV
  nettoJahr: number;
}

export function calculateBeamtenNetto(input: BeamtenInput): BeamtenResult {
  const sk = input.steuerklasse ?? 1;
  const bruttoJahr = input.bruttoMonat * 12;
  const pkvMonat = Math.max(0, input.pkvMonat ?? 0);

  const lst = lohnsteuerJahr({
    arbeitslohnJahr: bruttoJahr,
    steuerklasse: sk,
    jahr: input.jahr ?? 2026,
    szenario: input.szenario,
    kinderlosUeber23: false,
    pkvEigenanteilJahr: pkvMonat * 12,
    rentenversicherungspflichtig: false,
    arbeitslosenversicherungspflichtig: false,
    kirche: input.kirche,
    kirchensteuerSatz: input.kirchensteuerSatz,
  });
  const steuer = steuerJeMonat(lst, input.kirche, input.kirchensteuerSatz);
  const nettoVorPkvMonat = centRund(input.bruttoMonat - steuer.summe);
  const nettoMonat = centRund(nettoVorPkvMonat - pkvMonat);

  return {
    bruttoMonat: input.bruttoMonat,
    bruttoJahr,
    vorsorgepauschaleJahr: lst.vorsorgepauschaleJahr,
    steuer: {
      zvE: lst.zvE,
      einkommensteuerJahr: steuer.lohnsteuer * 12,
      soliJahr: steuer.soli * 12,
      kirchensteuerJahr: steuer.kirchensteuer * 12,
      summeJahr: steuer.summe * 12,
      summeMonat: steuer.summe,
    },
    pkvMonat,
    nettoVorPkvMonat,
    nettoVorPkvJahr: nettoVorPkvMonat * 12,
    nettoMonat,
    nettoJahr: nettoMonat * 12,
  };
}

/**
 * Werkstudent: nur Rentenversicherung (9,3 %). Beim Lohnsteuerabzug gibt es
 * keinen Teilbetrag für Kranken- und Pflegeversicherung, wenn kein
 * Arbeitnehmeranteil anfällt — "regelmäßig bei Schülern und Studenten"
 * (BMF-Schreiben vom 14.8.2025, Rn. 16: Eingangsparameter PKV = 1).
 * Klasse I; Soli fällt bei diesen Verdiensten nicht an.
 */
export function calculateWerkstudentNetto(bruttoMonat: number, jahr: Steuerjahr = 2026) {
  const brutto = Math.max(0, bruttoMonat);
  const rvMonat = centRund(brutto * BBG_2026.anSatzRv);
  const lst = lohnsteuerJahr({
    arbeitslohnJahr: brutto * 12,
    steuerklasse: 1,
    jahr,
    szenario: "ohneReform",
    kinderlosUeber23: false,
    pkvEigenanteilJahr: 0,
    arbeitslosenversicherungspflichtig: false,
    kirche: false,
  });
  const steuer = steuerJeMonat(lst, false);
  return {
    rvMonat,
    lohnsteuerMonat: steuer.lohnsteuer,
    netto: centRund(brutto - rvMonat - steuer.summe),
    zvE: lst.zvE,
  };
}

export function formatEUR(value: number): string {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 2,
  }).format(value);
}

// --- Arbeitgeberkosten (employer's share) ---
// Der Arbeitgeber zahlt on top auf das Bruttogehalt seinen Anteil zur
// Sozialversicherung. Beitragssätze/BBG identisch zum Arbeitnehmerteil oben
// (RECHENGROESSEN_2026), damit die Zahlen konsistent zum Haupt-Rechner sind.
//  - RV:  9,3 % (halber Satz), bis RV/ALV-BBG
//  - ALV: 1,3 % (halber Satz), bis RV/ALV-BBG
//  - KV:  8,75 % (halber Satz inkl. hälftigem Zusatzbeitrag), bis KV/PV-BBG
//  - PV:  1,8 % (halber Grundbeitrag), bis KV/PV-BBG (Sachsen-Sonderfall unberücksichtigt)
// Nicht enthalten sind die Umlagen U1/U2/U3 (Insolvenzgeldumlage), die je nach
// Krankenkasse/Betrieb ~1,5–2 % ausmachen — im Rechner separat ausgewiesen.
export interface ArbeitgeberkostenResult {
  bruttoMonat: number;
  bruttoJahr: number;
  ag: {
    rente: number;
    arbeitslosen: number;
    kranken: number;
    pflege: number;
    summeMonat: number;
    summeJahr: number;
  };
  umlagenMonat: number;           // geschätzte Umlagen (U1/U2/U3) — optional
  arbeitgeberbruttoMonat: number; // Bruttogehalt + AG-Anteil (ohne Umlagen)
  arbeitgeberbruttoJahr: number;
  gesamtkostenMonat: number;      // inkl. geschätzter Umlagen
  gesamtkostenJahr: number;
  agQuotePct: number;             // AG-Anteil (ohne Umlagen) in % des Bruttos
}

// Durchschnittliche Umlagen (U1 Entgeltfortzahlung, U2 Mutterschaft,
// U3 Insolvenzgeldumlage). Nur eine grobe Orientierung — kassenabhängig.
const UMLAGEN_SATZ_SCHAETZUNG = 0.019;

export function calculateArbeitgeberkosten(
  bruttoMonat: number,
  mitUmlagen: boolean = true,
  kvZusatzbeitrag?: number,
  jahr: Steuerjahr = 2027
): ArbeitgeberkostenResult {
  // Arbeitgebersätze 2027 = 2026 (RV 18,6 %, ALV 2,6 %, KV 14,6 % + Ø 2,9 %, PV 3,6 %);
  // der höhere Pflegezuschlag trifft nur Arbeitnehmer. Neu sind die Grenzen.
  const r = RECHENGROESSEN_2026;
  const bbg = jahr === 2027 ? SV_RECHENGROESSEN_2027_ENTWURF : r;
  const bruttoJahr = bruttoMonat * 12;

  const kvPvBemessung = Math.min(bruttoJahr, bbg.kvPvBbgJahr);
  const rvAlvBemessung = Math.min(bruttoJahr, bbg.rvAlvBbgJahr);

  // Arbeitgeber trägt den halben KV-Satz inkl. halbem Zusatzbeitrag (Parität seit 2019)
  const kvSatzAg = (r.kvSatz + (kvZusatzbeitrag ?? r.kvZusatzbeitragDurchschnitt)) / 2;

  const renteJahr = rvAlvBemessung * (r.rvSatz / 2);
  const arbeitslosenJahr = rvAlvBemessung * (r.alvSatz / 2);
  const krankenJahr = kvPvBemessung * kvSatzAg;
  const pflegeJahr = kvPvBemessung * r.pvAgAnteil; // AG-Anteil PV: halber Grundbeitrag, 1,8 %

  const agSummeJahr = renteJahr + arbeitslosenJahr + krankenJahr + pflegeJahr;
  const umlagenJahr = mitUmlagen ? kvPvBemessung * UMLAGEN_SATZ_SCHAETZUNG : 0;

  const arbeitgeberbruttoJahr = bruttoJahr + agSummeJahr;
  const gesamtkostenJahr = arbeitgeberbruttoJahr + umlagenJahr;

  return {
    bruttoMonat,
    bruttoJahr,
    ag: {
      rente: renteJahr / 12,
      arbeitslosen: arbeitslosenJahr / 12,
      kranken: krankenJahr / 12,
      pflege: pflegeJahr / 12,
      summeMonat: agSummeJahr / 12,
      summeJahr: agSummeJahr,
    },
    umlagenMonat: umlagenJahr / 12,
    arbeitgeberbruttoMonat: arbeitgeberbruttoJahr / 12,
    arbeitgeberbruttoJahr,
    gesamtkostenMonat: gesamtkostenJahr / 12,
    gesamtkostenJahr,
    agQuotePct: bruttoJahr > 0 ? (agSummeJahr / bruttoJahr) * 100 : 0,
  };
}
