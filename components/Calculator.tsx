"use client";

import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import {
  AlertCircle, Share2, Check, ChevronRight,
  TrendingUp, Landmark, HeartPulse, Briefcase,
  CircleDollarSign, Sparkles, MapPin, Calendar, ChevronDown, ChevronUp, Info,
} from "lucide-react";
import { calculateNetto, formatEUR, Steuerjahr, Szenario, type Sv2027, STANDARD_SZENARIO_2027, GRUNDFREIBETRAG, RECHENGROESSEN_2026, SV_RECHENGROESSEN_2027_ENTWURF, VERSICHERUNGSPFLICHTGRENZE_2026 } from "@/lib/taxCalculator";
import { SEITENJAHR, VORJAHR } from "@/lib/seitenjahr";
import { PAP_PRUEFUNG } from "@/lib/papPruefung";
import ReviewerByline from "@/components/ReviewerByline";
import AdUnit from "@/components/AdUnit";
import NextSteps from "@/components/NextSteps";
import { KASSENLISTE, LAENDER, findKasse, guenstigsteKasse, satzImJahr, type KassenArt } from "@/data/kassenliste";

/** Gruppen der Kassenauswahl; die Liste selbst ist alphabetisch sortiert. */
const KASSEN_GRUPPEN: readonly { art: KassenArt; label: string }[] = [
  { art: "AOK", label: "AOK" },
  { art: "Ersatzkasse", label: "Ersatzkassen" },
  { art: "BKK", label: "Betriebskrankenkassen" },
  { art: "IKK", label: "Innungskrankenkassen" },
  { art: "Knappschaft", label: "Knappschaft" },
];

/** Reformszenarien im Teilen-Link (?sz=…) — geschrieben nur, wenn sie von der Voreinstellung der Seite abweichen. */
const SZENARIO_PARAM: Record<Szenario, string> = { ohneReform: "januar", entwurf2027: "reform", stufe2028: "2028" };

/* ─── Steuerklasse type ───────────────────────────────────────────── */
type Steuerklasse = 1 | 2 | 3 | 4 | 5 | 6;
type Lang = "de" | "en" | "pl" | "ro" | "tr" | "uk";

const fmtZb = (pct: number, lang: Lang) => pct.toLocaleString(lang === "en" ? "en-GB" : "de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";

const NUM_LOCALE: Record<Lang, string> = { de: "de-DE", en: "en-GB", pl: "pl-PL", ro: "ro-RO", tr: "tr-TR", uk: "uk-UA" };

const STEUERKLASSE_INFO: Record<Lang, Record<Steuerklasse, string>> = {
  de: {
    1: "Alleinstehende",
    2: "Alleinerziehende",
    3: "Verheiratet — höheres Einkommen",
    4: "Verheiratet — gleiches Einkommen",
    5: "Verheiratet — geringeres Einkommen",
    6: "Zweiter Job / Nebentätigkeit",
  },
  en: {
    1: "Single (Class I)",
    2: "Single parent (Class II)",
    3: "Married — higher earner (Class III)",
    4: "Married — equal earners (Class IV)",
    5: "Married — lower earner (Class V)",
    6: "Second job (Class VI)",
  },
  pl: {
    1: "Osoba samotna (klasa I)",
    2: "Samotny rodzic (klasa II)",
    3: "Małżeństwo — wyższy dochód (klasa III)",
    4: "Małżeństwo — równe dochody (klasa IV)",
    5: "Małżeństwo — niższy dochód (klasa V)",
    6: "Drugi etat (klasa VI)",
  },
  ro: {
    1: "Persoană singură (clasa I)",
    2: "Părinte singur (clasa II)",
    3: "Căsătorit — venit mai mare (clasa III)",
    4: "Căsătorit — venituri egale (clasa IV)",
    5: "Căsătorit — venit mai mic (clasa V)",
    6: "Al doilea loc de muncă (clasa VI)",
  },
  tr: {
    1: "Bekâr (I. sınıf)",
    2: "Tek ebeveyn (II. sınıf)",
    3: "Evli — yüksek gelirli (III. sınıf)",
    4: "Evli — eşit gelirli (IV. sınıf)",
    5: "Evli — düşük gelirli (V. sınıf)",
    6: "İkinci iş (VI. sınıf)",
  },
  uk: {
    1: "Неодружені (клас I)",
    2: "Батьки-одинаки (клас II)",
    3: "Одружені — вищий дохід (клас III)",
    4: "Одружені — рівні доходи (клас IV)",
    5: "Одружені — нижчий дохід (клас V)",
    6: "Друга робота (клас VI)",
  },
};

/*
 * Monat/Jahr der letzten Prüfung des Rechners als Chip am Ergebnis.
 *
 * Bewusst aus `PAP_PRUEFUNG.iso` abgeleitet statt fest eingetragen: die drei
 * Sprachvarianten standen zuletzt monatelang auf "Juli 2026", während der Rest
 * der Seite längst weiter war. Die Ableitung zerlegt den ISO-String
 * selbst, statt `Date`/`Intl` zu bemühen — beides wäre zeitzonenabhängig und
 * damit eine Quelle für Hydration-Mismatches zwischen Server und Client.
 */
const MONATSNAMEN: Record<Lang, readonly string[]> = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  pl: ["styczeń", "luty", "marzec", "kwiecień", "maj", "czerwiec", "lipiec", "sierpień", "wrzesień", "październik", "listopad", "grudzień"],
  ro: ["ianuarie", "februarie", "martie", "aprilie", "mai", "iunie", "iulie", "august", "septembrie", "octombrie", "noiembrie", "decembrie"],
  tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
  uk: ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"],
};

function standChip(lang: Lang): string {
  const [jahr, monat] = PAP_PRUEFUNG.iso.split("-");
  return `${MONATSNAMEN[lang][Number(monat) - 1]} ${jahr}`;
}

