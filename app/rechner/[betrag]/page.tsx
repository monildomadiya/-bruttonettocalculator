import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calculator as CalcIcon, ArrowRight, ArrowLeft, CheckCircle2,
  TrendingUp, HelpCircle, Calendar, Sparkles, Building2,
  ChevronRight, BarChart3, ArrowDown,
} from "lucide-react";
import { calculateNetto, formatEUR, Steuerklasse, isMidijob, midijobArbeitnehmerBemessungMonat, uebergangsbereich } from "@/lib/taxCalculator";
import { SEITENJAHR as J, VORJAHR } from "@/lib/seitenjahr";
import { NETTO_2027 } from "@/lib/config2027";
import { getCommonGrossSalaryAmounts, getSteuerklasse1Amounts, getCommonAnnualSalaryAmounts, getNettoInBruttoAmounts, getSteuerklasseVariantPages, getWagePercentileContext, WAGE_STATS_2026 } from "@/data/wage-stats";
import { getPostBySlug } from "@/lib/blog";
import Calculator from "@/components/Calculator";
import ReviewerByline from "@/components/ReviewerByline";
import JahresgehaltPage from "./JahresgehaltPage";
import NettoInBruttoPage, { solveNetto } from "./NettoInBruttoPage";
import { pageImageUrl, pageImageFromCanonical } from "@/lib/pageImage";

/*
 * Kein `revalidate = 0` — diese Route ist vollständig statisch.
 *
 * Die Zeile stand hier mit dem Kommentar "Always generate fresh or static".
 * Tatsächlich bewirkte sie das Gegenteil von "static": Next hat jede der ~250
 * Beträge-Seiten bei *jedem* Aufruf neu gerendert und dazu
 *
 *   Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate
 *
 * ausgeliefert (gemessen live am 2026-09-11 auf /rechner/3000-euro-brutto-netto).
 * `no-store` heißt: weder Browser noch CDN noch irgendein Proxy darf die Seite
 * behalten. Das ist teuer gleich dreifach:
 *
 *  1. CRAWL-BUDGET. Googlebot muss für jede der ~250 Seiten einen vollen
 *     Server-Render abwarten. Genau diese Seiten sind der Long Tail, der
 *     aktuell kaum Traffic bekommt — je langsamer die Antwort, desto weniger
 *     URLs holt Google pro Tag.
 *  2. CDN. Die Seite kann am Edge nicht gecacht werden, obwohl der Origin auf
 *     einem anderen Kontinent als das (deutsche) Publikum steht. Jeder Besucher
 *     zahlt die volle Interkontinental-Latenz.
 *  3. BROWSER. `no-store` verhindert sogar den Zurück-Button-Cache.
 *
 * Dabei ist an dieser Seite nichts dynamisch: Der Inhalt kommt ausschließlich
 * aus `lib/taxCalculator` (reine Funktion) und `data/wage-stats` (statisches
 * Modul). Keine Datenbank, kein `headers()`, kein `cookies()`, kein
 * `searchParams`. Zwei identische Anfragen können gar kein unterschiedliches
 * Ergebnis haben.
 *
 * Ohne die Zeile werden die Whitelist-Beträge aus `generateStaticParams` zur
 * Buildzeit vorgerendert; nicht gelistete, aber formal gültige Beträge rendert
 * Next weiterhin on demand — nur eben cachebar statt jedes Mal neu. Neue
 * Steuerwerte landen mit dem nächsten Deploy auf der Seite, denn jeder Deploy
 * baut neu.
 */

interface PageProps {
  params: Promise<{ betrag: string }>;
}

// 1. Generate static params for common amounts.
//    Two indexable slug shapes per amount:
//      • "<amount>-euro-brutto-netto"                 → all-Steuerklassen page
//      • "<amount>-euro-brutto-netto-steuerklasse-1"  → Steuerklasse-1 exact-match page
//    The Steuerklasse-1 variant targets the fast-rising
//    "<amount> brutto in netto steuerklasse 1" query pattern.
export async function generateStaticParams() {
  const params: { betrag: string }[] = [];
  for (const amount of getCommonGrossSalaryAmounts()) {
    params.push({ betrag: `${amount}-euro-brutto-netto` });
  }
  for (const amount of getSteuerklasse1Amounts()) {
    params.push({ betrag: `${amount}-euro-brutto-netto-steuerklasse-1` });
  }
  // Curated Steuerklasse-III/IV variants (search evidence only)
  for (const { amount, steuerklasse } of getSteuerklasseVariantPages()) {
    params.push({ betrag: `${amount}-euro-brutto-netto-steuerklasse-${steuerklasse}` });
  }
  // Annual-salary variant ("70000 brutto in netto"-type queries)
  for (const amount of getCommonAnnualSalaryAmounts()) {
    params.push({ betrag: `${amount}-euro-jahresgehalt-brutto-netto` });
  }
  // Reverse variant ("3000 netto in brutto"-type queries)
  for (const amount of getNettoInBruttoAmounts()) {
    params.push({ betrag: `${amount}-euro-netto-in-brutto` });
  }
  return params;
}

// Helper to parse amount (and optional Steuerklasse) from the slug param.
// Accepts only the canonical slug forms to avoid duplicate-content variants:
//   "<amount>-euro-brutto-netto"                  (monthly, all classes)
//   "<amount>-euro-brutto-netto-steuerklasse-N"   (monthly, N = 1..6 focused)
//   "<amount>-euro-jahresgehalt-brutto-netto"     (annual salary page)
//   "<amount>-euro-netto-in-brutto"               (reverse: monthly net → gross)
function parseSlug(betragStr: string): { amount: number; steuerklasse: Steuerklasse | null; jahresgehalt: boolean; nettoInBrutto?: boolean } | null {
  const reverseMatch = /^(\d+)-euro-netto-in-brutto$/.exec(betragStr);
  if (reverseMatch) {
    const num = parseInt(reverseMatch[1], 10);
    if (isNaN(num) || num < 500 || num > 20000) return null;
    return { amount: num, steuerklasse: null, jahresgehalt: false, nettoInBrutto: true };
  }
  const jahrMatch = /^(\d+)-euro-jahresgehalt-brutto-netto$/.exec(betragStr);
  if (jahrMatch) {
    const num = parseInt(jahrMatch[1], 10);
    if (isNaN(num) || num < 10000 || num > 500000) return null;
    return { amount: num, steuerklasse: null, jahresgehalt: true };
  }
  const skMatch = /^(\d+)-euro-brutto-netto-steuerklasse-([1-6])$/.exec(betragStr);
  const baseMatch = /^(\d+)-euro-brutto-netto$/.exec(betragStr);
  const match = skMatch ?? baseMatch;
  if (!match) return null;
  const num = parseInt(match[1], 10);
  if (isNaN(num) || num < 500 || num > 100000) return null;
  const steuerklasse = skMatch ? (parseInt(skMatch[2], 10) as Steuerklasse) : null;
  return { amount: num, steuerklasse, jahresgehalt: false };
}

