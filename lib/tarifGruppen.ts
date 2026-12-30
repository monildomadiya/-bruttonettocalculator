/**
 * Seiten je Entgeltgruppe außerhalb der allgemeinen TVöD-Tabelle:
 *   /tv-l/<e13>, /tvoed-sue/<s8a>, /tvoed-pflege/<p8>
 *
 * Bewusst nur die Gruppen, nach denen einzeln gesucht wird; die übrigen stehen
 * in den Tabellen der Übersichtsseiten. Beträge kommen aus data/*, das Netto aus
 * der Engine — hier steht nur, was je Gruppe verschieden ist.
 */
import { TVL_2026, TVL_2027, TVL_2027_GUELTIG_AB, TVL_2027_GUELTIG_BIS, TVL_GUELTIG_BIS } from "@/data/tvl";
import { TVOED_SUE_2026, SUE_GUELTIG_AB } from "@/data/tvoedSue";
import { TVOED_P_2026, PFLEGEZULAGE, PFLEGE_GUELTIG_AB, pflegeJszProzent } from "@/data/tvoedPflege";
import { TVOED_VKA_2026, GUELTIG_BIS, JAHRESSONDERZAHLUNG_VKA_PROZENT, TARIFRUNDE_2027 } from "@/data/tvoed";
import { jszProzent } from "@/data/jahressonderzahlung";

export type TarifKey = "tvl" | "sue" | "pflege";

export interface TarifStufe {
  stufe: number;
  /** Tabellenentgelt, das den größten Teil von 2027 gilt. */
  brutto: number;
  /** TV-L: Entgelt für Januar und Februar 2027. */
  bruttoBisher?: number;
}

export interface TarifGruppenDaten {
  tarif: TarifKey;
  slug: string;
  /** "E 13", "S 8a", "P 8" */
  label: string;
  /** "TV-L E 13", "TVöD SuE S 8a", "TVöD Pflege P 8" */
  name: string;
  pfad: string;
  hub: { href: string; label: string };
  stufen: TarifStufe[];
  /** Wer in dieser Gruppe arbeitet — grobe Orientierung, keine Eingruppierung. */
  wer: string;
  gueltig: string;
  jsz: number;
  zulage?: { name: string; betrag: number; hinweis: string };
  /** Jahre in Stufe n bis zur nächsten Stufe. */
  laufzeit: number[];
  vergleich?: { name: string; href: string; stufen: (number | null)[] };
}

const PFADE: Record<TarifKey, string> = { tvl: "/tv-l", sue: "/tvoed-sue", pflege: "/tvoed-pflege" };
export const TARIF_HUB: Record<TarifKey, { href: string; label: string }> = {
  tvl: { href: "/tv-l-rechner", label: "TV-L-Rechner" },
  sue: { href: "/tvoed-sue-tabelle", label: "TVöD SuE Tabelle" },
  pflege: { href: "/tvoed-pflege-tabelle", label: "TVöD Pflege Tabelle" },
};

const WER: Record<TarifKey, Record<string, string>> = {
  tvl: {
    e5: "E 5 ist die Einstiegsgruppe nach einer abgeschlossenen Ausbildung von mindestens drei Jahren, zum Beispiel in Verwaltung, Werkstatt oder Labor.",
    e6: "In E 6 arbeiten Beschäftigte mit gründlichen und vielseitigen Fachkenntnissen, zum Beispiel in Sekretariaten und der Sachbearbeitung.",
    e8: "E 8 verlangt neben gründlichen und vielseitigen Fachkenntnissen mindestens zu einem Drittel selbstständige Leistungen.",
    e9a: "E 9a ist auch mit Berufsausbildung erreichbar. Verlangt werden gründliche und vielseitige Fachkenntnisse und mindestens zur Hälfte selbstständige Leistungen.",
    e9b: "E 9b ist die typische Einstiegsgruppe mit Bachelor oder Fachhochschulabschluss, zum Beispiel in Verwaltung, IT und Technik.",
    e10: "In E 10 arbeiten meist Beschäftigte mit Bachelor oder Fachhochschulabschluss und besonders verantwortungsvollen Aufgaben.",
    e11: "E 11 verlangt Aufgaben von besonderer Schwierigkeit und Bedeutung, meist auf Basis eines Bachelors oder Fachhochschulabschlusses.",
    e12: "E 12 steht für Aufgaben mit deutlich herausgehobener Verantwortung, zum Beispiel in Technik, IT und Verwaltung.",
    e13: "E 13 ist die Gruppe für Beschäftigte mit Master oder Universitätsdiplom, zum Beispiel wissenschaftliche Mitarbeiterinnen und Mitarbeiter und Promovierende an Hochschulen.",
    e14: "E 14 liegt über dem Einstieg mit Master. Verlangt werden wissenschaftliche Aufgaben von besonderer Schwierigkeit und Bedeutung.",
    e15: "E 15 ist die höchste reguläre Gruppe der Tabelle, zum Beispiel für die Leitung größerer Bereiche.",
  },
  sue: {
    s3: "In S 3 arbeiten Kinderpflegerinnen und Kinderpfleger.",
    s4: "S 4 gilt für Kinderpflegerinnen und Kinderpfleger mit schwierigen fachlichen Tätigkeiten.",
    s8a: "S 8a ist die Gruppe der Erzieherinnen und Erzieher mit staatlicher Anerkennung.",
    s8b: "S 8b gilt für Erzieherinnen und Erzieher mit besonders schwierigen fachlichen Tätigkeiten.",
    s9: "In S 9 arbeiten zum Beispiel Heilpädagoginnen und Heilpädagogen, Erzieher mit koordinierenden Aufgaben und Leitungen kleiner Kitas.",
    s11b: "S 11b ist die Grundgruppe für Sozialarbeit und Sozialpädagogik mit staatlicher Anerkennung.",
    s12: "S 12 gilt für Sozialarbeit und Sozialpädagogik mit schwierigen Tätigkeiten.",
    s15: "In S 15 sind zum Beispiel Leitungen von Kitas ab 70 Plätzen eingruppiert. Es zählt die Durchschnittsbelegung.",
  },
  pflege: {
    p5: "In P 5 arbeiten Pflegehelferinnen und Pflegehelfer.",
    p6: "P 6 gilt für Pflegehelferinnen und Pflegehelfer mit mindestens einjähriger Ausbildung.",
    p7: "P 7 ist die Grundgruppe für Pflegefachkräfte mit dreijähriger Ausbildung.",
    p8: "P 8 gilt für Pflegefachkräfte mit besonders schwierigen Tätigkeiten.",
    p9: "P 9 gilt für Pflegefachkräfte mit abgeschlossener Fachweiterbildung und passender Tätigkeit, zum Beispiel in der Intensivpflege.",
  },
};

