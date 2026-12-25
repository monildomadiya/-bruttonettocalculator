import {
  Calculator, ArrowRightLeft, LayoutList, Calendar, Scale,
  Car, PiggyBank, Umbrella, Wallet2, Baby, Banknote, Gift, Clock3,
  Coins, Receipt, Landmark, HandCoins, GraduationCap, HeartHandshake, Timer, Globe,
  Building2, Snowflake, Users, TrendingUp, CalendarRange, HeartPulse, TrendingDown, Route, Gauge, Receipt as ReceiptIcon, Home,
  HelpCircle, BarChart3, Sun, Palmtree, FileText, Bike,
  BadgeEuro,
  CalendarDays, CalendarCheck, Percent, Hourglass,
} from "lucide-react";

export interface NavLink {
  href: string;
  label: string;
  icon: typeof Calculator;
  description?: string;
}

export interface NavGroup {
  label: string;
  items: NavLink[];
}

/** Grouped calculator/tool links, shared between the desktop mega-menu and the mobile menu. */
export const calculatorGroups: NavGroup[] = [
  {
    label: "Gehalt & Steuer",
    items: [
      { href: "/", label: "Brutto Netto Rechner", icon: Calculator, description: "Netto ab Januar 2027" },
      { href: "/gehaltsrechner", label: "Gehaltsrechner", icon: Coins, description: "Nettogehalt 2027 berechnen" },
      { href: "/arbeitgeber-brutto-netto-rechner", label: "Arbeitgeber-Rechner", icon: Building2, description: "Arbeitgeberkosten & -anteil" },
      { href: "/lohnabrechnung-rechner", label: "Lohnabrechnung-Rechner", icon: FileText, description: "Abzüge Zeile für Zeile" },
      { href: "/lohnsteuerrechner", label: "Lohnsteuerrechner", icon: Receipt, description: "Lohnsteuer & Nettolohn" },
      { href: "/einkommensteuer-rechner", label: "Einkommensteuer-Rechner", icon: Landmark, description: "Jahressteuer § 32a EStG" },
      { href: "/einkommensteuer-rechner-2027", label: "Einkommensteuer-Rechner 2027", icon: Landmark, description: "Steuer 2026 vs. 2027 vs. 2028" },
      { href: "/grenzsteuersatz-rechner", label: "Grenzsteuersatz-Rechner", icon: Percent, description: "Steuersatz & Progressionsvorbehalt" },
      { href: "/steuerrueckerstattung-rechner", label: "Steuerrückerstattung-Rechner", icon: ReceiptIcon, description: "Wie viel Steuer bekomme ich zurück?" },
      { href: "/schenkungssteuer-rechner", label: "Schenkungssteuer-Rechner", icon: Gift, description: "Freibeträge & Steuer nach ErbStG" },
      { href: "/erbschaftssteuer-rechner", label: "Erbschaftssteuer-Rechner", icon: Landmark, description: "Freibeträge, Versorgung, Steuersätze" },
      { href: "/gehaltserhoehung-rechner", label: "Gehaltserhöhung-Rechner", icon: TrendingUp, description: "Netto von der Erhöhung" },
      { href: "/jahresgehalt-rechner", label: "Jahresgehalt-Rechner", icon: CalendarRange, description: "Brutto & Netto pro Jahr" },
      { href: "/steuerklassenwechsel-rechner", label: "Steuerklassenwechsel", icon: Users, description: "3/5 oder 4/4 vergleichen" },
      { href: "/steuerklasse-4-mit-faktor", label: "Steuerklasse 4 mit Faktor", icon: Users, description: "Faktor nach § 39f EStG berechnen" },
      { href: "/rechner/brutto-zu-netto", label: "Brutto zu Netto", icon: ArrowRightLeft, description: "Direkt umrechnen" },
      { href: "/rechner/netto-zu-brutto", label: "Netto zu Brutto", icon: ArrowRightLeft, description: "Für Gehaltsverhandlungen" },
      { href: "/steuerklassen", label: "Steuerklassen", icon: LayoutList, description: "Alle 6 Klassen im Vergleich" },
      { href: "/welche-steuerklasse-bin-ich", label: "Welche Steuerklasse bin ich?", icon: HelpCircle, description: "Interaktiver Steuerklassen-Finder" },
      { href: "/brutto-netto-rechner-beamte", label: "Beamten-Rechner", icon: Landmark, description: "Netto für Beamte — ohne Sozialabgaben" },
      { href: "/steuerfreibetrag-2026", label: "Steuerfreibetrag 2026", icon: Scale, description: "Grundfreibetrag & alle Freibeträge" },
      { href: "/beitragsbemessungsgrenze-2026", label: "Beitragsbemessungsgrenze 2026", icon: Scale, description: "69.750 € & 101.400 € · alle Grenzwerte" },
      { href: "/beitragsbemessungsgrenze-2027", label: "Beitragsbemessungsgrenze 2027", icon: Scale, description: "76.500 € & 106.200 € · alle Grenzwerte" },
      { href: "/sozialabgaben-rechner-2027", label: "Sozialabgaben-Rechner 2027", icon: TrendingUp, description: "Wie viel mehr zahlen Sie 2027?" },
      { href: "/brutto-netto-rechner-oesterreich", label: "Brutto-Netto-Rechner Österreich", icon: Calculator, description: "Netto 2026 mit 13. & 14. Gehalt" },
      { href: "/tvoed-rechner", label: "TVöD-Rechner 2027", icon: Landmark, description: "Entgelttabelle mit Netto je Gruppe" },
      { href: "/tvoed-sue-tabelle", label: "TVöD SuE Tabelle", icon: Baby, description: "S 2 bis S 18 mit Netto" },
      { href: "/tv-l-rechner", label: "TV-L-Rechner 2027", icon: Landmark, description: "Länder-Tabelle mit Netto je Gruppe" },
      { href: "/jahressonderzahlung-rechner", label: "Jahressonderzahlung-Rechner", icon: Gift, description: "TVöD & TV-L netto im November" },
      { href: "/brutto-netto-rechner-krankenkasse", label: "Rechner mit Krankenkasse", icon: HeartPulse, description: "91 Kassen · Sätze 2026 & 2027" },
      { href: "/zusatzbeitrag-2027", label: "Zusatzbeitrag 2027", icon: HeartPulse, description: "Alle Kassen im Vergleich" },
      { href: "/durchschnittsgehalt-deutschland", label: "Durchschnittsgehalt Deutschland", icon: BarChart3, description: "Wo steht Ihr Gehalt im Vergleich?" },
      { href: "/brutto-netto-rechner-2026", label: "Rechner 2026", icon: Calendar, description: "Amtliche Werte 2026" },
      { href: "/brutto-netto-rechner-2027", label: "Steuerreform 2027", icon: Calendar, description: "Entwurf: wie viel mehr Netto?" },
      { href: "/brutto-netto-rechner-vergleich", label: "Rechner im Vergleich", icon: Scale, description: "Welcher Rechner kann was?" },
    ],
  },
  {
    label: "Sozialleistungen",
    items: [
      { href: "/mindestlohn", label: "Mindestlohn Rechner", icon: Scale, description: "14,60 €/h ab Januar 2027" },
      { href: "/minijob-rechner", label: "Minijob-Rechner", icon: Wallet2, description: "Verdienstgrenze 633 € ab 2027" },
      { href: "/midijob-rechner", label: "Midijob-Rechner", icon: Gauge, description: "Übergangsbereich 633–2.000 €" },
      { href: "/wohngeld-rechner", label: "Wohngeld-Rechner", icon: Home, description: "2026 & 2027 · Mietenstufen" },
      { href: "/buergergeld-rechner", label: "Bürgergeld-Rechner", icon: HandCoins, description: "Regelsatz 563 € · SGB II" },
      { href: "/bafoeg-rechner", label: "BAföG-Rechner", icon: GraduationCap, description: "Anspruch für Studierende" },
      { href: "/bafoeg-rueckzahlung-rechner", label: "BAföG-Rückzahlung", icon: GraduationCap, description: "Raten & Dauer · max. 10.010 €" },
      { href: "/grundsicherung-rechner", label: "Grundsicherung-Rechner", icon: HandCoins, description: "Im Alter · Regelbedarf 563 €" },
      { href: "/schonvermoegen-rechner", label: "Schonvermögen-Rechner", icon: PiggyBank, description: "Bürgergeld Vermögensfreibetrag" },
      { href: "/elterngeld-rechner", label: "Elterngeld-Rechner", icon: Baby, description: "Basiselterngeld & Plus" },
      { href: "/kindergeld-rechner", label: "Kindergeld-Rechner", icon: Baby, description: "259 € · Freibetrag-Check 2027" },
      { href: "/kinderzuschlag-rechner", label: "Kinderzuschlag-Rechner", icon: Baby, description: "Bis 297 € je Kind zusätzlich" },
      { href: "/mutterschutz-rechner", label: "Mutterschutz-Rechner", icon: Baby, description: "Fristen & Mutterschaftsgeld" },
      { href: "/unterhaltsrechner", label: "Unterhaltsrechner", icon: Users, description: "Düsseldorfer Tabelle 2027, Zahlbetrag" },
      { href: "/elternunterhalt-rechner", label: "Elternunterhalt-Rechner", icon: HeartHandshake, description: "100.000-€-Grenze · Selbstbehalt 2.750 €" },
      { href: "/arbeitslosengeld-rechner", label: "Arbeitslosengeld-Rechner", icon: Umbrella, description: "ALG I Orientierung" },
      { href: "/kurzarbeitergeld-rechner", label: "Kurzarbeitergeld-Rechner", icon: TrendingDown, description: "KUG 60 % / 67 %" },
      { href: "/krankengeld-rechner", label: "Krankengeld-Rechner", icon: HeartPulse, description: "70 % vom Brutto" },
      { href: "/lohnfortzahlung-rechner", label: "Lohnfortzahlung-Rechner", icon: HeartPulse, description: "6 Wochen, dann Krankengeld" },
      { href: "/uebergangsgeld-rechner", label: "Übergangsgeld-Rechner", icon: HeartPulse, description: "Reha: 68 % / 75 %" },
      { href: "/uebergangsgebuehrnisse-rechner", label: "Übergangsgebührnisse (Bundeswehr)", icon: HeartPulse, description: "SaZ: 75 %, bis 60 Monate" },
      { href: "/uebergangsgeld-beamte-rechner", label: "Übergangsgeld Beamte", icon: HeartPulse, description: "Entlassung: bis 6-fach" },
      { href: "/kinderkrankengeld-rechner", label: "Kinderkrankengeld-Rechner", icon: HeartPulse, description: "Höhe & Tage 2026/2027" },
      { href: "/pflegegeld-rechner", label: "Pflegegeld-Rechner", icon: HeartHandshake, description: "Pflegegrad 2–5 · Reform 2027" },
      { href: "/pfaendungstabelle", label: "Pfändungstabelle", icon: Scale, description: "Freigrenzen bis Juni 2027" },
    ],
  },
  {
    label: "Sonderfälle",
    items: [
      { href: "/firmenwagenrechner", label: "Firmenwagenrechner", icon: Car, description: "1%-Regelung & Dienstwagen" },
      { href: "/dienstrad-rechner", label: "Dienstrad-Rechner", icon: Bike, description: "Jobrad netto · 0,25-%-Regel" },
      { href: "/rentenrechner", label: "Rentenrechner", icon: PiggyBank, description: "Rentenbeitrag & Prognose" },
      { href: "/rentenpunkte-rechner", label: "Rentenpunkte-Rechner", icon: TrendingUp, description: "Entgeltpunkte & Rente · 42,52 €" },
      { href: "/rente-brutto-netto-rechner", label: "Rente Brutto Netto", icon: PiggyBank, description: "Nettorente 2027 & 2026" },
      { href: "/muetterrente-rechner", label: "Mütterrente-Rechner", icon: Baby, description: "Mütterrente III ab 2027 · +21,26 €/Kind" },
      { href: "/rentenbesteuerung-rechner", label: "Rentenbesteuerung-Rechner", icon: Landmark, description: "Wie viel Rente ist steuerfrei?" },
      { href: "/erwerbsminderungsrente-rechner", label: "Erwerbsminderungsrente-Rechner", icon: HeartPulse, description: "EM-Rente brutto & netto" },
      { href: "/aktivrente-rechner", label: "Aktivrente-Rechner", icon: BadgeEuro, description: "2.000 € steuerfrei weiterarbeiten" },
      { href: "/renteneintrittsalter-rechner", label: "Renteneintrittsalter-Rechner", icon: CalendarRange, description: "Wann kann ich in Rente gehen?" },
      { href: "/rentenabschlag-rechner", label: "Rentenabschlag-Rechner", icon: TrendingDown, description: "Abschlag in €, Ausgleichszahlung" },
      { href: "/teilrente-rechner", label: "Teilrente-Rechner", icon: TrendingDown, description: "10–99 % · Krankengeld-Grenze 2027" },
      { href: "/altersteilzeit-rechner", label: "Altersteilzeit-Rechner", icon: Hourglass, description: "Netto mit Aufstockung" },
      { href: "/altersvorsorgedepot-rechner", label: "Altersvorsorgedepot-Rechner", icon: PiggyBank, description: "Zulagen ab 2027 · bis 540 €" },
      { href: "/riester-rechner", label: "Riester-Rechner", icon: Landmark, description: "Zulagen & Eigenbeitrag" },
      { href: "/bav-rechner", label: "bAV-Rechner", icon: PiggyBank, description: "Entgeltumwandlung netto berechnen" },
      { href: "/private-krankenversicherung-vs-gesetzlich", label: "PKV vs GKV", icon: HeartPulse, description: "Ab welchem Brutto lohnt sich die PKV?" },
      { href: "/witwenrente-rechner", label: "Witwenrente-Rechner", icon: HeartHandshake, description: "55 % / 25 % berechnen" },
      { href: "/abfindungsrechner", label: "Abfindungsrechner", icon: Banknote, description: "Fünftelregelung" },
      { href: "/kuendigungsfrist-rechner", label: "Kündigungsfrist-Rechner", icon: CalendarRange, description: "§ 622 BGB · letzter Arbeitstag" },
      { href: "/weihnachtsgeld-rechner", label: "Weihnachtsgeld-Rechner", icon: Snowflake, description: "Netto vom Weihnachtsgeld" },
      { href: "/urlaubsgeld-rechner", label: "Urlaubsgeld-Rechner", icon: Sun, description: "Netto vom Urlaubsgeld" },
      { href: "/urlaubsanspruch-rechner", label: "Urlaubsanspruch-Rechner", icon: Palmtree, description: "Wie viele Urlaubstage stehen mir zu?" },
      { href: "/urlaubsabgeltung-rechner", label: "Urlaubsabgeltung-Rechner", icon: Palmtree, description: "Resturlaub netto bei Kündigung" },
      { href: "/brueckentage-rechner", label: "Brückentage-Rechner", icon: CalendarRange, description: "Brückentage & Arbeitstage 2027" },
      { href: "/feiertage-2027", label: "Feiertage 2027", icon: CalendarDays, description: "Alle Termine je Bundesland" },
      { href: "/arbeitstage-2027", label: "Arbeitstage 2027", icon: CalendarCheck, description: "Je Bundesland und Monat" },
      { href: "/kalenderwochen-2027", label: "Kalenderwochen 2027", icon: CalendarRange, description: "52 KW nach ISO 8601" },
      { href: "/ueberstunden-rechner", label: "Überstunden-Rechner", icon: Timer, description: "Netto von ausgezahlten Überstunden" },
      { href: "/zuschlaege-rechner", label: "Zuschläge-Rechner", icon: Timer, description: "Nacht, Sonntag, Feiertag § 3b" },
      { href: "/bonus-steuerrechner", label: "Bonus-Steuerrechner", icon: Gift, description: "Bonus & Sonderzahlungen" },
      { href: "/stundenlohn-rechner", label: "Stundenlohn-Rechner", icon: Clock3, description: "Netto pro Stunde" },
      { href: "/teilzeitrechner", label: "Teilzeitrechner", icon: Timer, description: "Netto bei Teilzeit" },
      { href: "/werkstudent-rechner", label: "Werkstudent-Rechner", icon: GraduationCap, description: "Nur 9,3 % Rentenbeitrag" },
      { href: "/ausbildung-brutto-netto-rechner", label: "Azubi-Rechner", icon: GraduationCap, description: "Ausbildungsvergütung netto" },
      { href: "/pendlerpauschale-rechner", label: "Pendlerpauschale-Rechner", icon: Route, description: "Entfernungspauschale" },
      { href: "/verpflegungsmehraufwand-rechner", label: "Verpflegungsmehraufwand", icon: Route, description: "Pauschalen & Sachbezug 2027" },
      { href: "/en/tax-calculator-germany", label: "Tax Calculator (EN)", icon: Globe, description: "German salary in English" },
    ],
  },
];

