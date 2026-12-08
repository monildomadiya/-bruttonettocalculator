/**
 * Brutto-Netto-Rechner — Berechnungslogik
 *
 * Grundlage 2026: § 32a EStG i.d.F. ab Veranlagungszeitraum 2026
 * (BMF, Amtliches Lohnsteuer-Handbuch LStH 2026, § 32a).
 * Sozialversicherungs-Rechengrößen 2026: Sozialversicherungsrechengrößen-Verordnung 2026.
 *
 * WICHTIG: Dies ist eine vereinfachte Berechnung für einen ersten Überblick
 * (Steuerklasse I/IV, keine Kinderfreibeträge, keine individuellen
 * Freibeträge). Sie ersetzt keine Steuerberatung und keine verbindliche
 * Lohnabrechnung.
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
 * WICHTIG: Die Sozialversicherungs-Rechengrößen 2027 (Beitragsbemessungs-
 * grenzen, durchschnittlicher Zusatzbeitrag) werden erst im Herbst 2026 per
 * Verordnung festgelegt. Alle 2027-Szenarien verwenden daher weiterhin die
 * amtlichen SV-Werte 2026; nur der Steuerteil variiert.
 */

export type Steuerjahr = 2026 | 2027;

/**
 * Reformszenario für das Steuerjahr 2027. Für `jahr: 2026` ohne Wirkung —
 * dort gilt immer der amtliche Tarif 2026.
 */
