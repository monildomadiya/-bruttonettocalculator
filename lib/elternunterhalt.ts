/**
 * Elternunterhalt (§§ 1601 ff. BGB) nach der Düsseldorfer Tabelle 2027,
 * Anm. D.I (Pressemitteilung des OLG Düsseldorf vom 21.12.2026):
 * - angemessener Selbstbehalt des Kindes mindestens 2.750 € (inkl. 1.100 € Warmmiete; 2026: 2.650 / 1.000 €)
 * - zusammenlebender Ehegatte mindestens 2.200 € (inkl. 880 € Warmmiete; 2026: 2.120 / 800 €)
 * - zusätzlich bleiben 70 % des darüber liegenden Einkommens frei
 *   (BGH 23.10.2024, XII ZB 6/24; bis 2025: 50 %)
 * - Rückgriff des Sozialamts nur bei Gesamteinkommen (§ 16 SGB IV) über
 *   100.000 € im Jahr, § 94 Abs. 1a SGB XII (Angehörigen-Entlastungsgesetz)
 */
import { calculateNetto } from "@/lib/taxCalculator";

/** Mindestbeträge 2026, nur zum Vergleich. */
export const EU_2026 = { selbstbehalt: 2650, mieteInSelbstbehalt: 1000, selbstbehaltEhegatte: 2120, mieteInEhegatte: 800 } as const;

export const EU = {
  selbstbehalt: 2750,
  mieteInSelbstbehalt: 1100,
  selbstbehaltEhegatte: 2200,
  mieteInEhegatte: 880,
  freiQuote: 0.7,
  einkommensgrenze: 100_000,
  arbeitnehmerPauschbetrag: 1230,
  /** Berufsbedingte Aufwendungen pauschal 5 % des Nettos, mind. 50 €, max. 150 € (DT Anm. A.3). */
  berufPauschale: { satz: 0.05, min: 50, max: 150 },
  /** Zusätzliche Altersvorsorge beim Elternunterhalt bis 5 % des Bruttos (BGH). */
  altersvorsorgeQuote: 0.05,
  stand: "Düsseldorfer Tabelle 2027",
} as const;

export interface ElternunterhaltEingabe {
  /** Bruttoarbeitslohn im Jahr. */
  bruttoJahr: number;
  /** Andere Einkünfte im Jahr (Miete, Kapital über Sparerpauschbetrag, Gewinn …). */
  sonstigeEinkuenfteJahr?: number;
  /** Tatsächliche Werbungskosten im Jahr (mindestens Pauschbetrag 1.230 €). */
  werbungskostenJahr?: number;
  verheiratet: boolean;
  /** Bereinigtes Nettoeinkommen des Ehegatten pro Monat. */
  nettoEhegatte?: number;
  /** Optional: eigenes Nettoeinkommen pro Monat statt Berechnung aus dem Brutto. */
  nettoMonatOverride?: number;
  /** Tatsächliche private Altersvorsorge pro Monat (angerechnet bis 5 % des Bruttos). */
  altersvorsorge?: number;
  /** Unterhalt für eigene Kinder pro Monat (geht vor). */
  kindesunterhalt?: number;
  /** Kreditraten u. ä. pro Monat, soweit unterhaltsrechtlich anerkannt. */
  schulden?: number;
  /** Warmmiete pro Monat (Haushalt). Mehr als im Selbstbehalt enthalten erhöht ihn. */
  warmmiete?: number;
  /** Ungedeckter Bedarf des Elternteils pro Monat (z. B. Heimkosten minus Rente und Pflegekasse). */
  bedarfEltern: number;
  /** Elternteil bezieht Sozialhilfe (Hilfe zur Pflege, Grundsicherung): dann gilt die 100.000-€-Grenze. */
  sozialhilfe: boolean;
}

