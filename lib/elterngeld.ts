/**
 * Elterngeld nach dem BEEG (npm run test:neue-rechner prüft die Beispiele).
 *
 * Das „Elterngeld-Netto“ ist nicht das Netto der Gehaltsabrechnung. Die
 * Elterngeldstelle rechnet es aus dem laufenden Brutto neu aus (§§ 2c, 2e, 2f):
 *
 *   Brutto (Durchschnitt der 12 Monate, ohne Einmalzahlungen)
 *   − ein Zwölftel des Arbeitnehmer-Pauschbetrags (1.230 € ÷ 12 = 102,50 €)
 *   − Steuern nach dem Programmablaufplan, der am 1. Januar des Kalenderjahres
 *     VOR der Geburt galt. Für Geburten 2027 ist das der PAP 2026 — deshalb hier
 *     bewusst `jahr: 2026`, auch wenn die Seite sonst mit 2027 rechnet.
 *     Vorsorgepauschale ohne die Sonderregeln der Pflegeversicherung (kein
 *     Zuschlag für Kinderlose, keine Abschläge, kein Sachsen), Steuerklasse VI
 *     bleibt außer Betracht, Kirchensteuer immer 8 %.
 *   − Sozialabgaben pauschal: 9 % (KV/PV) + 10 % (RV) + 2 % (ALV) = 21 % ohne
 *     Beitragsbemessungsgrenze. Im Übergangsbereich (Midijob) von einer
 *     geminderten Einnahme mit eigenem Faktor F = 28 % ÷ 42 % = 0,6667.
 *
 * Quellen: §§ 2, 2a, 2c, 2e, 2f, 4a BEEG; Richtlinien zum BEEG (BMBFSFJ, Stand
 * 06/2025), 2f.2.3.2 mit dem Zahlenbeispiel 1.000 € → 877,35 €; dort auch die
 * Rundung jedes Zwischenergebnisses auf volle Cent.
 */
import { lohnsteuerJahr, UEBERGANGSBEREICH_2026, type Steuerklasse } from "@/lib/taxCalculator";

export const ELTERNGELD = {
  mindestbetrag: 300,
  hoechstbetrag: 1800,
  /** Mehr als dieses Elterngeld-Netto erhöht den Betrag nicht (65 % davon = 1.800,50 €). */
  nettoGrenze: 2770,
  geschwisterbonus: { satz: 0.1, min: 75 },
  mehrlingszuschlag: 300,
  einkommensgrenze: 175_000,
  arbeitnehmerPauschbetragMonat: 102.5,
  pauschalen: { kvPv: 0.09, rv: 0.1, alv: 0.02 },
  kirchensteuerSatz: 0.08,
  faktorF: 0.6667,
} as const;

const cent = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100;

/**
 * Bemessungsgrundlage der pauschalen Sozialabgaben. Minijob-Verdienst zählt
 * nicht (§ 2f Abs. 2 Satz 2), im Übergangsbereich gilt § 20 Abs. 2a Satz 1
 * SGB IV mit dem Faktor F des BEEG, darüber das volle Brutto.
 */
export function elterngeldSvBasis(
  bruttoMonat: number,
  g: number = UEBERGANGSBEREICH_2026.untergrenze,
  obergrenze: number = UEBERGANGSBEREICH_2026.obergrenze,
): number {
  if (bruttoMonat <= g) return 0;
  if (bruttoMonat > obergrenze) return bruttoMonat;
  const f = ELTERNGELD.faktorF;
  const spanne = obergrenze - g;
  return cent(f * g + (obergrenze / spanne - (g / spanne) * f) * (bruttoMonat - g));
}

export interface ElterngeldNettoInput {
  /** Durchschnittliches laufendes Brutto im Monat, ohne Urlaubs-/Weihnachtsgeld und Boni. */
  bruttoMonat: number;
  steuerklasse: Steuerklasse;
  kirche?: boolean;
  /** Zusatzbeitrag der Krankenkasse 2026 (wirkt nur über die Vorsorgepauschale). */
  kvZusatzbeitrag?: number;
  kinderfreibetraege?: number;
}

export interface ElterngeldNetto {
  brutto: number;
  pauschbetrag: number;
  steuern: number;
  sozialabgaben: number;
  netto: number;
}

