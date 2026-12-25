/**
 * Alle gesetzlichen Krankenkassen mit Zusatzbeitrag 2026 und 2027 — die schlanke
 * Liste für Rechner (Client) und Tabellen. Belege, Beschlussdaten und Texte der
 * Kassen mit eigener Seite stehen in data/krankenkassen.ts; dass beide Dateien
 * dieselben Sätze führen, prüft scripts/kassen.test.mts.
 *
 * STAND: 25.12.2026. Vier Vergleichsportale unabhängig ausgelesen und
 * gegeneinander geprüft (gesetzlichekrankenkassen.de Stand 25.12.2026,
 * krankenkasse-guenstiger.de, krankenkasseninfo.de, zusatzbeitrag.net): kein
 * Satz weicht ab. Wo die Kasse selbst gelesen wurde, steht status "kasse".
 *
 * WARTUNG: Sätze ändern sich zum Monatsersten. Januar 2027: "offen" und
 * "geplant" nachtragen, BKK Pfalz (→ mkk) und BKK Rieker.RICOSTA.Weisser
 * (→ BKK firmus) streichen, sobald die Fusionen vollzogen sind. Abgesagt sind
 * BKK firmus/BKK PFAFF, vivida bkk/BKK Scheufelen und BIG/Salus BKK.
 */
export type KassenArt = "AOK" | "Ersatzkasse" | "BKK" | "IKK" | "Knappschaft";

/**
 * Woher der Satz 2027 stammt: "kasse" = Mitteilung der Kasse gelesen, "portal" =
 * Vergleichsportale führen ihn als beschlossen bzw. unverändert, "geplant" =
 * angekündigt ohne Beschluss, "offen" = noch nicht bekannt.
 */
export type KassenStatus = "kasse" | "portal" | "geplant" | "offen";

export interface KassenSatz {
  slug: string;
  name: string;
  art: KassenArt;
  /** Zusatzbeitrag im Dezember 2026 in Prozent. */
  z26: number;
  /** Zusatzbeitrag ab 1.1.2027 in Prozent, null = noch nicht bekannt. */
  z27: number | null;
  status: KassenStatus;
  /** "bund" = bundesweit wählbar, "betrieb" = nur für Betriebsangehörige, sonst Länderkürzel. */
  offen: string;
  hinweis?: string;
}

export const KASSENLISTE_STAND = { iso: "2026-12-25", display: "25. Dezember 2026" } as const;

/** Amtlicher Durchschnittssatz je Jahr in Prozent (§ 242a SGB V); Beleg in data/krankenkassen.ts. */
export const DURCHSCHNITT = { 2026: 2.9, 2027: 2.9 } as const;

