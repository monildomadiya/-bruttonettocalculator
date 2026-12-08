/**
 * Gemeinsame Auswertungen für die Feiertags- und Brückentagsseiten je
 * Bundesland.
 *
 * Alle Zahlen stammen aus `lib/feiertage.ts` — hier wird nichts eingetippt,
 * sondern nur gezählt, gruppiert und für die Seitentexte aufbereitet. Zwei
 * Datenmodule mussten dafür zusammenfinden:
 *  - `data/bundeslaender.ts` liefert den URL-Slug und den Kontexttext,
 *  - `lib/feiertage.ts` liefert den Ländercode und die Feiertagsregeln.
 * Verbunden werden sie über den Namen, der in beiden Modulen identisch ist;
 * `LAND_ZU_SLUG` prüft das beim Modulstart, damit ein Tippfehler sofort
 * auffällt und nicht still eine Seite ohne Daten erzeugt.
 */
import { BUNDESLAENDER, type Bundesland } from "@/data/bundeslaender";
import {
  LAENDER,
  WT_LANG,
  arbeitstage,
  datum,
  feiertage,
  fmt,
  tag,
  istWochenende,
  wochentag,
  type Feiertag,
  type Land,
} from "@/lib/feiertage";

/** Das Jahr, auf das dieser Seitencluster zielt. */
export const FEIERTAGE_JAHR = 2027;

export interface LandSeite {
  code: Land;
  /** Bundesland aus data/bundeslaender.ts — Slug, Präpositionalform, Kontext. */
  bl: Bundesland;
}

/** Ländercode ↔ Bundesland, über den gemeinsamen Namen verbunden. */
export const LAND_SEITEN: LandSeite[] = LAENDER.map(({ code, name }) => {
  const bl = BUNDESLAENDER.find((b) => b.name === name);
  if (!bl) {
    throw new Error(
      `feiertageSeiten: kein Bundesland zu "${name}" in data/bundeslaender.ts — Namen müssen in beiden Modulen gleich sein.`,
    );
  }
  return { code, bl };
});

export function landSeiteBySlug(slug: string): LandSeite | undefined {
  return LAND_SEITEN.find((l) => l.bl.slug === slug);
}

export interface FeiertagZeile extends Feiertag {
  wochentagName: string;
  datum: string;
  wochenende: boolean;
}

export interface LandStatistik {
  /** Alle Feiertage des Landes, auch die nur regional geltenden. */
  zeilen: FeiertagZeile[];
  /** Ohne die nur regional geltenden — das ist die Zahl, die zählt. */
  anzahl: number;
  /** Davon auf Samstag oder Sonntag, also faktisch verschenkt. */
  amWochenende: number;
  /** Feiertage, die unter der Woche liegen und damit wirklich freigeben. */
  unterDerWoche: number;
  /** Nur in diesem Land (oder wenigen) geltende Feiertage, nach Namen. */
  landesspezifisch: string[];
  /** Nur in Teilen des Landes geltende Feiertage, nach Namen. */
  nurRegional: string[];
  arbeitstage: number;
}

/** Feiertage, die in allen 16 Ländern gelten. */
export const BUNDESWEITE_FEIERTAGE = [
  "Neujahr",
  "Karfreitag",
  "Ostermontag",
  "Tag der Arbeit",
  "Christi Himmelfahrt",
  "Pfingstmontag",
  "Tag der Deutschen Einheit",
  "1. Weihnachtstag",
  "2. Weihnachtstag",
];

export function statistik(land: Land, jahr = FEIERTAGE_JAHR): LandStatistik {
  const alle = feiertage(jahr, land, true);
  const zeilen: FeiertagZeile[] = alle.map((f) => ({
    ...f,
    wochentagName: WT_LANG[wochentag(f.t)],
    datum: fmt(f.t),
    wochenende: istWochenende(f.t),
  }));
  const voll = zeilen.filter((z) => !z.regional);
  return {
    zeilen,
    anzahl: voll.length,
    amWochenende: voll.filter((z) => z.wochenende).length,
    unterDerWoche: voll.filter((z) => !z.wochenende).length,
    landesspezifisch: voll.filter((z) => !BUNDESWEITE_FEIERTAGE.includes(z.name)).map((z) => z.name),
    nurRegional: zeilen.filter((z) => z.regional).map((z) => z.name),
    arbeitstage: arbeitstage(jahr, land),
  };
}

