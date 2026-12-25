/**
 * TV-L Entgelttabellen: 01.04.2026 bis 28.02.2027 (TVL_2026) und 01.03.2027 bis
 * 31.12.2027 (TVL_2027).
 *
 * TVL_2027, gelesen am 25.12.2026: Landesamt für Finanzen Rheinland-Pfalz,
 * „TV-L Entgelte ab 01.03.2027“, gegengeprüft mit Anlage B zum TV-L
 * (FernUni Hagen, „Anlage 2c“); beide stimmen auf den Cent überein. E 15Ü nur
 * in der ersten Quelle. Test: +2,0 % auf TVL_2026 (scripts/neue-rechner.test.mts).
 *
 * TVL_2026:
 * Quelle: Bayerisches Landesamt für Finanzen, Leitstelle Bezügeabrechnung,
 * „Entgelttabelle TV-L (mit Stundenentgelt)“, Stand 01.04.2026 (PDF).
 * Gegengeprüft mit oeffentlichen-dienst.de (alle Werte identisch). Die
 * Spaltenzuordnung von E 1 (beginnt mit Stufe 2) und E 15Ü (Stufen 1–5) wurde
 * aus den Koordinaten im PDF bestimmt.
 *
 * Tarifeinigung der Länder vom 14.02.2026 (TdL-Einigungspapier): +2,8 %,
 * mindestens 100 €, ab 01.04.2026; +2,0 % ab 01.03.2027; +1,0 % ab 01.01.2028.
 *
 * NICHT enthalten: E 13Ü (Sonderstufen 4a/4b), TV-L Pflege/S-Tabellen,
 * TV-H (Hessen).
 *
 * WARTUNG: Ab März 2027 die Spalte „Januar und Februar 2027“ auf der Seite
 * entfernen; zum 01.01.2028 die nächste amtliche Tabelle erheben (nicht selbst
 * hochrechnen).
 */

export const TVL_GUELTIG_AB = "1. April 2026";
export const TVL_GUELTIG_BIS = "28. Februar 2027";
export const TVL_QUELLE = {
  titel: "Bayerisches Landesamt für Finanzen: Entgelttabelle TV-L ab 01.04.2026",
  url: "https://www.lff.bayern.de/media/ljinedqr/2026_03_09_entgeltttv-l-plusstundenentgelt-01042026.pdf",
};
export const TVL_2027_GUELTIG_AB = "1. März 2027";
export const TVL_2027_GUELTIG_BIS = "31. Dezember 2027";
export const TVL_2027_QUELLE = {
  titel: "Landesamt für Finanzen Rheinland-Pfalz: TV-L Entgelte ab 01.03.2027",
  url: "https://www.lff.rlp.de/fileadmin/user_upload/LFF/PDF/service/gehaltstabellen/TV-L/2027_03_01_Arbeitnehmer.pdf",
};
export const TVL_EINIGUNG_URL =
  "https://www.tdl-online.de/fileadmin/downloads/tarifrunden/Einigungspapier_2026_-_v._14.2.2026__02.55_Uhr__final.pdf";
export const TVL_NAECHSTE_STUFEN = [
  { ab: "1. März 2027", prozent: 2.0 },
  { ab: "1. Januar 2028", prozent: 1.0 },
] as const;

export interface TvlGruppe {
  slug: string;
  label: string;
  /** Entgeltgruppe für die Jahressonderzahlungs-Staffel (9a/9b → 9). */
  eg: number;
  /** Monatsentgelt je Stufe 1–6; null, wo es die Stufe nicht gibt. */
  stufen: (number | null)[];
}