/* ─── UI strings (de / en) ─────────────────────────────────────────── */
const T: Record<Lang, Record<string, string>> = {
  de: {
    inputParams: "Eingabe · Parameter",
    yourGross: "Ihr Bruttogehalt",
    perMonth: "/Monat",
    perYear: "/Jahr",
    grossPerMonth: "Bruttogehalt pro Monat",
    errInvalid: "Bitte einen gültigen Betrag eingeben",
    errPositive: "Der Betrag muss positiv sein",
    errMax: "Maximaler Betrag: 200.000 €",
    sliderAria: "Bruttogehalt Schieberegler",
    taxYear: "Steuerjahr",
    scenarioLabel: "Steuerregeln 2027",
    scenarioOhne: "Ab Januar",
    scenarioStufe1: "Mit Reform",
    scenarioVoll: "Stufe 2028",
    scenarioOhneHint: "So rechnen Arbeitgeber ab Januar 2027 ab: Lohnsteuer vorerst weiter nach den Regeln 2026 (BMF-Schreiben vom 4.12.2026), Sozialabgaben mit den neuen Werten 2027.",
    scenarioStufe1Hint: `Steuerreform 2027 laut Gesetzentwurf, noch nicht beschlossen: Grundfreibetrag ${GRUNDFREIBETRAG.entwurf2027.toLocaleString("de-DE")} €, Arbeitnehmer-Pauschbetrag 1.430 €. Sie könnte rückwirkend ab 1.1.2027 gelten.`,
    scenarioVollHint: `Zweite Stufe des Entwurfs ab 1.1.2028: Grundfreibetrag ${GRUNDFREIBETRAG.stufe2028.toLocaleString("de-DE")} €. Sozialabgaben mit den Werten 2027, die Werte 2028 stehen noch nicht fest.`,
    basisJanuar: "Abrechnung ab Januar 2027",
    churchHintOffen: "9 % der Lohnsteuer, in Bayern und Baden-Württemberg 8 %",
    landLabel: "Bundesland",
    landNone: "Nicht angegeben",
    landHint: "Ändert nur die Kirchensteuer und in Sachsen die Pflegeversicherung.",
    disclaimerEntwurf: "Steuer nach dem Gesetzentwurf (BT-Drs. 21/8235), der noch nicht beschlossen ist. Keine Steuerberatung.",
    yearCompareText: "Bei gleichem Brutto ändert sich Ihr Netto 2027 durch die höheren Beitragsbemessungsgrenzen und den Pflegezuschlag für Kinderlose (0,9 statt 0,6 Punkte). Der Steuertarif ändert sich nur, wenn die Steuerreform beschlossen wird (oben wählbar).",
    taxClass: "Steuerklasse",
    moreOptions: "Weitere Optionen",
    childlessLabel: "Kinderlos & über 23 Jahre",
    childlessHint: "Pflegeversicherung +{pct} Prozentpunkte",
    churchLabel: "Kirchensteuerpflichtig",
    churchHint: "{satz} % der Lohnsteuer",
    kasseLabel: "Krankenkasse",
    kasseAvg: "Durchschnitt (Zusatzbeitrag {pct})",
    kasseHint2027: "Der Satz dieser Kasse für 2027 steht noch nicht endgültig fest, gerechnet wird mit {pct}.",
    kasseSaving: "Bei {kasse} ({pct}) blieben Ihnen {eur} mehr netto im Monat.",
    kasseCheapest: "Sie sind bereits bei der günstigsten Kasse dieser Auswahl.",
    kinderLabel: "Kinder unter 25",
    kinderHint: "Ab dem 2. Kind weniger Pflegebeitrag; Kinderfreibeträge senken Soli und Kirchensteuer. Das Kindergeld kommt zusätzlich, nicht über den Lohn.",
    pkvLabel: "Privat krankenversichert (PKV)",
    pkvHint: "Arbeitgeber zahlt die Hälfte, höchstens {max} im Monat",
    pkvBeitragLabel: "PKV-Beitrag inkl. Pflege pro Monat",
    pkvRow: "PKV-Eigenanteil ({beitrag} − {zuschuss} Zuschuss)",
    pkvJaeg: "Angestellte können erst ab {grenze} brutto im Monat in die PKV wechseln (Versicherungspflichtgrenze {jahr}).",
    freibetragLabel: "Steuerfreibetrag pro Jahr (ELStAM)",
    freibetragHint: "Vom Finanzamt eingetragener Freibetrag, z. B. für hohe Fahrtkosten (§ 39a EStG). Senkt die Lohnsteuer, nicht die Sozialabgaben.",
    disclaimer: `Lohnsteuer nach dem amtlichen Programmablaufplan ${PAP_PRUEFUNG.jahr} des Bundesfinanzministeriums, geprüft mit ${PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} Testfällen. Keine Steuerberatung.`,
    result: "Ergebnis",
    dateChip: standChip("de"),
    copyAria: "Ergebnis-Link kopieren",
    copyTitle: "Link für dieses Ergebnis kopieren",
    copied: "Kopiert!",
    share: "Teilen",
    annualNet: "Jahres-Nettogehalt",
    monthlyNet: "Monatliches Nettogehalt",
    equals: "Entspricht",
    perMonthWord: "/ Monat",
    netShare: "Netto-Anteil",
    fullAnalysisSub: "Alle 6 Steuerklassen, 2027 vs. 2026 & Netto-Stundenlohn im Detail",
    distribution: "Verteilung von Brutto zu Netto",
    legendNet: "Nettogehalt",
    legendTax: "Lohnsteuer & Soli",
    legendSv: "Sozialversicherungen",
    netWord: "Netto",
    detailed: "Detaillierte Aufschlüsselung",
    grossSalary: "Bruttogehalt",
    totalTaxes: "Steuern Gesamt",
    incomeTax: "Einkommensteuer (Lohnsteuer)",
    soli: "Solidaritätszuschlag",
    churchTax: "Kirchensteuer",
    totalSv: "Sozialabgaben Gesamt",
    pension: "Rentenversicherung (9,30 %)",
    health: "Krankenversicherung",
    care: "Pflegeversicherung",
    unemployment: "Arbeitslosenversicherung (1,30 %)",
    marginalRate: "Grenzsteuersatz",
    avgRate: "Ø-Steuersatz",
    blTitle: "So unterscheidet sich Ihr Netto je Bundesland",
    blSub: "Kirchensteuer-Tarife (8 % vs. 9 %) & Pflegeversicherung regional",
    bl8: "8 % K-Steuer",
    bl8States: "Bayern & Baden-Württemberg",
    bl9: "9 % K-Steuer",
    bl9States: "Übrige 14 Bundesländer",
    blChurchIn: "Bei Kirchensteuerpflicht im Jahr",
    netLabelShort: "Netto",
    yearCompareTitle: "Vergleich",
    yearCompareVs: "vs.",
    yearCompareSuffix: "(Sozialabgaben & Steuer)",
    diff: "Differenz",
    net: "Netto",
    selectedYear: "Ausgewähltes Jahr",
    compareYear: "Vergleichsjahr",
    taxYearWord: "Steuerjahr",
    netDiff: "Rechnerische Netto-Differenz",
    diffTax: "davon Lohnsteuer, Soli & Kirchensteuer",
    diffSv: "davon Sozialabgaben",
    provisional: "Entwurf",
    provisionalTip: "Steuerreform 2027: Der Regierungsentwurf (BT-Drs. 21/8235) ist noch nicht beschlossen. Tarif, Grundfreibetrag und Arbeitnehmer-Pauschbetrag können sich noch ändern. Die Sozialabgaben 2027 stehen fest.",
    monthlyAdj: "monatlich",
    annualAdj: "jährlich",
    perYearWord: "/ Jahr",
    perMonthWord2: "/ Monat",
    yearWord: "Jahr",
    monthShort: "Mon.",
  },
  en: {
    inputParams: "Input · Parameters",
    yourGross: "Your gross salary",
    perMonth: "/month",
    perYear: "/year",
    grossPerMonth: "Gross salary per month",
    errInvalid: "Please enter a valid amount",
    errPositive: "The amount must be positive",
    errMax: "Maximum amount: €200,000",
    sliderAria: "Gross salary slider",
    taxYear: "Tax year",
    scenarioLabel: "Tax rules 2027",
    scenarioOhne: "From January",
    scenarioStufe1: "With reform",
    scenarioVoll: "Stage 2028",
    scenarioOhneHint: "How employers run payroll from January 2027: wage tax still under the 2026 rules for now (finance ministry letter of 4 Dec 2026), social contributions with the new 2027 values.",
    scenarioStufe1Hint: `2027 tax reform as in the draft bill, not yet passed: basic allowance €${GRUNDFREIBETRAG.entwurf2027.toLocaleString("en-GB")}, employee lump sum €1,430. It could apply retroactively from 1 Jan 2027.`,
    scenarioVollHint: `Second stage of the draft from 1 Jan 2028: basic allowance €${GRUNDFREIBETRAG.stufe2028.toLocaleString("en-GB")}. Social contributions with the 2027 values; the 2028 values are not known yet.`,
    basisJanuar: "Payroll from January 2027",
    churchHintOffen: "9% of wage tax, 8% in Bavaria and Baden-Württemberg",
    landLabel: "Federal state",
    landNone: "Not specified",
    landHint: "Only affects church tax and, in Saxony, long-term care insurance.",
    disclaimerEntwurf: "Tax according to the draft bill (Bundestag paper 21/8235), which has not been passed yet. Not tax advice.",
    yearCompareText: "At the same gross pay, your 2027 net changes because of higher contribution ceilings and the care surcharge for the childless (0.9 instead of 0.6 points). The tax tariff only changes if the tax reform is passed (selectable above).",
    taxClass: "Tax class",
    moreOptions: "More options",
    childlessLabel: "Childless & aged 23+",
    childlessHint: "Long-term care +{pct} percentage points",
    churchLabel: "Liable for church tax",
    churchHint: "{satz}% of wage tax",
    kasseLabel: "Health insurer",
    kasseAvg: "Average (additional rate {pct})",
    kasseHint2027: "This insurer's 2027 rate is not final yet; calculated with {pct}.",
    kasseSaving: "With {kasse} ({pct}) you would keep {eur} more net per month.",
    kasseCheapest: "You are already with the cheapest insurer in this list.",
    kinderLabel: "Children under 25",
    kinderHint: "Lower care contribution from the 2nd child; child allowances reduce solidarity surcharge and church tax. Child benefit is paid on top, not via the payslip.",
    pkvLabel: "Private health insurance (PKV)",
    pkvHint: "Employer pays half, at most {max} per month",
    pkvBeitragLabel: "PKV premium incl. care per month",
    pkvRow: "PKV own share ({beitrag} − {zuschuss} subsidy)",
    pkvJaeg: "Employees can only switch to PKV from {grenze} gross per month (compulsory insurance limit {jahr}).",
    freibetragLabel: "Annual tax allowance (ELStAM)",
    freibetragHint: "Allowance registered by the tax office, e.g. for high commuting costs (§ 39a EStG). Lowers wage tax, not social contributions.",
    disclaimer: `Wage tax follows the finance ministry's official ${PAP_PRUEFUNG.jahr} payroll algorithm, checked against ${PAP_PRUEFUNG.faelle.toLocaleString("en-GB")} test cases. Not tax advice.`,
    result: "Result",
    dateChip: standChip("en"),
    copyAria: "Copy result link",
    copyTitle: "Copy a link to this result",
    copied: "Copied!",
    share: "Share",
    annualNet: "Annual net salary",
    monthlyNet: "Monthly net salary",
    equals: "Equals",
    perMonthWord: "/ month",
    netShare: "Net share",
    fullAnalysisSub: "All 6 tax classes, 2027 vs. 2026 & net hourly wage in detail",
    distribution: "Gross-to-net breakdown",
    legendNet: "Net salary",
    legendTax: "Income tax & soli",
    legendSv: "Social security",
    netWord: "Net",
    detailed: "Detailed breakdown",
    grossSalary: "Gross salary",
    totalTaxes: "Total taxes",
    incomeTax: "Income tax (Lohnsteuer)",
    soli: "Solidarity surcharge",
    churchTax: "Church tax",
    totalSv: "Total social security",
    pension: "Pension insurance (9.30%)",
    health: "Health insurance",
    care: "Long-term care insurance",
    unemployment: "Unemployment insurance (1.30%)",
    marginalRate: "Marginal tax rate",
    avgRate: "Average tax rate",
    blTitle: "How your net pay differs by federal state",
    blSub: "Church-tax rates (8% vs. 9%) & regional long-term care",
    bl8: "8% church tax",
    bl8States: "Bavaria & Baden-Württemberg",
    bl9: "9% church tax",
    bl9States: "Other 14 federal states",
    blChurchIn: "With church-tax liability in",
    netLabelShort: "Net",
    yearCompareTitle: "Comparison",
    yearCompareVs: "vs.",
    yearCompareSuffix: "(social contributions & tax)",
    diff: "Difference",
    net: "Net",
    selectedYear: "Selected year",
    compareYear: "Comparison year",
    taxYearWord: "Tax year",
    netDiff: "Calculated net difference",
    diffTax: "of which income tax, soli & church tax",
    diffSv: "of which social contributions",
    provisional: "draft",
    provisionalTip: "2027 tax reform: the government draft (Bundestag paper 21/8235) has not been passed. Tax brackets, basic allowance and employee lump sum may still change. The 2027 social contributions are final.",
    monthlyAdj: "monthly",
    annualAdj: "annually",
    perYearWord: "/ year",
    perMonthWord2: "/ month",
    yearWord: "Year",
    monthShort: "Mo.",
  },
  pl: {
    inputParams: "Dane · Parametry",
    yourGross: "Twoje wynagrodzenie brutto",
    perMonth: "/mies.",
    perYear: "/rok",
    grossPerMonth: "Wynagrodzenie brutto miesięcznie",
    errInvalid: "Podaj prawidłową kwotę",
    errPositive: "Kwota musi być dodatnia",
    errMax: "Maksymalna kwota: 200 000 €",
    sliderAria: "Suwak wynagrodzenia brutto",
    taxYear: "Rok podatkowy",
    scenarioLabel: "Zasady podatkowe 2027",
    scenarioOhne: "Od stycznia",
    scenarioStufe1: "Z reformą",
    scenarioVoll: "Etap 2028",
    scenarioOhneHint: "Tak pracodawcy rozliczają od stycznia 2027 r.: podatek na razie według zasad z 2026 r. (pismo BMF z 4.12.2026), składki socjalne według nowych wartości 2027.",
    scenarioStufe1Hint: `Reforma podatkowa 2027 według projektu ustawy, jeszcze nieuchwalona: kwota wolna ${GRUNDFREIBETRAG.entwurf2027.toLocaleString("de-DE")} €, ryczałt pracowniczy 1.430 €. Może obowiązywać wstecznie od 1.1.2027.`,
    scenarioVollHint: `Drugi etap projektu od 1.1.2028: kwota wolna ${GRUNDFREIBETRAG.stufe2028.toLocaleString("de-DE")} €. Składki według wartości 2027; wartości na 2028 r. nie są jeszcze znane.`,
    basisJanuar: "Rozliczenie od stycznia 2027",
    churchHintOffen: "9% podatku od wynagrodzenia, w Bawarii i Badenii-Wirtembergii 8%",
    landLabel: "Kraj związkowy (land)",
    landNone: "Nie podano",
    landHint: "Wpływa tylko na podatek kościelny, a w Saksonii także na ubezpieczenie pielęgnacyjne.",
    disclaimerEntwurf: "Podatek według projektu ustawy (druk Bundestagu 21/8235), jeszcze nieuchwalonego. Nie stanowi porady podatkowej.",
    yearCompareText: "Przy tym samym brutto netto w 2027 r. zmienia się przez wyższe limity składek i dopłatę pielęgnacyjną dla bezdzietnych (0,9 zamiast 0,6 pkt). Taryfa podatkowa zmieni się tylko wtedy, gdy reforma zostanie uchwalona (do wyboru powyżej).",
    taxClass: "Klasa podatkowa",
    moreOptions: "Więcej opcji",
    childlessLabel: "Bezdzietny/a i powyżej 23 lat",
    childlessHint: "Ubezpieczenie pielęgnacyjne +{pct} pkt proc.",
    churchLabel: "Podatek kościelny",
    churchHint: "{satz}% podatku od wynagrodzenia",
    kasseLabel: "Kasa chorych",
    kasseAvg: "Średnia (składka dodatkowa {pct})",
    kasseHint2027: "Stawka tej kasy na 2027 r. nie jest jeszcze ostateczna; liczymy z {pct}.",
    kasseSaving: "W {kasse} ({pct}) zostałoby Ci {eur} więcej netto miesięcznie.",
    kasseCheapest: "Jesteś już w najtańszej kasie z tej listy.",
    kinderLabel: "Dzieci poniżej 25 lat",
    kinderHint: "Od 2. dziecka niższa składka pielęgnacyjna; ulgi na dzieci obniżają Soli i podatek kościelny. Kindergeld jest wypłacane osobno, nie z pensją.",
    pkvLabel: "Prywatne ubezpieczenie zdrowotne (PKV)",
    pkvHint: "Pracodawca płaci połowę, maks. {max} miesięcznie",
    pkvBeitragLabel: "Składka PKV z ubezp. pielęgnacyjnym / miesiąc",
    pkvRow: "Udział własny PKV ({beitrag} − {zuschuss} dopłaty)",
    pkvJaeg: "Pracownicy mogą przejść do PKV dopiero od {grenze} brutto miesięcznie (próg ubezpieczenia obowiązkowego {jahr}).",
    freibetragLabel: "Roczna kwota wolna od podatku (ELStAM)",
    freibetragHint: "Kwota wpisana przez urząd skarbowy, np. za wysokie koszty dojazdu (§ 39a EStG). Obniża podatek od wynagrodzenia, nie składki.",
    disclaimer: `Podatek od wynagrodzenia według oficjalnego algorytmu niemieckiego Ministerstwa Finansów (${PAP_PRUEFUNG.jahr}), sprawdzony na ${PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} przypadków. Nie stanowi porady podatkowej.`,
    result: "Wynik",
    dateChip: standChip("pl"),
    copyAria: "Kopiuj link do wyniku",
    copyTitle: "Skopiuj link do tego wyniku",
    copied: "Skopiowano!",
    share: "Udostępnij",
    annualNet: "Wynagrodzenie netto rocznie",
    monthlyNet: "Wynagrodzenie netto miesięcznie",
    equals: "Odpowiada",
    perMonthWord: "/ miesiąc",
    netShare: "Udział netto",
    fullAnalysisSub: "Wszystkie 6 klas podatkowych, 2027 vs 2026 i stawka godzinowa netto",
    distribution: "Podział brutto na netto",
    legendNet: "Wynagrodzenie netto",
    legendTax: "Podatek + dopłata solid.",
    legendSv: "Ubezpieczenia społeczne",
    netWord: "Netto",
    detailed: "Szczegółowy podział",
    grossSalary: "Wynagrodzenie brutto",
    totalTaxes: "Podatki łącznie",
    incomeTax: "Podatek dochodowy (Lohnsteuer)",
    soli: "Dodatek solidarnościowy (Soli)",
    churchTax: "Podatek kościelny",
    totalSv: "Składki społeczne łącznie",
    pension: "Ubezpieczenie emerytalne (9,30%)",
    health: "Ubezpieczenie zdrowotne",
    care: "Ubezpieczenie pielęgnacyjne",
    unemployment: "Ubezpieczenie na wypadek bezrobocia (1,30%)",
    marginalRate: "Krańcowa stawka podatku",
    avgRate: "Średnia stawka podatku",
    blTitle: "Jak netto różni się w zależności od landu",
    blSub: "Podatek kościelny (8% vs 9%) i regionalne ubezpieczenie pielęgnacyjne",
    bl8: "8% pod. kośc.",
    bl8States: "Bawaria i Badenia-Wirtembergia",
    bl9: "9% pod. kośc.",
    bl9States: "Pozostałe 14 landów",
    blChurchIn: "Przy podatku kościelnym w roku",
    netLabelShort: "Netto",
    yearCompareTitle: "Porównanie",
    yearCompareVs: "vs.",
    yearCompareSuffix: "(składki i podatek)",
    diff: "Różnica",
    net: "Netto",
    selectedYear: "Wybrany rok",
    compareYear: "Rok porównawczy",
    taxYearWord: "Rok podatkowy",
    netDiff: "Obliczona różnica netto",
    diffTax: "w tym podatek, soli i podatek kościelny",
    diffSv: "w tym składki socjalne",
    provisional: "projekt",
    provisionalTip: "Reforma podatkowa 2027: projekt rządowy (druk Bundestagu 21/8235) nie został jeszcze uchwalony. Taryfa, kwota wolna i ryczałt pracowniczy mogą się zmienić. Składki socjalne na 2027 r. są ostateczne.",
    monthlyAdj: "miesięcznie",
    annualAdj: "rocznie",
    perYearWord: "/ rok",
    perMonthWord2: "/ miesiąc",
    yearWord: "rok",
    monthShort: "mies.",
  },
  ro: {
    inputParams: "Date · Parametri",
    yourGross: "Salariul tău brut",
    perMonth: "/lună",
    perYear: "/an",
    grossPerMonth: "Salariu brut pe lună",
    errInvalid: "Introdu o sumă validă",
    errPositive: "Suma trebuie să fie pozitivă",
    errMax: "Suma maximă: 200.000 €",
    sliderAria: "Glisor salariu brut",
    taxYear: "An fiscal",
    scenarioLabel: "Reguli fiscale 2027",
    scenarioOhne: "Din ianuarie",
    scenarioStufe1: "Cu reformă",
    scenarioVoll: "Etapa 2028",
    scenarioOhneHint: "Așa calculează angajatorii din ianuarie 2027: impozitul deocamdată după regulile din 2026 (scrisoarea BMF din 4.12.2026), contribuțiile sociale cu noile valori 2027.",
    scenarioStufe1Hint: `Reforma fiscală 2027 conform proiectului de lege, încă neadoptată: sumă scutită de bază ${GRUNDFREIBETRAG.entwurf2027.toLocaleString("de-DE")} €, deducere forfetară pentru angajați 1.430 €. Ar putea fi aplicată retroactiv de la 1.1.2027.`,
    scenarioVollHint: `A doua etapă a proiectului, de la 1.1.2028: sumă scutită de bază ${GRUNDFREIBETRAG.stufe2028.toLocaleString("de-DE")} €. Contribuții cu valorile 2027; valorile pentru 2028 nu sunt încă cunoscute.`,
    basisJanuar: "Calcul din ianuarie 2027",
    churchHintOffen: "9 % din impozitul pe salariu, 8 % în Bavaria și Baden-Württemberg",
    landLabel: "Land federal",
    landNone: "Nespecificat",
    landHint: "Influențează doar impozitul bisericesc, iar în Saxonia și asigurarea de îngrijire.",
    disclaimerEntwurf: "Impozit conform proiectului de lege (documentul Bundestag 21/8235), încă neadoptat. Nu constituie consultanță fiscală.",
    yearCompareText: "La același salariu brut, netul din 2027 se schimbă din cauza plafoanelor mai mari de contribuții și a suplimentului de îngrijire pentru persoanele fără copii (0,9 în loc de 0,6 puncte). Tariful fiscal se schimbă doar dacă reforma este adoptată (selectabil mai sus).",
    taxClass: "Clasa de impozitare",
    moreOptions: "Mai multe opțiuni",
    childlessLabel: "Fără copii și peste 23 de ani",
    childlessHint: "Asigurare de îngrijire +{pct} puncte procentuale",
    churchLabel: "Plătesc impozit bisericesc",
    churchHint: "{satz} % din impozitul pe salariu",
    kasseLabel: "Casa de asigurări de sănătate",
    kasseAvg: "Medie (contribuție suplimentară {pct})",
    kasseHint2027: "Rata acestei case pentru 2027 nu este încă definitivă; calculul folosește {pct}.",
    kasseSaving: "Cu {kasse} ({pct}) v-ar rămâne {eur} mai mult net pe lună.",
    kasseCheapest: "Sunteți deja la cea mai ieftină casă din această listă.",
    kinderLabel: "Copii sub 25 de ani",
    kinderHint: "De la al 2-lea copil, contribuție de îngrijire mai mică; deducerile pentru copii reduc Soli și impozitul bisericesc. Alocația (Kindergeld) se plătește separat.",
    pkvLabel: "Asigurare privată de sănătate (PKV)",
    pkvHint: "Angajatorul plătește jumătate, maximum {max} pe lună",
    pkvBeitragLabel: "Prima PKV inclusiv îngrijire / lună",
    pkvRow: "Contribuție proprie PKV ({beitrag} − {zuschuss} subvenție)",
    pkvJaeg: "Angajații pot trece la PKV doar de la {grenze} brut pe lună (plafonul asigurării obligatorii {jahr}).",
    freibetragLabel: "Sumă scutită de impozit pe an (ELStAM)",
    freibetragHint: "Înregistrată de fisc, de ex. pentru costuri mari de navetă (§ 39a EStG). Reduce impozitul pe salariu, nu contribuțiile sociale.",
    disclaimer: `Impozitul pe salariu urmează algoritmul oficial ${PAP_PRUEFUNG.jahr} al Ministerului german de Finanțe, verificat cu ${PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} de cazuri. Nu constituie consultanță fiscală.`,
    result: "Rezultat",
    dateChip: standChip("ro"),
    copyAria: "Copiază linkul rezultatului",
    copyTitle: "Copiază un link către acest rezultat",
    copied: "Copiat!",
    share: "Distribuie",
    annualNet: "Salariu net anual",
    monthlyNet: "Salariu net lunar",
    equals: "Echivalent",
    perMonthWord: "/ lună",
    netShare: "Procent net",
    fullAnalysisSub: "Toate cele 6 clase de impozitare, 2027 vs. 2026 și salariul net pe oră",
    distribution: "Împărțirea brut – net",
    legendNet: "Salariu net",
    legendTax: "Impozit și Soli",
    legendSv: "Asigurări sociale",
    netWord: "Net",
    detailed: "Detaliere completă",
    grossSalary: "Salariu brut",
    totalTaxes: "Impozite total",
    incomeTax: "Impozit pe venit (Lohnsteuer)",
    soli: "Contribuția de solidaritate (Soli)",
    churchTax: "Impozit bisericesc",
    totalSv: "Contribuții sociale total",
    pension: "Asigurare de pensie (9,30 %)",
    health: "Asigurare de sănătate",
    care: "Asigurare de îngrijire",
    unemployment: "Asigurare de șomaj (1,30 %)",
    marginalRate: "Cota marginală",
    avgRate: "Cota medie de impozitare",
    blTitle: "Cum diferă salariul net în funcție de land",
    blSub: "Impozit bisericesc (8 % vs. 9 %) și asigurarea de îngrijire regională",
    bl8: "8 % imp. bisericesc",
    bl8States: "Bavaria și Baden-Württemberg",
    bl9: "9 % imp. bisericesc",
    bl9States: "Celelalte 14 landuri",
    blChurchIn: "Cu impozit bisericesc în",
    netLabelShort: "Net",
    yearCompareTitle: "Comparație",
    yearCompareVs: "vs.",
    yearCompareSuffix: "(contribuții și impozit)",
    diff: "Diferență",
    net: "Net",
    selectedYear: "Anul ales",
    compareYear: "Anul de comparație",
    taxYearWord: "An fiscal",
    netDiff: "Diferența netă calculată",
    diffTax: "din care impozit, soli și impozit bisericesc",
    diffSv: "din care contribuții sociale",
    provisional: "proiect",
    provisionalTip: "Reforma fiscală 2027: proiectul guvernului (documentul Bundestag 21/8235) nu a fost încă adoptat. Tariful, suma scutită și deducerea forfetară se mai pot schimba. Contribuțiile sociale pentru 2027 sunt definitive.",
    monthlyAdj: "lunar",
    annualAdj: "anual",
    perYearWord: "/ an",
    perMonthWord2: "/ lună",
    yearWord: "an",
    monthShort: "lună",
  },
  tr: {
    inputParams: "Giriş · Parametreler",
    yourGross: "Brüt maaşınız",
    perMonth: "/ay",
    perYear: "/yıl",
    grossPerMonth: "Aylık brüt maaş",
    errInvalid: "Lütfen geçerli bir tutar girin",
    errPositive: "Tutar pozitif olmalıdır",
    errMax: "Azami tutar: 200.000 €",
    sliderAria: "Brüt maaş kaydırıcısı",
    taxYear: "Vergi yılı",
    scenarioLabel: "Vergi kuralları 2027",
    scenarioOhne: "Ocak 2027",
    scenarioStufe1: "Reformla",
    scenarioVoll: "2028 aşaması",
    scenarioOhneHint: "İşverenler Ocak 2027'den itibaren böyle hesaplar: ücret vergisi şimdilik 2026 kurallarına göre (Maliye Bakanlığı yazısı, 4.12.2026), sosyal sigorta kesintileri yeni 2027 değerleriyle.",
    scenarioStufe1Hint: `Yasa tasarısına göre 2027 vergi reformu, henüz kabul edilmedi: temel muafiyet ${GRUNDFREIBETRAG.entwurf2027.toLocaleString("de-DE")} €, çalışan götürü gider indirimi 1.430 €. 1.1.2027'den itibaren geriye dönük uygulanabilir.`,
    scenarioVollHint: `Tasarının ikinci aşaması, 1.1.2028'den itibaren: temel muafiyet ${GRUNDFREIBETRAG.stufe2028.toLocaleString("de-DE")} €. Sosyal sigorta 2027 değerleriyle; 2028 değerleri henüz belli değil.`,
    basisJanuar: "Ocak 2027 itibarıyla hesaplama",
    churchHintOffen: "Ücret vergisi üzerinden %9, Bavyera ve Baden-Württemberg'de %8",
    landLabel: "Eyalet",
    landNone: "Belirtilmedi",
    landHint: "Yalnızca kilise vergisini, Saksonya'da ayrıca bakım sigortasını etkiler.",
    disclaimerEntwurf: "Vergi, henüz kabul edilmemiş yasa tasarısına (Bundestag belgesi 21/8235) göredir. Vergi danışmanlığı yerine geçmez.",
    yearCompareText: "Aynı brüt maaşta 2027 net maaşınız, yükselen prim tavanları ve çocuksuzlar için bakım ek primi (0,6 yerine 0,9 puan) nedeniyle değişir. Vergi tarifesi yalnızca reform kabul edilirse değişir (yukarıdan seçilebilir).",
    taxClass: "Vergi sınıfı (Steuerklasse)",
    moreOptions: "Diğer seçenekler",
    childlessLabel: "Çocuksuz ve 23 yaş üstü",
    childlessHint: "Bakım sigortası +{pct} puan",
    churchLabel: "Kilise vergisi ödüyorum",
    churchHint: "Ücret vergisi üzerinden %{satz}",
    kasseLabel: "Sağlık sigortası (Krankenkasse)",
    kasseAvg: "Ortalama (ek prim {pct})",
    kasseHint2027: "Bu kasanın 2027 oranı henüz kesinleşmedi; {pct} ile hesaplanıyor.",
    kasseSaving: "{kasse} ({pct}) ile ayda {eur} daha fazla net kalırdı.",
    kasseCheapest: "Zaten bu listedeki en uygun kasadasınız.",
    kinderLabel: "25 yaş altı çocuklar",
    kinderHint: "2. çocuktan itibaren bakım primi düşer; çocuk muafiyetleri Soli ve kilise vergisini azaltır. Çocuk parası (Kindergeld) maaşla değil ayrıca ödenir.",
    pkvLabel: "Özel sağlık sigortası (PKV)",
    pkvHint: "İşveren yarısını öder, ayda en fazla {max}",
    pkvBeitragLabel: "Bakım dahil aylık PKV primi",
    pkvRow: "PKV kendi payı ({beitrag} − {zuschuss} katkı)",
    pkvJaeg: "Çalışanlar PKV'ye ancak ayda {grenze} brüt üzerinde geçebilir (zorunlu sigorta sınırı {jahr}).",
    freibetragLabel: "Yıllık vergi muafiyeti (ELStAM)",
    freibetragHint: "Vergi dairesinin işlediği muafiyet, ör. yüksek yol masrafları için (§ 39a EStG). Ücret vergisini düşürür, sosyal primleri değil.",
    disclaimer: `Ücret vergisi, Alman Maliye Bakanlığı'nın resmî ${PAP_PRUEFUNG.jahr} hesaplama planına göre hesaplanır ve ${PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} örnekle kontrol edilmiştir. Vergi danışmanlığı yerine geçmez.`,
    result: "Sonuç",
    dateChip: standChip("tr"),
    copyAria: "Sonuç bağlantısını kopyala",
    copyTitle: "Bu sonucun bağlantısını kopyala",
    copied: "Kopyalandı!",
    share: "Paylaş",
    annualNet: "Yıllık net maaş",
    monthlyNet: "Aylık net maaş",
    equals: "Karşılığı",
    perMonthWord: "/ ay",
    netShare: "Net oranı",
    fullAnalysisSub: "6 vergi sınıfı, 2027–2026 karşılaştırması ve saatlik net ücret",
    distribution: "Brütten nete dağılım",
    legendNet: "Net maaş",
    legendTax: "Gelir vergisi ve Soli",
    legendSv: "Sosyal sigorta",
    netWord: "Net",
    detailed: "Ayrıntılı döküm",
    grossSalary: "Brüt maaş",
    totalTaxes: "Toplam vergiler",
    incomeTax: "Gelir vergisi (Lohnsteuer)",
    soli: "Dayanışma vergisi (Soli)",
    churchTax: "Kilise vergisi",
    totalSv: "Toplam sosyal sigorta",
    pension: "Emeklilik sigortası (%9,30)",
    health: "Sağlık sigortası",
    care: "Bakım sigortası",
    unemployment: "İşsizlik sigortası (%1,30)",
    marginalRate: "Marjinal vergi oranı",
    avgRate: "Ortalama vergi oranı",
    blTitle: "Net maaşınız eyalete göre nasıl değişir",
    blSub: "Kilise vergisi (%8 / %9) ve bölgesel bakım sigortası",
    bl8: "%8 kilise vergisi",
    bl8States: "Bavyera ve Baden-Württemberg",
    bl9: "%9 kilise vergisi",
    bl9States: "Diğer 14 eyalet",
    blChurchIn: "Kilise vergisiyle,",
    netLabelShort: "Net",
    yearCompareTitle: "Karşılaştırma",
    yearCompareVs: "–",
    yearCompareSuffix: "(sosyal sigorta ve vergi)",
    diff: "Fark",
    net: "Net",
    selectedYear: "Seçilen yıl",
    compareYear: "Karşılaştırma yılı",
    taxYearWord: "Vergi yılı",
    netDiff: "Hesaplanan net fark",
    diffTax: "bunun vergi, soli ve kilise vergisi kısmı",
    diffSv: "bunun sosyal sigorta kısmı",
    provisional: "taslak",
    provisionalTip: "2027 vergi reformu: hükümet tasarısı (Bundestag belgesi 21/8235) henüz kabul edilmedi. Tarife, temel muafiyet ve götürü gider indirimi değişebilir. 2027 sosyal sigorta değerleri kesindir.",
    monthlyAdj: "aylık",
    annualAdj: "yıllık",
    perYearWord: "/ yıl",
    perMonthWord2: "/ ay",
    yearWord: "yıl",
    monthShort: "ay",
  },
  uk: {
    inputParams: "Дані · Параметри",
    yourGross: "Ваша зарплата брутто",
    perMonth: "/міс.",
    perYear: "/рік",
    grossPerMonth: "Зарплата брутто на місяць",
    errInvalid: "Введіть коректну суму",
    errPositive: "Сума має бути додатною",
    errMax: "Максимальна сума: 200 000 €",
    sliderAria: "Повзунок зарплати брутто",
    taxYear: "Податковий рік",
    scenarioLabel: "Податкові правила 2027",
    scenarioOhne: "Із січня",
    scenarioStufe1: "З реформою",
    scenarioVoll: "Етап 2028",
    scenarioOhneHint: "Так роботодавці розраховують зарплату із січня 2027 року: податок поки що за правилами 2026 року (лист BMF від 4.12.2026), соціальні внески — за новими значеннями 2027 року.",
    scenarioStufe1Hint: `Податкова реформа 2027 за законопроєктом, ще не ухвалена: базова неоподатковувана сума ${GRUNDFREIBETRAG.entwurf2027.toLocaleString("de-DE")} €, паушальна сума для працівників 1.430 €. Може діяти заднім числом із 1.1.2027.`,
    scenarioVollHint: `Другий етап законопроєкту з 1.1.2028: базова неоподатковувана сума ${GRUNDFREIBETRAG.stufe2028.toLocaleString("de-DE")} €. Внески — за значеннями 2027 року; значення 2028 року ще невідомі.`,
    basisJanuar: "Розрахунок із січня 2027",
    churchHintOffen: "9 % податку на зарплату, у Баварії та Баден-Вюртемберзі 8 %",
    landLabel: "Федеральна земля",
    landNone: "Не вказано",
    landHint: "Впливає лише на церковний податок, а в Саксонії — також на страхування догляду.",
    disclaimerEntwurf: "Податок розраховано за законопроєктом (документ Бундестагу 21/8235), який ще не ухвалено. Не є податковою консультацією.",
    yearCompareText: "За тієї самої суми брутто нетто у 2027 році змінюється через вищі граничні суми внесків і надбавку на догляд для бездітних (0,9 замість 0,6 пункту). Податковий тариф зміниться лише тоді, коли реформу ухвалять (можна вибрати вище).",
    taxClass: "Податковий клас (Steuerklasse)",
    moreOptions: "Інші параметри",
    childlessLabel: "Без дітей і старше 23 років",
    childlessHint: "Страхування догляду +{pct} в. п.",
    churchLabel: "Сплачую церковний податок",
    churchHint: "{satz} % податку на зарплату",
    kasseLabel: "Лікарняна каса",
    kasseAvg: "Середнє (додатковий внесок {pct})",
    kasseHint2027: "Ставка цієї каси на 2027 рік ще не остаточна; розрахунок за ставкою {pct}.",
    kasseSaving: "З {kasse} ({pct}) у вас залишалося б на {eur} більше нетто на місяць.",
    kasseCheapest: "Ви вже в найдешевшій касі з цього списку.",
    kinderLabel: "Діти до 25 років",
    kinderHint: "З 2-ї дитини нижчий внесок на догляд; пільги на дітей зменшують Soli і церковний податок. Kindergeld виплачується окремо, не із зарплатою.",
    pkvLabel: "Приватне медичне страхування (PKV)",
    pkvHint: "Роботодавець платить половину, максимум {max} на місяць",
    pkvBeitragLabel: "Внесок PKV з доглядом на місяць",
    pkvRow: "Власна частка PKV ({beitrag} − {zuschuss} доплата)",
    pkvJaeg: "Працівники можуть перейти в PKV лише від {grenze} брутто на місяць (межа обов'язкового страхування {jahr}).",
    freibetragLabel: "Річна податкова пільга (ELStAM)",
    freibetragHint: "Пільга, внесена податковою, напр. за великі витрати на дорогу (§ 39a EStG). Зменшує податок на зарплату, не соціальні внески.",
    disclaimer: `Податок на зарплату розраховано за офіційним алгоритмом Міністерства фінансів Німеччини ${PAP_PRUEFUNG.jahr} року, перевірено на ${PAP_PRUEFUNG.faelle.toLocaleString("de-DE")} прикладів. Не є податковою консультацією.`,
    result: "Результат",
    dateChip: standChip("uk"),
    copyAria: "Копіювати посилання на результат",
    copyTitle: "Скопіювати посилання на цей результат",
    copied: "Скопійовано!",
    share: "Поділитися",
    annualNet: "Чиста зарплата за рік",
    monthlyNet: "Чиста зарплата на місяць",
    equals: "Відповідає",
    perMonthWord: "/ місяць",
    netShare: "Частка нетто",
    fullAnalysisSub: "Усі 6 податкових класів, 2027 і 2026, погодинна оплата нетто",
    distribution: "Розподіл брутто – нетто",
    legendNet: "Зарплата нетто",
    legendTax: "Податок і Soli",
    legendSv: "Соціальне страхування",
    netWord: "Нетто",
    detailed: "Детальний розрахунок",
    grossSalary: "Зарплата брутто",
    totalTaxes: "Податки разом",
    incomeTax: "Податок на доходи (Lohnsteuer)",
    soli: "Збір солідарності (Soli)",
    churchTax: "Церковний податок",
    totalSv: "Соціальні внески разом",
    pension: "Пенсійне страхування (9,30 %)",
    health: "Медичне страхування",
    care: "Страхування догляду",
    unemployment: "Страхування на випадок безробіття (1,30 %)",
    marginalRate: "Гранична ставка податку",
    avgRate: "Середня ставка податку",
    blTitle: "Як нетто залежить від федеральної землі",
    blSub: "Церковний податок (8 % чи 9 %) і регіональне страхування догляду",
    bl8: "8 % церк. податок",
    bl8States: "Баварія та Баден-Вюртемберг",
    bl9: "9 % церк. податок",
    bl9States: "Інші 14 земель",
    blChurchIn: "З церковним податком у",
    netLabelShort: "Нетто",
    yearCompareTitle: "Порівняння",
    yearCompareVs: "і",
    yearCompareSuffix: "(внески й податок)",
    diff: "Різниця",
    net: "Нетто",
    selectedYear: "Обраний рік",
    compareYear: "Рік для порівняння",
    taxYearWord: "Податковий рік",
    netDiff: "Розрахована різниця нетто",
    diffTax: "з них податки, солідарний збір і церковний податок",
    diffSv: "з них соціальні внески",
    provisional: "проєкт",
    provisionalTip: "Податкова реформа 2027: урядовий законопроєкт (документ Бундестагу 21/8235) ще не ухвалено. Тариф, неоподатковуваний мінімум і паушальна сума можуть змінитися. Соціальні внески на 2027 рік остаточні.",
    monthlyAdj: "щомісяця",
    annualAdj: "щороку",
    perYearWord: "/ рік",
    perMonthWord2: "/ місяць",
    yearWord: "рік",
    monthShort: "міс.",
  },
};

