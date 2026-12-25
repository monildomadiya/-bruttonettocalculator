/**
 * Kindesunterhalt nach der Düsseldorfer Tabelle, Stand 1. Januar 2027 (und 2026
 * zum Vergleich).
 *
 * Quellen 2026 (wörtlich übernommen, 04.10.2026): Oberlandesgericht Düsseldorf,
 * „Düsseldorfer Tabelle“ Stand 01.01.2026 mit Anmerkungen und Zahlbetragstabelle.
 * https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/Tabelle-2026/DT_2026.pdf
 *
 * Quellen 2027 (geprüft am 25.12.2026): Pressemitteilung des OLG Düsseldorf vom
 * 21.12.2026 im Wortlaut bei DATEV (Mindestunterhalt, Prozentstufen, Rundung,
 * Selbstbehalte, Studierende, Elternunterhalt). Der Server des OLG war an dem Tag
 * nicht erreichbar; die 60 Bedarfssätze und die Bedarfskontrollbeträge stammen
 * deshalb aus zwei Veröffentlichungen der Tabelle (buerger-geld.org, finanz.de),
 * die übereinstimmen. Zusätzlich rechnet der Test alle Bedarfssätze aus den
 * Regeln der Pressemitteilung nach (scripts/neue-rechner.test.mts).
 *
 * - Bedarf je Einkommensgruppe und Altersstufe (0–5, 6–11, 12–17, ab 18).
 * - Zahlbetrag = Bedarf − halbes Kindergeld (minderjährig) bzw. volles
 *   Kindergeld (volljährig, § 1612b BGB). Die Tabelle 2027 rechnet mit 259 €.
 * - Bedarfskontrollbetrag (Anm. A III): Wird er unterschritten, KANN die
 *   nächstniedrigere Gruppe angesetzt werden — hier als Option.
 * - Notwendiger Selbstbehalt 2027: 1.490 € erwerbstätig, 1.240 € nicht
 *   erwerbstätig (2026: 1.450 / 1.200 €).
 * - Mangelfall (Anm. C): Verteilungsmasse = Einkommen − Selbstbehalt, verteilt
 *   im Verhältnis der Einsatzbeträge (= Zahlbeträge).
 *
 * Bewusst NICHT abgebildet: pauschale 5 % berufsbedingte Aufwendungen — die
 * Leitlinien NRW 2026 (Nr. 10.2.1) gewähren sie „in der Regel nur bei fiktiven
 * Erwerbseinkünften“; konkrete Abzüge gibt der Nutzer selbst ein. Ebenso nicht:
 * Unterhalt volljähriger Kinder (beide Eltern haften anteilig), Wechselmodell,
 * Höher-/Herabstufung nach Zahl der Berechtigten.
 *
 * WARTUNG: Wird das Kindergeld im Lauf des Jahres 2027 erhöht, passt das OLG die
 * Zahlbeträge an → KINDERGELD_UNTERHALT ändern.
 */

export type DtJahr = 2026 | 2027;

export const DT_STAND = "1. Januar 2027";
export const DT_QUELLE = "https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/Tabelle-2027/index.php";
export const DT_QUELLE_2026 = "https://www.olg-duesseldorf.nrw.de/infos/Duesseldorfer_Tabelle/Tabelle-2026/DT_2026.pdf";
/** Pressemitteilung des OLG Düsseldorf vom 21.12.2026, Wortlaut bei DATEV. */
export const DT_PRESSE = {
  datum: "21. Dezember 2026",
  url: "https://www.datev.de/web/de/berufsgruppenuebergreifend/nachrichten/ndsr/recht/Neue-Duesseldorfer-Tabelle-ab-2027",
} as const;

/** Kindergeld in der Zahlbetragstabelle: 259 € für 2026 und auch in der Tabelle 2027. */
export const KINDERGELD_UNTERHALT = 259;