/** Elterngeld-Netto eines Arbeitnehmers für Geburten 2027 (Steuerrecht vom 1. Januar 2026). */
export function elterngeldNetto(i: ElterngeldNettoInput): ElterngeldNetto {
  const brutto = Math.max(0, i.bruttoMonat);
  const { kvPv, rv, alv } = ELTERNGELD.pauschalen;
  // Steuerklasse VI bleibt nach § 2e Abs. 3 unberücksichtigt → wie Klasse IV.
  const steuerklasse: Steuerklasse = i.steuerklasse === 6 ? 4 : i.steuerklasse;
  // Minijob-Lohn versteuert der Arbeitgeber pauschal: kein Steuerabzug.
  const steuer =
    brutto <= UEBERGANGSBEREICH_2026.untergrenze
      ? 0
      : (() => {
          const s = lohnsteuerJahr({
            arbeitslohnJahr: brutto * 12,
            jahr: 2026,
            steuerklasse,
            kinderlosUeber23: false,
            kirche: i.kirche ?? false,
            kirchensteuerSatz: ELTERNGELD.kirchensteuerSatz,
            kinderfreibetraege: i.kinderfreibetraege,
            kvZusatzbeitrag: i.kvZusatzbeitrag,
          });
          return cent(s.estJahr / 12) + cent(s.soliJahr / 12) + cent(s.kirchensteuerJahr / 12);
        })();
  const basis = elterngeldSvBasis(brutto);
  const sozialabgaben = cent(basis * kvPv) + cent(basis * rv) + cent(basis * alv);
  const pauschbetrag = Math.min(brutto, ELTERNGELD.arbeitnehmerPauschbetragMonat);
  return {
    brutto,
    pauschbetrag,
    steuern: cent(steuer),
    sozialabgaben: cent(sozialabgaben),
    netto: cent(Math.max(0, brutto - pauschbetrag - steuer - sozialabgaben)),
  };
}

/**
 * Ersatzrate in Prozent (§ 2 Abs. 1 und 2 BEEG): 67 %, unter 1.000 € je volle
 * 2 € um 0,1 Punkte mehr (bis 100 %), über 1.200 € entsprechend weniger (bis 65 %).
 */
export function ersatzrate(netto: number): number {
  if (netto < 1000) return Math.min(100, (670 + Math.floor((1000 - netto) / 2)) / 10);
  if (netto > 1200) return Math.max(65, (670 - Math.floor((netto - 1200) / 2)) / 10);
  return 67;
}

/**
 * Geplante Reform für Geburten ab 1. November 2027: Gesetzentwurf der
 * Bundesregierung, BT-Drs. 21/9748 vom 11.12.2026 (§§ 2, 2a BEEG-E). Nicht
 * beschlossen; der Bundesrat lehnt die Staffelung 80/50 % ab (BR-Drs. 675/26 B).
 */
export const ELTERNGELD_ENTWURF = {
  geburtAb: "1. November 2027",
  mindestbetrag: 330,
  hoechstbetrag: 1900,
  satzErsteVier: 80,
  satzWeitere: 50,
  geschwisterbonus: { satz: 0.05, min: 75 },
} as const;

/** Monatsbeträge nach dem Entwurf: erste vier Monate je Elternteil und jeder weitere Monat. */
export function elterngeldEntwurf(
  netto: number,
  opts: { geschwisterbonus?: boolean; weitereMehrlinge?: number } = {},
): { ersteVier: number; weitere: number } {
  const e = ELTERNGELD_ENTWURF;
  const mehr = netto < 1000 ? Math.floor((1000 - netto) / 2) / 10 : 0;
  const monat = (satz: number) => {
    const grund = cent(Math.min(e.hoechstbetrag, Math.max(e.mindestbetrag, (netto * Math.min(100, satz + mehr)) / 100)));
    const bonus = opts.geschwisterbonus ? cent(Math.max(e.geschwisterbonus.min, grund * e.geschwisterbonus.satz)) : 0;
    return cent(grund + bonus + ELTERNGELD.mehrlingszuschlag * Math.max(0, opts.weitereMehrlinge ?? 0));
  };
  return { ersteVier: monat(e.satzErsteVier), weitere: monat(e.satzWeitere) };
}

export interface ElterngeldErgebnis {
  satz: number;
  /** Betrag ohne Zuschläge. */
  grundbetrag: number;
  geschwisterbonus: number;
  mehrlingszuschlag: number;
  basis: number;
  plus: number;
}

/** Basiselterngeld und ElterngeldPlus im Monat aus dem Elterngeld-Netto. */
export function elterngeld(netto: number, opts: { geschwisterbonus?: boolean; weitereMehrlinge?: number } = {}): ElterngeldErgebnis {
  const satz = ersatzrate(netto);
  const { mindestbetrag, hoechstbetrag } = ELTERNGELD;
  const grundbetrag = cent(Math.min(hoechstbetrag, Math.max(mindestbetrag, (netto * satz) / 100)));
  const geschwisterbonus = opts.geschwisterbonus
    ? cent(Math.max(ELTERNGELD.geschwisterbonus.min, grundbetrag * ELTERNGELD.geschwisterbonus.satz))
    : 0;
  const mehrlingszuschlag = ELTERNGELD.mehrlingszuschlag * Math.max(0, opts.weitereMehrlinge ?? 0);
  const basis = cent(grundbetrag + geschwisterbonus + mehrlingszuschlag);
  return { satz, grundbetrag, geschwisterbonus, mehrlingszuschlag, basis, plus: cent(basis / 2) };
}
