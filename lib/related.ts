import { calculatorGroups, regionalGroups, type NavLink } from "@/lib/navigation";

/**
 * "Ähnliche Rechner & Tools": welche sechs Links unter einer Seite stehen.
 *
 * Bis Dezember 2026 zeigte der Block auf jeder Seite einer Menügruppe dieselben
 * ersten Geschwister und füllte zwei Plätze fest mit PKV und bAV. 414 Seiten
 * verlinkten so nur 46 Ziele; Pfändungstabelle, Mutterschutz oder
 * Kündigungsfrist bekamen fast keinen Link.
 *
 * Jetzt gehört jeder Rechner zu einem Themenkreis (THEMEN). Der Block nimmt die
 * Nachbarn, die im Kreis nach der aktuellen Seite kommen, und beginnt am Ende
 * wieder vorn. So bekommt jedes Mitglied Links von seinen Vorgängern. Zwei
 * Plätze gehen an `auch`: der naheliegende nächste Schritt außerhalb des
 * Themas, darunter die Rechner mit hohem Werbewert (PKV, bAV, Riester,
 * Firmenwagen, Rente), aber nur dort, wo sie zum Thema passen.
 *
 * Seiten mit vielen Varianten (Beträge, Kassen, Bundesländer, Artikel) ziehen
 * aus einem Vorrat (VORRAT). Welcher Ausschnitt, bestimmt der Pfad: gleiche
 * Seite, gleiche Links, aber von Seite zu Seite andere.
 *
 * Bezeichnungen stehen in lib/navigation.ts. `npm run test:related` prüft, dass
 * jeder Rechner einem Thema angehört und genug Links bekommt.
 */

export interface RelatedLink {
  href: string;
  label: string;
  desc?: string;
}

interface Thema {
  /** Reihenfolge zählt: Nachbarn verlinken sich gegenseitig. */
  kreis: string[];
  /** Nächster Schritt außerhalb des Themas, zwei davon je Seite. */
  auch: string[];
}

