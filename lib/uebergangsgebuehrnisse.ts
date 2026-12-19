/**
 * Übergangsgebührnisse und Übergangsbeihilfe für Soldatinnen und Soldaten auf
 * Zeit (Soldatenversorgungsgesetz in der Fassung ab 2025, „svg_2025“), Stand
 * 19.12.2026. Gesetzestext gelesen am 19.12.2026 auf gesetze-im-internet.de:
 *
 * - § 16 Abs. 2: Bezugsdauer nach Wehrdienstzeit (1 Monat … 60 Monate).
 *   Satz 2: mit Förderungsanspruch nach § 7 Abs. 10 (Studium auf Kosten des
 *   Bundes) gilt die dort festgelegte Förderungsdauer — der Wortlaut ordnet
 *   24 Monate „Absatz 5 Nummer 9“ zu; das bilden wir NICHT nach, sondern lassen
 *   die Monate aus dem Förderungsplan eingeben.
 * - § 16 Abs. 3: 75 % der Dienstbezüge des letzten Monats, Familienzuschlag nur
 *   bis Stufe 1; Bildungszuschuss 25 % während einer geförderten
 *   Vollzeitmaßnahme.
 * - § 16 Abs. 5: bei Entlassung auf eigenen Antrag (nach ≥ 4 Jahren) nur auf
 *   Antrag und nur soweit zur Sicherung des Lebensunterhalts notwendig.
 * - § 17: Inhaber eines Eingliederungsscheins bekommen statt
 *   Übergangsgebührnissen Ausgleichsbezüge.
 * - § 19 Abs. 2: Übergangsbeihilfe (Einmalzahlung) 1,5- bis 15-fach der
 *   Dienstbezüge des letzten Monats; Verweis nur auf § 16 Abs. 3 Satz 1
 *   2. Halbsatz, also OHNE Kappung des Familienzuschlags. Abs. 3: mit
 *   Eingliederungsschein 25 %, mit Zulassungsschein 50 %. Abs. 1: erst nach
 *   mehr als sechs Monaten Wehrdienstzeit.
 */

export type Endgrund = "zeitablauf" | "dienstunfaehig" | "eigenerAntrag";
export type Schein = "keiner" | "zulassung" | "eingliederung";

/** § 16 Abs. 2 Satz 1: [ab Jahren, Monate]. */
const DAUER: [number, number][] = [
  [12, 60], [11, 54], [10, 48], [9, 42], [8, 36], [7, 30], [6, 24], [5, 18], [4, 12], [3, 3], [2, 2], [1, 1],
];

/** § 19 Abs. 2: [ab Monaten Wehrdienstzeit, Faktor]. */
const BEIHILFE: [number, number][] = [
  [300, 15], [288, 14], [276, 13.5], [264, 13], [252, 12.5], [240, 12], [228, 11.5], [216, 11], [204, 10.5],
  [192, 10], [180, 9.5], [168, 9], [156, 8.5], [144, 8], [132, 7.5], [120, 7], [108, 6.5], [96, 6], [84, 5.5],
  [72, 5], [60, 4.5], [48, 4], [24, 2], [18, 1.8], [0, 1.5],
];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Bezugsdauer der Übergangsgebührnisse in Monaten nach § 16 Abs. 2 Satz 1. */
export function bezugsdauerMonate(dienstzeitMonate: number): number {
  const jahre = Math.floor(dienstzeitMonate / 12);
  return DAUER.find(([ab]) => jahre >= ab)?.[1] ?? 0;
}

/** Faktor der Übergangsbeihilfe nach § 19 Abs. 2 (0 bis sechs Monate Dienstzeit). */
export function beihilfeFaktor(dienstzeitMonate: number): number {
  if (dienstzeitMonate <= 6) return 0;
  return BEIHILFE.find(([ab]) => dienstzeitMonate >= ab)![1];
}

export interface EingabeUeG {
  /** Wehrdienstzeit in Monaten. */
  dienstzeitMonate: number;
  /** Dienstbezüge des letzten Monats, brutto (Grundgehalt, Familienzuschlag, Zulagen). */
  dienstbezuege: number;
  /** Davon Familienzuschlag ab Stufe 2 (Kinderanteile) — zählt bei den Übergangsgebührnissen nicht. */
  familienzuschlagKinder?: number;
  endgrund?: Endgrund;
  schein?: Schein;
  /** Monate mit geförderter Vollzeit-Ausbildung während des Bezugs (Bildungszuschuss). */
  bildungsMonate?: number;
  /** Bezugsdauer laut Förderungsplan (z. B. § 7 Abs. 10 nach Studium); überschreibt die Tabelle. */
  monateFoerderplan?: number;
}