/**
 * Mindestunterhalt ab 2027 und 2028 je Altersstufe [0–5, 6–11, 12–17].
 * Achte Verordnung zur Änderung der Mindestunterhaltsverordnung vom 14.12.2026,
 * BGBl. 2026 I Nr. 376. Gegenprobe mit § 1612a Abs. 1 BGB: 87 / 100 / 117 % von
 * 571 € bzw. 582 €, auf volle Euro aufgerundet — geht auf.
 */
export const MINDESTUNTERHALT = {
  2026: [486, 558, 653],
  2027: [497, 571, 669],
  2028: [507, 582, 681],
} as const;

export const MINDESTUNTERHALT_2027_QUELLE = {
  titel: "Achte Verordnung zur Änderung der Mindestunterhaltsverordnung (BGBl. 2026 I Nr. 376)",
  url: "https://www.recht.bund.de/bgbl/1/2026/376/VO.html",
  datum: "14. Dezember 2026",
} as const;

/** Kindergeld laut Regierungsentwurf EStRefG 2027 (nicht beschlossen); bis dahin gelten 259 €. */
export const KINDERGELD_2027_ENTWURF = 267;

/**
 * Bedarf als Prozentsatz des Betrags der Gruppe 1, auf volle Euro aufgerundet
 * (§ 1612a Abs. 2 BGB). So entstehen die Beträge der Düsseldorfer Tabelle; der
 * Test rechnet damit alle Werte 2026 und 2027 nach.
 */
export function bedarfAusProzent(betragGruppe1: number, prozent: number): number {
  return Math.ceil((betragGruppe1 * prozent) / 100 - 1e-9);
}

/** Notwendiger Selbstbehalt gegenüber minderjährigen und privilegierten volljährigen Kindern. */
export const SELBSTBEHALT = {
  2027: { erwerbstaetig: 1490, nichtErwerbstaetig: 1240, warmmiete: 560 },
  2026: { erwerbstaetig: 1450, nichtErwerbstaetig: 1200, warmmiete: 520 },
} as const;
/** Angemessener Selbstbehalt gegenüber anderen volljährigen Kindern (mit Warmmiete). */
export const EIGENBEDARF_VOLLJAEHRIGE = { 2027: 1800, 2026: 1750 } as const;
/** Eigenbedarf gegenüber dem Ehegatten: erwerbstätig / nicht erwerbstätig. */
export const EIGENBEDARF_EHEGATTE = { 2027: [1645, 1520], 2026: [1600, 1475] } as const;
/** Bedarf Studierender mit eigener Wohnung. */
export const BEDARF_STUDENT_AUSWAERTS = { 2027: 1100, 2026: 990 } as const;

export interface DtGruppe {
  nr: number;
  von: number;
  bis: number;
  /** Bedarf je Altersstufe: [0–5, 6–11, 12–17, ab 18]. */
  bedarf: [number, number, number, number];
  prozent: number;
  /** Bedarfskontrollbetrag; Gruppe 1 = Selbstbehalt (1.200 / 1.450). */
  bkb: number;
}