export const allCalculatorLinks: NavLink[] = calculatorGroups.flatMap((g) => g.items);

/**
 * Länder-Cluster außerhalb des Mega-Menüs (das Menü hat drei Spalten; eine
 * vierte Gruppe landete unter der 27 Einträge langen ersten Spalte). Diese
 * Seiten rechnen fremdes Recht — ihr "Ähnliche Rechner"-Block soll nur auf
 * Seiten desselben Landes zeigen, nicht auf deutsche PKV- oder Riester-Rechner.
 * Verlinkt werden sie crawlbar über den Footer und den Block selbst.
 */
export const regionalGroups: NavGroup[] = [
  {
    label: "Österreich",
    items: [
      { href: "/brutto-netto-rechner-oesterreich", label: "Brutto-Netto-Rechner Österreich", icon: Calculator, description: "Netto 2026 mit 13. & 14. Gehalt" },
      { href: "/netto-brutto-rechner-oesterreich", label: "Netto-Brutto-Rechner Österreich", icon: Calculator, description: "Wunsch-Netto in Brutto umrechnen" },
      { href: "/brutto-netto-rechner-oesterreich-2027", label: "Brutto-Netto-Rechner Österreich 2027", icon: Calendar, description: "Neue Steuerstufen ab Jänner 2027" },
      { href: "/pension-brutto-netto-rechner-oesterreich", label: "Pensionsrechner Österreich", icon: PiggyBank, description: "Nettopension 2026 & 2027" },
      { href: "/witwenpension-rechner-oesterreich", label: "Witwenpension Österreich", icon: PiggyBank, description: "0–60 % nach § 264 ASVG" },
      { href: "/uebergangsgeld-rechner-oesterreich", label: "Übergangsgeld Österreich", icon: PiggyBank, description: "PVA-Reha, § 306 ASVG" },
      { href: "/kinderbetreuungsgeld-rechner", label: "Kinderbetreuungsgeld-Rechner", icon: Baby, description: "KBG-Konto oder einkommensabhängig" },
      { href: "/schenkungssteuer-rechner-oesterreich", label: "Schenkung Österreich", icon: Gift, description: "Grunderwerbsteuer & Meldepflicht" },
      { href: "/erbschaftssteuer-rechner-oesterreich", label: "Erbschaft Österreich", icon: Users, description: "Erbteil, Pflichtteil, Grunderwerbsteuer" },
      { href: "/pendlerpauschale-rechner-oesterreich", label: "Pendlerpauschale Österreich", icon: Route, description: "Klein/groß + Pendlereuro 6 €" },
      { href: "/familienbeihilfe-rechner-oesterreich", label: "Familienbeihilfe Österreich", icon: Baby, description: "Tabelle 2026, Geschwisterstaffel" },
      { href: "/lohnsteuer-oesterreich", label: "Lohnsteuer Österreich", icon: Receipt, description: "Steuerstufen & Lohnsteuertabelle" },
      { href: "/teilzeit-rechner-oesterreich", label: "Teilzeit-Rechner Österreich", icon: Timer, description: "Netto bei 20, 25, 30 Stunden" },
      { href: "/lehrer-gehalt-oesterreich", label: "Lehrer-Gehalt Österreich", icon: GraduationCap, description: "Schema pd mit Netto" },
      { href: "/mindestlohn-oesterreich", label: "Mindestlohn Österreich", icon: Scale, description: "KV-Mindestgehälter & Netto" },
      { href: "/durchschnittsgehalt-oesterreich", label: "Durchschnittsgehalt Österreich", icon: BarChart3, description: "Median brutto & netto" },
    ],
  },
  {
    label: "Schweiz",
    items: [
      { href: "/brutto-netto-rechner-schweiz", label: "Brutto Netto Rechner Schweiz", icon: Calculator, description: "Nettolohn 2026 & 2027 in CHF" },
      { href: "/bvg-abzug-rechner", label: "BVG-Abzug-Rechner", icon: PiggyBank, description: "Pensionskasse nach Alter" },
      { href: "/ahv-abzug-schweiz", label: "AHV-Abzug 2026 & 2027", icon: Receipt, description: "AHV/IV/EO 5,3 % & ALV" },
      { href: "/13-monatslohn-rechner-schweiz", label: "13. Monatslohn Rechner", icon: Calendar, description: "Pro rata & Stundenlohn" },
    ],
  },
  {
    label: "Română (Germania)",
    items: [
      { href: "/ro/calculator-salariu-germania", label: "Calculator salariu Germania", icon: Calculator, description: "Brut în net, în română" },
      { href: "/ro/clase-de-impozitare-germania", label: "Clase de impozitare Germania", icon: LayoutList, description: "Steuerklasse I–VI explicat" },
      { href: "/ro/salariu-minim-germania", label: "Salariu minim Germania", icon: Scale, description: "14,60 €/oră în 2027 · net pe lună" },
    ],
  },
  {
    label: "Türkçe (Almanya)",
    items: [
      { href: "/tr/almanya-maas-hesaplama", label: "Almanya net maaş hesaplama", icon: Calculator, description: "Brütten nete, Türkçe" },
      { href: "/tr/almanya-vergi-siniflari", label: "Almanya vergi sınıfları", icon: LayoutList, description: "Steuerklasse I–VI" },
      { href: "/tr/almanya-asgari-ucret", label: "Almanya asgari ücret", icon: Scale, description: "2027: 14,60 €/saat · aylık net" },
    ],
  },
  {
    label: "Українська (Німеччина)",
    items: [
      { href: "/uk/kalkuliator-zarplaty-nimechchyna", label: "Калькулятор зарплати Німеччина", icon: Calculator, description: "Брутто в нетто українською" },
      { href: "/uk/podatky-nimechchyna", label: "Податки й податкові класи", icon: LayoutList, description: "Steuerklasse I–VI" },
      { href: "/uk/minimalna-zarplata-nimechchyna", label: "Мінімальна зарплата Німеччина", icon: Scale, description: "14,60 €/год у 2027 · нетто на місяць" },
    ],
  },
];

