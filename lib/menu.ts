import {
  Baby, Briefcase, CalendarDays, Coins, Gift, Globe, HandCoins, HeartPulse, Landmark, LayoutList, Map as MapIcon,
  Mountain, PiggyBank, Receipt, Users, BarChart3, Calculator,
} from "lucide-react";
import { calculatorGroups, regionalGroups, type NavLink } from "@/lib/navigation";

/**
 * Menüstruktur für Kopfzeile, Handy-Menü und Footer.
 *
 * Bezeichnungen und Beschreibungen stehen nur in lib/navigation.ts; hier steht,
 * in welcher Kategorie und Reihenfolge ein Rechner erscheint. Die ersten fünf
 * Einträge jeder Kategorie sind im Footer sofort sichtbar, also gehören die
 * meistgesuchten nach vorn. `calculatorGroups` bleibt davon getrennt, weil es
 * llms.txt steuert; die Blöcke "Ähnliche Rechner" kommen aus lib/related.ts.
 *
 * Ein neuer Rechner, der hier fehlt, landet unter "Weitere Rechner";
 * `npm run test:menu` meldet ihn.
 */
export interface MenuLink extends NavLink {
  /** Linktext im Footer, wenn er mehr sagen muss als der Name im Menü. */
  footerLabel?: string;
  /** Sprache der Zielseite, falls nicht Deutsch. */
  hrefLang?: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  icon: NavLink["icon"];
  items: MenuLink[];
}

/** Seiten, die im Menü stehen, aber kein Rechner aus lib/navigation.ts sind. */
const EXTRA_LINKS: NavLink[] = [
  { href: "/brutto-netto-gehaltstabelle", label: "Brutto-Netto-Tabelle", icon: LayoutList, description: "Netto für alle Steuerklassen" },
  { href: "/brutto-netto", label: "Gehalt nach Branche", icon: BarChart3, description: "Durchschnitt brutto & netto" },
  { href: "/brutto-netto-rechner/bayern", label: "Rechner Bayern", icon: MapIcon, description: "Mit 8 % Kirchensteuer" },
  { href: "/brutto-netto-rechner/nordrhein-westfalen", label: "Rechner NRW", icon: MapIcon, description: "Mit 9 % Kirchensteuer" },
  { href: "/en/tax-classes-germany", label: "German tax classes", icon: LayoutList, description: "Tax class I–VI explained" },
  { href: "/en/average-salary-germany", label: "Average salary Germany", icon: BarChart3, description: "Gross and net" },
  { href: "/pl/kalkulator-brutto-netto-niemcy", label: "Kalkulator brutto netto Niemcy", icon: Calculator, description: "Wynagrodzenie netto po polsku" },
];

const FOOTER_LABEL: Record<string, string> = {
  "/brutto-netto-rechner-2026": "Brutto Netto Rechner 2026",
  "/brutto-netto-rechner-2027": "Steuerreform-Rechner 2027",
  "/bav-rechner": "bAV-Rechner (Entgeltumwandlung)",
  "/dienstrad-rechner": "Dienstrad-Rechner (Jobrad)",
  "/private-krankenversicherung-vs-gesetzlich": "PKV vs GKV Vergleich",
  "/brueckentage-rechner": "Brückentage-Rechner 2027",
  "/muetterrente-rechner": "Mütterrente-Rechner 2027",
  "/uebergangsgebuehrnisse-rechner": "Übergangsgebührnisse-Rechner",
  "/kinderbetreuungsgeld-rechner": "Kinderbetreuungsgeld-Rechner (AT)",
  "/schenkungssteuer-rechner-oesterreich": "Schenkungssteuer Österreich",
  "/erbschaftssteuer-rechner-oesterreich": "Erbschaftssteuer Österreich",
  "/ahv-abzug-schweiz": "AHV-Abzug Schweiz",
  "/13-monatslohn-rechner-schweiz": "13. Monatslohn Rechner Schweiz",
  "/pl/kalkulator-brutto-netto-niemcy": "Kalkulator (PL)",
  "/ro/calculator-salariu-germania": "Calculator salariu (RO)",
  "/tr/almanya-maas-hesaplama": "Maaş hesaplama (TR)",
  "/uk/kalkuliator-zarplaty-nimechchyna": "Калькулятор зарплати (UA)",
};