export const THEMEN: Record<string, Thema> = {
  netto: {
    kreis: [
      "/", "/gehaltsrechner", "/rechner/brutto-zu-netto", "/rechner/netto-zu-brutto", "/brutto-netto-gehaltstabelle",
      "/jahresgehalt-rechner", "/stundenlohn-rechner", "/gehaltserhoehung-rechner", "/lohnabrechnung-rechner",
      "/arbeitgeber-brutto-netto-rechner", "/durchschnittsgehalt-deutschland", "/brutto-netto-rechner-2026",
      "/brutto-netto-rechner-vergleich",
    ],
    auch: ["/steuerklassen", "/firmenwagenrechner", "/steuerrueckerstattung-rechner", "/bav-rechner", "/zusatzbeitrag-2027"],
  },
  steuerklasse: {
    kreis: ["/steuerklassen", "/welche-steuerklasse-bin-ich", "/steuerklassenwechsel-rechner", "/steuerklasse-4-mit-faktor", "/lohnsteuerrechner"],
    auch: ["/elterngeld-rechner", "/steuerrueckerstattung-rechner", "/brutto-netto-gehaltstabelle", "/unterhaltsrechner"],
  },
  steuer: {
    kreis: [
      "/lohnsteuerrechner", "/einkommensteuer-rechner", "/einkommensteuer-rechner-2027", "/grenzsteuersatz-rechner",
      "/steuerrueckerstattung-rechner", "/pendlerpauschale-rechner", "/verpflegungsmehraufwand-rechner",
      "/steuerfreibetrag-2027", "/steuerfreibetrag-2026", "/brutto-netto-rechner-2027",
    ],
    auch: ["/steuerklassen", "/firmenwagenrechner", "/bonus-steuerrechner", "/riester-rechner"],
  },
  familienvermoegen: {
    kreis: ["/schenkungssteuer-rechner", "/erbschaftssteuer-rechner", "/elternunterhalt-rechner", "/pflegegeld-rechner", "/witwenrente-rechner"],
    auch: ["/grundsicherung-rechner", "/private-krankenversicherung-vs-gesetzlich", "/rentenrechner", "/einkommensteuer-rechner"],
  },
  abgaben: {
    kreis: [
      "/zusatzbeitrag-2027", "/brutto-netto-rechner-krankenkasse", "/private-krankenversicherung-vs-gesetzlich",
      "/sozialabgaben-rechner-2027", "/beitragsbemessungsgrenze-2027", "/beitragsbemessungsgrenze-2026",
    ],
    auch: ["/krankengeld-rechner", "/midijob-rechner", "/bav-rechner", "/lohnabrechnung-rechner"],
  },
  krank: {
    kreis: [
      "/lohnfortzahlung-rechner", "/krankengeld-rechner", "/kinderkrankengeld-rechner", "/uebergangsgeld-rechner",
      "/erwerbsminderungsrente-rechner", "/pflegegeld-rechner",
    ],
    auch: ["/arbeitslosengeld-rechner", "/private-krankenversicherung-vs-gesetzlich", "/teilrente-rechner", "/zusatzbeitrag-2027"],
  },
  kleinerLohn: {
    kreis: [
      "/mindestlohn", "/minijob-rechner", "/midijob-rechner", "/teilzeitrechner", "/werkstudent-rechner",
      "/ausbildung-brutto-netto-rechner", "/stundenlohn-rechner",
    ],
    auch: ["/kinderzuschlag-rechner", "/wohngeld-rechner", "/urlaubsanspruch-rechner", "/bafoeg-rechner", "/bafoeg-rueckzahlung-rechner"],
  },
  extras: {
    kreis: [
      "/weihnachtsgeld-rechner", "/urlaubsgeld-rechner", "/bonus-steuerrechner", "/gehaltserhoehung-rechner",
      "/ueberstunden-rechner", "/zuschlaege-rechner", "/abfindungsrechner",
    ],
    auch: ["/firmenwagenrechner", "/dienstrad-rechner", "/bav-rechner", "/grenzsteuersatz-rechner"],
  },
  dienstwagen: {
    kreis: ["/firmenwagenrechner", "/dienstrad-rechner", "/pendlerpauschale-rechner", "/verpflegungsmehraufwand-rechner", "/bav-rechner"],
    auch: ["/gehaltserhoehung-rechner", "/grenzsteuersatz-rechner", "/arbeitgeber-brutto-netto-rechner"],
  },
  jobende: {
    kreis: [
      "/kuendigungsfrist-rechner", "/urlaubsabgeltung-rechner", "/abfindungsrechner", "/arbeitslosengeld-rechner",
      "/kurzarbeitergeld-rechner",
    ],
    auch: ["/buergergeld-rechner", "/lohnfortzahlung-rechner", "/rentenabschlag-rechner", "/gehaltsrechner"],
  },
  familie: {
    kreis: [
      "/mutterschutz-rechner", "/elterngeld-rechner", "/kindergeld-rechner", "/kindergeld-auszahlungstermine-2027", "/kinderzuschlag-rechner",
      "/kinderkrankengeld-rechner", "/unterhaltsrechner",
    ],
    auch: ["/steuerklassenwechsel-rechner", "/wohngeld-rechner", "/teilzeitrechner", "/muetterrente-rechner"],
  },
  sozial: {
    kreis: [
      "/auszahlungstermine-2027", "/buergergeld-rechner", "/schonvermoegen-rechner", "/wohngeld-rechner", "/kinderzuschlag-rechner",
      "/grundsicherung-rechner", "/pfaendungstabelle", "/arbeitslosengeld-rechner",
    ],
    auch: ["/minijob-rechner", "/unterhaltsrechner", "/mindestlohn"],
  },
  studium: {
    kreis: ["/bafoeg-rechner", "/bafoeg-rueckzahlung-rechner", "/werkstudent-rechner", "/ausbildung-brutto-netto-rechner", "/kindergeld-rechner"],
    auch: ["/minijob-rechner", "/steuerrueckerstattung-rechner", "/wohngeld-rechner"],
  },
  rente: {
    kreis: [
      "/rentenrechner", "/rente-brutto-netto-rechner", "/rentenerhoehung-2027", "/rentenbesteuerung-rechner", "/rentenpunkte-rechner",
      "/renteneintrittsalter-rechner", "/rentenabschlag-rechner", "/altersteilzeit-rechner", "/teilrente-rechner",
      "/aktivrente-rechner", "/erwerbsminderungsrente-rechner", "/muetterrente-rechner", "/witwenrente-rechner",
    ],
    auch: ["/auszahlungstermine-2027", "/altersvorsorgedepot-rechner", "/bav-rechner", "/grundsicherung-rechner", "/riester-rechner"],
  },
  vorsorge: {
    kreis: ["/altersvorsorgedepot-rechner", "/riester-rechner", "/bav-rechner", "/rentenrechner", "/rentenpunkte-rechner"],
    auch: ["/private-krankenversicherung-vs-gesetzlich", "/grenzsteuersatz-rechner", "/rente-brutto-netto-rechner"],
  },
  oeffentlicherDienst: {
    kreis: [
      "/tvoed-rechner", "/tvoed-pflege-tabelle", "/tvoed-sue-tabelle", "/tv-l-rechner", "/jahressonderzahlung-rechner", "/brutto-netto-rechner-beamte",
      "/uebergangsgeld-beamte-rechner", "/uebergangsgebuehrnisse-rechner",
    ],
    auch: ["/private-krankenversicherung-vs-gesetzlich", "/teilzeitrechner", "/zuschlaege-rechner", "/altersteilzeit-rechner"],
  },
  kalender: {
    kreis: [
      "/feiertage-2027", "/brueckentage-rechner", "/urlaubsanspruch-rechner", "/arbeitstage-2027", "/kalenderwochen-2027",
      "/urlaubsabgeltung-rechner",
    ],
    auch: ["/zuschlaege-rechner", "/urlaubsgeld-rechner", "/ueberstunden-rechner", "/teilzeitrechner"],
  },

  /* ── Österreich und Schweiz: eigenes Recht, deshalb Links nur im eigenen Land ── */
  atGehalt: {
    kreis: [
      "/brutto-netto-rechner-oesterreich", "/netto-brutto-rechner-oesterreich", "/brutto-netto-rechner-oesterreich-2027",
      "/lohnsteuer-oesterreich", "/pendlerpauschale-rechner-oesterreich", "/teilzeit-rechner-oesterreich",
      "/mindestlohn-oesterreich", "/durchschnittsgehalt-oesterreich", "/lehrer-gehalt-oesterreich",
    ],
    auch: ["/familienbeihilfe-rechner-oesterreich", "/pension-brutto-netto-rechner-oesterreich", "/kinderbetreuungsgeld-rechner"],
  },
  atPensionFamilie: {
    kreis: [
      "/pension-brutto-netto-rechner-oesterreich", "/witwenpension-rechner-oesterreich", "/uebergangsgeld-rechner-oesterreich",
      "/erbschaftssteuer-rechner-oesterreich", "/schenkungssteuer-rechner-oesterreich", "/familienbeihilfe-rechner-oesterreich",
      "/kinderbetreuungsgeld-rechner",
    ],
    auch: ["/brutto-netto-rechner-oesterreich", "/teilzeit-rechner-oesterreich", "/lohnsteuer-oesterreich"],
  },
  schweiz: {
    kreis: ["/brutto-netto-rechner-schweiz", "/bvg-abzug-rechner", "/ahv-abzug-schweiz", "/13-monatslohn-rechner-schweiz"],
    auch: ["/brutto-netto-rechner-oesterreich", "/"],
  },

  /* ── Fremdsprachige Seiten ── */
  englisch: {
    kreis: ["/en/tax-calculator-germany", "/en/tax-classes-germany", "/en/average-salary-germany"],
    auch: [
      "/pl/kalkulator-brutto-netto-niemcy", "/ro/calculator-salariu-germania", "/tr/almanya-maas-hesaplama",
      "/uk/kalkuliator-zarplaty-nimechchyna",
    ],
  },
  polnisch: {
    kreis: ["/pl/kalkulator-brutto-netto-niemcy", "/en/tax-calculator-germany", "/en/tax-classes-germany", "/en/average-salary-germany"],
    auch: ["/ro/calculator-salariu-germania", "/uk/kalkuliator-zarplaty-nimechchyna", "/tr/almanya-maas-hesaplama"],
  },
};