/**
 * High-value "hub" pages every visitor is likely to want next. Used to fill up
 * a related-tools block once the topically-closest siblings are exhausted, so
 * we always funnel toward the main money pages.
 */
const EVERGREEN_HREFS = ["/", "/gehaltsrechner", "/steuerklassen", "/brutto-netto-rechner-2026"];

/**
 * Tools whose topic sits in a high-value advertising vertical.
 *
 * Ad revenue on this site is not evenly spread across the ~70 calculators. A
 * generic salary query is bid on at cents; private health insurance, property
 * finance, retirement products, capital-gains tax and inheritance tax are among
 * the most expensive keyword sets in the German market, because a single
 * conversion is worth hundreds of euros to the advertiser. Two visits to
 * `/private-krankenversicherung-vs-gesetzlich` can be worth more than a hundred
 * to a plain brutto-netto page.
 *
 * These pages already exist — they were simply buried. Reserving a couple of
 * slots in every related-tools block for them shifts the session mix toward the
 * inventory that actually earns, without displacing the topically closest
 * siblings, which still fill the block first.
 *
 * Order matters: earlier entries are offered first.
 */
const HIGH_VALUE_HREFS = [
  "/private-krankenversicherung-vs-gesetzlich",
  "/bav-rechner",
  "/riester-rechner",
  "/firmenwagenrechner",
  "/rentenrechner",
];

