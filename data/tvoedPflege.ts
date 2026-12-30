/**
 * TVöD Pflege (P-Tabelle, VKA, Anlage E), gültig ab 01.05.2026.
 *
 * +2,8 % zum 1. Mai 2026 aus derselben Tarifeinigung wie die allgemeine
 * TVöD-VKA-Tabelle (data/tvoed.ts). Gilt mindestens bis 31.03.2027 und bis zu
 * einem Neuabschluss weiter.
 *
 * DATENSTAND: 30. Dezember 2026. Abgeglichen aus den Übersichten von Haufe,
 * tarifvertrag-online.de und pflege-finder.de, alle auf den Cent gleich.
 * Gegenprobe: Werte vom 01.04.2025 × 1,028 (scripts/tarif.test.mts).
 *
 * P 7 bis P 16 beginnen mit Stufe 2, Stufe 1 ist nicht besetzt.
 *
 * WARTUNG: nach der Tarifrunde 2027 zusammen mit data/tvoed.ts neu erheben.
 */

export const PFLEGE_STAND = "30. Dezember 2026";
export const PFLEGE_GUELTIG_AB = "1. Mai 2026";
export const PFLEGE_QUELLE = {
  titel: "Haufe: Entgelttabelle Pflegedienst (P-Tabelle) ab 01.05.2026",
  url: "https://www.haufe.de/oeffentlicher-dienst/personal-tarifrecht/entgelttabellen/entgelttabelle-pflegedienst_144_520148.html",
};

/** Pflegezulage im Krankenhaus und in Pflegeeinrichtungen (BT-K, BT-B), P 5 bis P 16, ab 01.05.2026. */
export const PFLEGEZULAGE = 141.82;
/** Zulagen für ständige Schicht- und Wechselschichtarbeit in BT-K und BT-B seit 01.07.2025. */
export const SCHICHTZULAGE = 100;
export const WECHSELSCHICHTZULAGE = 250;

/** Jahressonderzahlung in BT-K und BT-B ab 2026: P 5–P 8 90 %, ab P 9 85 % (data/jahressonderzahlung.ts, "vka-kb"). */
export const pflegeJszProzent = (nr: number) => (nr <= 8 ? 90 : 85);

export interface PflegeGruppe {
  slug: string;
  label: string;
  nr: number;
  /** Monatliches Tabellenentgelt Stufe 1–6; null, wo die Stufe nicht besetzt ist. */
  stufen: (number | null)[];
  typisch?: string;
}

export const TVOED_P_2026: PflegeGruppe[] = [
  { slug: "p5", label: "P 5", nr: 5, stufen: [2907.18, 3146.33, 3216.62, 3334.09, 3422.22, 3629.25], typisch: "Pflegehelferinnen und Pflegehelfer." },
  { slug: "p6", label: "P 6", nr: 6, stufen: [3012.49, 3187.41, 3363.47, 3737.95, 3833.41, 4013.41], typisch: "Pflegehelfer mit mindestens einjähriger Ausbildung." },
  { slug: "p7", label: "P 7", nr: 7, stufen: [null, 3510.3, 3701.21, 3998.33, 4149.59, 4305.4], typisch: "Pflegefachkräfte mit dreijähriger Ausbildung." },
  { slug: "p8", label: "P 8", nr: 8, stufen: [null, 3701.21, 3862.8, 4075.58, 4247.92, 4488.98], typisch: "Pflegefachkräfte mit besonders schwierigen Tätigkeiten." },
  { slug: "p9", label: "P 9", nr: 9, stufen: [null, 3992.39, 4184.4, 4312.38, 4558.59, 4662.42], typisch: "Pflegefachkräfte mit Fachweiterbildung, etwa Intensivpflege." },
  { slug: "p10", label: "P 10", nr: 10, stufen: [null, 4184.4, 4312.38, 4675.42, 4850.63, 4960.96] },
  { slug: "p11", label: "P 11", nr: 11, stufen: [null, 4419.71, 4557.3, 4901.27, 5129.69, 5233.54] },
  { slug: "p12", label: "P 12", nr: 12, stufen: [null, 4657.22, 4802.61, 5166.04, 5389.29, 5493.13] },
  { slug: "p13", label: "P 13", nr: 13, stufen: [null, 4894.78, 5047.94, 5430.82, 5707.28, 5778.68] },
  { slug: "p14", label: "P 14", nr: 14, stufen: [null, 5013.53, 5170.59, 5563.22, 6096.68, 6194.02] },
  { slug: "p15", label: "P 15", nr: 15, stufen: [null, 5132.29, 5293.23, 5695.6, 6177.16, 6361.06] },
  { slug: "p16", label: "P 16", nr: 16, stufen: [null, 5240.04, 5415.9, 5983.76, 6645.71, 6937.7] },
];