const KATEGORIEN: { id: string; label: string; icon: NavLink["icon"]; hrefs: string[] }[] = [
  {
    id: "gehalt", label: "Gehalt & Netto", icon: Coins,
    hrefs: [
      "/", "/gehaltsrechner", "/rechner/netto-zu-brutto", "/brutto-netto-gehaltstabelle", "/lohnabrechnung-rechner",
      "/arbeitgeber-brutto-netto-rechner", "/rechner/brutto-zu-netto", "/jahresgehalt-rechner", "/stundenlohn-rechner",
      "/gehaltserhoehung-rechner", "/brutto-netto-rechner-2026", "/durchschnittsgehalt-deutschland", "/brutto-netto",
      "/brutto-netto-rechner/bayern", "/brutto-netto-rechner/nordrhein-westfalen", "/brutto-netto-rechner-vergleich",
    ],
  },
  {
    id: "steuern", label: "Steuern", icon: Receipt,
    hrefs: [
      "/lohnsteuerrechner", "/steuerklassen", "/welche-steuerklasse-bin-ich", "/steuerklassenwechsel-rechner",
      "/brutto-netto-rechner-2027", "/einkommensteuer-rechner", "/einkommensteuer-rechner-2027",
      "/steuerrueckerstattung-rechner", "/steuerklasse-4-mit-faktor", "/grenzsteuersatz-rechner",
      "/steuerfreibetrag-2027", "/steuerfreibetrag-2026",
      "/pendlerpauschale-rechner", "/verpflegungsmehraufwand-rechner", "/schenkungssteuer-rechner", "/erbschaftssteuer-rechner",
    ],
  },
  {
    id: "krankenkasse", label: "Krankenkasse & Abgaben", icon: HeartPulse,
    hrefs: [
      "/zusatzbeitrag-2027", "/brutto-netto-rechner-krankenkasse", "/krankengeld-rechner",
      "/private-krankenversicherung-vs-gesetzlich", "/sozialabgaben-rechner-2027", "/beitragsbemessungsgrenze-2027",
      "/beitragsbemessungsgrenze-2026", "/lohnfortzahlung-rechner", "/pflegegeld-rechner", "/uebergangsgeld-rechner",
    ],
  },
  {
    id: "job", label: "Job & Arbeitszeit", icon: Briefcase,
    hrefs: [
      "/mindestlohn", "/minijob-rechner", "/midijob-rechner", "/teilzeitrechner", "/ausbildung-brutto-netto-rechner",
      "/werkstudent-rechner", "/ueberstunden-rechner", "/zuschlaege-rechner", "/kurzarbeitergeld-rechner",
      "/kuendigungsfrist-rechner",
    ],
  },
  {
    id: "extras", label: "Bonus & Extras", icon: Gift,
    hrefs: [
      "/weihnachtsgeld-rechner", "/urlaubsgeld-rechner", "/bonus-steuerrechner", "/abfindungsrechner",
      "/firmenwagenrechner", "/dienstrad-rechner",
    ],
  },
  {
    id: "familie", label: "Familie & Kinder", icon: Baby,
    hrefs: [
      "/kindergeld-rechner", "/kindergeld-auszahlungstermine-2027", "/elterngeld-rechner", "/mutterschutz-rechner", "/kinderzuschlag-rechner",
      "/unterhaltsrechner", "/kinderkrankengeld-rechner", "/elternunterhalt-rechner",
    ],
  },
  {
    id: "rente", label: "Rente & Vorsorge", icon: PiggyBank,
    hrefs: [
      "/rentenrechner", "/rente-brutto-netto-rechner", "/rentenerhoehung-2027", "/renteneintrittsalter-rechner", "/rentenpunkte-rechner",
      "/rentenabschlag-rechner", "/teilrente-rechner", "/altersteilzeit-rechner", "/rentenbesteuerung-rechner",
      "/aktivrente-rechner", "/erwerbsminderungsrente-rechner", "/muetterrente-rechner", "/witwenrente-rechner",
      "/altersvorsorgedepot-rechner", "/riester-rechner", "/bav-rechner",
    ],
  },
  {
    id: "sozial", label: "Sozialleistungen", icon: HandCoins,
    hrefs: [
      "/auszahlungstermine-2027", "/arbeitslosengeld-rechner", "/buergergeld-rechner", "/wohngeld-rechner", "/bafoeg-rechner",
      "/grundsicherung-rechner", "/schonvermoegen-rechner", "/bafoeg-rueckzahlung-rechner", "/pfaendungstabelle",
    ],
  },
  {
    id: "oeffentlicher-dienst", label: "Öffentlicher Dienst", icon: Landmark,
    hrefs: [
      "/tvoed-rechner", "/tv-l-rechner", "/tvoed-pflege-tabelle", "/tvoed-sue-tabelle", "/brutto-netto-rechner-beamte",
      "/jahressonderzahlung-rechner", "/uebergangsgeld-beamte-rechner", "/uebergangsgebuehrnisse-rechner",
    ],
  },
  {
    id: "kalender", label: "Urlaub & Kalender", icon: CalendarDays,
    hrefs: [
      "/feiertage-2027", "/brueckentage-rechner", "/arbeitstage-2027", "/kalenderwochen-2027",
      "/urlaubsanspruch-rechner", "/urlaubsabgeltung-rechner",
    ],
  },
  {
    id: "at-ch", label: "Österreich & Schweiz", icon: Mountain,
    hrefs: [
      "/brutto-netto-rechner-oesterreich", "/brutto-netto-rechner-schweiz", "/netto-brutto-rechner-oesterreich",
      "/brutto-netto-rechner-oesterreich-2027", "/pension-brutto-netto-rechner-oesterreich", "/lohnsteuer-oesterreich",
      "/kinderbetreuungsgeld-rechner", "/familienbeihilfe-rechner-oesterreich", "/pendlerpauschale-rechner-oesterreich",
      "/teilzeit-rechner-oesterreich", "/mindestlohn-oesterreich", "/durchschnittsgehalt-oesterreich",
      "/lehrer-gehalt-oesterreich", "/witwenpension-rechner-oesterreich", "/uebergangsgeld-rechner-oesterreich",
      "/schenkungssteuer-rechner-oesterreich", "/erbschaftssteuer-rechner-oesterreich", "/bvg-abzug-rechner",
      "/ahv-abzug-schweiz", "/13-monatslohn-rechner-schweiz",
    ],
  },
  {
    id: "sprachen", label: "Andere Sprachen", icon: Globe,
    hrefs: [
      "/en/tax-calculator-germany", "/pl/kalkulator-brutto-netto-niemcy", "/ro/calculator-salariu-germania",
      "/tr/almanya-maas-hesaplama", "/uk/kalkuliator-zarplaty-nimechchyna", "/en/tax-classes-germany",
      "/en/average-salary-germany", "/ro/clase-de-impozitare-germania", "/ro/salariu-minim-germania",
      "/tr/almanya-vergi-siniflari", "/tr/almanya-asgari-ucret", "/uk/podatky-nimechchyna",
      "/uk/minimalna-zarplata-nimechchyna",
    ],
  },
];