const SK_NAMES: Record<Steuerklasse, string> = {
  1: "Steuerklasse I (Ledig)",
  2: "Steuerklasse II (Alleinerziehend)",
  3: "Steuerklasse III (Verheiratet - Allein-/Hauptverdiener)",
  4: "Steuerklasse IV (Verheiratet - Gleicher Verdienst)",
  5: "Steuerklasse V (Verheiratet - Zweitverdiener)",
  6: "Steuerklasse VI (Zweitjob / Nebenberuf)",
};

const SK_ROMAN: Record<Steuerklasse, string> = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V", 6: "VI" };

const SK_SHORT: Record<Steuerklasse, string> = {
  1: "ledig / alleinstehend",
  2: "alleinerziehend",
  3: "verheiratet, Haupt- oder Alleinverdiener",
  4: "verheiratet, beide verdienen ähnlich viel",
  5: "verheiratet, Zweitverdiener",
  6: "Zweitjob / Nebenbeschäftigung",
};

// First sentence of the "Steuerklasse im Detail" block, per class.
// SK_INTRO[1] intentionally reproduces the original copy so the all-classes
// page renders identically to before this route learned Steuerklasse variants.
const SK_INTRO: Record<Steuerklasse, string> = {
  1: "Für Alleinstehende (ledig, kinderlos ab 23 Jahren, ohne Kirchensteuer) ist Steuerklasse I die Standard-Steuerklasse.",
  2: "Steuerklasse II gilt für Alleinerziehende und berücksichtigt den Entlastungsbetrag – dadurch bleibt netto etwas mehr übrig als in Steuerklasse I.",
  3: "Steuerklasse III ist für verheiratete Haupt- oder Alleinverdiener gedacht (der Partner wechselt in Steuerklasse V). Beim Hauptverdiener bleibt so am meisten netto übrig.",
  4: "Steuerklasse IV gilt für Verheiratete, die ähnlich viel verdienen. Beide Partner werden wie in Steuerklasse I behandelt – der Ausgleich erfolgt über die Veranlagung.",
  5: "Steuerklasse V trägt der Zweitverdiener in einer Ehe, wenn der Partner Steuerklasse III hat. Die monatlichen Abzüge sind hier am höchsten – der Vorteil liegt beim Partner in Steuerklasse III.",
  6: "Steuerklasse VI gilt für den zweiten und jeden weiteren Job. Es gibt keine Freibeträge, daher sind die Abzüge am höchsten.",
};

type ParsedSlug = NonNullable<ReturnType<typeof parseSlug>>;

/**
 * Only whitelisted amounts are indexable. Everything else still renders (the
 * calculator deep-links to any gross value) but carries `noindex` — the
 * whitelist was pruned on 2026-10-26, see data/wage-stats.ts.
 */
function isIndexableAmountSlug(parsed: ParsedSlug): boolean {
  const { amount, steuerklasse } = parsed;
  if (parsed.nettoInBrutto) return getNettoInBruttoAmounts().includes(amount);
  if (parsed.jahresgehalt) return getCommonAnnualSalaryAmounts().includes(amount);
  if (steuerklasse === null) return getCommonGrossSalaryAmounts().includes(amount);
  if (steuerklasse === 1) return getSteuerklasse1Amounts().includes(amount);
  return getSteuerklasseVariantPages().some((v) => v.amount === amount && v.steuerklasse === steuerklasse);
}

// 3. Unique Metadata per long-tail page
export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const parsed = parseSlug(params.betrag);
  if (!parsed) {
    return { title: "Gehalt nicht gefunden" };
  }
  const metadata = buildMetadata(parsed);
  return isIndexableAmountSlug(parsed) ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