/* ─── Animated number hook ─────────────────────────────────────────── */
function useAnimatedValue(target: number, duration = 380) {
  const [display, setDisplay] = useState(target);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    const startVal = display;
    const startTime = performance.now();

    if (raf.current) cancelAnimationFrame(raf.current);

    function tick(now: number) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startVal + (target - startVal) * eased);
      if (progress < 1) raf.current = requestAnimationFrame(tick);
    }

    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, duration]);

  return display;
}

/* ─── SVG Donut chart (LARGE PROPER SIZE) ──────────────────────────── */
function DonutChart({ steuer, sv, netto, total }: {
  steuer: number; sv: number; netto: number; total: number;
}) {
  const R    = 58;
  const circ = 2 * Math.PI * R;
  const pct  = (v: number) => (total > 0 ? v / total : 0);

  const nettoArc  = pct(netto)  * circ;
  const steuerArc = pct(steuer) * circ;
  const svArc     = pct(sv)     * circ;

  const svOff     = nettoArc + steuerArc;
  const steuerOff = nettoArc;

  const arc = (len: number, off: number, color: string) => (
    <circle
      r={R} cx={70} cy={70}
      fill="none"
      stroke={color}
      strokeWidth={12}
      strokeDasharray={`${len} ${circ - len}`}
      strokeDashoffset={-off + circ * 0.25}
      strokeLinecap="butt"
      style={{ transition: "stroke-dasharray 0.5s cubic-bezier(0.4,0,0.2,1)" }}
    />
  );

  return (
    <svg viewBox="0 0 140 140" className="w-[130px] h-[130px] sm:w-[140px] sm:h-[140px] -rotate-90 flex-shrink-0" aria-hidden="true">
      <circle r={R} cx={70} cy={70} fill="none" stroke="rgba(16,24,40,0.08)" strokeWidth={12} />
      {arc(svArc,     svOff,     "#6B7280")}
      {arc(steuerArc, steuerOff, "#E60A1C")}
      {arc(nettoArc,  0,         "#0E9F6E")}
    </svg>
  );
}