export const TVL_2026: TvlGruppe[] = [
  { slug: "e15ue", label: "E 15Ü", eg: 15, stufen: [6857.14, 7587.33, 8280.33, 8734.83, 8846.64, null] },
  { slug: "e15", label: "E 15", eg: 15, stufen: [5658.38, 6067.30, 6283.38, 7050.89, 7632.07, 7854.52] },
  { slug: "e14", label: "E 14", eg: 14, stufen: [5143.59, 5515.90, 5821.41, 6283.38, 6991.23, 7194.48] },
  { slug: "e13", label: "E 13", eg: 13, stufen: [4759.37, 5106.09, 5366.89, 5873.56, 6573.97, 6764.69] },
  { slug: "e12", label: "E 12", eg: 12, stufen: [4310.90, 4599.41, 5210.41, 5746.90, 6439.85, 6626.54] },
  { slug: "e11", label: "E 11", eg: 11, stufen: [4178.35, 4444.86, 4748.43, 5210.41, 5881.02, 6050.95] },
  { slug: "e10", label: "E 10", eg: 10, stufen: [4038.42, 4299.95, 4599.41, 4904.89, 5486.13, 5644.20] },
  { slug: "e9b", label: "E 9b", eg: 9, stufen: [3620.10, 3870.81, 4035.07, 4488.99, 4875.10, 5014.87] },
  { slug: "e9a", label: "E 9a", eg: 9, stufen: [3620.10, 3870.81, 3925.58, 4035.07, 4488.99, 4615.76] },
  { slug: "e8", label: "E 8", eg: 8, stufen: [3419.52, 3659.02, 3795.52, 3925.58, 4069.31, 4158.27] },
  { slug: "e7", label: "E 7", eg: 7, stufen: [3235.83, 3469.72, 3645.69, 3781.85, 3891.36, 3987.16] },
  { slug: "e6", label: "E 6", eg: 6, stufen: [3186.57, 3418.08, 3547.20, 3679.20, 3768.15, 3863.96] },
  { slug: "e5", label: "E 5", eg: 5, stufen: [3073.97, 3301.87, 3430.99, 3553.66, 3652.34, 3720.25] },
  { slug: "e4", label: "E 4", eg: 4, stufen: [2949.24, 3179.22, 3340.61, 3430.99, 3521.39, 3579.47] },
  { slug: "e3", label: "E 3", eg: 3, stufen: [2915.57, 3140.47, 3205.03, 3308.32, 3392.25, 3463.27] },
  { slug: "e2ue", label: "E 2Ü", eg: 2, stufen: [2811.20, 3030.72, 3114.64, 3217.96, 3288.97, 3385.81] },
  { slug: "e2", label: "E 2", eg: 2, stufen: [2742.84, 2953.24, 3017.80, 3082.36, 3230.84, 3385.81] },
  { slug: "e1", label: "E 1", eg: 1, stufen: [null, 2534.49, 2565.06, 2601.78, 2638.51, 2730.30] },
];

/** Gleiche Gruppen und Reihenfolge wie TVL_2026. */
export const TVL_2027: TvlGruppe[] = [
  { slug: "e15ue", label: "E 15Ü", eg: 15, stufen: [6994.28, 7739.08, 8445.94, 8909.53, 9023.57, null] },
  { slug: "e15", label: "E 15", eg: 15, stufen: [5771.55, 6188.65, 6409.05, 7191.91, 7784.71, 8011.61] },
  { slug: "e14", label: "E 14", eg: 14, stufen: [5246.46, 5626.22, 5937.84, 6409.05, 7131.05, 7338.37] },
  { slug: "e13", label: "E 13", eg: 13, stufen: [4854.56, 5208.21, 5474.23, 5991.03, 6705.45, 6899.98] },
  { slug: "e12", label: "E 12", eg: 12, stufen: [4397.12, 4691.40, 5314.62, 5861.84, 6568.65, 6759.07] },
  { slug: "e11", label: "E 11", eg: 11, stufen: [4261.92, 4533.76, 4843.40, 5314.62, 5998.64, 6171.97] },
  { slug: "e10", label: "E 10", eg: 10, stufen: [4119.19, 4385.95, 4691.40, 5002.99, 5595.85, 5757.08] },
  { slug: "e9b", label: "E 9b", eg: 9, stufen: [3692.50, 3948.23, 4115.77, 4578.77, 4972.60, 5115.17] },
  { slug: "e9a", label: "E 9a", eg: 9, stufen: [3692.50, 3948.23, 4004.09, 4115.77, 4578.77, 4708.08] },
  { slug: "e8", label: "E 8", eg: 8, stufen: [3487.91, 3732.20, 3871.43, 4004.09, 4150.70, 4241.44] },
  { slug: "e7", label: "E 7", eg: 7, stufen: [3300.55, 3539.11, 3718.60, 3857.49, 3969.19, 4066.90] },
  { slug: "e6", label: "E 6", eg: 6, stufen: [3250.30, 3486.44, 3618.14, 3752.78, 3843.51, 3941.24] },
  { slug: "e5", label: "E 5", eg: 5, stufen: [3135.45, 3367.91, 3499.61, 3624.73, 3725.39, 3794.66] },
  { slug: "e4", label: "E 4", eg: 4, stufen: [3008.22, 3242.80, 3407.42, 3499.61, 3591.82, 3651.06] },
  { slug: "e3", label: "E 3", eg: 3, stufen: [2973.88, 3203.28, 3269.13, 3374.49, 3460.10, 3532.54] },
  { slug: "e2ue", label: "E 2Ü", eg: 2, stufen: [2867.42, 3091.33, 3176.93, 3282.32, 3354.75, 3453.53] },
  { slug: "e2", label: "E 2", eg: 2, stufen: [2797.70, 3012.30, 3078.16, 3144.01, 3295.46, 3453.53] },
  { slug: "e1", label: "E 1", eg: 1, stufen: [null, 2585.18, 2616.36, 2653.82, 2691.28, 2784.91] },
];