export const tarifSlugs = (t: TarifKey) => Object.keys(WER[t]);
/** Pfad der Gruppenseite oder undefined, wenn die Gruppe keine eigene Seite hat. */
export const tarifPfad = (t: TarifKey, slug: string) => (slug in WER[t] ? `${PFADE[t]}/${slug}` : undefined);
export const ALLE_TARIF_PFADE = (Object.keys(WER) as TarifKey[]).flatMap((t) => tarifSlugs(t).map((s) => `${PFADE[t]}/${s}`));

const besetzt = (stufen: (number | null)[]) =>
  stufen.map((v, i) => ({ stufe: i + 1, brutto: v })).filter((s): s is TarifStufe => s.brutto !== null);

const VKA_GUELTIG = (ab: string) =>
  `Die Tabelle vom ${ab} gilt mindestens bis zum ${GUELTIG_BIS} und danach weiter, bis ein neuer Abschluss steht. Die Tarifrunde beginnt am ${TARIFRUNDE_2027[0].datum}.`;

export function tarifGruppe(tarif: TarifKey, slug: string): TarifGruppenDaten | undefined {
  const pfad = tarifPfad(tarif, slug);
  if (!pfad) return undefined;
  const basis = { tarif, slug, pfad, hub: TARIF_HUB[tarif], wer: WER[tarif][slug], laufzeit: [1, 2, 3, 4, 5] };

  if (tarif === "tvl") {
    const neu = TVL_2027.find((g) => g.slug === slug)!;
    const alt = TVL_2026.find((g) => g.slug === slug)!;
    const vka = TVOED_VKA_2026.find((g) => g.slug === slug);
    return {
      ...basis,
      label: neu.label,
      name: `TV-L ${neu.label}`,
      stufen: besetzt(neu.stufen).map((s) => ({ ...s, bruttoBisher: alt.stufen[s.stufe - 1]! })),
      gueltig: `Bis zum ${TVL_GUELTIG_BIS} gilt noch die Tabelle von 2026, ab ${TVL_2027_GUELTIG_AB} steigen alle Beträge um 2,0 %. Die neue Tabelle gilt bis zum ${TVL_2027_GUELTIG_BIS}.`,
      jsz: jszProzent("tvl", neu.eg),
      ...(vka ? { vergleich: { name: `TVöD ${vka.label} (Kommunen)`, href: `/tvoed/${slug}`, stufen: vka.stufen } } : {}),
    };
  }

  if (tarif === "sue") {
    const g = TVOED_SUE_2026.find((x) => x.slug === slug)!;
    const betrag = ({ s3: 130, s4: 130, s8a: 130, s8b: 130, s9: 130, s11b: 180, s12: 180 } as Record<string, number>)[slug];
    return {
      ...basis,
      label: g.label,
      name: `TVöD SuE ${g.label}`,
      stufen: besetzt(g.stufen),
      gueltig: VKA_GUELTIG(SUE_GUELTIG_AB),
      jsz: JAHRESSONDERZAHLUNG_VKA_PROZENT,
      ...(betrag
        ? {
            zulage: {
              name: "SuE-Zulage",
              betrag,
              hinweis: "Sie gilt für Vollzeit, in Teilzeit anteilig, und lässt sich auf Antrag in bis zu zwei freie Tage im Jahr umwandeln.",
            },
          }
        : {}),
    };
  }

  const g = TVOED_P_2026.find((x) => x.slug === slug)!;
  return {
    ...basis,
    label: g.label,
    name: `TVöD Pflege ${g.label}`,
    stufen: besetzt(g.stufen),
    gueltig: VKA_GUELTIG(PFLEGE_GUELTIG_AB),
    jsz: pflegeJszProzent(g.nr),
    // P 7 und P 8: Stufe 3 erst nach drei Jahren in Stufe 2.
    laufzeit: g.nr === 7 || g.nr === 8 ? [0, 3, 3, 4, 5] : basis.laufzeit,
    zulage: {
      name: "Pflegezulage",
      betrag: PFLEGEZULAGE,
      hinweis: "Sie wird in Krankenhäusern und Pflegeeinrichtungen jeden Monat gezahlt, in Teilzeit anteilig.",
    },
  };
}