export interface ElternunterhaltErgebnis {
  gesamteinkommen: number;
  ueberGrenze: boolean;
  nettoMonat: number;
  berufsbedingt: number;
  altersvorsorge: number;
  bereinigt: number;
  selbstbehalt: number;
  /** Bei Verheirateten: individueller Familienbedarf und Anteil des Kindes daran. */
  familienbedarf?: number;
  eigenbedarf: number;
  leistungsfaehig: number;
  unterhalt: number;
  /** Grund, falls 0: "grenze" (≤ 100.000 €), "einkommen" (unter Selbstbehalt), "bedarf" (Eltern ohne Bedarf). */
  grund: "grenze" | "einkommen" | "bedarf" | null;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function gesamteinkommenJahr(e: Pick<ElternunterhaltEingabe, "bruttoJahr" | "sonstigeEinkuenfteJahr" | "werbungskostenJahr">): number {
  const brutto = Math.max(0, e.bruttoJahr);
  const wk = brutto > 0 ? Math.min(brutto, Math.max(EU.arbeitnehmerPauschbetrag, e.werbungskostenJahr ?? 0)) : 0;
  return Math.max(0, brutto - wk + (e.sonstigeEinkuenfteJahr ?? 0));
}

function nettoAusBrutto(bruttoJahr: number, verheiratet: boolean, ehegatteVerdient: boolean): number {
  if (bruttoJahr <= 0) return 0;
  const steuerklasse = !verheiratet ? 1 : ehegatteVerdient ? 4 : 3;
  return calculateNetto({
    bruttoMonat: bruttoJahr / 12,
    jahr: 2027,
    steuerklasse,
    verheiratet,
    kinderlosUeber23: false,
    kirche: false,
  }).nettoMonat;
}

export function elternunterhalt(e: ElternunterhaltEingabe): ElternunterhaltErgebnis {
  const gesamteinkommen = gesamteinkommenJahr(e);
  const ueberGrenze = gesamteinkommen > EU.einkommensgrenze;
  const ehegatte = e.verheiratet ? Math.max(0, e.nettoEhegatte ?? 0) : 0;

  const nettoMonat = r2(e.nettoMonatOverride ?? nettoAusBrutto(e.bruttoJahr, e.verheiratet, ehegatte > 0));
  const { satz, min, max } = EU.berufPauschale;
  const berufsbedingt = e.bruttoJahr > 0 ? r2(Math.min(max, Math.max(min, nettoMonat * satz))) : 0;
  const altersvorsorge = r2(Math.min(Math.max(0, e.altersvorsorge ?? 0), (e.bruttoJahr / 12) * EU.altersvorsorgeQuote));
  const bereinigt = r2(
    Math.max(0, nettoMonat - berufsbedingt - altersvorsorge - Math.max(0, e.kindesunterhalt ?? 0) - Math.max(0, e.schulden ?? 0)),
  );

  const miete = e.warmmiete ?? 0;
  let selbstbehalt: number;
  let familienbedarf: number | undefined;
  let eigenbedarf: number;
  if (!e.verheiratet) {
    selbstbehalt = EU.selbstbehalt + Math.max(0, miete - EU.mieteInSelbstbehalt);
    eigenbedarf = bereinigt <= selbstbehalt ? bereinigt : selbstbehalt + EU.freiQuote * (bereinigt - selbstbehalt);
  } else {
    // Familienselbstbehalt; das Familieneinkommen darüber bleibt zu 70 % frei,
    // der Anteil des Kindes am Familienbedarf richtet sich nach seinem Einkommensanteil.
    selbstbehalt = EU.selbstbehalt + EU.selbstbehaltEhegatte + Math.max(0, miete - EU.mieteInSelbstbehalt - EU.mieteInEhegatte);
    const familie = bereinigt + ehegatte;
    familienbedarf = familie <= selbstbehalt ? familie : selbstbehalt + EU.freiQuote * (familie - selbstbehalt);
    eigenbedarf = familie > 0 ? (familienbedarf * bereinigt) / familie : 0;
    familienbedarf = r2(familienbedarf);
  }
  eigenbedarf = r2(eigenbedarf);
  const leistungsfaehig = r2(Math.max(0, bereinigt - eigenbedarf));
  const bedarf = Math.max(0, e.bedarfEltern);

  let unterhalt = Math.min(leistungsfaehig, bedarf);
  let grund: ElternunterhaltErgebnis["grund"] = null;
  if (e.sozialhilfe && !ueberGrenze) {
    unterhalt = 0;
    grund = "grenze";
  } else if (bedarf <= 0) grund = "bedarf";
  else if (leistungsfaehig <= 0) grund = "einkommen";

  return {
    gesamteinkommen: r2(gesamteinkommen),
    ueberGrenze,
    nettoMonat,
    berufsbedingt,
    altersvorsorge,
    bereinigt,
    selbstbehalt,
    familienbedarf,
    eigenbedarf,
    leistungsfaehig,
    unterhalt: r2(unterhalt),
    grund,
  };
}