/** Alle 16 Länder mit ihrer Statistik, für die Vergleichstabelle auf dem Hub. */
export function alleStatistiken(jahr = FEIERTAGE_JAHR) {
  return LAND_SEITEN.map((l) => ({ ...l, s: statistik(l.code, jahr) })).sort(
    (a, b) => b.s.unterDerWoche - a.s.unterDerWoche || a.bl.name.localeCompare(b.bl.name, "de"),
  );
}

/**
 * Einordnung eines Landes im Bundesvergleich — liefert den Satz, der jede
 * Landesseite von den anderen 15 unterscheidet (gegen Thin Content und gegen
 * doppelte Meta-Descriptions).
 */
export function einordnung(land: Land, jahr = FEIERTAGE_JAHR) {
  const alle = alleStatistiken(jahr);
  const eigen = alle.find((a) => a.code === land);
  if (!eigen) throw new Error(`feiertageSeiten: unbekannter Ländercode ${land}`);
  const werte = alle.map((a) => a.s.unterDerWoche);
  const max = Math.max(...werte);
  const min = Math.min(...werte);
  const besser = alle.filter((a) => a.s.unterDerWoche > eigen.s.unterDerWoche).length;
  return {
    platz: besser + 1,
    max,
    min,
    /** Länder mit genau derselben Zahl nutzbarer Feiertage. */
    gleichauf: alle.filter((a) => a.s.unterDerWoche === eigen.s.unterDerWoche && a.code !== land).map((a) => a.bl.name),
    spitze: alle.filter((a) => a.s.unterDerWoche === max).map((a) => a.bl.name),
    schluss: alle.filter((a) => a.s.unterDerWoche === min).map((a) => a.bl.name),
  };
}

/** Feiertage eines Landes je Monat — für die Monatsübersicht. */
export function nachMonat(land: Land, jahr = FEIERTAGE_JAHR) {
  const MONATE = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember",
  ];
  const s = statistik(land, jahr);
  return MONATE.map((name, i) => ({
    name,
    nummer: i + 1,
    zeilen: s.zeilen.filter((z) => new Date(z.t * 86400000).getUTCMonth() === i),
  }));
}

/** Arbeitstage je Monat (Mo–Fr ohne gesetzliche Feiertage des Landes). */
export function arbeitstageProMonat(land: Land, jahr = FEIERTAGE_JAHR) {
  const MONATE = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember",
  ];
  const frei = new Set(feiertage(jahr, land).map((f) => f.t));
  return MONATE.map((name, i) => {
    const tage = new Date(Date.UTC(jahr, i + 1, 0)).getUTCDate();
    let arbeits = 0;
    let feiertageImMonat = 0;
    for (let d = 1; d <= tage; d++) {
      const t = Date.UTC(jahr, i, d) / 86400000;
      if (istWochenende(t)) continue;
      if (frei.has(t)) {
        feiertageImMonat++;
        continue;
      }
      arbeits++;
    }
    return { name, nummer: i + 1, tage, arbeitstage: arbeits, feiertage: feiertageImMonat };
  });
}

export interface Kalenderwoche {
  nummer: number;
  montag: number;
  sonntag: number;
}

/**
 * Die ISO-8601-Kalenderwochen eines Jahres: Woche 1 ist die Woche, die den
 * ersten Donnerstag des Jahres enthält; jede Woche beginnt am Montag. Je nach
 * Jahr hat ein Jahr 52 oder 53 Wochen.
 */
export function kalenderwochen(jahr: number): Kalenderwoche[] {
  const vierterJanuar = tag(jahr, 1, 4); // liegt immer in KW 1
  const versatz = (wochentag(vierterJanuar) + 6) % 7; // Mo = 0
  let montag = vierterJanuar - versatz;
  const out: Kalenderwoche[] = [];
  for (let n = 1; n <= 53; n++) {
    // Eine Woche gehört zum Jahr, wenn ihr Donnerstag im Jahr liegt.
    const donnerstag = montag + 3;
    if (datum(donnerstag).getUTCFullYear() !== jahr) break;
    out.push({ nummer: n, montag, sonntag: montag + 6 });
    montag += 7;
  }
  return out;
}