export const KASSENLISTE: readonly KassenSatz[] = [
  { slug: "aok-baden-wuerttemberg", name: "AOK Baden-Württemberg", art: "AOK", z26: 2.99, z27: 2.99, status: "kasse", offen: "BW" },
  { slug: "aok-bayern", name: "AOK Bayern", art: "AOK", z26: 2.69, z27: 2.69, status: "kasse", offen: "BY" },
  { slug: "aok-bremen-bremerhaven", name: "AOK Bremen/Bremerhaven", art: "AOK", z26: 3.29, z27: 3.29, status: "kasse", offen: "HB" },
  { slug: "aok-hessen", name: "AOK Hessen", art: "AOK", z26: 2.98, z27: 3.18, status: "kasse", offen: "HE" },
  { slug: "aok-niedersachsen", name: "AOK Niedersachsen", art: "AOK", z26: 2.98, z27: 2.79, status: "kasse", offen: "NI" },
  { slug: "aok-nordost", name: "AOK Nordost", art: "AOK", z26: 3.5, z27: 3.5, status: "kasse", offen: "BE BB MV" },
  { slug: "aok-nordwest", name: "AOK NordWest", art: "AOK", z26: 2.99, z27: 2.99, status: "kasse", offen: "NW SH" },
  { slug: "aok-plus", name: "AOK PLUS", art: "AOK", z26: 3.1, z27: 3.38, status: "kasse", offen: "SN TH" },
  { slug: "aok-rheinland-pfalz-saarland", name: "AOK Rheinland-Pfalz/Saarland", art: "AOK", z26: 2.47, z27: 2.68, status: "kasse", offen: "RP SL" },
  { slug: "aok-rheinland-hamburg", name: "AOK Rheinland/Hamburg", art: "AOK", z26: 3.29, z27: 3.29, status: "kasse", offen: "HH NW" },
  { slug: "aok-sachsen-anhalt", name: "AOK Sachsen-Anhalt", art: "AOK", z26: 2.89, z27: 2.89, status: "kasse", offen: "ST" },
  { slug: "audi-bkk", name: "Audi BKK", art: "BKK", z26: 2.6, z27: 2.6, status: "kasse", offen: "bund" },
  { slug: "bahn-bkk", name: "BAHN-BKK", art: "BKK", z26: 3.65, z27: 3.1, status: "kasse", offen: "bund" },
  { slug: "barmer", name: "BARMER", art: "Ersatzkasse", z26: 3.29, z27: 3.29, status: "kasse", offen: "bund" },
  { slug: "bergische-krankenkasse", name: "BERGISCHE Krankenkasse", art: "BKK", z26: 3.79, z27: 3.79, status: "portal", offen: "HH HE NW" },
  { slug: "bertelsmann-bkk", name: "Bertelsmann BKK", art: "BKK", z26: 3.2, z27: 3.2, status: "portal", offen: "BW BY BE HH HE MV NI NW SN TH" },
  { slug: "big-direkt", name: "BIG direkt gesund", art: "IKK", z26: 3.69, z27: 3.39, status: "kasse", offen: "bund" },
  { slug: "bkk-akzo-nobel-bayern", name: "BKK Akzo Nobel Bayern", art: "BKK", z26: 3.39, z27: 3.39, status: "portal", offen: "BY" },
  { slug: "bkk-b-braun-aesculap", name: "BKK B. Braun Aesculap", art: "BKK", z26: 3.65, z27: 3.4, status: "portal", offen: "betrieb" },
  { slug: "bkk-deutsche-bank", name: "BKK Deutsche Bank", art: "BKK", z26: 3.4, z27: 3.4, status: "portal", offen: "betrieb" },
  { slug: "bkk-diakonie", name: "BKK Diakonie", art: "BKK", z26: 3.8, z27: 3.8, status: "portal", offen: "BW BY BE BB HB HH HE MV NI NW RP SN ST SH" },
  { slug: "bkk-duerkoppadler", name: "BKK DürkoppAdler", art: "BKK", z26: 3.88, z27: 3.88, status: "portal", offen: "NW" },
  { slug: "bkk-euregio", name: "BKK EUREGIO", art: "BKK", z26: 3.39, z27: 3.39, status: "portal", offen: "HH NW" },
  { slug: "bkk-evm", name: "BKK evm", art: "BKK", z26: 2.5, z27: 2.5, status: "portal", offen: "betrieb" },
  { slug: "bkk-ewe", name: "BKK EWE", art: "BKK", z26: 3.19, z27: 2.99, status: "portal", offen: "betrieb" },
  { slug: "bkk-exklusiv", name: "BKK exklusiv", art: "BKK", z26: 3.49, z27: 3.19, status: "portal", offen: "HB MV NI NW ST SH" },
  { slug: "bkk-faber-castell", name: "BKK Faber-Castell & Partner", art: "BKK", z26: 2.48, z27: 2.78, status: "portal", offen: "BY" },
  { slug: "bkk-firmus", name: "BKK firmus", art: "BKK", z26: 2.18, z27: 2.48, status: "kasse", offen: "BW BY BE HB HH HE NI NW SN ST" },
  { slug: "bkk-freudenberg", name: "BKK Freudenberg", art: "BKK", z26: 2.99, z27: 2.99, status: "portal", offen: "BW BY BE HE NI NW RP SN" },
  { slug: "bkk-gildemeister-seidensticker", name: "BKK Gildemeister Seidensticker", art: "BKK", z26: 3.4, z27: 3.4, status: "geplant", offen: "bund" },
  { slug: "bkk-groz-beckert", name: "BKK Groz-Beckert", art: "BKK", z26: 4.2, z27: 4.2, status: "geplant", offen: "betrieb" },
  { slug: "bkk-herkules", name: "BKK Herkules", art: "BKK", z26: 3.48, z27: 3.48, status: "portal", offen: "BY HE NI" },
  { slug: "bkk-linde", name: "BKK Linde", art: "BKK", z26: 2.99, z27: 2.99, status: "portal", offen: "bund" },
  { slug: "bkk-mahle", name: "BKK MAHLE", art: "BKK", z26: 4.2, z27: null, status: "offen", offen: "betrieb" },
  { slug: "bkk-melitta-hmr", name: "bkk melitta hmr", art: "BKK", z26: 3.9, z27: 3.6, status: "portal", offen: "BW BY BB HB HE NI NW SN ST SH" },
  { slug: "bkk-miele", name: "BKK Miele", art: "BKK", z26: 3.2, z27: 3.48, status: "portal", offen: "betrieb" },
  { slug: "bkk-mtu", name: "BKK MTU", art: "BKK", z26: 2.8, z27: 2.8, status: "portal", offen: "betrieb" },
  { slug: "bkk-pfaff", name: "BKK PFAFF", art: "BKK", z26: 2.78, z27: 2.78, status: "geplant", offen: "RP SH TH" },
  { slug: "bkk-pfalz", name: "BKK Pfalz", art: "BKK", z26: 3.9, z27: 3.5, status: "portal", offen: "bund", hinweis: "geht zum 1.1.2027 in der mkk auf" },
  { slug: "bkk-provita", name: "BKK ProVita", art: "BKK", z26: 3.79, z27: 3.79, status: "geplant", offen: "bund" },
  { slug: "bkk-public", name: "BKK Public", art: "BKK", z26: 2.5, z27: 2.8, status: "portal", offen: "HH NI NW" },
  { slug: "bkk-pwc", name: "BKK PwC", art: "BKK", z26: 2.8, z27: 2.8, status: "portal", offen: "betrieb" },
  { slug: "bkk-rieker-ricosta-weisser", name: "BKK Rieker.RICOSTA.Weisser", art: "BKK", z26: 4.2, z27: null, status: "offen", offen: "betrieb", hinweis: "Fusion mit der BKK firmus zum 1.1.2027 geplant" },
  { slug: "bkk-salzgitter", name: "BKK Salzgitter", art: "BKK", z26: 3.5, z27: 2.9, status: "portal", offen: "betrieb" },
  { slug: "bkk-scheufelen", name: "BKK Scheufelen", art: "BKK", z26: 3.99, z27: null, status: "offen", offen: "BW" },
  { slug: "bkk-schwarzwald-baar-heuberg", name: "BKK Schwarzwald-Baar-Heuberg", art: "BKK", z26: 2.79, z27: 3.29, status: "portal", offen: "BW" },
  { slug: "bkk-technoform", name: "BKK Technoform", art: "BKK", z26: 3.49, z27: 3.49, status: "portal", offen: "BW BY NI RP" },
  { slug: "bkk-vdn", name: "BKK VDN", art: "BKK", z26: 3.19, z27: 3.59, status: "portal", offen: "HH NW SN" },
  { slug: "bkk-verbundplus", name: "BKK VerbundPlus", art: "BKK", z26: 3.89, z27: 3.59, status: "portal", offen: "bund" },
  { slug: "bkk-werra-meissner", name: "BKK Werra-Meissner", art: "BKK", z26: 4.35, z27: null, status: "offen", offen: "BY HE" },
  { slug: "bkk-wirtschaft-finanzen", name: "BKK Wirtschaft & Finanzen", art: "BKK", z26: 3.99, z27: 3.99, status: "portal", offen: "BW BY BE BB HB HH HE NI NW RP SL SN" },
  { slug: "bkk-wuerth", name: "BKK Würth", art: "BKK", z26: 3.4, z27: 3.4, status: "geplant", offen: "betrieb" },
  { slug: "bkk24", name: "BKK24", art: "BKK", z26: 4.39, z27: 3.84, status: "kasse", offen: "bund" },
  { slug: "bmw-bkk", name: "BMW BKK", art: "BKK", z26: 2.9, z27: 2.4, status: "portal", offen: "betrieb" },
  { slug: "bosch-bkk", name: "Bosch BKK", art: "BKK", z26: 3.18, z27: 3.18, status: "kasse", offen: "BW BY BE BB HH HE MV NI NW RP SL SN ST TH", hinweis: "Fusion mit der SBK zum 1.1.2028 geplant" },
  { slug: "continentale-bkk", name: "Continentale BKK", art: "BKK", z26: 3.33, z27: 3.33, status: "portal", offen: "bund" },
  { slug: "dak", name: "DAK-Gesundheit", art: "Ersatzkasse", z26: 3.2, z27: 3.2, status: "kasse", offen: "bund" },
  { slug: "debeka-bkk", name: "Debeka BKK", art: "BKK", z26: 3.25, z27: 3.25, status: "geplant", offen: "bund" },
  { slug: "energie-bkk", name: "energie-BKK", art: "BKK", z26: 3.98, z27: 3.64, status: "portal", offen: "bund" },
  { slug: "ey-bkk", name: "EY BKK", art: "BKK", z26: 2.75, z27: 2.75, status: "portal", offen: "betrieb" },
  { slug: "heimat-krankenkasse", name: "Heimat Krankenkasse", art: "BKK", z26: 3.9, z27: 3.9, status: "kasse", offen: "bund", hinweis: "Fusion mit der BKK firmus zum 1.7.2027 geplant" },
  { slug: "hek", name: "HEK Hanseatische Krankenkasse", art: "Ersatzkasse", z26: 2.89, z27: 2.89, status: "geplant", offen: "bund", hinweis: "Fusion mit der TK zum 1.7.2027 geplant" },
  { slug: "hkk", name: "hkk Krankenkasse", art: "Ersatzkasse", z26: 2.59, z27: 2.59, status: "kasse", offen: "bund" },
  { slug: "ikk-innovationskasse", name: "IKK – Die Innovationskasse", art: "IKK", z26: 4.3, z27: 4.3, status: "portal", offen: "bund" },
  { slug: "ikk-classic", name: "IKK classic", art: "IKK", z26: 3.85, z27: 3.85, status: "kasse", offen: "bund" },
  { slug: "ikk-gesund-plus", name: "IKK gesund plus", art: "IKK", z26: 3.39, z27: 3.39, status: "kasse", offen: "bund" },
  { slug: "ikk-suedwest", name: "IKK Südwest", art: "IKK", z26: 3.87, z27: 3.87, status: "kasse", offen: "HE RP SL" },
  { slug: "karl-mayer-bkk", name: "KARL MAYER BKK", art: "BKK", z26: 2.99, z27: null, status: "offen", offen: "betrieb" },
  { slug: "kkh", name: "KKH Kaufmännische Krankenkasse", art: "Ersatzkasse", z26: 3.78, z27: 3.78, status: "kasse", offen: "bund" },
  { slug: "knappschaft", name: "KNAPPSCHAFT", art: "Knappschaft", z26: 4.3, z27: 3.5, status: "kasse", offen: "bund" },
  { slug: "koenig-bauer-bkk", name: "Koenig & Bauer BKK", art: "BKK", z26: 3.18, z27: 3.18, status: "portal", offen: "betrieb" },
  { slug: "krones-bkk", name: "Krones BKK", art: "BKK", z26: 2.2, z27: 2.65, status: "portal", offen: "betrieb" },
  { slug: "mercedes-benz-bkk", name: "Mercedes-Benz BKK", art: "BKK", z26: 3.2, z27: 3.2, status: "portal", offen: "betrieb" },
  { slug: "merck-bkk", name: "Merck BKK", art: "BKK", z26: 3.97, z27: 3.27, status: "portal", offen: "betrieb" },
  { slug: "mhplus", name: "mhplus Krankenkasse", art: "BKK", z26: 3.86, z27: 3.54, status: "kasse", offen: "BW BY BE HB HH HE MV NI NW RP SL SN SH TH" },
  { slug: "mkk", name: "mkk – meine krankenkasse", art: "BKK", z26: 3.5, z27: 3.5, status: "portal", offen: "bund" },
  { slug: "mobil-krankenkasse", name: "Mobil Krankenkasse", art: "BKK", z26: 3.89, z27: 3.69, status: "kasse", offen: "bund" },
  { slug: "novitas-bkk", name: "novitas bkk", art: "BKK", z26: 3.6, z27: 3.6, status: "kasse", offen: "bund" },
  { slug: "pronova-bkk", name: "pronova BKK", art: "BKK", z26: 3.7, z27: 3.6, status: "kasse", offen: "bund" },
  { slug: "rv-bkk", name: "R+V BKK", art: "BKK", z26: 3.49, z27: 3.49, status: "portal", offen: "bund" },
  { slug: "salus-bkk", name: "Salus BKK", art: "BKK", z26: 3.29, z27: 3.29, status: "geplant", offen: "bund" },
  { slug: "sbk", name: "SBK Siemens-Betriebskrankenkasse", art: "BKK", z26: 3.8, z27: 3.29, status: "kasse", offen: "bund" },
  { slug: "securvita", name: "SECURVITA Krankenkasse", art: "BKK", z26: 3.9, z27: null, status: "offen", offen: "BW BY BE BB HH HE MV NI NW RP SN ST SH TH" },
  { slug: "skd-bkk", name: "SKD BKK", art: "BKK", z26: 3.65, z27: 3.65, status: "portal", offen: "BW BY BE HB HH HE NI NW SL SN SH", hinweis: "3,65 % seit 1.11.2026" },
  { slug: "suedzucker-bkk", name: "Südzucker BKK", art: "BKK", z26: 3.5, z27: 3.5, status: "portal", offen: "betrieb" },
  { slug: "tk", name: "Techniker Krankenkasse (TK)", art: "Ersatzkasse", z26: 2.69, z27: 2.69, status: "kasse", offen: "bund" },
  { slug: "tui-bkk", name: "TUI BKK", art: "BKK", z26: 2.5, z27: 2.7, status: "kasse", offen: "bund" },
  { slug: "viactiv", name: "VIACTIV Krankenkasse", art: "BKK", z26: 4.19, z27: 3.89, status: "kasse", offen: "bund" },
  { slug: "vivida-bkk", name: "vivida bkk", art: "BKK", z26: 3.79, z27: 3.59, status: "kasse", offen: "bund" },
  { slug: "wmf-bkk", name: "WMF BKK", art: "BKK", z26: 2.85, z27: 3.25, status: "portal", offen: "bund" },
  { slug: "zf-bkk", name: "ZF BKK", art: "BKK", z26: 3.4, z27: 3.4, status: "portal", offen: "BW BY BE BB HB HH HE NI NW RP SL SN ST TH" },
];

