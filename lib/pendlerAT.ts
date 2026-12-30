/**
 * Pendlerpauschale und Pendlereuro Österreich, Stand 30.12.2026 (die Beträge
 * sind 2026 und 2027 gleich, sie werden nicht an die Inflation angepasst):
 * - Beträge § 16 Abs. 1 Z 6 EStG (jusline) — in lib/oesterreich.ts
 * - Pendlereuro 6 € je km der einfachen Strecke (§ 33 Abs. 5 Z 4, seit 2026)
 * - Zumutbarkeit öffentlicher Verkehrsmittel (Pendlerverordnung § 2, BMF):
 *   bis 60 min immer zumutbar, über 120 min nie; dazwischen Höchstdauer
 *   60 min + 1 min je (aufgerundetem) km, max. 120 min. Unzumutbar auch,
 *   wenn auf mindestens der halben Strecke kein Verkehrsmittel fährt, und
 *   mit § 29b-StVO-Ausweis / Eintrag im Behindertenpass.
 * - Aliquotierung (BMF): ab 11 Fahrtagen im Monat voll, 8–10 zwei Drittel,
 *   4–7 ein Drittel; der Pendlereuro im gleichen Ausmaß.
 */
import { AT_WERTE, berechneBruttoNettoAT, pendlerpauschaleJahr, type JahrAT, type PendlerArt } from "@/lib/oesterreich";

export interface PendlerEingabe {
  km: number;
  /** Kürzeste Wegzeit mit Öffis, Wohnung bis Arbeitsbeginn (Minuten, eine Richtung). */
  oeffiMinuten: number;
  /** Auf mindestens der halben Strecke fährt kein Verkehrsmittel (oder nicht zur Arbeitszeit). */
  keineOeffis?: boolean;
  behinderung?: boolean;
  /** Fahrtage im Monat. */
  tage: number;
  bruttoMonat?: number;
  /** Kalenderjahr für Tarif und Absetzbeträge; Standard 2026. */
  jahr?: JahrAT;
}

export function hoechstdauer(km: number): number {
  return Math.min(120, 60 + Math.ceil(Math.max(0, km)));
}

export function zumutbarkeit(e: Pick<PendlerEingabe, "km" | "oeffiMinuten" | "keineOeffis" | "behinderung">) {
  if (e.behinderung) return { zumutbar: false, grund: "Behindertenpass bzw. Ausweis nach § 29b StVO" };
  if (e.keineOeffis) return { zumutbar: false, grund: "kein Öffi auf mindestens der halben Strecke" };
  const max = hoechstdauer(e.km);
  if (e.oeffiMinuten <= 60) return { zumutbar: true, grund: "Wegzeit bis 60 Minuten" };
  if (e.oeffiMinuten > 120) return { zumutbar: false, grund: "Wegzeit über 120 Minuten" };
  return e.oeffiMinuten <= max
    ? { zumutbar: true, grund: `Wegzeit nicht über ${max} Minuten (60 + 1 je km)` }
    : { zumutbar: false, grund: `Wegzeit über ${max} Minuten (60 + 1 je km)` };
}

export function aliquotFaktor(tage: number): number {
  if (tage >= 11) return 1;
  if (tage >= 8) return 2 / 3;
  if (tage >= 4) return 1 / 3;
  return 0;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function pendlerAT(e: PendlerEingabe) {
  const km = Math.max(0, Math.ceil(e.km));
  const z = zumutbarkeit({ ...e, km });
  let art: PendlerArt = z.zumutbar ? "klein" : "gross";
  if (pendlerpauschaleJahr(art, km) === 0) art = "keine";
  const faktor = aliquotFaktor(e.tage);
  const ppJahr = r2(pendlerpauschaleJahr(art, km) * faktor);
  const jahr = e.jahr ?? 2026;
  const euroJahr = art === "keine" ? 0 : r2(AT_WERTE[jahr].pendlereuroProKm * km * faktor);

  let ersparnisJahr: number | null = null;
  let nettoMonatOhne = 0;
  let nettoMonatMit = 0;
  if (e.bruttoMonat && e.bruttoMonat > 0) {
    const basis = {
      bruttoMonat: e.bruttoMonat,
      gehaelter: 14 as const,
      bundesland: "wien" as const,
      kinderUnter18: 0,
      kinderAb18: 0,
      familienbonusVoll: false,
      avab: false,
      pendlerKm: km,
      jahr,
    };
    const ohne = berechneBruttoNettoAT({ ...basis, pendler: "keine" });
    const mit = berechneBruttoNettoAT({ ...basis, pendler: art, pendlerFaktor: faktor });
    ersparnisJahr = r2(mit.jahr.netto - ohne.jahr.netto);
    nettoMonatOhne = ohne.laufend.netto;
    nettoMonatMit = mit.laufend.netto;
  }
  return {
    km,
    zumutbar: z.zumutbar,
    grund: z.grund,
    hoechstdauer: hoechstdauer(km),
    art,
    faktor,
    ppJahr,
    ppMonat: r2(ppJahr / 12),
    euroJahr,
    ersparnisJahr,
    nettoMonatOhne,
    nettoMonatMit,
  };
}