/* ─── Breakdown progress bar ───────────────────────────────────────── */
function BreakdownBar({ steuer, sv, netto, total }: {
  steuer: number; sv: number; netto: number; total: number;
}) {
  const pct = (v: number) => `${total > 0 ? ((v / total) * 100).toFixed(1) : 0}%`;
  return (
    <div className="flex h-3.5 rounded-full overflow-hidden w-full gap-1 p-0.5 bg-black/[0.04] border border-black/[0.08]" role="img" aria-label="Gehaltsverteilung">
      <div className="progress-bar-fill rounded-l-full shadow-sm" style={{ width: pct(netto),  background: "#0E9F6E" }} />
      <div className="progress-bar-fill shadow-sm"                style={{ width: pct(steuer), background: "#E60A1C" }} />
      <div className="progress-bar-fill rounded-r-full shadow-sm" style={{ width: pct(sv),     background: "#6B7280" }} />
    </div>
  );
}

/** Betrag mit Vorzeichen, "±0,00 €" bei Gleichstand. */
function mitVorzeichen(v: number): string {
  return `${v >= 0.005 ? "+" : v <= -0.005 ? "−" : "±"}${formatEUR(Math.abs(v))}`;
}

/* ─── Main Calculator ──────────────────────────────────────────────── */
interface CalculatorProps {
  initialBrutto?: number;
  initialJahr?: Steuerjahr;
  initialSk?: Steuerklasse;
  /** Show the "full analysis" deep-link CTA under the result. Off on the /rechner/[betrag] pages to avoid a self-link. */
  deepLink?: boolean;
  /** UI language. Defaults to German; pass "en" on the English landing page. */
  lang?: Lang;
  /**
   * Overrides the byline's "zuletzt aktualisiert" date with the page's own date
   * (lib/pageDates.ts). `null` hides the date — for pages that already show
   * their single "Aktualisiert am" line elsewhere.
   */
  standDisplay?: string | null;
  /** Bundesland-Seiten: Slug des Landes (LAENDER in data/kassenliste.ts) als Voreinstellung. */
  initialLand?: string;
  /** Steuerregeln 2027 beim Laden. Nur die Seite zur Steuerreform startet mit dem Entwurf. */
  initialSzenario?: Szenario;
  /**
   * Startseite: Netto 2026, Netto ab Januar 2027 und Netto mit Steuerreform
   * immer untereinander zeigen, mit der Differenz pro Monat und Jahr — ohne dass
   * der Nutzer etwas umschalten muss. Ersetzt das aufklappbare
   * Jahresvergleich-Akkordeon.
   */
  jahresvergleich?: boolean;
}