/** Seiten mit Zielwert für den Block, die lib/navigation.ts nicht führt. */
const WEITERE: RelatedLink[] = [
  { href: "/brutto-netto-gehaltstabelle", label: "Brutto-Netto-Tabelle", desc: "Netto für alle Steuerklassen" },
  { href: "/en/tax-classes-germany", label: "German tax classes", desc: "Tax class I–VI explained" },
  { href: "/en/average-salary-germany", label: "Average salary in Germany", desc: "Gross and net" },
  { href: "/pl/kalkulator-brutto-netto-niemcy", label: "Kalkulator brutto netto Niemcy", desc: "Wynagrodzenie netto po polsku" },
];

const LINKS = new Map<string, RelatedLink>();
for (const l of [...calculatorGroups, ...regionalGroups].flatMap((g) => g.items as NavLink[])) {
  if (!LINKS.has(l.href)) LINKS.set(l.href, { href: l.href, label: l.label, desc: l.description });
}
for (const l of WEITERE) LINKS.set(l.href, l);

/** Alle Seiten, auf die der Block zeigen kann (für den Test). */
export const LINK_ZIELE: ReadonlySet<string> = new Set(LINKS.keys());

/** Vorrat je Gehaltshöhe: was Menschen mit diesem Monatsbrutto als Nächstes brauchen. */
const VORRAT = {
  niedrig: [
    "/mindestlohn", "/minijob-rechner", "/midijob-rechner", "/teilzeitrechner", "/wohngeld-rechner", "/kinderzuschlag-rechner",
    "/ausbildung-brutto-netto-rechner", "/werkstudent-rechner", "/stundenlohn-rechner", "/buergergeld-rechner", "/pfaendungstabelle",
    "/bafoeg-rechner",
  ],
  mittel: [
    "/steuerklassenwechsel-rechner", "/gehaltserhoehung-rechner", "/lohnabrechnung-rechner", "/steuerrueckerstattung-rechner",
    "/elterngeld-rechner", "/krankengeld-rechner", "/arbeitslosengeld-rechner", "/jahresgehalt-rechner", "/pendlerpauschale-rechner",
    "/weihnachtsgeld-rechner", "/kuendigungsfrist-rechner", "/mutterschutz-rechner", "/zuschlaege-rechner", "/bav-rechner",
    "/welche-steuerklasse-bin-ich", "/teilzeitrechner", "/firmenwagenrechner", "/rentenrechner",
  ],
  hoch: [
    "/private-krankenversicherung-vs-gesetzlich", "/firmenwagenrechner", "/beitragsbemessungsgrenze-2027", "/grenzsteuersatz-rechner",
    "/bav-rechner", "/steuerklasse-4-mit-faktor", "/sozialabgaben-rechner-2027", "/bonus-steuerrechner", "/altersvorsorgedepot-rechner",
    "/einkommensteuer-rechner-2027", "/dienstrad-rechner", "/abfindungsrechner", "/steuerrueckerstattung-rechner", "/gehaltserhoehung-rechner",
  ],
  branche: [
    "/durchschnittsgehalt-deutschland", "/gehaltserhoehung-rechner", "/zuschlaege-rechner", "/ueberstunden-rechner", "/mindestlohn",
    "/stundenlohn-rechner", "/weihnachtsgeld-rechner", "/teilzeitrechner", "/ausbildung-brutto-netto-rechner", "/kuendigungsfrist-rechner",
  ],
  bundesland: [
    "/feiertage-2027", "/arbeitstage-2027", "/brueckentage-rechner", "/tv-l-rechner", "/steuerklassen", "/lohnsteuerrechner",
    "/brutto-netto-rechner-krankenkasse", "/wohngeld-rechner", "/brutto-netto-rechner-beamte", "/gehaltsrechner",
  ],
  allgemein: [
    "/", "/gehaltsrechner", "/steuerklassen", "/zusatzbeitrag-2027", "/rentenrechner", "/elterngeld-rechner", "/firmenwagenrechner",
    "/arbeitslosengeld-rechner", "/steuerrueckerstattung-rechner", "/private-krankenversicherung-vs-gesetzlich",
  ],
} satisfies Record<string, string[]>;