export const DT_2027: DtGruppe[] = [
  { nr: 1, von: 0, bis: 2100, bedarf: [497, 571, 669, 714], prozent: 100, bkb: 1490 },
  { nr: 2, von: 2101, bis: 2500, bedarf: [522, 600, 703, 750], prozent: 105, bkb: 1800 },
  { nr: 3, von: 2501, bis: 2900, bedarf: [547, 629, 736, 786], prozent: 110, bkb: 1900 },
  { nr: 4, von: 2901, bis: 3300, bedarf: [572, 657, 770, 822], prozent: 115, bkb: 2000 },
  { nr: 5, von: 3301, bis: 3700, bedarf: [597, 686, 803, 857], prozent: 120, bkb: 2100 },
  { nr: 6, von: 3701, bis: 4100, bedarf: [637, 731, 857, 914], prozent: 128, bkb: 2200 },
  { nr: 7, von: 4101, bis: 4500, bedarf: [676, 777, 910, 972], prozent: 136, bkb: 2300 },
  { nr: 8, von: 4501, bis: 4900, bedarf: [716, 823, 964, 1029], prozent: 144, bkb: 2400 },
  { nr: 9, von: 4901, bis: 5300, bedarf: [756, 868, 1017, 1086], prozent: 152, bkb: 2500 },
  { nr: 10, von: 5301, bis: 5700, bedarf: [796, 914, 1071, 1143], prozent: 160, bkb: 2600 },
  { nr: 11, von: 5701, bis: 6400, bedarf: [835, 960, 1124, 1200], prozent: 168, bkb: 2900 },
  { nr: 12, von: 6401, bis: 7200, bedarf: [875, 1005, 1178, 1257], prozent: 176, bkb: 3300 },
  { nr: 13, von: 7201, bis: 8200, bedarf: [915, 1051, 1231, 1314], prozent: 184, bkb: 3800 },
  { nr: 14, von: 8201, bis: 9700, bedarf: [955, 1097, 1285, 1371], prozent: 192, bkb: 4400 },
  { nr: 15, von: 9701, bis: 11200, bedarf: [994, 1142, 1338, 1428], prozent: 200, bkb: 5100 },
];

export const DT_2026: DtGruppe[] = [
  { nr: 1, von: 0, bis: 2100, bedarf: [486, 558, 653, 698], prozent: 100, bkb: 1450 },
  { nr: 2, von: 2101, bis: 2500, bedarf: [511, 586, 686, 733], prozent: 105, bkb: 1750 },
  { nr: 3, von: 2501, bis: 2900, bedarf: [535, 614, 719, 768], prozent: 110, bkb: 1850 },
  { nr: 4, von: 2901, bis: 3300, bedarf: [559, 642, 751, 803], prozent: 115, bkb: 1950 },
  { nr: 5, von: 3301, bis: 3700, bedarf: [584, 670, 784, 838], prozent: 120, bkb: 2050 },
  { nr: 6, von: 3701, bis: 4100, bedarf: [623, 715, 836, 894], prozent: 128, bkb: 2150 },
  { nr: 7, von: 4101, bis: 4500, bedarf: [661, 759, 889, 950], prozent: 136, bkb: 2250 },
  { nr: 8, von: 4501, bis: 4900, bedarf: [700, 804, 941, 1006], prozent: 144, bkb: 2350 },
  { nr: 9, von: 4901, bis: 5300, bedarf: [739, 849, 993, 1061], prozent: 152, bkb: 2450 },
  { nr: 10, von: 5301, bis: 5700, bedarf: [778, 893, 1045, 1117], prozent: 160, bkb: 2550 },
  { nr: 11, von: 5701, bis: 6400, bedarf: [817, 938, 1098, 1173], prozent: 168, bkb: 2850 },
  { nr: 12, von: 6401, bis: 7200, bedarf: [856, 983, 1150, 1229], prozent: 176, bkb: 3250 },
  { nr: 13, von: 7201, bis: 8200, bedarf: [895, 1027, 1202, 1285], prozent: 184, bkb: 3750 },
  { nr: 14, von: 8201, bis: 9700, bedarf: [934, 1072, 1254, 1341], prozent: 192, bkb: 4350 },
  { nr: 15, von: 9701, bis: 11200, bedarf: [972, 1116, 1306, 1396], prozent: 200, bkb: 5050 },
];

export const DT: Record<DtJahr, DtGruppe[]> = { 2027: DT_2027, 2026: DT_2026 };

export const ALTERSSTUFEN = ["0–5 Jahre", "6–11 Jahre", "12–17 Jahre", "ab 18 Jahre"] as const;

export function altersstufe(alter: number): 0 | 1 | 2 | 3 {
  if (alter < 6) return 0;
  if (alter < 12) return 1;
  if (alter < 18) return 2;
  return 3;
}