function buildMetadata(parsed: ParsedSlug): Metadata {
  const { amount, steuerklasse } = parsed;

  // Reverse page ("<amount> € Netto in Brutto")
  if (parsed.nettoInBrutto) {
    const r = solveNetto(amount);
    const fmt = new Intl.NumberFormat("de-DE").format(amount);
    const eur = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);
    const canonicalUrl = `https://bruttonettocalculator.com/rechner/${amount}-euro-netto-in-brutto`;
    const title = `${fmt} € Netto in Brutto ${J} – benötigtes Bruttogehalt`;
    const description = `Für ${fmt} € netto im Monat brauchen Sie ${J} in Steuerklasse 1 rund ${eur(r.bruttoMonat)} brutto. Alle 6 Steuerklassen, mit Kirchensteuer und Vergleich zu ${VORJAHR}.`;
    return {
      title,
      description,
      keywords: `${amount} netto in brutto, ${amount} netto brutto, ${amount} euro netto wieviel brutto, ${amount} netto in brutto steuerklasse 1, wieviel brutto für ${amount} netto`,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        images: [pageImageFromCanonical(canonicalUrl)],
        title,
        description,
        url: canonicalUrl,
        type: "website",
        locale: "de_DE",
        siteName: "BruttoNettoCalculator.com",
      },
      twitter: { card: "summary_large_image", title, description },
    };
  }

  // Annual-salary page ("<amount> € Jahresgehalt in Netto")
  if (parsed.jahresgehalt) {
    const monat = amount / 12;
    const resJahr = calculateNetto({ bruttoMonat: monat, jahr: J, verheiratet: false, kinderlosUeber23: true, kirche: false, steuerklasse: 1 });
    const fmtJahr = new Intl.NumberFormat("de-DE").format(amount);
    const fmtNettoJahr = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(resJahr.nettoJahr);
    const fmtNettoMonat = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(resJahr.nettoMonat);
    const canonicalUrl = `https://bruttonettocalculator.com/rechner/${amount}-euro-jahresgehalt-brutto-netto`;
    const title = `${fmtJahr} € Jahresgehalt in Netto ${J} – Brutto Netto Rechner`;
    const description = `${fmtJahr} € brutto im Jahr sind in Steuerklasse I ca. ${fmtNettoJahr} netto im Jahr bzw. ${fmtNettoMonat} im Monat (${J}). Alle 6 Steuerklassen, Abzüge und Monatswerte im Detail.`;
    return {
      title,
      description,
      keywords: `${amount} brutto in netto, ${amount} euro jahresgehalt netto, ${amount} brutto jahr netto, ${amount} jahresbrutto, wieviel netto bei ${amount} brutto`,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        images: [pageImageFromCanonical(canonicalUrl)],
        title,
        description,
        url: canonicalUrl,
        type: "website",
        locale: "de_DE",
        siteName: "BruttoNettoCalculator.com",
      },
      twitter: { card: "summary_large_image", title, description },
    };
  }

  const focusSk: Steuerklasse = steuerklasse ?? 1;

  const focusRes = calculateNetto({
    bruttoMonat: amount, jahr: J,
    verheiratet: focusSk === 3 || focusSk === 4 || focusSk === 5,
    kinderlosUeber23: focusSk !== 2, kirche: false, steuerklasse: focusSk,
  });
  const formattedBrutto = new Intl.NumberFormat("de-DE").format(amount);
  const formattedNetto = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(focusRes.nettoMonat);
  const midijobSuffix = isMidijob(amount, J) ? " (Midijob)" : "";

  // Steuerklasse-focused page (exact-match for "<amount> brutto in netto steuerklasse N")
  if (steuerklasse !== null) {
    const canonicalUrl = `https://bruttonettocalculator.com/rechner/${amount}-euro-brutto-netto-steuerklasse-${steuerklasse}`;
    const title = `${formattedBrutto} € Brutto in Netto Steuerklasse ${steuerklasse} (${J})`;
    // Unter ~155 Zeichen halten, sonst schneidet Google ab. Auch mit der
    // längsten SK_SHORT-Variante (Steuerklasse 4, 41 Zeichen) bleibt sie darunter.
    const description = `${formattedBrutto} € brutto in Steuerklasse ${steuerklasse} sind ${J} ca. ${formattedNetto} netto im Monat${midijobSuffix} — ${SK_SHORT[steuerklasse]}. Alle Abzüge & Stundenwerte.`;
    return {
      title,
      description,
      keywords: `${amount} brutto in netto steuerklasse ${steuerklasse}, ${amount} euro brutto steuerklasse ${steuerklasse}, ${amount} brutto netto steuerklasse ${steuerklasse} ${J}, ${amount} brutto wieviel netto steuerklasse ${steuerklasse}, gehaltsrechner steuerklasse ${steuerklasse}`,
      alternates: { canonical: canonicalUrl },
      openGraph: {
        images: [pageImageFromCanonical(canonicalUrl)],
        title,
        description,
        url: canonicalUrl,
        type: "website",
        locale: "de_DE",
        siteName: "BruttoNettoCalculator.com",
      },
      twitter: { card: "summary_large_image", title, description },
    };
  }

  // All-Steuerklassen page (unchanged)
  const title = `${formattedBrutto} € Brutto in Netto ${J} – Rechner & Steuerklassen`;
  const description = `${formattedBrutto} € brutto sind in Steuerklasse I ca. ${formattedNetto} netto im Monat (${J})${midijobSuffix}. Alle 6 Steuerklassen, Abzüge, Jahreswerte und Lohnvergleich im Detail.`;
  const canonicalUrl = `https://bruttonettocalculator.com/rechner/${amount}-euro-brutto-netto`;

  return {
    title,
    description,
    keywords: `${amount} euro brutto netto, ${amount} brutto wieviel netto, ${amount} brutto steuerklasse 1, gehaltsrechner ${amount} euro, brutto netto rechner ${J}`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
    images: [pageImageFromCanonical(canonicalUrl)],
      title,
      description,
      url: canonicalUrl,
      type: "website",
      locale: "de_DE",
      siteName: "BruttoNettoCalculator.com",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function LongTailSalaryPage(props: PageProps) {
  const params = await props.params;
  const parsed = parseSlug(params.betrag);
  if (!parsed) {
    notFound();
  }
  const { amount, steuerklasse } = parsed;

  // Annual-salary slug → dedicated Jahresgehalt page
  if (parsed.jahresgehalt) {
    return <JahresgehaltPage amount={amount} />;
  }

  // Reverse slug → dedicated Netto-in-Brutto page
  if (parsed.nettoInBrutto) {
    return <NettoInBruttoPage amount={amount} />;
  }

  const isSkPage = steuerklasse !== null;
  const focusSk: Steuerklasse = steuerklasse ?? 1;

  const formattedBrutto = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(amount);

  // Calculate across all 6 Steuerklassen for the page year
  const resultsAllSK = ([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => {
    const res = calculateNetto({
      bruttoMonat: amount,
      jahr: J,
      verheiratet: sk === 3 || sk === 4 || sk === 5,
      kinderlosUeber23: sk !== 2, // Klasse II setzt ein Kind voraus
      kirche: false,
      steuerklasse: sk,
    });
    return { sk, res };
  });

  const sk1Res = resultsAllSK[0].res;
  // Result for the class this page focuses on (== sk1Res for the all-classes page).
  const focusRes = resultsAllSK.find((r) => r.sk === focusSk)!.res;
  const focusNettoQuote = (focusRes.nettoMonat / amount) * 100;

  // Jahresvergleich: Abrechnung ab Januar, Vorjahr und der Reformentwurf.
  const nettoFuer = (sk: 1 | 3 | 5, jahr: typeof J, szenario?: "entwurf2027") =>
    calculateNetto({ bruttoMonat: amount, jahr, szenario, verheiratet: sk !== 1, kinderlosUeber23: true, kirche: false, steuerklasse: sk }).nettoMonat;
  const vergleich = [
    { titel: `${J}`, zusatz: "ab Januar", sk1: nettoFuer(1, J), sk3: nettoFuer(3, J), sk5: nettoFuer(5, J) },
    { titel: `${VORJAHR}`, zusatz: "Vorjahr", sk1: nettoFuer(1, VORJAHR), sk3: nettoFuer(3, VORJAHR), sk5: nettoFuer(5, VORJAHR) },
    { titel: `${J} mit Reform`, zusatz: "Entwurf", sk1: nettoFuer(1, J, "entwurf2027"), sk3: nettoFuer(3, J, "entwurf2027"), sk5: nettoFuer(5, J, "entwurf2027") },
  ];
  const diffVorjahr = vergleich[0].sk1 - vergleich[1].sk1;
  const plusReform = vergleich[2].sk1 - vergleich[0].sk1;

  // Unique German context from wage-stats
  const context = getWagePercentileContext(amount);

  // Amount-derived figures — make every page numerically unique (reduces templating
  // between neighbouring salary pages and adds genuinely useful data).
  const STUNDEN_PRO_MONAT = 173.33; // 40h-Woche
  const bruttoStunde = amount / STUNDEN_PRO_MONAT;
  const nettoStunde = sk1Res.nettoMonat / STUNDEN_PRO_MONAT;
  const nettoQuote = (sk1Res.nettoMonat / amount) * 100;
  const abzugQuote = 100 - nettoQuote;
  const diffMedian = amount - WAGE_STATS_2026.medianGrossMonthly;
  const diffSchnitt = amount - WAGE_STATS_2026.averageGrossMonthly;
  const eur0 = (n: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Math.abs(n));
  const medianText = diffMedian >= 0
    ? `${eur0(diffMedian)} über dem deutschen Medianlohn`
    : `${eur0(diffMedian)} unter dem deutschen Medianlohn`;
  const schnittText = diffSchnitt >= 0
    ? `${eur0(diffSchnitt)} über dem Durchschnittsgehalt`
    : `${eur0(diffSchnitt)} unter dem Durchschnittsgehalt`;

  // Neighboring amounts for internal linking — derived from the whitelist so
  // every link points to a real, indexable, sitemap-included page (never a
  // dynamically-rendered amount that isn't approved for indexing).
  // Steuerklasse-1 pages chain through their own whitelist (most of them have
  // no indexable all-classes sibling since the 2026-10-26 prune).
  const isSk1Page = isSkPage && focusSk === 1;
  const whitelist = isSk1Page ? getSteuerklasse1Amounts() : getCommonGrossSalaryAmounts(); // sorted ascending
  const neighbourSuffix = isSk1Page ? "-steuerklasse-1" : "";
  const hasBruttoPage = getCommonGrossSalaryAmounts().includes(amount);
  const hasSk1Page = getSteuerklasse1Amounts().includes(amount);
  const wlIndex = whitelist.indexOf(amount);
  const prevAmount = wlIndex > 0 ? whitelist[wlIndex - 1] : null;
  const nextAmount = wlIndex >= 0 && wlIndex < whitelist.length - 1 ? whitelist[wlIndex + 1] : null;
  const isMidijobAmount = isMidijob(amount, J);
  const midijobVon = uebergangsbereich(J).untergrenze + 0.01;
  const midijobBemessung = midijobArbeitnehmerBemessungMonat(amount, J);

  /*
   * Empfohlener Ratgeber-Artikel, passend zur Gehaltshöhe.
   *
   * Vorher zeigten **beide** Zweige des Ternärs auf denselben Slug
   * `brutto-netto-rechner-2026-mindestlohn-2027` — einen Beitrag, den es seit
   * der Umstellung des Ratgebers von MySQL auf `content/blog/` nicht mehr gibt.
   * Die URL wird in next.config.mjs auf /brutto-netto-rechner-2027
   * weitergeleitet, der Link war also nicht sichtbar kaputt. Der Audit vom
   * 2026-09-11 hat ihn trotzdem gefunden: **177 interne Links** auf eine
   * 301-Weiterleitung. Für Google heißt das ein zusätzlicher Abruf pro Link,
   * bevor das eigentliche Ziel überhaupt gesehen wird — bezahlt aus demselben
   * Crawl-Budget, das dem Long Tail ohnehin fehlt.
   *
   * Der Slug wird jetzt über `getPostBySlug` gegen die Registry aufgelöst und
   * der Titel aus dem Beitrag selbst genommen. Ein toter Slug kann damit nicht
   * mehr still ausgeliefert werden: Er rendert den Block gar nicht erst, und
   * eine Umbenennung kann Link-Text und Ziel nicht mehr auseinanderlaufen
   * lassen.
   */
  const blogSlug =
    amount <= 2000
      ? "midijob-uebergangsbereich"   // Übergangsbereich 603–2.000 €
      : amount >= 5800
      ? "sozialabgaben-2026"          // oberhalb der Beitragsbemessungsgrenzen
      : "wie-viel-prozent-brutto-netto";
  const blogPost = getPostBySlug(blogSlug);

  // Related salary pages for internal linking — nearby amounts (±100 / ±500 /
  // ±1000) within the generated 1.500–10.000 € range, excluding the current one.
  // Only amounts that are multiples of 100 have a real page, so the filter keeps
  // us from linking to non-existent routes.
  const relatedAmounts = Array.from(
    new Set([
      amount - 500, amount - 100, amount + 100, amount + 500,
      amount - 1000, amount + 1000,
    ])
  )
    .filter((a) => a !== amount && whitelist.includes(a))
    .sort((a, b) => a - b)
    .slice(0, 6);

  // Amount-specific FAQs (visible + FAQPage schema below).
  const nf = (n: number) => new Intl.NumberFormat("de-DE").format(n);
  const sk3Res = resultsAllSK.find((r) => r.sk === 3)!.res;
  const salaryFaqs = [
    ...(isSkPage ? [{
      q: `Wie viel netto sind ${nf(amount)} € brutto in Steuerklasse ${focusSk}?`,
      a: `${nf(amount)} € brutto in Steuerklasse ${focusSk} (${SK_SHORT[focusSk]}, ohne Kirchensteuer) ergeben ${J} rund ${formatEUR(focusRes.nettoMonat)} netto im Monat (${formatEUR(focusRes.nettoJahr)} im Jahr). Abgezogen werden ca. ${formatEUR(focusRes.steuer.summeMonat)} Steuern und ${formatEUR(focusRes.sv.summeMonat)} Sozialabgaben. Das entspricht einer Netto-Quote von ${focusNettoQuote.toFixed(1).replace(".", ",")} %.`,
    }] : []),
    {
      q: `Wie viel sind ${nf(amount)} Euro brutto in netto?`,
      a: `In Steuerklasse I (ledig, ohne Kirchensteuer) bleiben von ${nf(amount)} € brutto rund ${formatEUR(sk1Res.nettoMonat)} netto im Monat, also etwa ${formatEUR(sk1Res.nettoJahr)} im Jahr (${J}). Der genaue Betrag hängt von Steuerklasse, Bundesland, Kirchensteuer und Freibeträgen ab.`,
    },
    {
      q: `Wie viel netto sind ${nf(amount)} € brutto in Steuerklasse 1?`,
      a: `${nf(amount)} € brutto in Steuerklasse 1 (ledig, kinderlos ab 23, ohne Kirchensteuer) ergeben ${J} rund ${formatEUR(sk1Res.nettoMonat)} netto im Monat (${formatEUR(sk1Res.nettoJahr)} im Jahr). Abgezogen werden ca. ${formatEUR(sk1Res.steuer.summeMonat)} Steuern und ${formatEUR(sk1Res.sv.summeMonat)} Sozialabgaben.`,
    },
    {
      q: `Wie viel netto sind ${nf(amount)} € brutto in Steuerklasse 3?`,
      a: `In Steuerklasse III bleiben von ${nf(amount)} € brutto rund ${formatEUR(sk3Res.nettoMonat)} netto im Monat – etwa ${formatEUR(sk3Res.nettoMonat - sk1Res.nettoMonat)} mehr als in Steuerklasse I. Steuerklasse III lohnt sich für Verheiratete mit deutlich höherem Einkommen als der Partner.`,
    },
    {
      q: `Wie hoch sind die Abzüge bei ${nf(amount)} € brutto?`,
      a: `Von ${nf(amount)} € brutto gehen in Steuerklasse I rund ${formatEUR(sk1Res.steuer.summeMonat)} Steuern und ${formatEUR(sk1Res.sv.summeMonat)} Sozialabgaben ab. Die Netto-Quote liegt bei etwa ${nettoQuote.toFixed(1).replace(".", ",")} %.`,
    },
    {
      q: `Was sind ${nf(amount)} € brutto im Jahr?`,
      a: `${nf(amount)} € brutto im Monat entsprechen ${formatEUR(amount * 12)} brutto im Jahr. Nach Steuern und Sozialabgaben bleiben davon in Steuerklasse I rund ${formatEUR(sk1Res.nettoJahr)} netto im Jahr (${J}, unverbindlich).`,
    },
    {
      q: `Wie viel Netto bleibt von ${nf(amount)} € brutto ${J} im Vergleich zu ${VORJAHR}?`,
      a: `In Steuerklasse I sind es ab Januar ${J} ${formatEUR(vergleich[0].sk1)} netto im Monat, ${Math.abs(diffVorjahr) < 0.005 ? `genauso viel wie ${VORJAHR}` : `${formatEUR(Math.abs(diffVorjahr))} ${diffVorjahr < 0 ? "weniger" : "mehr"} als ${VORJAHR}`}. ${NETTO_2027.satz} Kommt die geplante Steuerreform wie im Gesetzentwurf, wären es ${formatEUR(vergleich[2].sk1)}.`,
    },
    ...(isMidijobAmount ? [{
      q: `Warum ist ${nf(amount)} € brutto ein Midijob?`,
      a: `${nf(amount)} € liegt im Übergangsbereich (Midijob) ${J}, der von ${formatEUR(midijobVon)} bis 2.000 € reicht. In diesem Bereich zahlen Arbeitnehmer reduzierte Sozialversicherungsbeiträge: Diese werden nicht vom vollen Brutto, sondern von einer verminderten beitragspflichtigen Einnahme von rund ${formatEUR(midijobBemessung)} berechnet. Dadurch bleibt netto mehr übrig als bei einer regulären Beschäftigung.`,
    }] : []),
  ];

  // Structured Data — BreadcrumbList + WebPage (isPartOf)
  const canonicalUrl = isSkPage
    ? `https://bruttonettocalculator.com/rechner/${amount}-euro-brutto-netto-steuerklasse-${focusSk}`
    : `https://bruttonettocalculator.com/rechner/${amount}-euro-brutto-netto`;
  const breadcrumbLast = isSkPage
    ? `${formattedBrutto} Brutto Netto Steuerklasse ${focusSk}`
    : `${formattedBrutto} Brutto Netto`;
  const webpageName = isSkPage
    ? `${formattedBrutto} Euro brutto in netto Steuerklasse ${focusSk} (${J})`
    : `${formattedBrutto} Euro brutto in netto ${J}`;
  const webpageDescription = isSkPage
    ? `${formattedBrutto} € brutto ergeben in Steuerklasse ${focusSk} ca. ${formatEUR(focusRes.nettoMonat)} netto im Monat (${J}).`
    : `${formattedBrutto} € brutto ergeben in Steuerklasse I ca. ${formatEUR(sk1Res.nettoMonat)} netto im Monat (${J}).`;
  const schemaJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Startseite", "item": "https://bruttonettocalculator.com" },
          { "@type": "ListItem", "position": 2, "name": "Rechner", "item": "https://bruttonettocalculator.com/#rechner" },
          { "@type": "ListItem", "position": 3, "name": breadcrumbLast, "item": canonicalUrl },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        "url": canonicalUrl,
        "name": webpageName,
        "description": webpageDescription,
        "isPartOf": { "@id": "https://bruttonettocalculator.com/#website" },
        "breadcrumb": { "@id": `${canonicalUrl}#breadcrumb` },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        "mainEntity": salaryFaqs.map((f) => ({
          "@type": "Question",
          "name": f.q,
          "acceptedAnswer": { "@type": "Answer", "text": f.a },
        })),
      },
    ],
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-24 text-[#16181D] min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaJsonLd) }}
      />

      {/* Breadcrumb Nav */}
      <div className="flex items-center gap-2 text-xs sm:text-sm text-black/50 mb-8 font-medium">
        <Link href="/" className="hover:text-[#16181D] transition-colors">Startseite</Link>
        <ChevronRight size={14} className="text-black/30" />
        <Link href="/#rechner" className="hover:text-[#16181D] transition-colors">Rechner</Link>
        {isSkPage && hasBruttoPage && (
          <>
            <ChevronRight size={14} className="text-black/30" />
            <Link href={`/rechner/${amount}-euro-brutto-netto`} className="hover:text-[#16181D] transition-colors">{formattedBrutto} Brutto in Netto</Link>
          </>
        )}
        <ChevronRight size={14} className="text-black/30" />
        <span className="text-black/80">{isSkPage ? `Steuerklasse ${focusSk}` : `${formattedBrutto} Brutto in Netto`}</span>
      </div>

      {/* Hero Section */}
      <div className="mb-12">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-4 py-1.5 rounded-full mb-4">
          <CalcIcon size={14} /> Berechnung nach § 32a EStG
        </div>
        {isSkPage ? (
          <>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-[#16181D] mb-4 tracking-tight leading-tight">
              <span className="text-gradient-accent">{formattedBrutto} Brutto</span> in Netto – Steuerklasse {focusSk} ({J})
            </h1>
            <p className="text-lg sm:text-xl text-black/80 w-full max-w-4xl leading-relaxed mb-6">
              Wieviel bleibt von {formattedBrutto} Brutto in <strong className="text-[#16181D]">Steuerklasse {focusSk}</strong> ({SK_SHORT[focusSk]}) übrig?
              Ihr Nettogehalt beträgt {J} rund <strong className="text-[#E60A1C] font-extrabold bg-[#E60A1C]/10 px-2 py-0.5 rounded border border-[#E60A1C]/40">{formatEUR(focusRes.nettoMonat)}</strong> im Monat
              ({formatEUR(focusRes.nettoJahr)} im Jahr). Unten sehen Sie zusätzlich alle 6 Steuerklassen im direkten Vergleich und die detaillierten Abzüge.
            </p>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl sm:text-5xl font-black text-[#16181D] mb-4 tracking-tight leading-tight">
              <span className="text-gradient-accent">{formattedBrutto} Brutto</span> in Netto {J}
            </h1>
            <p className="text-lg sm:text-xl text-black/80 w-full max-w-4xl leading-relaxed mb-6">
              Wieviel bleibt von {formattedBrutto} Brutto monatlich übrig? In Steuerklasse 1 (ledig, ohne Kirchensteuer)
              beträgt Ihr Nettogehalt im Jahr {J} rund <strong className="text-[#E60A1C] font-extrabold bg-[#E60A1C]/10 px-2 py-0.5 rounded border border-[#E60A1C]/40">{formatEUR(sk1Res.nettoMonat)}</strong> im Monat
              ({formatEUR(sk1Res.nettoJahr)} im Jahr). Hier finden Sie alle 6 Steuerklassen im Vergleich und die detaillierten Abzüge.
            </p>
          </>
        )}
        {/* The interactive calculator sits below six content sections — on a phone
            that is ~6 screens down. Visitors whose case differs from the headline
            (Kirchensteuer, Kinder, another Steuerklasse) get there in one tap. */}
        <a
          href="#rechner"
          className="no-print mb-6 inline-flex items-center gap-2 rounded-full bg-[#16181D] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#E60A1C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E60A1C]"
        >
          Mit eigenen Angaben berechnen <ArrowDown size={16} aria-hidden="true" />
        </a>
        <ReviewerByline />
      </div>

      {/* Midijob / Übergangsbereich explainer — only for salaries inside 603,01–2.000 € */}
      {isMidijobAmount && (
        <div className="mb-14 bg-amber-50 border border-amber-500/30 rounded-3xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-amber-700 font-bold text-sm sm:text-base mb-3">
            <TrendingUp size={18} /> Midijob-Hinweis: reduzierte Sozialabgaben
          </div>
          <p className="text-sm sm:text-base text-black/80 leading-relaxed">
            {formattedBrutto} liegt im <strong className="text-[#16181D]">Übergangsbereich (Midijob) {J}</strong>,
            der von {formatEUR(midijobVon)} bis 2.000 € reicht. Ihre Sozialversicherungsbeiträge werden hier nicht vom vollen
            Bruttogehalt berechnet, sondern von einer reduzierten beitragspflichtigen Einnahme von rund{" "}
            <strong className="text-[#16181D]">{formatEUR(midijobBemessung)}</strong>.
            Dadurch zahlen Sie weniger Sozialabgaben und behalten mehr netto — Ihr voller Rentenanspruch bleibt
            trotzdem erhalten. Die Werte in diesem Rechner berücksichtigen die Midijob-Formel bereits.
          </p>
        </div>
      )}

      {/* Unique Destatis Percentile & Wage Context Block */}
      <div className="mb-14 bg-gradient-to-br from-[#F1F3F5] via-[#FFFFFF] to-[#FFFFFF] border border-black/[0.10] rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-[#E60A1C]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 border-b border-black/[0.08] pb-4">
          <div className="flex items-center gap-2 text-[#E60A1C] font-bold text-sm sm:text-base">
            <BarChart3 size={20} />
            <span>Destatis Einordnung & Lohngefüge</span>
          </div>
          <span className="bg-black/[0.05] border border-black/[0.10] px-3 py-1 rounded-full text-xs font-mono font-semibold text-black/90">
            {context.badgeText}
          </span>
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-[#16181D] mb-3">
          {context.headline}
        </h2>
        <p className="text-base sm:text-lg text-black/85 leading-relaxed mb-4">
          {context.summary}
        </p>
        <p className="text-sm sm:text-base text-black/70 leading-relaxed bg-black/[0.04] p-4 sm:p-5 rounded-2xl border border-black/[0.05]">
          {context.detail}
        </p>
        <div className="mt-4 text-xs text-black/50 flex items-center gap-1.5 font-mono">
          <Building2 size={13} className="text-[#E60A1C]" /> Quelle: {WAGE_STATS_2026.source}
        </div>
      </div>

      {/* Amount-specific figures — unique per page */}
      <div className="mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
          {formattedBrutto} Brutto in Zahlen
        </h2>
        <p className="text-sm sm:text-base text-black/70 mb-6">
          Konkrete Kennzahlen für ein Bruttogehalt von {formattedBrutto} im Monat (Steuerklasse I, {J}).
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Netto / Monat", value: formatEUR(sk1Res.nettoMonat), accent: true },
            { label: "Netto / Jahr", value: formatEUR(sk1Res.nettoJahr) },
            { label: "Netto-Quote", value: `${nettoQuote.toFixed(1).replace(".", ",")} %` },
            { label: "Abzüge gesamt", value: `${abzugQuote.toFixed(1).replace(".", ",")} %` },
            { label: "Brutto / Stunde", value: formatEUR(bruttoStunde) },
            { label: "Netto / Stunde", value: formatEUR(nettoStunde) },
            { label: "Brutto / Jahr", value: formatEUR(amount * 12) },
            { label: "Netto / Tag", value: formatEUR(sk1Res.nettoMonat / 21.7) },
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl border p-4 sm:p-5 ${k.accent ? "bg-[#E60A1C]/10 border-[#E60A1C]/40" : "bg-[#FFFFFF] border-black/[0.08]"}`}>
              <div className="text-xs font-mono uppercase tracking-wider text-black/50 mb-1.5">{k.label}</div>
              <div className={`font-mono font-extrabold text-lg sm:text-xl ${k.accent ? "text-[#E60A1C]" : "text-[#16181D]"}`}>{k.value}</div>
            </div>
          ))}
        </div>
        <p className="text-sm sm:text-base text-black/75 leading-relaxed mt-6 bg-black/[0.04] border border-black/[0.08] rounded-2xl p-4 sm:p-5">
          Ein Bruttogehalt von <strong className="text-[#16181D]">{formattedBrutto}</strong> im Monat liegt{" "}
          <strong className="text-[#16181D]">{medianText}</strong> ({formatEUR(WAGE_STATS_2026.medianGrossMonthly)}) und{" "}
          <strong className="text-[#16181D]">{schnittText}</strong> ({formatEUR(WAGE_STATS_2026.averageGrossMonthly)}) in Deutschland.
          Bei einer 40-Stunden-Woche entspricht das einem Brutto-Stundenlohn von rund{" "}
          <strong className="text-[#16181D]">{formatEUR(bruttoStunde)}</strong> — nach Steuern und Sozialabgaben bleiben davon in
          Steuerklasse I etwa <strong className="text-[#16181D]">{formatEUR(nettoStunde)}</strong> netto pro Stunde.
        </p>
      </div>

      {/* Table 1: All 6 Steuerklassen Comparison */}
      <div className="mb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
              {formattedBrutto}: Alle 6 Steuerklassen im Vergleich
            </h2>
            <p className="text-sm sm:text-base text-black/70 mt-1">
              Monatliche Netto-Auswertung für das Steuerjahr {J} (ohne Kirchensteuer, kinderlos ab 23, Klasse II mit Kind).
            </p>
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden shadow-xl overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[650px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                <th className="py-4 px-5">Steuerklasse</th>
                <th className="py-4 px-5 text-right">Brutto / Mon.</th>
                <th className="py-4 px-5 text-right">Lohnsteuer</th>
                <th className="py-4 px-5 text-right">Sozialabgaben</th>
                <th className="py-4 px-5 text-right text-[#16181D] font-bold">Netto / Mon.</th>
                <th className="py-4 px-5 text-right">Differenz zu SK I</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {resultsAllSK.map(({ sk, res }) => {
                const diff = res.nettoMonat - sk1Res.nettoMonat;
                // Highlight the row this page focuses on (SK I on the all-classes page).
                const isFocusRow = sk === focusSk;
                return (
                  <tr key={sk} className={`hover:bg-black/[0.04] transition-colors ${isFocusRow ? "bg-[#E60A1C]/5 font-semibold" : ""}`}>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold font-mono ${isFocusRow ? "bg-[#E60A1C] text-white" : "bg-black/[0.05] text-black/80"}`}>
                          {sk}
                        </span>
                        <span className="text-[#16181D]">{SK_NAMES[sk]}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5 text-right text-black/80 font-mono">{formatEUR(res.bruttoMonat)}</td>
                    <td className="py-4 px-5 text-right text-rose-600 font-mono">-{formatEUR(res.steuer.summeMonat)}</td>
                    <td className="py-4 px-5 text-right text-amber-600 font-mono">-{formatEUR(res.sv.summeMonat)}</td>
                    <td className="py-4 px-5 text-right text-[#16181D] font-bold font-mono text-base bg-black/[0.04]">{formatEUR(res.nettoMonat)}</td>
                    <td className="py-4 px-5 text-right font-mono text-sm">
                      {sk === 1 ? (
                        <span className="text-black/40">Basis</span>
                      ) : diff > 0 ? (
                        <span className="text-emerald-600 font-bold">+{formatEUR(diff)}</span>
                      ) : diff < 0 ? (
                        <span className="text-rose-600 font-bold">{formatEUR(diff)}</span>
                      ) : (
                        <span className="text-black/40">±0,00 €</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Prominent focus-Steuerklasse subsection (main search intent for exact-salary queries) */}
      <div className="mb-16 bg-gradient-to-br from-[#E60A1C]/10 via-[#FFFFFF] to-[#FFFFFF] border border-[#E60A1C]/30 rounded-3xl p-6 sm:p-10 shadow-xl">
        <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E60A1C] font-bold bg-[#E60A1C]/15 border border-[#E60A1C]/30 px-3 py-1 rounded-full mb-4">
          <CheckCircle2 size={13} /> Steuerklasse {SK_ROMAN[focusSk]} im Detail
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-3">
          {formattedBrutto} Brutto in Netto in Steuerklasse {focusSk}
        </h2>
        <p className="text-base sm:text-lg text-black/80 leading-relaxed mb-6">
          {SK_INTRO[focusSk]} Von {formattedBrutto} brutto bleiben {J} rund{" "}
          <strong className="text-[#E60A1C] font-extrabold">{formatEUR(focusRes.nettoMonat)}</strong> netto im Monat
          ({formatEUR(focusRes.nettoJahr)} im Jahr) — das entspricht einer Netto-Quote von{" "}
          <strong className="text-[#16181D]">{focusNettoQuote.toFixed(1).replace(".", ",")} %</strong>.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Netto / Monat", value: formatEUR(focusRes.nettoMonat), accent: true },
            { label: "Netto / Jahr", value: formatEUR(focusRes.nettoJahr), accent: true },
            { label: "Lohnsteuer + Soli / Mon.", value: formatEUR(focusRes.steuer.summeMonat) },
            { label: "Sozialabgaben / Mon.", value: formatEUR(focusRes.sv.summeMonat) },
          ].map((k) => (
            <div key={k.label} className={`rounded-2xl border p-4 sm:p-5 ${k.accent ? "bg-[#E60A1C]/10 border-[#E60A1C]/40" : "bg-[#FFFFFF] border-black/[0.08]"}`}>
              <div className="text-xs font-mono uppercase tracking-wider text-black/50 mb-1.5">{k.label}</div>
              <div className={`font-mono font-extrabold text-lg sm:text-xl ${k.accent ? "text-[#E60A1C]" : "text-[#16181D]"}`}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Cross-link between the all-classes page and its Steuerklasse-1 focus page */}
        {isSkPage ? hasBruttoPage && (
          <Link
            href={`/rechner/${amount}-euro-brutto-netto`}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline"
          >
            <BarChart3 size={15} /> Alle 6 Steuerklassen für {formattedBrutto} vergleichen <ArrowRight size={14} />
          </Link>
        ) : hasSk1Page && (
          <Link
            href={`/rechner/${amount}-euro-brutto-netto-steuerklasse-1`}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline"
          >
            <CheckCircle2 size={15} /> Ausführliche Seite: {formattedBrutto} Brutto in Netto in Steuerklasse 1 <ArrowRight size={14} />
          </Link>
        )}
        {(!isSkPage || (isSk1Page && !hasBruttoPage)) &&
          getSteuerklasseVariantPages()
            .filter((v) => v.amount === amount)
            .map((v) => (
              <Link
                key={v.steuerklasse}
                href={`/rechner/${amount}-euro-brutto-netto-steuerklasse-${v.steuerklasse}`}
                className="mt-3 sm:ml-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#E60A1C] hover:underline"
              >
                <CheckCircle2 size={15} /> {formattedBrutto} Brutto in Netto in Steuerklasse {v.steuerklasse} <ArrowRight size={14} />
              </Link>
            ))}
      </div>

      {/* Jahresvergleich: ab Januar, Vorjahr, Reformentwurf */}
      <div className="mb-16">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#E60A1C] font-semibold bg-[#E60A1C]/10 border border-[#E60A1C]/20 px-3 py-1 rounded-full mb-2">
            <Calendar size={13} /> Jahresvergleich
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D]">
            {formattedBrutto} brutto: Netto {J} und {VORJAHR} im Vergleich
          </h2>
          <p className="text-sm sm:text-base text-black/70 mt-1">
            {Math.abs(diffVorjahr) < 0.005 ? (
              <>In Steuerklasse I bleibt ab Januar {J} genauso viel netto wie {VORJAHR}.</>
            ) : (
              <>
                In Steuerklasse I bleiben ab Januar {J} <strong className="text-[#16181D]">{formatEUR(Math.abs(diffVorjahr))} {diffVorjahr < 0 ? "weniger" : "mehr"}</strong> netto
                im Monat als {VORJAHR}.
              </>
            )}{" "}
            Kommt die geplante Steuerreform wie im Gesetzentwurf, wären es {formatEUR(plusReform)} im Monat mehr als ab Januar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {vergleich.map(({ titel, zusatz, sk1, sk3, sk5 }) => (
            <div key={titel} className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-5 sm:p-6 shadow-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.08] pb-4 mb-5">
                <span className="font-display font-black text-xl sm:text-2xl text-[#16181D]">{titel}</span>
                <span className="text-xs font-mono uppercase bg-black/[0.05] px-3 py-1 rounded-full text-black/80 font-bold">
                  {zusatz}
                </span>
              </div>
              <div className="space-y-4 text-sm sm:text-base">
                <div className="flex justify-between items-center p-3 rounded-xl bg-black/[0.04]">
                  <span className="text-black/80">Steuerklasse I</span>
                  <span className="font-mono font-bold text-[#16181D] text-lg">{formatEUR(sk1)}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-black/[0.04]">
                  <span className="text-black/80">Steuerklasse III</span>
                  <span className="font-mono font-bold text-emerald-600 text-lg">{formatEUR(sk3)}</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded-xl bg-black/[0.04]">
                  <span className="text-black/80">Steuerklasse V</span>
                  <span className="font-mono font-bold text-rose-600 text-lg">{formatEUR(sk5)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs sm:text-sm text-black/55">Netto im Monat, kinderlos ab 23, ohne Kirchensteuer. {NETTO_2027.fussnote}</p>
      </div>

      {/* Interactive Calculator Pre-filled */}
      <div id="rechner" className="mb-16">
        <div className="text-center mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-2">
            Interaktiver Gehaltsrechner für {formattedBrutto}
          </h2>
          <p className="text-black/70 text-sm sm:text-base">
            Passen Sie Kirchensteuer, Bundesland, Kinderfreibeträge und Steuerjahr hier direkt interaktiv an:
          </p>
        </div>
        <Calculator initialBrutto={amount} initialJahr={J} initialSk={focusSk} deepLink={false} />
      </div>

      {/* FAQ — amount-specific (visible + FAQPage schema) */}
      <div className="mb-16">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#16181D] mb-6">
          Häufige Fragen zu {formattedBrutto} brutto
        </h2>
        <div className="space-y-3">
          {salaryFaqs.map((faq, i) => (
            <details key={i} className="group bg-[#FFFFFF] border border-black/[0.10] rounded-2xl overflow-hidden shadow-sm">
              <summary className="flex items-center justify-between px-5 sm:px-6 py-4 cursor-pointer list-none hover:bg-black/[0.03] transition-colors">
                <span className="font-semibold text-[#16181D] text-sm sm:text-base pr-4">{faq.q}</span>
                <ChevronRight size={18} className="text-[#E60A1C] flex-shrink-0 transition-transform group-open:rotate-90" />
              </summary>
              <div className="px-5 sm:px-6 pb-5 pt-1 text-black/70 text-sm sm:text-base leading-relaxed border-t border-black/[0.05]">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Internal Linking Footer Block */}
      <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl p-8 shadow-xl">
        <h3 className="font-display font-bold text-xl text-[#16181D] mb-6 flex items-center gap-2">
          <Sparkles className="text-[#E60A1C]" size={20} /> Weiterführende Gehaltsrechner & Ratgeber
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Neighboring 1 */}
          <div className="bg-[#F1F3F5] border border-black/[0.08] rounded-2xl p-5 hover:border-[#E60A1C]/50 transition-all flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-black/40 uppercase block mb-1">Nächstkleinerer Betrag</span>
              <h4 className="font-bold text-[#16181D] text-lg mb-2">
                {prevAmount ? `${new Intl.NumberFormat("de-DE").format(prevAmount)} € Brutto Netto` : "Startseite Gehaltsrechner"}
              </h4>
            </div>
            {prevAmount ? (
              <Link
                href={`/rechner/${prevAmount}-euro-brutto-netto${neighbourSuffix}`}
                className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1 mt-4"
              >
                <ArrowLeft size={14} /> Zu {prevAmount} € wechseln
              </Link>
            ) : (
              <Link href="/" className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1 mt-4">
                <ArrowLeft size={14} /> Zur Startseite
              </Link>
            )}
          </div>

          {/* Pre-filled Main Calculator Link */}
          <div className="bg-[#F1F3F5] border border-black/[0.08] rounded-2xl p-5 hover:border-[#E60A1C]/50 transition-all flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-[#E60A1C] uppercase block mb-1">Hauptrechner</span>
              <h4 className="font-bold text-[#16181D] text-lg mb-2">
                Erweiterte Parameter anpassen
              </h4>
            </div>
            <Link
              href={`/?brutto=${amount}&jahr=${J}&sk=${focusSk}#rechner`}
              className="text-xs font-bold text-[#16181D] hover:underline inline-flex items-center gap-1 mt-4 bg-black/[0.05] px-3 py-2 rounded-xl border border-black/[0.08]"
            >
              Hauptrechner öffnen &rarr;
            </Link>
          </div>

          {/* Neighboring 2 */}
          <div className="bg-[#F1F3F5] border border-black/[0.08] rounded-2xl p-5 hover:border-[#E60A1C]/50 transition-all flex flex-col justify-between">
            <div>
              <span className="text-xs font-mono text-black/40 uppercase block mb-1">Nächstgrößerer Betrag</span>
              <h4 className="font-bold text-[#16181D] text-lg mb-2">
                {nextAmount ? `${new Intl.NumberFormat("de-DE").format(nextAmount)} € Brutto Netto` : "Lexikon & FAQ"}
              </h4>
            </div>
            {nextAmount ? (
              <Link
                href={`/rechner/${nextAmount}-euro-brutto-netto${neighbourSuffix}`}
                className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1 mt-4"
              >
                Zu {nextAmount} € wechseln <ArrowRight size={14} />
              </Link>
            ) : (
              <Link href="/lexikon" className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1 mt-4">
                Zum Lexikon <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>

        {/* Blog link — nur, wenn der Beitrag wirklich in der Registry steht. */}
        {blogPost && (
          <div className="mt-6 pt-6 border-t border-black/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E60A1C]/15 border border-[#E60A1C]/30 flex items-center justify-center text-[#E60A1C] font-bold shrink-0">
                <HelpCircle size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-[#16181D]">Empfohlener Ratgeber-Artikel</div>
                <div className="text-xs text-black/60">{blogPost.headline}</div>
              </div>
            </div>
            <Link
              href={`/blog/${blogPost.slug}`}
              className="text-xs font-mono uppercase tracking-wider bg-black/[0.05] hover:bg-black/[0.08] text-[#16181D] px-4 py-2.5 rounded-xl transition-colors shrink-0"
            >
              Artikel lesen &rarr;
            </Link>
          </div>
        )}

        {/* Related salary pages + salary-hub link */}
        <div className="mt-6 pt-6 border-t border-black/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h4 className="font-bold text-sm text-[#16181D] flex items-center gap-2">
              <BarChart3 size={16} className="text-[#E60A1C]" /> Ähnliche Gehälter im Vergleich
            </h4>
            <Link
              href="/brutto-netto-gehaltstabelle"
              className="text-xs font-bold text-[#E60A1C] hover:underline inline-flex items-center gap-1"
            >
              Alle Beträge in der Brutto-Netto-Gehaltstabelle <ArrowRight size={13} />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {relatedAmounts.map((a) => (
              <Link
                key={a}
                href={`/rechner/${a}-euro-brutto-netto${neighbourSuffix}`}
                className="text-xs font-semibold bg-[#F1F3F5] hover:bg-[#FFFFFF] border border-black/[0.08] hover:border-[#E60A1C]/50 text-[#16181D] px-3.5 py-2 rounded-xl transition-all"
              >
                {new Intl.NumberFormat("de-DE").format(a)} Euro brutto in netto
              </Link>
            ))}
            {/* Same amount, other direction — "3000 brutto in netto" and
                "3000 netto in brutto" are searched interchangeably. */}
            {getNettoInBruttoAmounts().includes(amount) && (
              <Link
                href={`/rechner/${amount}-euro-netto-in-brutto`}
                className="text-xs font-semibold bg-[#16181D] hover:bg-[#E60A1C] text-white px-3.5 py-2 rounded-xl transition-colors"
              >
                {new Intl.NumberFormat("de-DE").format(amount)} Euro netto in brutto
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