const alleLinks = new Map<string, NavLink>();
for (const l of [...calculatorGroups, ...regionalGroups].flatMap((g) => g.items).concat(EXTRA_LINKS)) {
  if (!alleLinks.has(l.href)) alleLinks.set(l.href, l);
}

function menuLink(l: NavLink): MenuLink {
  return { ...l, footerLabel: FOOTER_LABEL[l.href], hrefLang: l.href.match(/^\/(en|pl|ro|tr|uk)\//)?.[1] };
}

const eingeordnet = new Set(KATEGORIEN.flatMap((k) => k.hrefs));

/** Rechner aus lib/navigation.ts, die oben noch keiner Kategorie zugeordnet sind. */
export const NICHT_EINGEORDNET: MenuLink[] = [...alleLinks.values()].filter((l) => !eingeordnet.has(l.href)).map(menuLink);

export const MENU_CATEGORIES: MenuCategory[] = [
  ...KATEGORIEN.map(({ hrefs, ...k }) => ({
    ...k,
    items: hrefs.map((h) => alleLinks.get(h)).filter((l): l is NavLink => Boolean(l)).map(menuLink),
  })),
  ...(NICHT_EINGEORDNET.length ? [{ id: "weitere", label: "Weitere Rechner", icon: Users, items: NICHT_EINGEORDNET }] : []),
];

export const MENU_TOOL_COUNT = MENU_CATEGORIES.reduce((n, k) => n + k.items.length, 0);

/** Unterseiten, deren Pfad nicht mit dem Pfad ihres Rechners beginnt. */
const PFAD_KATEGORIE: [string, string][] = [
  ["/krankenkasse/", "krankenkasse"],
  ["/tvoed/", "oeffentlicher-dienst"],
  ["/tvoed-sue/", "oeffentlicher-dienst"],
  ["/tvoed-pflege/", "oeffentlicher-dienst"],
  ["/tv-l/", "oeffentlicher-dienst"],
];

/** Kategorie der geöffneten Seite, damit das Menü dort aufklappt; undefined außerhalb der Rechner. */
export function menuCategoryFor(pathname: string): string | undefined {
  const exakt = MENU_CATEGORIES.find((k) => k.items.some((i) => i.href === pathname));
  if (exakt) return exakt.id;
  const pfad = PFAD_KATEGORIE.find(([p]) => pathname.startsWith(p));
  if (pfad) return pfad[1];
  return MENU_CATEGORIES.find((k) => k.items.some((i) => i.href !== "/" && pathname.startsWith(`${i.href}/`)))?.id;
}

/* ─────────────────────────── Suche ─────────────────────────── */

/** Begriffe, nach denen Leute suchen, die aber weder im Namen noch in der Beschreibung stehen. */
const SUCHBEGRIFFE: Record<string, string> = {
  "/": "gehalt lohn nettolohn nettogehalt",
  "/gehaltsrechner": "lohnrechner",
  "/steuerrueckerstattung-rechner": "steuererklärung",
  "/pendlerpauschale-rechner": "fahrtkosten kilometer",
  "/verpflegungsmehraufwand-rechner": "spesen reisekosten",
  "/zusatzbeitrag-2027": "krankenkassen tk aok barmer dak",
  "/private-krankenversicherung-vs-gesetzlich": "private krankenversicherung gesetzlich",
  "/ausbildung-brutto-netto-rechner": "ausbildung lehrling",
  "/bonus-steuerrechner": "prämie provision einmalzahlung",
  "/abfindungsrechner": "kündigung",
  "/dienstrad-rechner": "fahrrad e-bike leasing",
  "/firmenwagenrechner": "auto",
  "/elterngeld-rechner": "elternzeit",
  "/unterhaltsrechner": "kindesunterhalt",
  "/kindergeld-auszahlungstermine-2027": "auszahlungstermine kindergeldnummer wann kommt kindergeld",
  "/auszahlungstermine-2027": "wann kommt rente zahltag wohngeld alg auszahlung grundsicherungsgeld",
  "/renteneintrittsalter-rechner": "rente mit 63 67 ruhestand",
  "/rente-brutto-netto-rechner": "rentner",
  "/rentenerhoehung-2027": "rentenanpassung rentenwert mehr rente rentner",
  "/steuerfreibetrag-2027": "freibeträge pauschbetrag steuerfrei verdienen",
  "/witwenrente-rechner": "hinterbliebenenrente",
  "/arbeitslosengeld-rechner": "alg 1 arbeitslos",
  "/buergergeld-rechner": "hartz 4 grundsicherungsgeld alg 2",
  "/tvoed-rechner": "öffentlicher dienst",
  "/tvoed-pflege-tabelle": "pflegekraft krankenschwester krankenhaus altenpflege öffentlicher dienst",
  "/tvoed-sue-tabelle": "erzieher erzieherin kita sozialarbeit",
  "/bav-rechner": "betriebliche altersvorsorge",
};

/** "Bürgergeld" soll auch über "buergergeld" und "burgergeld" gefunden werden. */
function falten(s: string, umlaut: boolean): string {
  let t = s.toLowerCase();
  if (umlaut) t = t.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");
  return t
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export interface MenuSearchHit {
  item: MenuLink;
  category: string;
}

const suchindex = MENU_CATEGORIES.flatMap((k) =>
  k.items.map((item) => {
    const namen = [falten(item.label, true), falten(item.label, false)];
    const rest = `${item.description ?? ""} ${SUCHBEGRIFFE[item.href] ?? ""} ${k.label}`;
    return {
      hit: { item, category: k.label } satisfies MenuSearchHit,
      namen,
      // zusätzlich ohne Leerzeichen: "tvl" findet "TV-L", "bruttonetto" findet "Brutto Netto"
      text: [...namen, ...namen.map((n) => n.replace(/ /g, "")), falten(rest, true), falten(rest, false)].join(" "),
    };
  })
);

/** Alle Wörter müssen vorkommen; Treffer im Namen stehen vor Treffern in der Beschreibung. */
export function searchMenu(query: string, limit = 14): MenuSearchHit[] {
  const q = falten(query, true);
  if (!q) return [];
  const woerter = q.split(" ");
  const rang = (namen: string[]) =>
    namen.some((n) => n.startsWith(q)) ? 0
      : namen.some((n) => ` ${n}`.includes(` ${q}`)) ? 1
        : namen.some((n) => woerter.every((w) => n.includes(w))) ? 2
          : 3;
  return suchindex
    .filter((e) => woerter.every((w) => e.text.includes(w)))
    .map((e) => ({ hit: e.hit, r: rang(e.namen) }))
    .sort((a, b) => a.r - b.r)
    .slice(0, limit)
    .map((e) => e.hit);
}