/** Artikel: Stichwort im Pfad → Thema. Der erste Treffer gilt. */
const ARTIKEL_THEMA: [RegExp, string][] = [
  [/witwenrente/, "rente"],
  [/rente|rentenpunkte/, "rente"],
  [/altersvorsorge|vermoegenswirksame/, "vorsorge"],
  [/arbeitslosengeld/, "jobende"],
  [/elterngeld|kinderfreibetrag|kindergeld|alleinerziehend/, "familie"],
  [/firmenwagen/, "dienstwagen"],
  [/weihnachtsgeld|urlaubsgeld|gehaltserhoehung/, "extras"],
  [/krankengeld/, "krank"],
  [/mindestlohn|minijob|midijob/, "kleinerLohn"],
  [/pflegeversicherung|sozialabgaben/, "abgaben"],
  [/steuerklasse/, "steuerklasse"],
  [/steuer|werbungskosten|homeoffice|pendler|mieteinnahmen|soli/, "steuer"],
  [/brutto|netto|gehalt/, "netto"],
];

/** Stabile Zahl aus dem Pfad (FNV-1a), damit jede Seite einen anderen Ausschnitt zeigt. */
function streuung(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** `n` Einträge ab `start`, am Ende wieder von vorn. */
function reihum(liste: string[], start: number, n: number): string[] {
  return Array.from({ length: Math.min(n, liste.length) }, (_, i) => liste[(start + i) % liste.length]);
}

/** Monatsbrutto hinter einer Betragsseite; aus einem Wunsch-Netto grob hochgerechnet. */
function monatsbrutto(pfad: string): number | null {
  const m = pfad.match(/^\/rechner\/(\d+)-euro-(.+)$/);
  if (!m) return null;
  const betrag = Number(m[1]);
  if (m[2].startsWith("jahresgehalt")) return betrag / 12;
  if (m[2].startsWith("netto-in-brutto")) return betrag / 0.65;
  return betrag;
}

function ausThema(id: string, pfad: string, count: number): string[] {
  const { kreis, auch } = THEMEN[id];
  const stelle = kreis.indexOf(pfad);
  const dreh = stelle >= 0 ? stelle : streuung(pfad);
  // Kleine Kreise (Schweiz, Englisch) füllen mit mehr als zwei Links von außen auf.
  const plaetze = Math.max(2, count - (kreis.length - (stelle >= 0 ? 1 : 0)));
  const nebenbei = reihum(auch.filter((h) => h !== pfad), dreh, plaetze);
  const nah = reihum(kreis, dreh + 1, kreis.length).filter((h) => h !== pfad && !nebenbei.includes(h));
  return [...nah.slice(0, count - nebenbei.length), ...nebenbei];
}

function ausVorrat(liste: string[], pfad: string, count: number, zuerst?: string): string[] {
  const rest = liste.filter((h) => h !== zuerst);
  // Schrittweite statt Fenster: sonst stehen auf vielen Seiten dieselben Nachbarn beisammen.
  const h = streuung(pfad);
  const gemischt = rest.map((href, i) => ({ href, r: streuung(`${h}:${i}`) })).sort((a, b) => a.r - b.r).map((x) => x.href);
  return [...(zuerst ? [zuerst] : []), ...gemischt].slice(0, count);
}

/** Thema eines Rechners: der erste Kreis, in dem er steht. */
export function themaVon(href: string): string | undefined {
  return Object.keys(THEMEN).find((id) => THEMEN[id].kreis.includes(href));
}

function auswahl(pfad: string, count: number): string[] {
  const thema = themaVon(pfad);
  if (thema) return ausThema(thema, pfad, count);

  const brutto = monatsbrutto(pfad);
  if (brutto !== null) {
    const zuerst = pfad.includes("jahresgehalt") ? "/jahresgehalt-rechner"
      : pfad.includes("netto-in-brutto") ? "/rechner/netto-zu-brutto"
        : pfad.includes("steuerklasse-1") ? "/steuerklassen"
          : pfad.includes("steuerklasse-") ? "/steuerklassenwechsel-rechner"
            : "/brutto-netto-gehaltstabelle";
    const liste = brutto <= 2300 ? VORRAT.niedrig : brutto < 4500 ? VORRAT.mittel : VORRAT.hoch;
    return ausVorrat(liste, pfad, count, zuerst);
  }
  if (pfad.startsWith("/krankenkasse/")) {
    return ausVorrat([...THEMEN.abgaben.kreis, ...THEMEN.krank.kreis, "/mutterschutz-rechner", "/midijob-rechner"], pfad, count, "/zusatzbeitrag-2027");
  }
  if (/^\/(tvoed|tvoed-sue|tvoed-pflege|tv-l)\//.test(pfad)) return ausThema("oeffentlicherDienst", pfad, count);
  if (pfad.startsWith("/feiertage-2027/") || pfad.startsWith("/brueckentage-rechner/")) return ausThema("kalender", pfad, count);
  if (pfad.startsWith("/brutto-netto-rechner/")) return ausVorrat(VORRAT.bundesland, pfad, count);
  if (pfad === "/brutto-netto" || pfad.startsWith("/brutto-netto/")) {
    return ausVorrat(VORRAT.branche, pfad, count, /pflege/.test(pfad) ? "/tvoed-pflege-tabelle" : /oeffentlicher-dienst/.test(pfad) ? "/tvoed-rechner" : undefined);
  }
  if (pfad.startsWith("/blog/")) {
    const treffer = ARTIKEL_THEMA.find(([re]) => re.test(pfad));
    if (treffer) return ausThema(treffer[1], pfad, count);
  }
  return ausVorrat(VORRAT.allgemein, pfad, count);
}

/** Links für den Block "Ähnliche Rechner & Tools" der Seite `pfad`. */
export function getRelatedCalculators(pfad: string, count = 6): RelatedLink[] {
  const hrefs = [...new Set(auswahl(pfad, count))].filter((h) => h !== pfad);
  return hrefs.map((h) => LINKS.get(h)).filter((l): l is RelatedLink => Boolean(l)).slice(0, count);
}
