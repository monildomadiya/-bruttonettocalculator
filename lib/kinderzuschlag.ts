/**
 * Kinderzuschlag (KiZ) nach § 6a BKGG.
 *
 * Quelle für jede Zahl: Durchführungsanweisung Kinderzuschlag (DA-KiZ) der
 * Familienkasse, Stand 20.02.2026
 * (https://www.arbeitsagentur.de/datei/fw-bkgg_ba013284.pdf), geprüft 18.12.2026:
 *  - Höchstbetrag 297 € je Kind seit 01.01.2025 (inkl. 25 € Sofortzuschlag,
 *    § 6a Abs. 2); 2026 unverändert. 2027: noch kein amtlicher Wert.
 *  - Mindesteinkommen 900 € (Paar) / 600 € (alleinerziehend), brutto, ohne
 *    Wohngeld, Kindergeld und KiZ (§ 6a Abs. 1 Nr. 2).
 *  - Einkommen des Kindes mindert seinen KiZ um 45 % (Abs. 3); Kindergeld,
 *    Wohngeld und KiZ zählen nicht.
 *  - Elterneinkommen (nach §§ 11–11b SGB II) über dem Gesamtbedarf der Eltern
 *    mindert: Erwerbseinkommen zu 45 %, anderes Einkommen voll, aber nur, wenn
 *    das andere Einkommen allein den Bedarf übersteigt (Abs. 6; DA-Beispiel
 *    "Rentnerehepaar X.").
 *  - Gesamtbedarf der Eltern = Regelbedarfe + Mehrbedarfe + Wohnanteil der
 *    Eltern an den Kosten für Unterkunft und Heizung nach dem 12.
 *    Existenzminimumbericht (DA C.3.1.2, Tabelle unten).
 *  - Ergebnis auf volle Euro gerundet (§ 11 Abs. 2 BKGG, DA-Beispiel).
 * Freibeträge auf Erwerbseinkommen: § 11b Abs. 2, 3 SGB II (100 €, 20 % bis
 * 520 €, 30 % bis 1.000 €, 10 % bis 1.500 € mit minderjährigem Kind), wie in
 * lib/grundsicherungsgeld.ts. Mehrbedarf Alleinerziehende: § 21 Abs. 3 SGB II.
 *
 * Vereinfacht: kein Vermögen, kein Wohngeld (dessen Höhe ist für die
 * Hilfebedürftigkeitsprüfung relevant, siehe `hinweisWohngeld`).
 * Tests: npm run test:kiz (die drei Rechenbeispiele der DA-KiZ).
 */
import { calculateNetto } from "@/lib/taxCalculator";
import { GRUNDSICHERUNGSGELD } from "@/lib/grundsicherungsgeld";

export const KIZ = {
  hoechstbetrag: 297,
  hoechstbetragSeit: "1. Januar 2025",
  mindesteinkommenPaar: 900,
  mindesteinkommenAllein: 600,
  abschmelzrate: 0.45,
  kindergeld: 259,
  daStand: "20.02.2026",
  daUrl: "https://www.arbeitsagentur.de/datei/fw-bkgg_ba013284.pdf",
} as const;

/** Wohnanteil der Eltern in Prozent, Index = Kinderzahl − 1 (DA-KiZ C.3.1.2). */
export const WOHNANTEIL = {
  allein: [77, 63, 53, 46, 40, 36, 33, 30, 27, 25],
  paar: [83, 71, 62, 55, 50, 45, 41, 38, 35, 33],
} as const;

const R = GRUNDSICHERUNGSGELD.regelsatz;

export function wohnanteil(alleinerziehend: boolean, kinder: number): number {
  const t = alleinerziehend ? WOHNANTEIL.allein : WOHNANTEIL.paar;
  return t[Math.min(Math.max(kinder, 1), t.length) - 1] / 100;
}

/** Mehrbedarf für Alleinerziehende als Anteil am Regelbedarf (§ 21 Abs. 3 SGB II). */
export function mehrbedarfAlleinQuote(kinderAlter: number[]): number {
  const minderjaehrig = kinderAlter.filter((a) => a < 18).length;
  const unter7 = kinderAlter.some((a) => a < 7);
  const unter16 = kinderAlter.filter((a) => a < 16).length;
  const q36 = unter7 || unter16 === 2 || unter16 === 3 ? 0.36 : 0;
  return Math.min(0.6, Math.max(q36, 0.12 * minderjaehrig));
}