/** Zahlbetrag nach Abzug des Kindergeldanteils (Anhang „Tabelle Zahlbeträge“). */
export function zahlbetrag(gruppe: DtGruppe, alter: number, kindergeld = KINDERGELD_UNTERHALT): number {
  const stufe = altersstufe(alter);
  return gruppe.bedarf[stufe] - (stufe === 3 ? kindergeld : kindergeld / 2);
}

export function gruppeFuer(einkommen: number, jahr: DtJahr = 2027): DtGruppe {
  // 2.100,50 € liegt über „bis 2.100“ — deshalb ohne Rundung vergleichen.
  return DT[jahr].find((g) => einkommen <= g.bis) ?? DT[jahr][DT[jahr].length - 1];
}

export interface KindErgebnis {
  alter: number;
  altersstufe: string;
  bedarf: number;
  kindergeldAnteil: number;
  zahlbetrag: number;
}

export interface UnterhaltErgebnis {
  einkommen: number;
  gruppeNachEinkommen: number;
  gruppe: number;
  herabgestuft: boolean;
  ueberTabelle: boolean;
  selbstbehalt: number;
  mangelfall: boolean;
  kinder: KindErgebnis[];
  summe: number;
  verbleibt: number;
}

export function berechneUnterhalt(opts: {
  einkommen: number;
  alter: number[];
  erwerbstaetig: boolean;
  bedarfskontrolle: boolean;
  /** Tabelle des Jahres, für das gezahlt wird (Standard 2027). */
  jahr?: DtJahr;
}): UnterhaltErgebnis {
  const jahr = opts.jahr ?? 2027;
  const tabelle = DT[jahr];
  const einkommen = Math.max(0, opts.einkommen);
  const selbstbehalt = opts.erwerbstaetig ? SELBSTBEHALT[jahr].erwerbstaetig : SELBSTBEHALT[jahr].nichtErwerbstaetig;
  const start = gruppeFuer(einkommen, jahr);
  const summeIn = (g: DtGruppe) => opts.alter.reduce((s, a) => s + zahlbetrag(g, a), 0);

  let idx = start.nr - 1;
  if (opts.bedarfskontrolle) {
    while (idx > 0 && einkommen - summeIn(tabelle[idx]) < tabelle[idx].bkb) idx--;
  }
  // Anm. A I: zur Deckung des Mindestbedarfs ggf. bis in die unterste Gruppe herabstufen.
  while (idx > 0 && einkommen - summeIn(tabelle[idx]) < selbstbehalt) idx--;
  const gruppe = tabelle[idx];

  const voll = opts.alter.map((a) => {
    const stufe = altersstufe(a);
    const kg = stufe === 3 ? KINDERGELD_UNTERHALT : KINDERGELD_UNTERHALT / 2;
    return { alter: a, altersstufe: ALTERSSTUFEN[stufe], bedarf: gruppe.bedarf[stufe], kindergeldAnteil: kg, zahlbetrag: gruppe.bedarf[stufe] - kg };
  });
  const summeVoll = voll.reduce((s, k) => s + k.zahlbetrag, 0);
  const mangelfall = einkommen - summeVoll < selbstbehalt;

  // Anm. C: Verteilungsmasse im Verhältnis der Einsatzbeträge (Zahlbeträge).
  const kinder = mangelfall
    ? voll.map((k) => ({
        ...k,
        zahlbetrag: summeVoll > 0 ? Math.round(((k.zahlbetrag * Math.max(0, einkommen - selbstbehalt)) / summeVoll) * 100) / 100 : 0,
      }))
    : voll;
  const summe = kinder.reduce((s, k) => s + k.zahlbetrag, 0);

  return {
    einkommen,
    gruppeNachEinkommen: start.nr,
    gruppe: gruppe.nr,
    herabgestuft: gruppe.nr < start.nr,
    ueberTabelle: einkommen > tabelle[tabelle.length - 1].bis,
    selbstbehalt,
    mangelfall,
    kinder,
    summe,
    verbleibt: einkommen - summe,
  };
}