export default function Calculator({ initialBrutto = 3800, initialJahr = SEITENJAHR, initialSk = 1, deepLink = true, lang = "de", standDisplay, initialLand = "", initialSzenario = STANDARD_SZENARIO_2027, jahresvergleich = false }: CalculatorProps = {}) {
  const t = T[lang];
  const skInfo = STEUERKLASSE_INFO[lang];
  const [bruttoMonat,  setBruttoMonat]  = useState<number>(initialBrutto);
  const [inputStr,     setInputStr]     = useState<string>(String(initialBrutto));
  const [inputError,   setInputError]   = useState<string>("");
  const [jahr,         setJahr]         = useState<Steuerjahr>(initialJahr);
  const [steuerklasse, setSteuerklasse] = useState<Steuerklasse>(initialSk);
  const [kinderlosUeber23, setKinderlosUeber23] = useState(true);
  const [kirche,       setKirche]       = useState(false);
  const [isJahresansicht, setIsJahresansicht]   = useState(false);
  const [copied,       setCopied]       = useState(false);
  const [showBundesland, setShowBundesland] = useState(false);
  const [showYearCompare, setShowYearCompare] = useState(false);
  const [szenario,     setSzenario]     = useState<Szenario>(initialSzenario);
  /** "" = nicht angegeben; sonst Slug aus LAENDER. */
  const [land,         setLand]         = useState<string>(initialLand);
  /** "" = Durchschnitts-Zusatzbeitrag; sonst Slug aus data/kassenliste.ts. */
  const [kasseSlug,    setKasseSlug]    = useState<string>("");
  const [kinder,       setKinder]       = useState<number>(0);
  const [pkv,          setPkv]          = useState(false);
  const [pkvBeitrag,   setPkvBeitrag]   = useState<number>(650);
  const [freibetrag,   setFreibetrag]   = useState<number>(0);

  const verheiratet = steuerklasse === 3 || steuerklasse === 4 || steuerklasse === 5;

  /* Sync URL params on mount */
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const b = parseFloat(p.get("brutto") ?? "");
    const j = parseInt(p.get("jahr")    ?? "");
    const s = parseInt(p.get("sk")      ?? "");
    if (!isNaN(b) && b > 0 && b <= 200000) { setBruttoMonat(b); setInputStr(String(b)); }
    if (j === 2026 || j === 2027)           setJahr(j as Steuerjahr);
    if (s >= 1 && s <= 6)                   setSteuerklasse(s as Steuerklasse);
    const sz = (Object.keys(SZENARIO_PARAM) as Szenario[]).find((k) => SZENARIO_PARAM[k] === p.get("sz"));
    if (sz) setSzenario(sz);
    const landParam = p.get("land");
    if (landParam && LAENDER.some((l) => l.slug === landParam)) setLand(landParam);
    // Weitere Optionen (seit 25.10.2026 im Teilen-Link)
    if (p.get("kirche") === "1")            setKirche(true);
    if (p.get("kl") === "0")                setKinderlosUeber23(false);
    const kasseParam = p.get("kasse");
    if (kasseParam && findKasse(kasseParam)) setKasseSlug(kasseParam);
    const kinderParam = parseInt(p.get("kinder") ?? "");
    if (kinderParam >= 1 && kinderParam <= 6) setKinder(kinderParam);
    const pkvParam = parseFloat(p.get("pkv") ?? "");
    if (!isNaN(pkvParam) && pkvParam > 0 && pkvParam <= 5000) { setPkv(true); setPkvBeitrag(pkvParam); }
    const fbParam = parseFloat(p.get("fb") ?? "");
    if (!isNaN(fbParam) && fbParam > 0 && fbParam <= 100000) setFreibetrag(fbParam);
  }, []);

  /* Input validation */
  const handleBruttoChange = useCallback((raw: string) => {
    setInputStr(raw);
    const val = parseFloat(raw.replace(",", "."));
    if (raw === "" || isNaN(val)) {
      setInputError(t.errInvalid);
      setBruttoMonat(0);
    } else if (val < 0) {
      setInputError(t.errPositive);
      setBruttoMonat(0);
    } else if (val > 200000) {
      setInputError(t.errMax);
      setBruttoMonat(200000);
    } else {
      setInputError("");
      setBruttoMonat(val);
    }
  }, [t]);

  const sliderPct = Math.min((bruttoMonat || 0) / 20000, 1) * 100;

  /*
   * Bundesland: ändert nur den Kirchensteuersatz (8 % in Bayern und
   * Baden-Württemberg, sonst 9 %) und in Sachsen den Arbeitnehmeranteil der
   * Pflegeversicherung. Alle Wettbewerber fragen es ab (Dez. 2026).
   */
  const landKz = LAENDER.find((l) => l.slug === land)?.kz;
  const kirchensteuerPct = landKz === "BY" || landKz === "BW" ? 8 : 9;
  const sachsen = landKz === "SN";

  /*
   * Krankenkasse: Der Zusatzbeitrag der gewählten Kasse ersetzt den
   * Durchschnitt, 2027 mit ihrem neuen Satz. Kassen ohne Satz 2027 rechnen mit
   * dem bisherigen weiter — darauf weist der Hinweis unter der Auswahl hin.
   */
  const kasse = findKasse(kasseSlug);
  const guenstigste = guenstigsteKasse(jahr, landKz);

  /*
   * Kinder und PKV (netto-check und Finanztip fragen beides ab, Okt. 2026).
   * Mit Kindern entfällt der Kinderlosenzuschlag, ebenso in Klasse II: die gibt
   * es nur mit Kind. Die Zahl der Kinderfreibeträge folgt dem üblichen
   * ELStAM-Merkmal: 1,0 je Kind in Klasse III/IV, 0,5 in Klasse I/II, keine in
   * V/VI (Engine).
   */
  const basis = useMemo(() => ({
    bruttoMonat: Math.max(0, bruttoMonat || 0),
    verheiratet,
    steuerklasse,
    kinderlosUeber23: kinder > 0 || steuerklasse === 2 ? false : kinderlosUeber23,
    pvKinderUnter25: kinder,
    kinderfreibetraege: kinder * (steuerklasse === 3 || steuerklasse === 4 ? 1 : 0.5),
    pkvBeitragMonat: pkv ? Math.max(0, pkvBeitrag || 0) : undefined,
    freibetragJahr: freibetrag > 0 ? freibetrag : undefined,
    kirche,
    kirchensteuerSatz: kirchensteuerPct / 100,
    sachsen,
  }), [bruttoMonat, verheiratet, steuerklasse, kinder, kinderlosUeber23, pkv, pkvBeitrag, freibetrag, kirche, kirchensteuerPct, sachsen]);

  const rechne = useCallback((y: Steuerjahr, sz: Szenario, extra: { kirche?: boolean; kirchensteuerSatz?: number; sachsen?: boolean; zusatzbeitragPct?: number; sv2027?: Sv2027 } = {}) => {
    const { zusatzbeitragPct = kasse ? satzImJahr(kasse, y) : undefined, ...rest } = extra;
    return calculateNetto({
      ...basis,
      ...rest,
      jahr: y,
      szenario: sz,
      kvZusatzbeitrag: zusatzbeitragPct === undefined ? undefined : zusatzbeitragPct / 100,
    });
  }, [basis, kasse]);

  const result = useMemo(() => rechne(jahr, szenario), [rechne, jahr, szenario]);

  /** Mehr Netto bei der günstigsten wählbaren Kasse — für den Spar-Hinweis. */
  const kassenErsparnis = useMemo(
    () => rechne(jahr, szenario, { zusatzbeitragPct: satzImJahr(guenstigste, jahr) }).nettoMonat - result.nettoMonat,
    [rechne, jahr, szenario, guenstigste, result]
  );

  /** PKV: Höchstzuschuss des Arbeitgebers (Engine bei sehr hoher Prämie) und Wechselgrenze. */
  const pkvHoechstzuschuss = useMemo(() => calculateNetto({
    bruttoMonat: 20000, jahr, verheiratet: false, kinderlosUeber23: false, kirche: false, sachsen, pkvBeitragMonat: 100000,
  }).sv.pkvZuschussMonat ?? 0, [jahr, sachsen]);
  const jaegMonat = jahr === 2027
    ? SV_RECHENGROESSEN_2027_ENTWURF.versicherungspflichtgrenzeMonat
    : VERSICHERUNGSPFLICHTGRENZE_2026.monat;

  /* Bundesland-Vergleich: mit Kirchensteuer, 8 % gegen 9 %, ohne die Besonderheit in Sachsen. */
  const resBW_BY = useMemo(() => rechne(jahr, szenario, { kirche: true, kirchensteuerSatz: 0.08, sachsen: false }), [rechne, jahr, szenario]);
  const resOtherStates = useMemo(() => rechne(jahr, szenario, { kirche: true, kirchensteuerSatz: 0.09, sachsen: false }), [rechne, jahr, szenario]);

  const otherYear = jahr === SEITENJAHR ? VORJAHR : SEITENJAHR;
  const resOtherYear = useMemo(() => rechne(otherYear, szenario), [rechne, otherYear, szenario]);
  const diffYear = result.nettoMonat - resOtherYear.nettoMonat;

  /*
   * Die drei festen Werte 2026, ab Januar 2027 und mit Steuerreform, unabhängig
   * von der Auswahl oben: für den Vergleich auf der Startseite und die nächsten
   * Schritte unter dem Ergebnis.
   */
  const vergleich = useMemo(() => {
    const n2026 = rechne(2026, "ohneReform"), januar = rechne(2027, "ohneReform"), reform = rechne(2027, "entwurf2027");
    // Wirkung der Reform allein: gleiche Sozialabgaben und gleicher Zusatzbeitrag (siehe reformEntlastung in lib/vergleich2027.ts).
    const nurSteuer = rechne(2027, "entwurf2027", { sv2027: "beschlossen", zusatzbeitragPct: kasse ? satzImJahr(kasse, 2026) : undefined });
    return {
      n2026,
      reformPlus: n2026.steuer.summeMonat - nurSteuer.steuer.summeMonat,
      zeilen: [
        { titel: "Ab Januar 2027", zusatz: "", n: januar },
        { titel: "Mit Steuerreform 2027", zusatz: "Entwurf", n: reform },
      ].map((z) => ({ ...z, diffMonat: z.n.nettoMonat - n2026.nettoMonat, diffJahr: z.n.nettoJahr - n2026.nettoJahr })),
    };
  }, [rechne, kasse]);

  const animatedNetto = useAnimatedValue(
    isJahresansicht ? result.nettoJahr : result.nettoMonat
  );

  /* Share / copy link */
  const handleCopy = useCallback(async () => {
    const url = new URL(window.location.href.split("?")[0]);
    url.searchParams.set("brutto", bruttoMonat.toFixed(0));
    url.searchParams.set("jahr",   String(jahr));
    url.searchParams.set("sk",     String(steuerklasse));
    if (jahr === 2027 && szenario !== initialSzenario) url.searchParams.set("sz", SZENARIO_PARAM[szenario]);
    if (land) url.searchParams.set("land", land);
    if (kirche) url.searchParams.set("kirche", "1");
    if (!kinderlosUeber23 && kinder === 0) url.searchParams.set("kl", "0");
    if (kinder > 0) url.searchParams.set("kinder", String(kinder));
    if (pkv && pkvBeitrag > 0) url.searchParams.set("pkv", pkvBeitrag.toFixed(0));
    else if (kasseSlug) url.searchParams.set("kasse", kasseSlug);
    if (freibetrag > 0) url.searchParams.set("fb", freibetrag.toFixed(0));
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* ignore */ }
  }, [bruttoMonat, jahr, steuerklasse, szenario, initialSzenario, land, kirche, kinderlosUeber23, kinder, pkv, pkvBeitrag, kasseSlug, freibetrag]);

  const showVal = (monthly: number) => isJahresansicht ? monthly * 12 : monthly;

  // KV- und PV-Satz sind nicht fix: die KV hängt am Zusatzbeitrag der gewählten
  // Kasse, die PV an Kinderlosigkeit und Sachsen. Der Satz wird daher aus dem
  // Ergebnis gelesen und lokalisiert formatiert, statt im Label festzustehen.
  const formatPct = (value: number) =>
    new Intl.NumberFormat(NUM_LOCALE[lang], {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value) + " %";
  const sm = result.sv.summeMonat;
  const tm = result.steuer.summeMonat;
  const nm = result.nettoMonat;
  const bm = result.bruttoMonat;

  return (
    // Mobil steht die Prüf-Byline unter der Rechenkarte statt darüber: Sie bricht
    // bei 375 px auf zwei Zeilen um und schob das Eingabefeld unter den Falz.
    // Ab sm bleibt sie wie gehabt über dem Rechner.
    <div className="w-full flex flex-col">
      <div className="order-last sm:order-first flex justify-center mt-4 sm:mt-0 sm:mb-6">
        <ReviewerByline lang={lang} updatedDisplay={standDisplay} />
      </div>
      <div className="rounded-3xl overflow-hidden border border-black/[0.12] bg-[#FFFFFF] shadow-sm w-full max-w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] w-full max-w-full min-w-0">

        {/* ═══ LEFT — Inputs ════════════════════════════════════════ */}
        <div className="p-4 sm:p-10 bg-[#FFFFFF] border-b lg:border-b-0 lg:border-r border-black/[0.10] flex flex-col justify-between w-full max-w-full min-w-0">

          <div className="w-full max-w-full min-w-0">
            {/* Header */}
            <div className="flex flex-row items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-8">
              <div>
                <p className="hidden sm:block font-mono text-xs uppercase tracking-widest text-black/50 mb-1 font-bold">{t.inputParams}</p>
                <h2 className="font-display text-lg sm:text-2xl font-extrabold text-[#16181D]">{t.yourGross}</h2>
              </div>
              {/* Monthly / Annual toggle */}
              <div className="flex items-center gap-1 bg-black/[0.04] border border-black/[0.10] rounded-2xl p-1 sm:p-1.5 text-sm font-semibold flex-shrink-0">
                {[{ label: t.perMonth, val: false }, { label: t.perYear, val: true }].map(({ label, val }) => (
                  <button
                    key={label}
                    id={`ansicht-${val ? "jahr" : "monat"}`}
                    onClick={() => setIsJahresansicht(val)}
                    className={`px-3.5 sm:px-4 py-2 rounded-xl transition-all ${
                      isJahresansicht === val ? "bg-[#E60A1C] text-white font-bold" : "text-black/60 hover:text-[#16181D]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Brutto input ────────────────────────────────────── */}
            <div className="mb-6 sm:mb-8 w-full max-w-full">
              <label htmlFor="brutto-input" className="text-base font-bold text-[#16181D] block mb-3">
                {t.grossPerMonth}
              </label>
              <div className="relative w-full max-w-full">
                <input
                  id="brutto-input"
                  type="number"
                  inputMode="decimal"
                  value={inputStr}
                  onChange={(e) => handleBruttoChange(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  className={`w-full max-w-full font-mono text-xl sm:text-2xl font-bold rounded-2xl border px-4 sm:px-6 py-3.5 sm:py-4.5 pr-14 sm:pr-20 transition-all outline-none ${
                    inputError
                      ? "border-red-500 bg-red-50 text-red-800 focus:border-red-500"
                      : "border-black/[0.12] bg-[#F1F3F5] text-[#16181D] focus:border-[#E60A1C] focus:bg-[#F1F3F5]"
                  }`}
                  min={0} max={200000} step={50}
                  aria-describedby={inputError ? "brutto-error" : undefined}
                  aria-invalid={!!inputError}
                />
                <span className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 text-black/50 font-mono text-sm sm:text-base font-bold">EUR</span>
              </div>
              {inputError && (
                <p id="brutto-error" role="alert" className="flex items-center gap-2 text-sm text-red-600 mt-2 font-medium">
                  <AlertCircle size={16} className="flex-shrink-0" />
                  {inputError}
                </p>
              )}

              {/* Salary slider */}
              <div className="mt-4 w-full max-w-full">
                <input
                  type="range"
                  id="brutto-slider"
                  aria-label={t.sliderAria}
                  min={500} max={20000} step={50}
                  value={Math.min(Math.max(bruttoMonat || 500, 500), 20000)}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setBruttoMonat(v);
                    setInputStr(String(v));
                    setInputError("");
                  }}
                  style={{ "--range-pct": `${sliderPct}%` } as React.CSSProperties}
                  className="w-full max-w-full block"
                />
                <div className="flex justify-between text-xs text-black/50 font-mono font-medium mt-1">
                  <span>500 €</span><span>20.000 €</span>
                </div>
              </div>
            </div>

            {/* ── Steuerjahr ────────────────────────────────────── */}
            <div className="mb-6 sm:mb-8 w-full max-w-full">
              <span className="text-base font-bold text-[#16181D] block mb-3">{t.taxYear}</span>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 w-full">
                {([SEITENJAHR, VORJAHR]).map((j) => (
                  <button
                    key={j}
                    id={`jahr-${j}`}
                    onClick={() => setJahr(j)}
                    aria-pressed={jahr === j}
                    className={`w-full py-3 sm:py-3.5 rounded-2xl text-sm sm:text-base font-bold border transition-all ${
                      jahr === j
                        ? "text-white border-transparent "
                        : "border-black/[0.12] text-black/60 hover:border-black/[0.20] hover:bg-black/[0.04] hover:text-[#16181D]"
                    }`}
                    style={jahr === j ? { background: "linear-gradient(135deg,#E60A1C,#FF2436)" } : undefined}
                  >
                    {j}
                  </button>
                ))}
              </div>
              {jahr === 2027 && (
                <div className="mt-4">
                  <span className="text-base font-bold text-[#16181D] block mb-3">{t.scenarioLabel}</span>
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5 w-full">
                    {([
                      { key: "ohneReform",  label: t.scenarioOhne },
                      { key: "entwurf2027", label: t.scenarioStufe1 },
                      { key: "stufe2028",   label: t.scenarioVoll },
                    ] as { key: Szenario; label: string }[]).map((s) => (
                      <button
                        key={s.key}
                        id={`szenario-${s.key}`}
                        onClick={() => setSzenario(s.key)}
                        aria-pressed={szenario === s.key}
                        className={`w-full py-2.5 sm:py-3 px-1 rounded-2xl text-xs sm:text-sm font-bold border transition-all ${
                          szenario === s.key
                            ? "text-white border-transparent"
                            : "border-black/[0.12] text-black/60 hover:border-black/[0.20] hover:bg-black/[0.04] hover:text-[#16181D]"
                        }`}
                        style={szenario === s.key ? { background: "linear-gradient(135deg,#E60A1C,#FF2436)" } : undefined}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-black/60 mt-2.5 leading-relaxed">
                    {szenario === "ohneReform" ? t.scenarioOhneHint : szenario === "stufe2028" ? t.scenarioVollHint : t.scenarioStufe1Hint}
                  </p>
                </div>
              )}
            </div>

            {/* ── Steuerklasse ──────────────────────────────────── */}
            <div className="mb-6 sm:mb-8 w-full max-w-full min-w-0">
              <span className="text-base font-bold text-[#16181D] block mb-3">{t.taxClass}</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 w-full max-w-full min-w-0">
                {([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => (
                  <button
                    key={sk}
                    id={`sk-${sk}`}
                    onClick={() => setSteuerklasse(sk)}
                    title={skInfo[sk]}
                    aria-pressed={steuerklasse === sk}
                    className={`sk-tab py-3 sm:py-3.5 rounded-2xl text-base sm:text-lg font-extrabold border transition-all w-full min-w-0 ${
                      steuerklasse === sk
                        ? "text-white border-transparent "
                        : "border-black/[0.12] text-black/60 hover:border-black/[0.20] hover:bg-black/[0.04] hover:text-[#16181D]"
                    }`}
                    style={steuerklasse === sk ? { background: "linear-gradient(135deg,#E60A1C,#FF2436)" } : undefined}
                  >
                    {sk}
                  </button>
                ))}
              </div>
              <p className="text-xs sm:text-sm text-black/70 mt-2.5 flex items-center gap-2 font-medium">
                <ChevronRight size={16} className="text-[#E60A1C] flex-shrink-0" />
                <span className="truncate">{skInfo[steuerklasse]}</span>
              </p>
            </div>

            {/* ── Toggles ───────────────────────────────────────── */}
            <div className="space-y-4 pt-6 border-t border-black/[0.10] mb-8">
              <p className="text-xs font-bold text-[#E60A1C] uppercase tracking-widest mb-4">{t.moreOptions}</p>
              {kinder === 0 && steuerklasse !== 2 && !pkv && <Toggle
                id="toggle-pflegeversicherung"
                checked={kinderlosUeber23}
                onChange={setKinderlosUeber23}
                label={t.childlessLabel}
                hint={t.childlessHint.replace("{pct}", lang === "en" ? (jahr === 2027 ? "0.9" : "0.6") : (jahr === 2027 ? "0,9" : "0,6"))}
              />}
              <Toggle
                id="toggle-kirchensteuer"
                checked={kirche}
                onChange={setKirche}
                label={t.churchLabel}
                hint={land ? t.churchHint.replace("{satz}", String(kirchensteuerPct)) : t.churchHintOffen}
              />
              <div>
                <label htmlFor="select-bundesland" className="block text-sm sm:text-base font-semibold text-[#16181D] mb-2">
                  {t.landLabel}
                </label>
                <select
                  id="select-bundesland"
                  value={land}
                  onChange={(e) => setLand(e.target.value)}
                  className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2.5 text-sm sm:text-base text-[#16181D] focus:border-[#E60A1C] outline-none"
                >
                  <option value="">{t.landNone}</option>
                  {LAENDER.map((l) => (
                    <option key={l.slug} value={l.slug}>{l.name}</option>
                  ))}
                </select>
                <p className="text-xs sm:text-sm text-black/60 mt-2 leading-relaxed">{t.landHint}</p>
              </div>
              {!pkv && <div>
                <label htmlFor="select-krankenkasse" className="block text-sm sm:text-base font-semibold text-[#16181D] mb-2">
                  {t.kasseLabel}
                </label>
                <select
                  id="select-krankenkasse"
                  value={kasseSlug}
                  onChange={(e) => setKasseSlug(e.target.value)}
                  className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2.5 text-sm sm:text-base text-[#16181D] focus:border-[#E60A1C] outline-none"
                >
                  <option value="">{t.kasseAvg.replace("{pct}", fmtZb(RECHENGROESSEN_2026.kvZusatzbeitragDurchschnitt * 100, lang))}</option>
                  {KASSEN_GRUPPEN.map((g) => (
                    <optgroup key={g.art} label={g.label}>
                      {KASSENLISTE.filter((k) => k.art === g.art).map((k) => (
                        <option key={k.slug} value={k.slug}>
                          {k.name} · {fmtZb(satzImJahr(k, jahr), lang)}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="text-xs sm:text-sm text-black/60 mt-2 leading-relaxed">
                  {kasse?.slug === guenstigste.slug
                    ? t.kasseCheapest
                    : kassenErsparnis >= 0.5
                      ? t.kasseSaving
                          .replace("{kasse}", guenstigste.name)
                          .replace("{pct}", fmtZb(satzImJahr(guenstigste, jahr), lang))
                          .replace("{eur}", formatEUR(kassenErsparnis))
                      : null}
                  {kasse && jahr === 2027 && (kasse.status === "offen" || kasse.status === "geplant")
                    ? <> {t.kasseHint2027.replace("{pct}", fmtZb(satzImJahr(kasse, jahr), lang))}</>
                    : null}
                </p>
              </div>}
              <div>
                <label htmlFor="select-kinder" className="block text-sm sm:text-base font-semibold text-[#16181D] mb-2">
                  {t.kinderLabel}
                </label>
                <select
                  id="select-kinder"
                  value={kinder}
                  onChange={(e) => setKinder(Number(e.target.value))}
                  className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2.5 text-sm sm:text-base text-[#16181D] focus:border-[#E60A1C] outline-none"
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n === 6 ? "6+" : n}</option>
                  ))}
                </select>
                {kinder > 0 ? <p className="text-xs sm:text-sm text-black/60 mt-2 leading-relaxed">{t.kinderHint}</p> : null}
              </div>
              <Toggle
                id="toggle-pkv"
                checked={pkv}
                onChange={setPkv}
                label={t.pkvLabel}
                hint={t.pkvHint.replace("{max}", formatEUR(pkvHoechstzuschuss))}
              />
              {pkv ? (
                <div>
                  <label htmlFor="input-pkv" className="block text-sm font-semibold text-[#16181D] mb-2">{t.pkvBeitragLabel}</label>
                  <div className="relative">
                    <input
                      id="input-pkv"
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={10}
                      value={pkvBeitrag}
                      onChange={(e) => setPkvBeitrag(Math.max(0, Number(e.target.value) || 0))}
                      className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2.5 pr-9 text-sm sm:text-base font-semibold text-[#16181D] focus:border-[#E60A1C] outline-none"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
                  </div>
                  {bruttoMonat > 0 && bruttoMonat <= jaegMonat ? (
                    <p className="text-xs sm:text-sm text-amber-800 mt-2 leading-relaxed">
                      {t.pkvJaeg.replace("{grenze}", formatEUR(jaegMonat)).replace("{jahr}", String(jahr))}
                    </p>
                  ) : null}
                </div>
              ) : null}
              <div>
                <label htmlFor="input-freibetrag" className="block text-sm sm:text-base font-semibold text-[#16181D] mb-2">{t.freibetragLabel}</label>
                <div className="relative">
                  <input
                    id="input-freibetrag"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step={100}
                    value={freibetrag}
                    onChange={(e) => setFreibetrag(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-white border border-black/[0.12] rounded-xl px-3 py-2.5 pr-9 text-sm sm:text-base font-semibold text-[#16181D] focus:border-[#E60A1C] outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-black/40 font-bold">€</span>
                </div>
                <p className="text-xs sm:text-sm text-black/60 mt-2 leading-relaxed">{t.freibetragHint}</p>
              </div>
            </div>

          </div>

          {/* Disclaimer */}
          <div className="flex gap-3 text-sm text-black/70 bg-[#F1F3F5] rounded-2xl p-4 border border-black/[0.10] leading-relaxed font-medium">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5 text-[#E60A1C]" />
            <span>{jahr === 2027 && szenario !== "ohneReform" ? t.disclaimerEntwurf : t.disclaimer}</span>
          </div>
        </div>

        {/* ═══ RIGHT — Results (LUXURY FINTECH DASHBOARD) ════════════ */}
        <div className="p-4 sm:p-10 bg-[#F4F5F7] text-[#16181D] flex flex-col justify-between w-full max-w-full min-w-0">

          <div className="w-full max-w-full min-w-0">
            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
              <span className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-widest px-3 sm:px-4 py-1.5 sm:py-2 bg-[#E60A1C]/15 border border-[#E60A1C]/30 text-[#E60A1C] rounded-full">
                <span className="w-2 h-2 rounded-full bg-[#E60A1C] animate-pulse flex-shrink-0" />
                {t.result.toUpperCase()} · {jahr}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-xl border border-black/[0.10] text-black/60 bg-black/[0.04]">
                  {t.dateChip}
                </span>
                <button
                  id="copy-link-btn"
                  onClick={handleCopy}
                  aria-label={t.copyAria}
                  title={t.copyTitle}
                  className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-semibold px-3 sm:px-3.5 py-1.5 rounded-xl border border-black/[0.10] text-black/80 bg-black/[0.04] hover:text-[#16181D] hover:bg-black/[0.06] hover:border-black/[0.18] transition-all"
                >
                  {copied
                    ? <><Check size={14} className="text-[#E60A1C]" /><span>{t.copied}</span></>
                    : <><Share2 size={14} /><span>{t.share}</span></>
                  }
                </button>
              </div>
            </div>

            {/* ── Main Netto Hero Card ───────────────────────────── */}
            <div className="bg-gradient-to-br from-[#F1F3F5] via-[#FFFFFF] to-[#FFFFFF] border border-black/[0.12] rounded-3xl p-5 sm:p-8 mb-6 sm:mb-8 shadow-sm relative group overflow-hidden">
              <div className="absolute top-0 right-0 w-72 h-72 bg-[#E60A1C]/15 rounded-full blur-3xl pointer-events-none group-hover:bg-[#E60A1C]/25 transition-all duration-500" />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="w-full">
                  <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-mono uppercase tracking-wider text-black/70 font-semibold mb-2">
                    <Sparkles size={14} className="text-[#E60A1C] flex-shrink-0" />
                    <span>{isJahresansicht ? t.annualNet : t.monthlyNet}</span>
                    {jahr === 2027 && szenario !== "ohneReform" && (
                      <span
                        title={t.provisionalTip}
                        aria-label={`${t.provisional}: ${t.provisionalTip}`}
                        className="ml-1 inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-500/40 text-amber-800 px-2 py-0.5 normal-case tracking-normal font-bold cursor-help"
                      >
                        <Info size={12} aria-hidden="true" />
                        {t.provisional}
                      </span>
                    )}
                  </div>
                  <p className="font-display font-black tabular-nums leading-none tracking-tight text-[#16181D] text-3xl sm:text-5xl lg:text-6xl number-animate break-all sm:break-normal">
                    {formatEUR(animatedNetto)}
                  </p>
                  {jahr === 2027 && szenario === "ohneReform" && (
                    <p className="text-xs sm:text-sm text-black/60 mt-3 font-medium">{t.basisJanuar}</p>
                  )}
                  {isJahresansicht && (
                    <p className="text-xs sm:text-sm text-black/60 mt-3 font-medium flex items-center gap-1.5">
                      {t.equals} <strong className="text-[#16181D] font-bold">{formatEUR(result.nettoMonat)}</strong> {t.perMonthWord}
                    </p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-black/[0.08]">
                  <span className="text-xs sm:text-sm font-medium text-black/60">{t.netShare}</span>
                  <span className="text-2xl sm:text-4xl font-extrabold font-display text-[#16181D] mt-0.5">
                    {bm > 0 ? Math.round((nm / bm) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>

            {/* ── Fester Jahresvergleich (Startseite) ──────────────────────
                Immer sichtbar, ohne Umschalten: wer „brutto netto rechner 2027“
                sucht, will das Netto ab Januar sofort neben 2026 sehen. */}
            {jahresvergleich && (
              <div className="bg-[#FFFFFF] border border-black/[0.12] rounded-3xl p-4 sm:p-6 mb-6 sm:mb-8 shadow-sm" data-testid="jahresvergleich">
                <table className="w-full text-left border-collapse text-sm sm:text-base tabular-nums">
                  <caption className="text-left text-[11px] sm:text-xs font-mono uppercase tracking-widest text-black/60 font-bold pb-3">
                    Ihr Netto 2026 und 2027 im Vergleich
                  </caption>
                  <thead>
                    <tr className="border-b border-black/[0.10] text-xs text-black/60">
                      <th scope="col" className="py-2 pr-2 font-semibold"><span className="sr-only">Zeitraum</span></th>
                      <th scope="col" className="py-2 px-2 text-right font-semibold">Netto</th>
                      <th scope="col" className="py-2 pl-2 text-right font-semibold">zu 2026</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    <tr>
                      <th scope="row" className="py-2.5 pr-2 align-top font-medium text-black/70">2026</th>
                      <td className="py-2.5 px-2 align-top text-right whitespace-nowrap">
                        <span className="block font-mono font-bold text-[#16181D]">{formatEUR(vergleich.n2026.nettoMonat)}</span>
                        <span className="block text-xs text-black/60">{formatEUR(vergleich.n2026.nettoJahr)} / Jahr</span>
                      </td>
                      <td className="py-2.5 pl-2 align-top text-right text-black/40">–</td>
                    </tr>
                    {vergleich.zeilen.map((z) => (
                      <tr key={z.titel}>
                        <th scope="row" className="py-2.5 pr-2 align-top font-medium text-black/70">
                          {z.titel}
                          {z.zusatz ? <span className="block text-xs font-normal text-amber-800">{z.zusatz}</span> : null}
                        </th>
                        <td className="py-2.5 px-2 align-top text-right whitespace-nowrap">
                          <span className="block font-mono font-bold text-[#16181D]">{formatEUR(z.n.nettoMonat)}</span>
                          <span className="block text-xs text-black/60">{formatEUR(z.n.nettoJahr)} / Jahr</span>
                        </td>
                        <td className={`py-2.5 pl-2 align-top text-right whitespace-nowrap ${z.diffMonat >= 0.005 ? "text-emerald-700" : z.diffMonat <= -0.005 ? "text-[#C40818]" : "text-black/60"}`}>
                          <span className="block font-mono font-bold">{mitVorzeichen(z.diffMonat)}</span>
                          <span className="block text-xs">{mitVorzeichen(z.diffJahr)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-[11px] sm:text-xs text-black/60 leading-relaxed">
                  Netto pro Monat, darunter pro Jahr, mit Ihren Angaben oben. Die Steuerreform ist noch nicht beschlossen (BT-Drs. 21/8235).
                </p>
              </div>
            )}

            {/* ── Deep-link funnel: full salary analysis (more pageviews / engagement) ─ */}
            {deepLink && bruttoMonat >= 500 && bruttoMonat <= 100000 && (
              <Link
                href={`/rechner/${Math.round(bruttoMonat)}-euro-brutto-netto`}
                className="group flex items-center justify-between gap-3 bg-[#16181D] hover:bg-black text-white rounded-2xl px-5 sm:px-6 py-4 mb-6 sm:mb-8 shadow-lg transition-all"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <TrendingUp size={20} className="text-[#E60A1C] flex-shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-sm sm:text-base font-bold truncate">
                      {lang === "en"
                        ? `Full analysis for €${Math.round(bruttoMonat).toLocaleString("en-US")} gross`
                        : lang === "ro"
                        ? `Analiză completă pentru ${Math.round(bruttoMonat).toLocaleString("de-DE")} € brut (în germană)`
                        : lang === "tr"
                        ? `${Math.round(bruttoMonat).toLocaleString("de-DE")} € brüt için tam analiz (Almanca)`
                        : lang === "uk"
                        ? `Повний аналіз для ${Math.round(bruttoMonat).toLocaleString("de-DE")} € брутто (німецькою)`
                        : `Vollständige Analyse für ${Math.round(bruttoMonat).toLocaleString("de-DE")} € Brutto`}
                    </span>
                    <span className="block text-xs text-white/60 truncate">
                      {t.fullAnalysisSub}
                    </span>
                  </span>
                </span>
                <ChevronRight size={20} className="text-[#E60A1C] flex-shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}

            {/* ── Donut + legend + bar Card ────────────────────────── */}
            <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-5 sm:p-7 mb-6 sm:mb-8 shadow-lg">
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-black/60 font-bold mb-5">{t.distribution}</p>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 sm:gap-8 mb-5">
                {/* LARGE Donut */}
                <div className="relative flex-shrink-0">
                  <DonutChart netto={nm} steuer={tm} sv={sm} total={bm} />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-[10px] sm:text-xs font-mono uppercase text-black/50 font-bold leading-none">{t.netWord}</p>
                      <p className="text-lg sm:text-xl font-black text-[#16181D] leading-tight mt-1">
                        {bm > 0 ? Math.round((nm / bm) * 100) : 0}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Clear Legend */}
                <div className="flex-1 w-full sm:w-auto lg:w-full xl:w-auto min-w-0 space-y-3">
                  {[
                    { color: "#0E9F6E", label: t.legendNet, val: showVal(nm), icon: CircleDollarSign },
                    { color: "#E60A1C", label: t.legendTax, val: showVal(tm), icon: Landmark },
                    { color: "#6B7280", label: t.legendSv,  val: showVal(sm), icon: HeartPulse },
                  ].map(({ color, label, val, icon: Icon }) => (
                    <div key={label} className="flex items-center justify-between text-sm sm:text-base font-semibold gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full flex-shrink-0 shadow-sm" style={{ background: color }} />
                        <Icon size={16} className="text-black/70 flex-shrink-0" />
                        <span className="text-black/90 truncate">{label}</span>
                      </div>
                      <span className="font-mono font-bold text-[#16181D] tabular-nums text-base sm:text-lg flex-shrink-0">{formatEUR(val)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress bar */}
              <div className="pt-2">
                <BreakdownBar netto={nm} steuer={tm} sv={sm} total={bm} />
              </div>
            </div>

            {/* ── Detailed breakdown (PROPER STRATIFIED CARDS) ──────── */}
            <div className="space-y-2 pt-2">
              <p className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-black/60 font-bold mb-3">{t.detailed}</p>

              {/* Brutto Row */}
              <div className="flex justify-between items-center py-3.5 sm:py-4 px-4 sm:px-5 bg-black/[0.04] rounded-2xl border border-black/[0.10] text-base sm:text-lg font-bold text-[#16181D] gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <CircleDollarSign size={18} className="text-[#E60A1C] flex-shrink-0" />
                  <span className="truncate">{t.grossSalary}</span>
                </span>
                <span className="font-mono font-extrabold text-lg sm:text-xl text-[#16181D] tabular-nums flex-shrink-0">{formatEUR(showVal(bm))}</span>
              </div>

              {/* Lohnsteuer Group */}
              <div className="flex justify-between items-center py-3 sm:py-3.5 px-4 sm:px-5 bg-black/[0.02] rounded-xl border border-black/[0.08] text-sm sm:text-lg font-bold text-[#16181D] mt-4 gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <Landmark size={16} className="text-[#E60A1C] flex-shrink-0" />
                  <span className="truncate">{t.totalTaxes}</span>
                </span>
                <span className="font-mono font-bold text-base sm:text-lg text-[#FF2436] tabular-nums flex-shrink-0">-{formatEUR(showVal(tm))}</span>
              </div>

              <div className="pl-2 sm:pl-6 pr-1 sm:pr-4 space-y-1.5 text-xs sm:text-base text-black/80 font-medium py-1">
                <div className="flex justify-between items-start sm:items-center py-1.5 border-b border-black/[0.05] gap-2">
                  <span className="leading-snug">{t.incomeTax}</span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.steuer.einkommensteuerJahr / 12))}</span>
                </div>
                <div className="flex justify-between items-start sm:items-center py-1.5 border-b border-black/[0.05] gap-2">
                  <span className="leading-snug">{t.soli}</span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.steuer.soliJahr / 12))}</span>
                </div>
                {result.steuer.kirchensteuerJahr > 0 && (
                  <div className="flex justify-between items-start sm:items-center py-1.5 gap-2">
                    <span className="leading-snug">{t.churchTax}</span>
                    <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.steuer.kirchensteuerJahr / 12))}</span>
                  </div>
                )}
              </div>

              {/* Sozialabgaben Group */}
              <div className="flex justify-between items-center py-3 sm:py-3.5 px-4 sm:px-5 bg-black/[0.02] rounded-xl border border-black/[0.08] text-sm sm:text-lg font-bold text-[#16181D] mt-4 gap-2">
                <span className="flex items-center gap-2 min-w-0">
                  <HeartPulse size={16} className="text-[#E60A1C] flex-shrink-0" />
                  <span className="truncate">{t.totalSv}</span>
                </span>
                <span className="font-mono font-bold text-base sm:text-lg text-[#FF2436] tabular-nums flex-shrink-0">-{formatEUR(showVal(sm))}</span>
              </div>

              <div className="pl-2 sm:pl-6 pr-1 sm:pr-4 space-y-1.5 text-xs sm:text-base text-black/80 font-medium py-1">
                <div className="flex justify-between items-start sm:items-center py-1.5 border-b border-black/[0.05] gap-2">
                  <span className="leading-snug">{t.pension}</span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.sv.rente / 12))}</span>
                </div>
                <div className="flex justify-between items-start sm:items-center py-1.5 border-b border-black/[0.05] gap-2">
                  <span className="leading-snug">
                    {result.sv.pkvZuschussMonat !== undefined
                      ? t.pkvRow
                          .replace("{beitrag}", formatEUR(showVal(pkvBeitrag)))
                          .replace("{zuschuss}", formatEUR(showVal(result.sv.pkvZuschussMonat)))
                      : <>{t.health} <span className="text-black/45">({formatPct(result.sv.krankenSatzAnPct)})</span></>}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.sv.kranken / 12))}</span>
                </div>
                {result.sv.pkvZuschussMonat === undefined && (
                <div className="flex justify-between items-start sm:items-center py-1.5 border-b border-black/[0.05] gap-2">
                  <span className="leading-snug">{t.care} <span className="text-black/45">({formatPct(result.sv.pflegeSatzAnPct)})</span></span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.sv.pflege / 12))}</span>
                </div>
                )}
                <div className="flex justify-between items-start sm:items-center py-1.5 gap-2">
                  <span className="leading-snug">{t.unemployment}</span>
                  <span className="font-mono font-semibold tabular-nums text-black/90 flex-shrink-0">-{formatEUR(showVal(result.sv.arbeitslosen / 12))}</span>
                </div>
              </div>

            </div>

          </div>

          {/* ── Tax rates footer ────────────────────────────── */}
          <div className="bg-[#F1F3F5] border border-black/[0.10] rounded-2xl p-4 sm:p-5 mt-6 sm:mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 text-xs sm:text-base text-black/80 font-medium">
            <span className="flex items-center gap-2">
              <TrendingUp size={16} className="text-[#E60A1C] flex-shrink-0" />
              <span>{t.marginalRate}: <strong className="text-[#16181D] ml-1 font-bold">{result.grenzsteuersatzPct.toFixed(1)} %</strong></span>
            </span>
            <span className="flex items-center gap-2">
              <Briefcase size={16} className="text-[#E60A1C] flex-shrink-0" />
              <span>{t.avgRate}: <strong className="text-[#16181D] ml-1 font-bold">{result.durchschnittssteuersatzPct.toFixed(1)} %</strong></span>
            </span>
          </div>

          {/* ── In-content ad, placed at the result ───────────────────────
              The user has just read their Nettogehalt and the full breakdown:
              this is the highest-attention point on the page, and it sits below
              the fold so it never delays or covers the calculator itself.

              No margin override any more. `!my-6` left 24 px between this unit
              and the Bundesland accordion button directly beneath it — close
              enough on a phone that a tap aimed at the accordion lands on a
              fluid ad that grew into the gap a frame earlier. AdUnit now
              reserves its own height and carries a 32 px click buffer; the
              accordion below gets extra top margin to match. ── */}
          <AdUnit slot="result" format="in-article" />

          {/* ── Expandable: Bundesland Comparison ──────────────────────── */}
          {/* mt-8, not mt-4: this accordion's header is a full-width button and
              it is the first tap target below the result ad. Extra separation
              on top of AdUnit's own buffer. */}
          <div className="mt-8 bg-[#F1F3F5] border border-black/[0.10] rounded-2xl overflow-hidden transition-all shadow-lg">
            <button
              type="button"
              onClick={() => setShowBundesland(!showBundesland)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-black/[0.04] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#E60A1C]/15 border border-[#E60A1C]/30 flex items-center justify-center text-[#E60A1C] font-bold shrink-0">
                  <MapPin size={16} />
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#16181D] group-hover:text-[#E60A1C] transition-colors">
                    {t.blTitle}
                  </div>
                  <div className="text-xs text-black/50">
                    {t.blSub}
                  </div>
                </div>
              </div>
              <div className="text-black/60 group-hover:text-[#16181D] ml-2 shrink-0">
                {showBundesland ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </button>

            {showBundesland && (
              <div className="p-4 sm:p-5 border-t border-black/[0.08] bg-black/[0.04] space-y-4 text-xs sm:text-sm text-black/80">
                <p className="leading-relaxed text-black/70">
                  {lang === "en" ? (
                    <>Deductions in Germany depend on your state of residence. With church-tax liability, Bavaria and Baden-Württemberg apply a reduced rate of <strong>8%</strong>, all other 14 states <strong>9%</strong>. Employees in Saxony also pay a share of long-term care insurance that is 0.5 percentage points higher.</>
                  ) : lang === "ro" ? (
                    <>Deducerile din Germania depind de landul în care locuiești. Cu impozit bisericesc, Bavaria și Baden-Württemberg aplică o cotă redusă de <strong>8 %</strong>, celelalte 14 landuri <strong>9 %</strong>. Angajații din Saxonia plătesc în plus o cotă cu 0,5 puncte procentuale mai mare la asigurarea de îngrijire.</>
                  ) : lang === "tr" ? (
                    <>Almanya&apos;da kesintiler oturduğunuz eyalete bağlıdır. Kilise vergisi ödeyenler için Bavyera ve Baden-Württemberg&apos;de indirimli oran <strong>%8</strong>, diğer 14 eyalette <strong>%9</strong>&apos;dur. Saksonya&apos;daki çalışanlar ayrıca bakım sigortasına 0,5 puan daha fazla pay öder.</>
                  ) : lang === "uk" ? (
                    <>Утримання в Німеччині залежать від федеральної землі проживання. Для платників церковного податку в Баварії та Баден-Вюртемберзі діє знижена ставка <strong>8 %</strong>, в інших 14 землях — <strong>9 %</strong>. Крім того, працівники в Саксонії сплачують на 0,5 відсоткового пункту більшу частку внеску на страхування догляду.</>
                  ) : lang === "pl" ? (
                    <>Wysokość potrąceń w Niemczech zależy od landu zamieszkania. Przy podatku kościelnym Bawaria i Badenia-Wirtembergia stosują obniżoną stawkę <strong>8%</strong>, pozostałe 14 landów <strong>9%</strong>. Ponadto pracownicy w Saksonii płacą o 0,5 punktu procentowego wyższy udział w ubezpieczeniu pielęgnacyjnym.</>
                  ) : (
                    <>Die Höhe der Abzüge hängt in Deutschland von Ihrem Wohnsitz-Bundesland ab. Bei Kirchensteuerpflicht gilt in Bayern und Baden-Württemberg ein ermäßigter Satz von <strong>8 %</strong>, in allen anderen 14 Bundesländern <strong>9 %</strong>. Zudem tragen Arbeitnehmer in Sachsen einen um 0,5 Prozentpunkte höheren Eigenanteil an der Pflegeversicherung.</>
                  )}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-black/[0.04] p-3.5 rounded-xl border border-black/[0.08]">
                    <div className="text-xs font-mono text-amber-600 font-bold mb-1">{t.bl8}</div>
                    <div className="font-bold text-[#16181D] text-sm sm:text-base mb-1">{t.bl8States}</div>
                    <div className="text-xs text-black/60 mb-2">{t.blChurchIn} {jahr}:</div>
                    <div className="font-mono font-extrabold text-[#16181D] text-base sm:text-lg bg-black/[0.04] p-2 rounded border border-black/[0.08] flex flex-col items-start gap-0.5 [&>span:first-child]:text-xs [&>span:first-child]:font-semibold [&>span:first-child]:text-black/55 [&>span:last-child]:whitespace-nowrap">
                      <span>{t.netLabelShort} ({isJahresansicht ? t.yearWord : t.monthShort}):</span>
                      <span className="text-emerald-600">{formatEUR(showVal(resBW_BY.nettoMonat))}</span>
                    </div>
                  </div>

                  <div className="bg-black/[0.04] p-3.5 rounded-xl border border-black/[0.08]">
                    <div className="text-xs font-mono text-rose-600 font-bold mb-1">{t.bl9}</div>
                    <div className="font-bold text-[#16181D] text-sm sm:text-base mb-1">{t.bl9States}</div>
                    <div className="text-xs text-black/60 mb-2">{t.blChurchIn} {jahr}:</div>
                    <div className="font-mono font-extrabold text-[#16181D] text-base sm:text-lg bg-black/[0.04] p-2 rounded border border-black/[0.08] flex flex-col items-start gap-0.5 [&>span:first-child]:text-xs [&>span:first-child]:font-semibold [&>span:first-child]:text-black/55 [&>span:last-child]:whitespace-nowrap">
                      <span>{t.netLabelShort} ({isJahresansicht ? t.yearWord : t.monthShort}):</span>
                      <span className="text-emerald-600">{formatEUR(showVal(resOtherStates.nettoMonat))}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ── Expandable: Year Comparison ──────────────────────────────
              Mit `jahresvergleich` steht der Vergleich bereits fest über dem
              Ergebnis — das Akkordeon entfällt dann. */}
          {!jahresvergleich && (
          <div className="mt-3 bg-[#F1F3F5] border border-black/[0.10] rounded-2xl overflow-hidden transition-all shadow-lg">
            <button
              type="button"
              onClick={() => setShowYearCompare(!showYearCompare)}
              className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-black/[0.04] transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#E60A1C]/15 border border-[#E60A1C]/30 flex items-center justify-center text-[#E60A1C] font-bold shrink-0">
                  <Calendar size={16} />
                </div>
                <div>
                  <div className="text-sm sm:text-base font-bold text-[#16181D] group-hover:text-[#E60A1C] transition-colors">
                    {t.yearCompareTitle} {jahr} {t.yearCompareVs} {otherYear} {t.yearCompareSuffix}
                  </div>
                  <div className="text-xs text-black/50">
                    {Math.abs(diffYear) >= 0.005 ? (
                      <span>{t.diff}: <strong className={diffYear > 0 ? "text-emerald-600" : "text-rose-600"}>{diffYear > 0 ? `+${formatEUR(showVal(diffYear))}` : formatEUR(showVal(diffYear))}</strong> {t.net} ({isJahresansicht ? t.perYearWord : t.perMonthWord2})</span>
                    ) : (
                      <span>{lang === "en" ? `Compare your net pay between tax years 2026 and 2027` : lang === "pl" ? `Porównaj swoje netto między latami podatkowymi 2026 i 2027` : lang === "ro" ? `Compară salariul net între anii fiscali 2026 și 2027` : lang === "tr" ? `2026 ve 2027 vergi yılları arasında net maaşınızı karşılaştırın` : lang === "uk" ? `Порівняйте нетто між податковими роками 2026 і 2027` : `Vergleichen Sie Ihr Netto zwischen Steuerjahr 2026 und 2027`}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-black/60 group-hover:text-[#16181D] ml-2 shrink-0">
                {showYearCompare ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </div>
            </button>

            {showYearCompare && (
              <div className="p-4 sm:p-5 border-t border-black/[0.08] bg-black/[0.04] space-y-4 text-xs sm:text-sm text-black/80">
                <p className="leading-relaxed text-black/70">
                  {t.yearCompareText}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="bg-black/[0.04] p-3.5 rounded-xl border border-black/[0.08]">
                    <div className="text-xs font-mono text-black/50 uppercase mb-1">{t.selectedYear}</div>
                    <div className="font-bold text-[#16181D] text-base mb-2">{t.taxYearWord} {jahr}</div>
                    <div className="font-mono font-extrabold text-[#16181D] text-base sm:text-lg bg-black/[0.04] p-2.5 rounded border border-black/[0.08] flex flex-col items-start gap-0.5 [&>span:first-child]:text-xs [&>span:first-child]:font-semibold [&>span:first-child]:text-black/55 [&>span:last-child]:whitespace-nowrap">
                      <span>{t.netLabelShort} ({isJahresansicht ? t.yearWord : t.monthShort}):</span>
                      <span className="text-[#16181D] font-bold">{formatEUR(showVal(result.nettoMonat))}</span>
                    </div>
                  </div>

                  <div className="bg-black/[0.04] p-3.5 rounded-xl border border-black/[0.08]">
                    <div className="text-xs font-mono text-black/50 uppercase mb-1">{t.compareYear}</div>
                    <div className="font-bold text-[#16181D] text-base mb-2">{t.taxYearWord} {otherYear}</div>
                    <div className="font-mono font-extrabold text-[#16181D] text-base sm:text-lg bg-black/[0.04] p-2.5 rounded border border-black/[0.08] flex flex-col items-start gap-0.5 [&>span:first-child]:text-xs [&>span:first-child]:font-semibold [&>span:first-child]:text-black/55 [&>span:last-child]:whitespace-nowrap">
                      <span>{t.netLabelShort} ({isJahresansicht ? t.yearWord : t.monthShort}):</span>
                      <span className="text-emerald-600 font-bold">{formatEUR(showVal(resOtherYear.nettoMonat))}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#E60A1C]/10 border border-[#E60A1C]/30 rounded-xl text-black/90 text-xs sm:text-sm flex items-center justify-between font-medium">
                  <span>{t.netDiff} ({isJahresansicht ? t.annualAdj : t.monthlyAdj}):</span>
                  <span className={`font-mono font-bold text-sm sm:text-base ${diffYear >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                    {diffYear > 0 ? `+${formatEUR(showVal(diffYear))}` : formatEUR(showVal(diffYear))}
                  </span>
                </div>

                {/* Aufschlüsselung: Steuereffekt (Tarif) vs. Sozialabgaben-Effekt (BBG/Zusatzbeitrag). */}
                <div className="space-y-1.5 px-1">
                  {[
                    { label: t.diffTax, val: resOtherYear.steuer.summeMonat - result.steuer.summeMonat },
                    { label: t.diffSv,  val: resOtherYear.sv.summeMonat - result.sv.summeMonat },
                  ].map(({ label, val }) => (
                    <div key={label} className="flex flex-wrap items-center justify-between gap-x-3 text-xs sm:text-sm">
                      <span className="text-black/65">{label}</span>
                      <span className={`ml-auto font-mono font-semibold tabular-nums ${val >= 0.005 ? "text-emerald-700" : val <= -0.005 ? "text-rose-700" : "text-black/60"}`}>
                        {val >= 0.005 ? `+${formatEUR(showVal(val))}` : formatEUR(showVal(Math.abs(val) < 0.005 ? 0 : val))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
          )}

          {/* ── Personalised next steps — keeps the visit going after the result.
              Sits below both accordions, i.e. well clear of the result ad. ── */}
          {lang === "de" && (
            <NextSteps
              brutto={bruttoMonat}
              jahr={jahr}
              steuerklasse={steuerklasse}
              reformPlus={vergleich.reformPlus}
            />
          )}

        </div>
      </div>
    </div>
    </div>
  );
}

/* ── Sub-components ──────────────────────────────────────────────── */
function Toggle({
  id, checked, onChange, label, hint,
}: {
  id: string; checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string;
}) {
  return (
    <label htmlFor={id} className="flex items-center gap-3.5 cursor-pointer select-none group">
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange(!checked); } }}
        className="relative flex-shrink-0 rounded-full transition-all duration-200 focus:outline-none"
        style={{
          width: "50px", height: "28px",
          background: checked ? "#E60A1C" : "rgba(16,24,40,0.12)",
          boxShadow: checked ? "0 1px 3px rgba(16,24,40,0.20)" : "none",
        }}
      >
        <span
          className="absolute top-[3px] left-[3px] rounded-full bg-white shadow-md transition-transform duration-200"
          style={{ width: "22px", height: "22px", transform: checked ? "translateX(22px)" : "none" }}
        />
      </button>
      <span>
        <span className="text-base text-black/90 group-hover:text-[#16181D] transition-colors font-semibold">{label}</span>
        {hint && <span className="block text-xs text-black/60 font-normal mt-0.5">{hint}</span>}
      </span>
    </label>
  );
}
