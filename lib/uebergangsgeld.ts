/**
 * Übergangsgeld der Rentenversicherung bei Reha (§§ 20, 21 SGB VI, §§ 65–67
 * SGB IX), Stand 18.12.2026, gegen den Gesetzestext geprüft:
 * - Berechnungsgrundlage: 80 % des Regelentgelts, höchstens das Netto-
 *   arbeitsentgelt (§ 66 Abs. 1 S. 1, Abs. 2 SGB IX)
 * - Regelentgelt: Monatsentgelt / 30 plus 1/360 der Einmalzahlungen der
 *   letzten 12 Monate (§ 67 Abs. 1 S. 3, 6), gekappt auf die BBG des
 *   Rehaträgers (§ 67 Abs. 4) — bei der DRV die BBG der Rentenversicherung
 * - Satz: 75 % mit Kind (§ 32 EStG) / Stiefkind im Haushalt / pflegendem
 *   Partner ohne Pflegeversicherungsanspruch, sonst 68 % (§ 66 Abs. 1 S. 3)
 * - Beiträge zur KV/PV/RV/ALV trägt der Rehaträger (§ 251 SGB V, § 170 SGB VI):
 *   das Übergangsgeld wird ohne Abzüge ausgezahlt; steuerfrei mit
 *   Progressionsvorbehalt (§ 3 Nr. 1 c, § 32b EStG).
 */
import { calculateNetto, BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF, type Steuerjahr } from "@/lib/taxCalculator";

export const UEG = {
  basisQuote: 0.8,
  satzMitKind: 0.75,
  satzOhneKind: 0.68,
  bbgRvJahr: { 2026: BBG_2026.rvAlvJahr, 2027: SV_RECHENGROESSEN_2027_ENTWURF.rvAlvBbgJahr } as Record<Steuerjahr, number>,
} as const;

export function regelentgeltMaxTag(jahr: Steuerjahr): number {
  return UEG.bbgRvJahr[jahr] / 360;
}

export interface UeberganggeldEingabe {
  bruttoMonat: number;
  /** Nettomonatslohn; ohne Angabe aus dem Brutto mit der Lohnsteuer-Engine. */
  nettoMonat?: number;
  /** Einmalzahlungen der letzten 12 Monate (Weihnachts-, Urlaubsgeld …). */
  einmalzahlungenJahr?: number;
  /** 75 %-Satz (Kind, Stiefkind, pflegender Partner). */
  mitKind: boolean;
  jahr?: Steuerjahr;
  steuerklasse?: 1 | 2 | 3 | 4 | 5 | 6;
  kirche?: boolean;
}

export interface UeberganggeldErgebnis {
  nettoMonat: number;
  regelentgeltTag: number;
  gekappt: boolean;
  achtzigProzent: number;
  nettoTag: number;
  berechnungsgrundlage: number;
  nettoGrenzeGreift: boolean;
  satz: number;
  tag: number;
  monat: number;
  /** Anteil am bisherigen Nettolohn. */
  quoteNetto: number;
}

const r2 = (x: number) => Math.round(x * 100) / 100;

export function uebergangsgeld(e: UeberganggeldEingabe): UeberganggeldErgebnis {
  const jahr: Steuerjahr = e.jahr ?? 2027;
  const brutto = Math.max(0, e.bruttoMonat);
  const sk = e.steuerklasse ?? 1;
  const nettoMonat =
    e.nettoMonat ??
    (brutto > 0
      ? calculateNetto({
          bruttoMonat: brutto,
          jahr,
          steuerklasse: sk,
          verheiratet: sk === 3 || sk === 4 || sk === 5,
          kinderlosUeber23: !e.mitKind && sk !== 2,
          kirche: e.kirche ?? false,
          kinderfreibetraege: e.mitKind ? 1 : 0,
        }).nettoMonat
      : 0);

  const reOhne = brutto / 30;
  const reMit = reOhne + Math.max(0, e.einmalzahlungenJahr ?? 0) / 360;
  const max = regelentgeltMaxTag(jahr);
  const regelentgeltTag = Math.min(reMit, max);
  // § 66 Abs. 2: Netto im Verhältnis des Hinzurechnungsbetrags erhöht.
  const nettoTag = reOhne > 0 ? (nettoMonat / 30) * (reMit / reOhne) : 0;
  const achtzig = regelentgeltTag * UEG.basisQuote;
  const bg = Math.min(achtzig, nettoTag);
  const satz = e.mitKind ? UEG.satzMitKind : UEG.satzOhneKind;
  const tag = r2(bg * satz);

  return {
    nettoMonat: r2(nettoMonat),
    regelentgeltTag: r2(regelentgeltTag),
    gekappt: reMit > max,
    achtzigProzent: r2(achtzig),
    nettoTag: r2(nettoTag),
    berechnungsgrundlage: r2(bg),
    nettoGrenzeGreift: nettoTag < achtzig,
    satz,
    tag,
    monat: r2(tag * 30),
    quoteNetto: nettoMonat > 0 ? (tag * 30) / nettoMonat : 0,
  };
}