/** Bundesländer mit Kürzel; die Slugs sind dieselben wie in data/bundeslaender.ts. */
export const LAENDER: readonly { slug: string; name: string; kz: string }[] = [
  { slug: "baden-wuerttemberg", name: "Baden-Württemberg", kz: "BW" },
  { slug: "bayern", name: "Bayern", kz: "BY" },
  { slug: "berlin", name: "Berlin", kz: "BE" },
  { slug: "brandenburg", name: "Brandenburg", kz: "BB" },
  { slug: "bremen", name: "Bremen", kz: "HB" },
  { slug: "hamburg", name: "Hamburg", kz: "HH" },
  { slug: "hessen", name: "Hessen", kz: "HE" },
  { slug: "mecklenburg-vorpommern", name: "Mecklenburg-Vorpommern", kz: "MV" },
  { slug: "niedersachsen", name: "Niedersachsen", kz: "NI" },
  { slug: "nordrhein-westfalen", name: "Nordrhein-Westfalen", kz: "NW" },
  { slug: "rheinland-pfalz", name: "Rheinland-Pfalz", kz: "RP" },
  { slug: "saarland", name: "Saarland", kz: "SL" },
  { slug: "sachsen", name: "Sachsen", kz: "SN" },
  { slug: "sachsen-anhalt", name: "Sachsen-Anhalt", kz: "ST" },
  { slug: "schleswig-holstein", name: "Schleswig-Holstein", kz: "SH" },
  { slug: "thueringen", name: "Thüringen", kz: "TH" },
];