/** Absetzbetrag auf Erwerbseinkommen nach § 11b Abs. 2, 3 SGB II (mit minderjährigem Kind). */
export function erwerbsfreibetrag(brutto: number): number {
  const b = Math.max(0, brutto);
  if (b <= 100) return b;
  return 100 + 0.2 * (Math.min(b, 520) - 100) + 0.3 * Math.max(0, Math.min(b, 1000) - 520) + 0.1 * Math.max(0, Math.min(b, 1500) - 1000);
}

/** Regelbedarf eines Kindes nach Alter (für die Prüfung der Hilfebedürftigkeit). */
export function regelbedarfKind(alter: number): number {
  if (alter < 6) return R.child0_5;
  if (alter < 14) return R.child6_13;
  if (alter < 18) return R.child14_17;
  return R.adult18plus;
}

export interface KizKernInput {
  alleinerziehend: boolean;
  kinderAlter: number[];
  /** Eigenes Einkommen je Kind (Unterhalt, Unterhaltsvorschuss), ohne Kindergeld. */
  kindEinkommen: number[];
  /** Kosten für Unterkunft und Heizung (Warmmiete) der ganzen Familie. */
  warmmiete: number;
  /** Erwerbseinkommen der Eltern nach §§ 11–11b SGB II (netto minus Freibeträge). */
  erwerbAngerechnet: number;
  /** Anderes Einkommen der Eltern (Rente, ALG I, Elterngeld über Freibetrag …). */
  sonstiges: number;
}

export interface KizErgebnis {
  bedarfEltern: number;
  regelbedarfEltern: number;
  mehrbedarf: number;
  wohnkostenEltern: number;
  wohnanteil: number;
  gesamtVorEltern: number;
  minderungEltern: number;
  kiz: number;
  jeKind: number[];
}

export function kinderzuschlagKern(i: KizKernInput): KizErgebnis {
  const n = i.kinderAlter.length;
  const regelbedarfEltern = i.alleinerziehend ? R.single : 2 * R.partner;
  const mehrbedarf = i.alleinerziehend ? R.single * mehrbedarfAlleinQuote(i.kinderAlter) : 0;
  const anteil = wohnanteil(i.alleinerziehend, n);
  const wohnkostenEltern = Math.max(0, i.warmmiete) * anteil;
  const bedarfEltern = regelbedarfEltern + mehrbedarf + wohnkostenEltern;

  const proKind = i.kinderAlter.map((_, k) => Math.max(0, KIZ.hoechstbetrag - KIZ.abschmelzrate * Math.max(0, i.kindEinkommen[k] ?? 0)));
  const gesamtVorEltern = proKind.reduce((a, b) => a + b, 0);

  const erwerb = Math.max(0, i.erwerbAngerechnet);
  const sonst = Math.max(0, i.sonstiges);
  const minderungEltern =
    sonst > bedarfEltern
      ? sonst - bedarfEltern + KIZ.abschmelzrate * erwerb
      : KIZ.abschmelzrate * Math.max(0, erwerb + sonst - bedarfEltern);

  const rest = Math.max(0, gesamtVorEltern - minderungEltern);
  const gesamt = Math.round(rest);
  const jeKind = gesamtVorEltern > 0 ? proKind.map((p) => Math.round(rest * (p / gesamtVorEltern))) : proKind.map(() => 0);
  // Rundungsdifferenz (z. B. 3 × 239,33 €) beim letzten Kind ausgleichen, damit die Summe dem gerundeten Gesamtbetrag entspricht.
  if (jeKind.length > 0) jeKind[jeKind.length - 1] += gesamt - jeKind.reduce((a, b) => a + b, 0);
  return {
    bedarfEltern,
    regelbedarfEltern,
    mehrbedarf,
    wohnkostenEltern,
    wohnanteil: anteil,
    gesamtVorEltern,
    minderungEltern,
    kiz: jeKind.reduce((a, b) => a + b, 0),
    jeKind,
  };
}

