/**
 * Familienbeihilfe Österreich 2026/2027, Stand 30.12.2026 — Beträge laut
 * Bundeskanzleramt („Familienbeihilfenbeträge“), für 2025, 2026 und 2027
 * gleich (keine Valorisierung; mit dem Budgetbegleitgesetz 2027-2028 auch 2028
 * ausgesetzt, USP „Budgetbegleitgesetz 2027-2028“):
 * - Grundbetrag je Kind/Monat: ab Geburt 138,40 €, ab 3 J. 148,00 €,
 *   ab 10 J. 171,80 €, ab 19 J. 200,40 €
 * - Geschwisterstaffel für jedes Kind: 2 Kinder +8,60, 3 +21,10, 4 +32,10,
 *   5 +38,90, 6 +43,40, ab 7 +63,10 €
 * - erhebliche Behinderung +189,20 €; Kinderabsetzbetrag 70,90 €/Kind/Monat
 * - Schulstartgeld 121,40 € im August (Kalenderjahr, in dem das Kind 6 bis
 *   15 wird); Mehrkindzuschlag 24,40 €/Monat ab dem 3. Kind bei
 *   Familieneinkommen bis 55.000 € (Antrag in der Arbeitnehmerveranlagung)
 * - Anspruch bis 24 (erheblich behindert bis 25); Zuverdienstgrenze des
 *   Kindes ab dem Jahr des 20. Geburtstags 17.212 € (2026 und 2027)
 * - Auszahlung monatlich spätestens am 8.; fällt er auf ein Wochenende oder
 *   einen Feiertag, am letzten Werktag davor (stimmt mit den veröffentlichten
 *   Terminen 2027 überein, siehe `auszahlungstermineFBH`)
 */

export const FBH_AT = {
  grund: [
    { ab: 0, betrag: 138.4 },
    { ab: 3, betrag: 148.0 },
    { ab: 10, betrag: 171.8 },
    { ab: 19, betrag: 200.4 },
  ],
  geschwister: [0, 0, 8.6, 21.1, 32.1, 38.9, 43.4, 63.1] as number[],
  behinderung: 189.2,
  kinderabsetzbetrag: 70.9,
  schulstartgeld: 121.4,
  mehrkindzuschlag: 24.4,
  mehrkindEinkommensgrenze: 55_000,
  altersgrenze: 24,
  altersgrenzeBehindert: 25,
  zuverdienstgrenze: 17_212,
  quelle: "https://www.bundeskanzleramt.gv.at/agenda/familie/familienbeihilfe/basisinformation-zur-familienbeihilfe/familienbeihilfenbetraege.html",
} as const;

/** Gesetzliche Feiertage in Österreich, die auf den 1.–8. eines Monats fallen können. */
function feiertageAT(jahr: number): Set<string> {
  // Ostersonntag nach der Gaußschen Osterformel (Lichtenberg).
  const k = Math.floor(jahr / 100);
  const m = 15 + Math.floor((3 * k + 3) / 4) - Math.floor((8 * k + 13) / 25);
  const s = 2 - Math.floor((3 * k + 3) / 4);
  const a = jahr % 19;
  const d = (19 * a + m) % 30;
  const r = Math.floor((d + Math.floor(a / 11)) / 29);
  const og = 21 + d - r;
  const sz = 7 - ((jahr + Math.floor(jahr / 4) + s) % 7);
  const oe = 7 - ((og - sz) % 7);
  const ostern = Date.UTC(jahr, 2, og + oe);
  const plus = (tage: number) => new Date(ostern + tage * 86_400_000).toISOString().slice(0, 10);
  return new Set([
    `${jahr}-01-01`, `${jahr}-01-06`, `${jahr}-05-01`, `${jahr}-08-15`, `${jahr}-10-26`, `${jahr}-11-01`,
    `${jahr}-12-08`, `${jahr}-12-25`, `${jahr}-12-26`, plus(1), plus(39), plus(50), plus(60),
  ]);
}

/** Späteste Auszahlungstage der Familienbeihilfe je Monat (ISO-Datum). */
export function auszahlungstermineFBH(jahr: number): string[] {
  const frei = feiertageAT(jahr);
  return Array.from({ length: 12 }, (_, monat) => {
    const t = new Date(Date.UTC(jahr, monat, 8));
    while (t.getUTCDay() === 0 || t.getUTCDay() === 6 || frei.has(t.toISOString().slice(0, 10))) t.setUTCDate(t.getUTCDate() - 1);
    return t.toISOString().slice(0, 10);
  });
}

export interface KindAT {
  /** Alter in vollendeten Jahren. */
  alter: number;
  behindert?: boolean;
  /** Ab 18: in Ausbildung (sonst kein Anspruch). */
  inAusbildung?: boolean;
}

export interface KindErgebnis {
  index: number;
  alter: number;
  anspruch: boolean;
  grund: number;
  geschwister: number;
  behinderung: number;
  kab: number;
  monat: number;
  schulstartgeld: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function grundbetrag(alter: number): number {
  let b = 0;
  for (const s of FBH_AT.grund) if (alter >= s.ab) b = s.betrag;
  return b;
}

export function geschwisterZuschlag(anzahl: number): number {
  if (anzahl <= 1) return 0;
  return FBH_AT.geschwister[Math.min(anzahl, 7)];
}

export function hatAnspruch(k: KindAT): boolean {
  const grenze = k.behindert ? FBH_AT.altersgrenzeBehindert : FBH_AT.altersgrenze;
  if (k.alter < 0 || k.alter >= grenze) return false;
  if (k.alter >= 18 && !k.inAusbildung && !k.behindert) return false;
  return true;
}

export function familienbeihilfeAT(kinder: KindAT[], opts: { mehrkindzuschlag?: boolean } = {}) {
  const berechtigt = kinder.filter(hatAnspruch).length;
  const zuschlag = geschwisterZuschlag(berechtigt);
  const proKind: KindErgebnis[] = kinder.map((k, i) => {
    const anspruch = hatAnspruch(k);
    const grund = anspruch ? grundbetrag(k.alter) : 0;
    const gs = anspruch ? zuschlag : 0;
    const beh = anspruch && k.behindert ? FBH_AT.behinderung : 0;
    const kab = anspruch ? FBH_AT.kinderabsetzbetrag : 0;
    // Schulstartgeld: Kalenderjahr, in dem das Kind 6 bis 15 wird (Näherung über das Alter im August)
    const ssg = anspruch && k.alter >= 6 && k.alter <= 15 ? FBH_AT.schulstartgeld : 0;
    return { index: i + 1, alter: k.alter, anspruch, grund, geschwister: gs, behinderung: beh, kab, monat: r2(grund + gs + beh + kab), schulstartgeld: ssg };
  });
  const monat = r2(proKind.reduce((s, k) => s + k.monat, 0));
  const fbhMonat = r2(proKind.reduce((s, k) => s + k.grund + k.geschwister + k.behinderung, 0));
  const kabMonat = r2(proKind.reduce((s, k) => s + k.kab, 0));
  const schulstart = r2(proKind.reduce((s, k) => s + k.schulstartgeld, 0));
  const mehrkindMonat = opts.mehrkindzuschlag && berechtigt >= 3 ? r2((berechtigt - 2) * FBH_AT.mehrkindzuschlag) : 0;
  return {
    berechtigt,
    geschwisterZuschlag: zuschlag,
    proKind,
    fbhMonat,
    kabMonat,
    monat,
    schulstartgeld: schulstart,
    mehrkindMonat,
    jahr: r2(monat * 12 + schulstart + mehrkindMonat * 12),
  };
}