/** Satz in Prozent, mit dem gerechnet wird: 2027 der neue, solange er fehlt der bisherige. */
export function satzImJahr(k: KassenSatz, jahr: 2026 | 2027): number {
  return jahr === 2027 && k.z27 !== null ? k.z27 : k.z26;
}

/** Kann man die Kasse wählen? Ohne Land zählen nur bundesweit geöffnete Kassen. */
export function istWaehlbar(k: KassenSatz, landKz?: string): boolean {
  return k.offen === "bund" || (!!landKz && k.offen.split(" ").includes(landKz));
}

/** Günstigste wählbare Kasse des Jahres, bundesweit oder im angegebenen Land. */
export function guenstigsteKasse(jahr: 2026 | 2027, landKz?: string): KassenSatz {
  return KASSENLISTE.filter((k) => istWaehlbar(k, landKz)).reduce((a, b) => (satzImJahr(b, jahr) < satzImJahr(a, jahr) ? b : a));
}

/** Teuerste wählbare Kasse des Jahres, bundesweit oder im angegebenen Land. */
export function teuersteKasse(jahr: 2026 | 2027, landKz?: string): KassenSatz {
  return KASSENLISTE.filter((k) => istWaehlbar(k, landKz)).reduce((a, b) => (satzImJahr(b, jahr) > satzImJahr(a, jahr) ? b : a));
}

export function findKasse(slug: string): KassenSatz | undefined {
  return KASSENLISTE.find((k) => k.slug === slug);
}

/** "a, b und c" */
function aufzaehlung(namen: string[]): string {
  return namen.length < 2 ? namen.join("") : `${namen.slice(0, -1).join(", ")} und ${namen[namen.length - 1]}`;
}

/** Wo man die Kasse wählen kann: "bundesweit", "nur Betriebsangehörige" oder die Länder. */
export function wahlgebiet(k: KassenSatz): string {
  if (k.offen === "bund") return "bundesweit";
  if (k.offen === "betrieb") return "nur Betriebsangehörige";
  const drin = k.offen.split(" ");
  const fehlt = LAENDER.filter((l) => !drin.includes(l.kz)).map((l) => l.name);
  return fehlt.length <= 4 ? `alle Länder außer ${aufzaehlung(fehlt)}` : aufzaehlung(LAENDER.filter((l) => drin.includes(l.kz)).map((l) => l.name));
}

/** Änderung 2026 → 2027 in Prozentpunkten, null = Satz 2027 noch offen. */
export function aenderung2027(k: KassenSatz): number | null {
  return k.z27 === null ? null : Math.round((k.z27 - k.z26) * 100) / 100;
}