export interface ErgebnisUeG {
  monate: number;
  monateAusTabelle: number;
  bemessungUeG: number;
  ueGMonat: number;
  bildungszuschussMonat: number;
  bildungsMonate: number;
  ueGSumme: number;
  beihilfeFaktor: number;
  /** Anteil wegen Schein (1, 0,5 oder 0,25). */
  beihilfeAnteil: number;
  beihilfe: number;
  gesamt: number;
  /** Übergangsgebührnisse nur nach Ermessen (§ 16 Abs. 5) bzw. gar nicht. */
  hinweis: "ermessen" | "keinAnspruch" | "ausgleichsbezuege" | null;
}

export function berechneUebergangsgebuehrnisse(e: EingabeUeG): ErgebnisUeG {
  const dz = Math.max(0, Math.floor(e.dienstzeitMonate));
  const db = Math.max(0, e.dienstbezuege);
  const fzK = Math.min(db, Math.max(0, e.familienzuschlagKinder ?? 0));
  const endgrund = e.endgrund ?? "zeitablauf";
  const schein = e.schein ?? "keiner";

  const monateAusTabelle = bezugsdauerMonate(dz);
  let monate = e.monateFoerderplan && e.monateFoerderplan > 0 ? Math.floor(e.monateFoerderplan) : monateAusTabelle;
  let hinweis: ErgebnisUeG["hinweis"] = null;

  if (schein === "eingliederung") {
    monate = 0;
    hinweis = "ausgleichsbezuege";
  } else if (endgrund === "eigenerAntrag") {
    // § 16 Abs. 5: erst ab vier Jahren, und dann nur nach Ermessen (Obergrenze = Abs. 2/3).
    if (dz < 48) {
      monate = 0;
      hinweis = "keinAnspruch";
    } else hinweis = "ermessen";
  }

  const bemessungUeG = r2(db - fzK);
  const ueGMonat = monate > 0 ? r2(0.75 * bemessungUeG) : 0;
  const bildungsMonate = Math.min(monate, Math.max(0, Math.floor(e.bildungsMonate ?? 0)));
  const bildungszuschussMonat = monate > 0 ? r2(0.25 * bemessungUeG) : 0;
  const ueGSumme = r2(monate * ueGMonat + bildungsMonate * bildungszuschussMonat);

  // § 19: bei Entlassung auf eigenen Antrag nur im Umfang bewilligter ÜGG (Abs. 6) — wir zeigen den Höchstbetrag.
  const faktor = endgrund === "eigenerAntrag" && dz < 48 ? 0 : beihilfeFaktor(dz);
  const anteil = schein === "eingliederung" ? 0.25 : schein === "zulassung" ? 0.5 : 1;
  const beihilfe = r2(faktor * db * anteil);

  return {
    monate,
    monateAusTabelle,
    bemessungUeG,
    ueGMonat,
    bildungszuschussMonat,
    bildungsMonate,
    ueGSumme,
    beihilfeFaktor: faktor,
    beihilfeAnteil: anteil,
    beihilfe,
    gesamt: r2(ueGSumme + beihilfe),
    hinweis,
  };
}

/**
 * § 52 SVG — Übergangsgeld für entlassene BERUFSsoldaten (nur bei Entlassung
 * wegen Dienstunfähigkeit mit < 5 Jahren Wehrdienstzeit oder wegen mangelnder
 * Eignung): nach einem vollen Jahr das Einfache, je weiteres volles Jahr die
 * Hälfte, höchstens das FÜNFfache der Dienstbezüge (§ 1 Abs. 2 Nr. 1, 3, 4
 * BBesG) des letzten Monats. Teilzeit anteilig (Abs. 3). Gelesen 19.12.2026.
 */
export function faktorBerufssoldat(volleJahre: number): number {
  if (volleJahre < 1) return 0;
  return Math.min(5, 1 + 0.5 * (Math.floor(volleJahre) - 1));
}