export interface KizInput {
  alleinerziehend: boolean;
  /** Bruttolohn je Monat; bei Paaren beide Partner. */
  bruttoA: number;
  bruttoB: number;
  kinderAlter: number[];
  kindEinkommen: number[];
  warmmiete: number;
  sonstiges: number;
}

export interface KizVollErgebnis extends KizErgebnis {
  nettoEltern: number;
  freibetraege: number;
  erwerbAngerechnet: number;
  mindesteinkommen: number;
  mindesteinkommenErreicht: boolean;
  /** Bedarf der ganzen Familie (Grundsicherung) und Einkommen inkl. KiZ und Kindergeld, ohne Wohngeld. */
  bedarfFamilie: number;
  einkommenFamilie: number;
  /** true, wenn das Einkommen ohne Wohngeld mehr als 100 € unter dem Bedarf liegt. */
  hinweisWohngeld: boolean;
}

function nettoMonat(brutto: number, steuerklasse: 2 | 3 | 4): number {
  if (brutto <= 0) return 0;
  return calculateNetto({
    bruttoMonat: brutto,
    // § 6a Abs. 8 BKGG: Es zählt das Durchschnittseinkommen der sechs Monate vor dem
    // Bewilligungszeitraum. Anfang 2027 ist das der Lohn aus 2026.
    jahr: 2026,
    steuerklasse,
    verheiratet: steuerklasse !== 2,
    kinderlosUeber23: false,
    kirche: false,
  }).nettoMonat;
}

export function kinderzuschlagBerechnen(i: KizInput): KizVollErgebnis {
  const bA = Math.max(0, i.bruttoA);
  const bB = i.alleinerziehend ? 0 : Math.max(0, i.bruttoB);
  const sk = (eigen: number, partner: number): 2 | 3 | 4 =>
    i.alleinerziehend ? 2 : partner <= 0 && eigen > 0 ? 3 : 4;
  const nettoEltern = nettoMonat(bA, sk(bA, bB)) + nettoMonat(bB, sk(bB, bA));
  const freibetraege = Math.min(nettoEltern, erwerbsfreibetrag(bA) + erwerbsfreibetrag(bB));
  const erwerbAngerechnet = Math.max(0, nettoEltern - freibetraege);

  const kern = kinderzuschlagKern({
    alleinerziehend: i.alleinerziehend,
    kinderAlter: i.kinderAlter,
    kindEinkommen: i.kindEinkommen,
    warmmiete: i.warmmiete,
    erwerbAngerechnet,
    sonstiges: i.sonstiges,
  });

  const mindesteinkommen = i.alleinerziehend ? KIZ.mindesteinkommenAllein : KIZ.mindesteinkommenPaar;
  const mindesteinkommenErreicht = bA + bB + Math.max(0, i.sonstiges) >= mindesteinkommen;
  const kiz = mindesteinkommenErreicht ? kern.kiz : 0;
  const jeKind = mindesteinkommenErreicht ? kern.jeKind : kern.jeKind.map(() => 0);

  const bedarfFamilie =
    kern.regelbedarfEltern + kern.mehrbedarf + i.kinderAlter.reduce((s, a) => s + regelbedarfKind(a), 0) + Math.max(0, i.warmmiete);
  const einkommenFamilie =
    erwerbAngerechnet +
    Math.max(0, i.sonstiges) +
    i.kinderAlter.length * KIZ.kindergeld +
    i.kindEinkommen.reduce((s, v) => s + Math.max(0, v), 0) +
    kiz;

  return {
    ...kern,
    kiz,
    jeKind,
    nettoEltern,
    freibetraege,
    erwerbAngerechnet,
    mindesteinkommen,
    mindesteinkommenErreicht,
    bedarfFamilie,
    einkommenFamilie,
    hinweisWohngeld: kiz > 0 && einkommenFamilie < bedarfFamilie - 100,
  };
}

/** Kleinstes Bruttogehalt (50-€-Schritte), ab dem kein Kinderzuschlag mehr gezahlt wird. */
export function kizEndetBei(base: Omit<KizInput, "bruttoA" | "bruttoB">): number {
  for (let b = 600; b <= 12000; b += 50) {
    const r = kinderzuschlagBerechnen({ ...base, bruttoA: b, bruttoB: 0 });
    if (r.mindesteinkommenErreicht && r.kiz === 0) return b;
  }
  return 12000;
}