export type Szenario = "ohneReform" | "entwurf2027" | "stufe2028";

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
   * Reformszenario für `jahr: 2027`. Ohne Angabe wird "entwurf2027"
   * verwendet — der Tarif nach Artikel 1 des Regierungsentwurfs. Für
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
   * mindert wie in der Vorsorgepauschale (PAP: PKPV abzüglich AG-Zuschuss)
   * die Lohnsteuer — vereinfacht unter der Annahme, die Prämie sei vollständig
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
    zvE: number;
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
const RECHENGROESSEN_2026 = {
  kvPvBbgJahr: 69750, // Beitragsbemessungsgrenze KV/PV
  rvAlvBbgJahr: 101400, // Beitragsbemessungsgrenze RV/ALV
  kvSatz: 0.146,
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
 * Gesundheitsausschuss 25.11.2026, Zweite und dritte Beratung am 11. Dezember
 * 2026 (Tagesordnung der 116. Sitzung, TOP 22 a, Drs. 21/8869 und 21/9361).
 * Solange die Abstimmung nicht erfolgt ist, bleibt der Satz ein Entwurfswert —
 * danach hier und in lib/config2027.ts den Stand nachziehen.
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
 * Faktor F 2027 steht noch nicht fest: Er hängt am Gesamtsozialversicherungs-
 * beitragssatz 2027 (u. a. am durchschnittlichen Zusatzbeitrag, den das BMG erst
 * im Herbst bekannt gibt). F wirkt aber nur auf die *Gesamt*-Bemessung (AG-Seite);
 * die Arbeitnehmer-Bemessung unten braucht nur die beiden Grenzen und ist damit
 * für 2027 schon exakt bestimmbar.
 */
export const UEBERGANGSBEREICH_2027 = {
  untergrenze: 633,
  obergrenze: 2000,
  faktorF: null,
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
 * Gesamte beitragspflichtige Einnahme (AG + AN) im Übergangsbereich 2026.
 * Formel: 1,1459372226 × Entgelt − 291.8744452399. Bei 1.200 € = 1.083,25 €.
 */
export function midijobGesamtBemessungMonat(bruttoMonat: number): number {
  return 1.1459372226 * bruttoMonat - 291.8744452399;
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

/**
 * Auflösung von Steuerjahr + Szenario zu den steuerlich wirksamen Parametern.
 * Für 2026 gilt immer der amtliche Tarif (unveränderte Gesetzesformel).
 */
/**
 * Lohnsteuer der Steuerklassen V und VI (§ 39b Abs. 2 Satz 7 EStG), exakt nach
 * dem BMF-Programmablaufplan 2026 (MST5-6 / UP5-6): das Doppelte der
 * Differenz zwischen der Tarifsteuer auf das 1,25-fache und das 0,75-fache des
 * zvE, mindestens 14 %; über W1 höchstens 42 % Grenzbelastung, über W2 42 %,
 * über W3 45 %. Ersetzt die frühere Näherung (×1,45 für V, ×1,1 für VI), die
 * Klasse VI zeitweise GÜNSTIGER als Klasse V gerechnet hat.
 *
 * Die Grenzwerte 2026 (W1STKL5 14.071, W2STKL5 34.939, W3STKL5 222.260) gelten
 * mangels 2027er-PAP auch für die 2027-Szenarien.
 */
const W_STKL5 = { w1: 14071, w2: 34939, w3: 222260 } as const;

export function lohnsteuerKlasse56(zvE: number, est: (zvE: number) => number = estFormel2026): number {
  const up56 = (zx: number) => {
    const diff = (est(zx * 1.25) - est(zx * 0.75)) * 2;
    const mist = zx * 0.14;
    return Math.max(mist, diff);
  };
  const zzx = Math.max(0, zvE);
  const { w1, w2, w3 } = W_STKL5;
  if (zzx > w2) {
    let st = up56(w2);
    if (zzx > w3) st += (w3 - w2) * 0.42 + (zzx - w3) * 0.45;
    else st += (zzx - w2) * 0.42;
    return st;
  }
  const st = up56(zzx);
  if (zzx > w1) {
    const hoch = up56(w1) + (zzx - w1) * 0.42;
    return Math.min(hoch, st);
  }
  return st;
}

export function resolveSteuerkontext(jahr: Steuerjahr, szenario: Szenario = "entwurf2027") {
  const amtlich = {
    est: estFormel2026,
    grenz: grenzsteuersatz2026,
    werbungskostenPauschale: ARBEITNEHMER_PAUSCHBETRAG.amtlich2026,
    soliFaktor: 1,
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
    grundfreibetrag: tarif.gfb,
    kindergeld: zweiteStufe ? KINDERGELD.stufe2028 : KINDERGELD.entwurf2027,
    kinderfreibetrag: zweiteStufe ? KINDERFREIBETRAG.stufe2028 : KINDERFREIBETRAG.entwurf2027,
    istEntwurf: true,
  };
}

// Solidaritätszuschlag mit Milderungszone (20%-Abschmelzung)
// Freigrenze 2026: 20.350 € ESt (Einzelveranlagung) / 40.700 € (Splitting)
// — § 3 Abs. 3 SolZG, angehoben von 19.950 €/39.900 € (2025).
// `faktor` skaliert die Freigrenze; der Entwurf EStRefG 2027 ändert das SolzG
// nicht, dort bleibt es deshalb bei 1.
export function soliBerechnen(estJahr: number, verheiratet: boolean, faktor = 1): number {
  const freigrenze = (verheiratet ? 40700 : 20350) * faktor;
  if (estJahr <= freigrenze) return 0;
  const voll = estJahr * 0.055;
  const abschmelzung = (estJahr - freigrenze) * 0.2;
  return Math.min(voll, abschmelzung);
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
      return 2 * estFormel2026(z / 2); // Splitting
    case 2:
      return estFormel2026(Math.max(0, z - 4260)); // Alleinerziehenden-Entlastungsbetrag
    default:
      return estFormel2026(z); // I, IV (und Näherung für V/VI bei der Erstattungs-Differenz)
  }
}

/**
 * Jahres-Lohnsteuer, Soli und Kirchensteuer nach Steuerklasse — genau die
 * Rechnung, die `calculateNetto` intern verwendet. Exportiert für Tools, die
 * eine Steuer-DIFFERENZ brauchen (Einmalzahlungen nach § 39b Abs. 3 EStG:
 * Steuer auf Jahreslohn + sonstiger Bezug minus Steuer auf den Jahreslohn).
 *
 * `zvE` ist das vereinfachte zu versteuernde Einkommen der Engine (Brutto −
 * Sozialabgaben − Arbeitnehmer- und Sonderausgaben-Pauschbetrag);
 * `bruttoJahr` und `svSummeJahr` braucht nur Klasse VI (ohne Pauschbeträge).
 */
export function steuerNachKlasse(opts: {
  zvE: number;
  bruttoJahr: number;
  svSummeJahr: number;
  steuerklasse: Steuerklasse;
  jahr: Steuerjahr;
  szenario?: Szenario;
  kirche: boolean;
  kirchensteuerSatz?: number;
  /** Zahl der Kinderfreibeträge, siehe CalculatorInput.kinderfreibetraege. */
  kinderfreibetraege?: number;
  /** Lohnsteuer-Freibetrag (§ 39a EStG); im zvE schon abgezogen, hier nur für Klasse VI. */
  freibetragJahr?: number;
}): { estJahr: number; soliJahr: number; kirchensteuerJahr: number; summeJahr: number } {
  const ctx = resolveSteuerkontext(opts.jahr, opts.szenario);
  const { zvE, steuerklasse: sk } = opts;

  let estJahr: number;
  if (sk === 3) {
    // Steuerklasse III: Splittingverfahren
    estJahr = 2 * ctx.est(zvE / 2);
  } else if (sk === 5) {
    // Steuerklasse V: § 39b Abs. 2 Satz 7 EStG (PAP MST5-6), mit
    // Arbeitnehmer- und Sonderausgaben-Pauschbetrag wie im zvE oben.
    estJahr = lohnsteuerKlasse56(zvE, ctx.est);
  } else if (sk === 6) {
    // Steuerklasse VI: gleiche Formel, aber ohne Arbeitnehmer- und
    // Sonderausgaben-Pauschbetrag (PAP MZTABFB: ANP und SAP nur bis Klasse V).
    const zvE6 = Math.max(0, opts.bruttoJahr - opts.svSummeJahr - Math.max(0, opts.freibetragJahr ?? 0));
    estJahr = lohnsteuerKlasse56(zvE6, ctx.est);
  } else if (sk === 2) {
    // Steuerklasse II: Alleinerziehendenentlastungsbetrag 4.260 € (2026)
    const zvE2 = Math.max(0, zvE - 4260);
    estJahr = ctx.est(zvE2);
  } else {
    // Steuerklasse I, IV: Grundtarif
    estJahr = ctx.est(zvE);
  }

  // § 51a Abs. 2a EStG: Bemessungsgrundlage für Soli und Kirchensteuer ist die
  // Lohnsteuer auf das zvE abzüglich der Kinderfreibeträge (Klasse I–III je
  // Zähler doppelt, IV einfach, V/VI keine).
  const zaehler = sk === 5 || sk === 6 ? 0 : Math.max(0, opts.kinderfreibetraege ?? 0);
  let estZuschlag = estJahr;
  if (zaehler > 0) {
    const abzug = zaehler * (sk === 4 ? 1 : 2) * (ctx.kinderfreibetrag + BETREUUNGSFREIBETRAG);
    const z = Math.max(0, zvE - abzug);
    estZuschlag = sk === 3 ? 2 * ctx.est(z / 2) : sk === 2 ? ctx.est(Math.max(0, z - 4260)) : ctx.est(z);
  }

  const soliJahr = soliBerechnen(estZuschlag, sk === 3, ctx.soliFaktor);
  const ksSatz = opts.kirchensteuerSatz ?? 0.09;
  const kirchensteuerJahr = opts.kirche ? estZuschlag * ksSatz : 0;
  return { estJahr, soliJahr, kirchensteuerJahr, summeJahr: estJahr + soliJahr + kirchensteuerJahr };
}

export function calculateNetto(input: CalculatorInput): CalculatorResult {
  const bruttoJahr = input.bruttoMonat * 12;
  const r = RECHENGROESSEN_2026; // 2026-Parameter (auch als 2027-Platzhalter verwendet)

  // Sozialversicherung (Arbeitnehmeranteil).
  // Im Midijob-Übergangsbereich (2026: 603,01–2.000 €, 2027: 633,01–2.000 €)
  // werden die AN-Beiträge von der reduzierten beitragspflichtigen Einnahme
  // berechnet, sonst vom Brutto.
  const jahr = input.jahr ?? 2026;
  const svBemessungMonat = input.auszubildend
    ? (input.bruttoMonat <= AZUBI_GERINGVERDIENERGRENZE ? 0 : input.bruttoMonat)
    : isMidijob(input.bruttoMonat, jahr)
    ? Math.max(0, midijobArbeitnehmerBemessungMonat(input.bruttoMonat, jahr))
    : input.bruttoMonat;
  const svBemessungJahr = svBemessungMonat * 12;

  // Beitragsbemessungsgrenzen: 2027 wahlweise aus der Rechengrößen-Verordnung 2027 (Kabinettsbeschluss).
  const svEntwurf = jahr === 2027 && (input.sv2027 ?? "entwurf") === "entwurf";
  const kvPvBbgJahr = svEntwurf ? SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr : r.kvPvBbgJahr;
  const rvAlvBbgJahr = svEntwurf ? SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr : r.rvAlvBbgJahr;
  const kvPvBemessung = Math.min(svBemessungJahr, kvPvBbgJahr);
  const rvAlvBemessung = Math.min(svBemessungJahr, rvAlvBbgJahr);

  const zusatzbeitrag = input.kvZusatzbeitrag ?? r.kvZusatzbeitragDurchschnitt;
  const kvSatzAn = (r.kvSatz + zusatzbeitrag) / 2;
  const pvZuschlagKinderlos = svEntwurf ? PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF : r.pvZuschlagKinderlos;
  const pvSatzGesamt = r.pvSatzBasis + (input.kinderlosUeber23 ? pvZuschlagKinderlos : 0);
  // Arbeitgeberanteil PV: die Hälfte des Grundbeitrags (1,8 % bei 3,6 %); den
  // Kinderlosenzuschlag trägt der AN allein. Sachsen-Sonderfall: der AN trägt
  // einen Prozentpunkt allein, AG daher nur 1,3 %.
  const pvAgAnteil = input.sachsen ? r.pvAgAnteilSachsen : r.pvAgAnteil;
  const kinderU25 = Math.max(0, Math.floor(input.pvKinderUnter25 ?? 0));
  const pvKinderAbschlag = kinderU25 >= 2 ? PV_ABSCHLAG_JE_KIND * (Math.min(kinderU25, 5) - 1) : 0;
  const pvSatzAn = pvSatzGesamt - pvAgAnteil - pvKinderAbschlag;

  // Private Kranken-/Pflegeversicherung: Eigenanteil statt GKV/SPV-Beitrag.
  const pkvPraemie = Math.max(0, input.pkvBeitragMonat ?? 0);
  const pkv = pkvPraemie > 0;
  const pkvZuschussMonat = pkv
    ? Math.min(
        pkvPraemie / 2,
        (kvPvBbgJahr / 12) * (r.kvSatz / 2 + r.kvZusatzbeitragDurchschnitt / 2 + pvAgAnteil)
      )
    : 0;
  const kranken = pkv ? (pkvPraemie - pkvZuschussMonat) * 12 : kvPvBemessung * kvSatzAn;
  const pflege = pkv ? 0 : kvPvBemessung * pvSatzAn;
  const rente = rvAlvBemessung * (r.rvSatz / 2);
  const arbeitslosen = rvAlvBemessung * (r.alvSatz / 2);

  const svSummeJahr = kranken + pflege + rente + arbeitslosen;

  // Steuerlicher Kontext: amtlicher Tarif 2026 bzw. das gewählte 2027-Szenario.
  const ctx = resolveSteuerkontext(input.jahr, input.szenario);

  // Vereinfachtes zu versteuerndes Einkommen für den Lohnsteuerabzug
  const zvE = Math.max(
    0,
    bruttoJahr - svSummeJahr - ctx.werbungskostenPauschale - r.sonderausgabenPauschale - Math.max(0, input.freibetragJahr ?? 0)
  );

  const sk = input.steuerklasse ?? 1;

  const { estJahr, soliJahr, kirchensteuerJahr, summeJahr: steuerSummeJahr } = steuerNachKlasse({
    zvE,
    bruttoJahr,
    svSummeJahr,
    steuerklasse: sk,
    jahr: input.jahr,
    szenario: input.szenario,
    kirche: input.kirche,
    kirchensteuerSatz: input.kirchensteuerSatz,
    kinderfreibetraege: input.kinderfreibetraege,
    freibetragJahr: input.freibetragJahr,
  });
  const nettoJahr = bruttoJahr - svSummeJahr - steuerSummeJahr;

  const grenzsteuersatzPct = ctx.grenz(sk === 3 ? zvE / 2 : zvE) * 100;
  const durchschnittssteuersatzPct = zvE > 0 ? (estJahr / zvE) * 100 : 0;

  return {
    bruttoJahr,
    bruttoMonat: input.bruttoMonat,
    sv: {
      rente,
      arbeitslosen,
      kranken,
      pflege,
      summeMonat: svSummeJahr / 12,
      summeJahr: svSummeJahr,
      krankenSatzAnPct: pkv ? 0 : kvSatzAn * 100,
      pflegeSatzAnPct: pkv ? 0 : pvSatzAn * 100,
      ...(pkv ? { pkvZuschussMonat } : {}),
    },
    steuer: {
      zvE,
      einkommensteuerJahr: estJahr,
      soliJahr,
      kirchensteuerJahr,
      summeJahr: steuerSummeJahr,
      summeMonat: steuerSummeJahr / 12,
    },
    nettoJahr,
    nettoMonat: nettoJahr / 12,
    grenzsteuersatzPct,
    durchschnittssteuersatzPct,
  };
}

/**
 * Reverse calculation (Netto → Brutto).
 *
 * There is no closed-form inverse of the payroll calculation: the wage-tax tariff
 * (§ 32a EStG) is progressive and several contributions cap out at the
 * Beitragsbemessungsgrenzen, so `nettoMonat` is a piecewise-nonlinear function of
 * `bruttoMonat`. It is, however, monotonically increasing, so we invert it with a
 * bounded bisection that reuses the exact same forward engine (`calculateNetto`).
 *
 * Returns the lowest gross monthly amount whose net result reaches (>=) the
 * requested net, matched to within `tolerance` euro where feasible. The `reachable`
 * flag is false when the requested net exceeds what the search ceiling can produce.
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

  const bruttoMonat = Math.round(hi * 100) / 100;
  return { bruttoMonat, reachable, forward: calculateNetto({ ...rest, bruttoMonat }) };
}

// --- Beamte (civil servants) ---
// Beamte zahlen keine Sozialversicherungsbeiträge (keine RV/ALV/GKV/SPV auf
// Dienstbezüge); sie sichern sich privat (PKV) ab und erhalten Beihilfe.
// Für den Lohnsteuerabzug gilt statt der SV-Beiträge die
// Mindestvorsorgepauschale nach § 39b Abs. 2 Satz 5 Nr. 3 EStG:
// 12 % des Arbeitslohns, höchstens 1.900 € (Steuerklassen I, II, IV–VI)
// bzw. 3.000 € (Steuerklasse III).
export interface BeamtenInput {
  bruttoMonat: number;      // Dienstbezüge (Grundgehalt + Zulagen) pro Monat
  steuerklasse?: Steuerklasse;
  kirche: boolean;
  kirchensteuerSatz?: number; // 0.08 oder 0.09, default 0.09
  pkvMonat?: number;        // private Krankenversicherung (Eigenanteil) pro Monat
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

  // Mindestvorsorgepauschale (KV/PV) für Arbeitnehmer ohne RV-Pflicht
  const vorsorgepauschaleJahr = Math.min(bruttoJahr * 0.12, sk === 3 ? 3000 : 1900);

  const r = RECHENGROESSEN_2026;
  const zvE = Math.max(
    0,
    bruttoJahr - vorsorgepauschaleJahr - r.werbungskostenPauschale - r.sonderausgabenPauschale
  );

  // Steuerklassen-Behandlung spiegelt calculateNetto (V/VI nach PAP MST5-6)
  let estJahr: number;
  if (sk === 3) {
    estJahr = 2 * estFormel2026(zvE / 2);
  } else if (sk === 5) {
    estJahr = lohnsteuerKlasse56(zvE);
  } else if (sk === 6) {
    const zvE6 = Math.max(0, bruttoJahr - vorsorgepauschaleJahr);
    estJahr = lohnsteuerKlasse56(zvE6);
  } else if (sk === 2) {
    estJahr = estFormel2026(Math.max(0, zvE - 4260));
  } else {
    estJahr = estFormel2026(zvE);
  }

  const soliJahr = soliBerechnen(estJahr, sk === 3);
  const ksSatz = input.kirchensteuerSatz ?? 0.09;
  const kirchensteuerJahr = input.kirche ? estJahr * ksSatz : 0;

  const steuerSummeJahr = estJahr + soliJahr + kirchensteuerJahr;
  const nettoVorPkvJahr = bruttoJahr - steuerSummeJahr;
  const pkvMonat = Math.max(0, input.pkvMonat ?? 0);
  const nettoJahr = nettoVorPkvJahr - pkvMonat * 12;

  return {
    bruttoMonat: input.bruttoMonat,
    bruttoJahr,
    vorsorgepauschaleJahr,
    steuer: {
      zvE,
      einkommensteuerJahr: estJahr,
      soliJahr,
      kirchensteuerJahr,
      summeJahr: steuerSummeJahr,
      summeMonat: steuerSummeJahr / 12,
    },
    pkvMonat,
    nettoVorPkvMonat: nettoVorPkvJahr / 12,
    nettoVorPkvJahr,
    nettoMonat: nettoJahr / 12,
    nettoJahr,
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
  kvZusatzbeitrag?: number
): ArbeitgeberkostenResult {
  const r = RECHENGROESSEN_2026;
  const bruttoJahr = bruttoMonat * 12;

  const kvPvBemessung = Math.min(bruttoJahr, r.kvPvBbgJahr);
  const rvAlvBemessung = Math.min(bruttoJahr, r.rvAlvBbgJahr);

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