/** How many slots of a related-tools block are reserved for high-value tools. */
const HIGH_VALUE_SLOTS = 2;

/**
 * Returns topically-related tools for a given page, for the "Ähnliche Rechner"
 * internal-linking block.
 *
 * Fill order: siblings from the same category (most relevant), then evergreen
 * hub pages, then anything else — always excluding the current page and
 * de-duplicating. Pages that aren't in the nav (e.g. amount pages) still get a
 * sensible evergreen-led set.
 *
 * The last `HIGH_VALUE_SLOTS` positions are then reserved for
 * `HIGH_VALUE_HREFS` (see above), unless the topical picks already cover them.
 * Relevance keeps the first and largest share of the block, so this trades a
 * little breadth for revenue rather than swapping out the useful links.
 */
export function getRelatedCalculators(
  currentHref: string,
  count = 6
): { href: string; label: string; desc?: string }[] {
  const regional = regionalGroups.find((g) => g.items.some((i) => i.href === currentHref));
  if (regional) {
    return regional.items
      .filter((i) => i.href !== currentHref)
      .slice(0, count)
      .map((i) => ({ href: i.href, label: i.label, desc: i.description }));
  }

  const group = calculatorGroups.find((g) => g.items.some((i) => i.href === currentHref));
  const picked: NavLink[] = [];
  const add = (link?: NavLink) => {
    if (!link) return;
    if (link.href === currentHref) return;
    if (picked.some((p) => p.href === link.href)) return;
    picked.push(link);
  };

  // 1) siblings from the same category — the most relevant next steps
  group?.items.forEach(add);
  // 2) evergreen hubs to funnel toward the main pages
  EVERGREEN_HREFS.forEach((href) => add(allCalculatorLinks.find((l) => l.href === href)));
  // 3) fall back to filling from everything else
  allCalculatorLinks.forEach(add);

  const result = picked.slice(0, count);

  // 4) reserve the tail for high-value tools that did not already make the cut
  const reserved = Math.min(HIGH_VALUE_SLOTS, Math.max(0, count - 1));
  if (reserved > 0) {
    const candidates = HIGH_VALUE_HREFS.filter(
      (href) => href !== currentHref && !result.some((r) => r.href === href)
    )
      .map((href) => allCalculatorLinks.find((l) => l.href === href))
      .filter((l): l is NavLink => Boolean(l))
      .slice(0, reserved);

    // Replace from the end, so the closest topical matches at the top survive.
    candidates.forEach((c, i) => {
      const slot = result.length - candidates.length + i;
      if (slot >= 0) result[slot] = c;
      else result.push(c);
    });
  }

  return result.map((i) => ({ href: i.href, label: i.label, desc: i.description }));
}
