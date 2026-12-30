import type { Metadata } from "next";
import Link from "next/link";
import { Landmark } from "lucide-react";
import CalculatorSchema from "@/components/CalculatorSchema";
import ReviewerByline from "@/components/ReviewerByline";
import { Abschnitt, FaqListe, Tabelle, Textblock, ToolHero, linkKlasse } from "@/components/ToolKit";
import { LEGISLATION_STATUS, LOHNSTEUER_AB_JANUAR_2027, MINIJOB_GRENZE } from "@/lib/config2027";
import { pageStand } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";
import {
  ARBEITNEHMER_PAUSCHBETRAG as ANP,
  BETREUUNGSFREIBETRAG,
  GRUNDFREIBETRAG as GFB,
  KINDERFREIBETRAG as KFB,
  KINDERGELD as KG,
  calculateNetto,
  resolveSteuerkontext,
  type Steuerklasse,
} from "@/lib/taxCalculator";

const PATH = "/steuerfreibetrag-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Steuerfreibetrag 2027: Grundfreibetrag und alle Freibeträge";
const DESCRIPTION =
  "Steuerfreibetrag 2027: Ab Januar gilt der Grundfreibetrag von 12.348 €, geplant sind 12.564 €. Alle Freibeträge, Pauschbeträge und Grenzen als Tabelle.";
const STAND = pageStand(PATH);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "steuerfreibetrag 2027", "grundfreibetrag 2027", "freibeträge 2027", "kinderfreibetrag 2027",
    "arbeitnehmerpauschbetrag 2027", "steuerfrei verdienen 2027", "ab wann steuern zahlen 2027", "übungsleiterpauschale 2027",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const e = (n: number) => `${n.toLocaleString("de-DE")} €`;
const kfbJeKind = (v: number) => 2 * (v + BETREUUNGSFREIBETRAG);

/** Höchstes Monatsbrutto (volle Euro), bei dem noch keine Lohnsteuer anfällt. */
function lohnsteuerfreiBis(sk: Steuerklasse, szenario: "ohneReform" | "entwurf2027"): number {
  const frei = (b: number) =>
    calculateNetto({
      bruttoMonat: b, jahr: 2027, szenario, steuerklasse: sk, verheiratet: sk >= 3 && sk <= 5, kinderlosUeber23: sk !== 2, kirche: false,
    }).steuer.einkommensteuerJahr <= 0;
  let lo = 0;
  let hi = 6000;
  while (hi - lo > 1) {
    const m = Math.floor((lo + hi) / 2);
    if (frei(m)) lo = m;
    else hi = m;
  }
  return lo;
}

const KLASSEN: [Steuerklasse, string][] = [
  [1, "I (ledig)"],
  [2, "II (alleinerziehend)"],
  [3, "III (verheiratet, höheres Gehalt)"],
  [4, "IV (verheiratet)"],
];

/** § 32a Abs. 1 EStG, jeweils für das Kalenderjahr. */
const VERLAUF: [number, number][] = [[2021, 9744], [2022, 10347], [2023, 10908], [2024, 11784], [2025, 12096], [2026, GFB.amtlich2026]];

export default function Page() {
  const grenzen = KLASSEN.map(([sk, name]) => ({ sk, name, jetzt: lohnsteuerfreiBis(sk, "ohneReform"), plan: lohnsteuerfreiBis(sk, "entwurf2027") }));
  const [k1, , k3] = grenzen;
  const heute = resolveSteuerkontext(2027, "ohneReform");
  const plan = resolveSteuerkontext(2027, "entwurf2027");
  const est = (f: (z: number) => number, z: number) => Math.floor(f(z));

  const faqs = [
    {
      q: "Wie hoch ist der Steuerfreibetrag 2027?",
      a: `Zum Jahreswechsel bleibt es beim Grundfreibetrag von ${e(GFB.amtlich2026)} pro Person und ${e(2 * GFB.amtlich2026)} für zusammen veranlagte Paare. Der Entwurf zur Steuerreform sieht ${e(GFB.entwurf2027)} und ${e(2 * GFB.entwurf2027)} vor, er ist aber noch nicht beschlossen. Kommt er rückwirkend, wird die Lohnsteuer in der Regel später korrigiert.`,
    },
    {
      q: "Wie viel darf ich 2027 brutto verdienen, ohne Lohnsteuer zu zahlen?",
      a: `Ab Januar 2027 sind es in Steuerklasse I ${e(k1.jetzt)} im Monat und in Steuerklasse III ${e(k3.jetzt)}. Mit der geplanten Reform wären es ${e(k1.plan)} und ${e(k3.plan)}. Die Beträge liegen über dem Grundfreibetrag geteilt durch zwölf, weil Pauschbeträge und Sozialabgaben vorher abgezogen werden. Sozialabgaben fallen über ${MINIJOB_GRENZE[2027]} € trotzdem an.`,
    },
    {
      q: "Wie hoch ist der Kinderfreibetrag 2027?",
      a: `Ab Januar ${e(kfbJeKind(KFB.amtlich2026))} je Kind für beide Eltern zusammen, einschließlich ${e(2 * BETREUUNGSFREIBETRAG)} für Betreuung und Erziehung. Der Reformentwurf erhöht ihn auf ${e(kfbJeKind(KFB.entwurf2027))} und das Kindergeld von ${KG.amtlich2026} € auf ${KG.entwurf2027} € im Monat. Sie bekommen entweder den Freibetrag oder das Kindergeld, das Finanzamt wählt die bessere Variante.`,
    },
    {
      q: "Wie hoch ist der Arbeitnehmer-Pauschbetrag 2027?",
      a: `Er liegt bei ${e(ANP.amtlich2026)} im Jahr und soll mit der Reform auf ${e(ANP.reform)} steigen. Der Arbeitgeber zieht ihn automatisch ab. Belege brauchen Sie erst, wenn Ihre Werbungskosten höher sind.`,
    },
    {
      q: "Wie hoch sind Übungsleiterpauschale und Ehrenamtspauschale 2027?",
      a: "3.300 € und 960 € im Jahr. Beide Beträge gelten seit dem 1. Januar 2026, vorher waren es 3.000 € und 840 €. Für dieselbe Tätigkeit gibt es nur eine der beiden Pauschalen.",
    },
    {
      q: "Gilt der Grundfreibetrag auch für Rentner und Studierende?",
      a: "Ja, er steht jedem zu, der in Deutschland unbeschränkt steuerpflichtig ist. Bei Rentnern zählt nur der steuerpflichtige Teil der Rente, Studierende zahlen auf Nebenjobs oft keine Steuer oder bekommen einbehaltene Lohnsteuer über die Steuererklärung zurück.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Steuerfreibetrag 2027"
        url={URL}
        breadcrumbLabel="Steuerfreibetrag 2027"
        description="Alle Steuerfreibeträge 2027 im Überblick: Grundfreibetrag, Kinderfreibetrag, Pauschbeträge und das Bruttogehalt, bis zu dem keine Lohnsteuer anfällt."
        faqs={faqs}
        dateModified={STAND.iso}
      />
      <div className="bg-[#F4F5F7] text-[#16181D]">
        <ToolHero badge={<><Landmark size={14} /> Stand: {STAND.display}</>} titel="Steuerfreibetrag" akzent="2027">
          Ab Januar bleiben <strong className="text-[#16181D]">{e(GFB.amtlich2026)}</strong> zu versteuerndes Einkommen steuerfrei,
          bei Paaren {e(2 * GFB.amtlich2026)}. Die geplante Steuerreform würde den Betrag auf {e(GFB.entwurf2027)} anheben, ist
          aber noch nicht beschlossen.
        </ToolHero>
      </div>
      <div className="max-w-6xl mx-auto px-5 pt-5 flex justify-center">
        <ReviewerByline updatedDisplay={null} />
      </div>

      <Abschnitt
        id="freibetraege"
        titel="Alle Freibeträge 2027 im Überblick"
        intro="Jahresbeträge pro Person, wenn nichts anderes dabeisteht. Die mittlere Spalte gilt ab 1. Januar 2027, die rechte erst, wenn der Bundestag die Reform beschließt."
      >
        <Tabelle
          minBreite={700}
          kopf={["Freibetrag", "Ab Januar 2027", "Mit Reform (Entwurf)"]}
          zeilen={[
            ["Grundfreibetrag", e(GFB.amtlich2026), e(GFB.entwurf2027)],
            ["Grundfreibetrag für Paare", e(2 * GFB.amtlich2026), e(2 * GFB.entwurf2027)],
            ["Arbeitnehmer-Pauschbetrag", e(ANP.amtlich2026), e(ANP.reform)],
            ["Kinderfreibetrag je Kind (mit Betreuung)", e(kfbJeKind(KFB.amtlich2026)), e(kfbJeKind(KFB.entwurf2027))],
            ["Kindergeld je Kind und Monat", e(KG.amtlich2026), e(KG.entwurf2027)],
            ["Entlastungsbetrag für Alleinerziehende", "4.260 € + 240 € ab Kind 2", "unverändert"],
            ["Sparer-Pauschbetrag", "1.000 € (Paare 2.000 €)", "unverändert"],
            ["Sonderausgaben-Pauschbetrag", "36 € (Paare 72 €)", "unverändert"],
            ["Übungsleiterpauschale", "3.300 €", "unverändert"],
            ["Ehrenamtspauschale", "960 €", "unverändert"],
            ["Soli-Freigrenze (Einkommensteuer)", "20.350 € (Paare 40.700 €)", "unverändert"],
            ["Minijob-Grenze im Monat", e(MINIJOB_GRENZE[2027]), "unverändert"],
          ]}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          {LEGISLATION_STATUS.short}.{" "}
          <a href={LEGISLATION_STATUS.quelle} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">
            Gesetzentwurf {LEGISLATION_STATUS.drucksache}
          </a>
          ,{" "}
          <a href={LOHNSTEUER_AB_JANUAR_2027.quelle} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">
            BMF-Regel für Januar 2027
          </a>
          .
        </p>
      </Abschnitt>

      <Abschnitt
        id="brutto"
        titel="Bis zu welchem Brutto Sie 2027 keine Lohnsteuer zahlen"
        intro="Höchstes Monatsbrutto ohne Lohnsteuer, auf den Euro gerechnet: gesetzlich versichert mit 2,9 % Zusatzbeitrag, kinderlos (Klasse II mit Kind), ohne eingetragene Freibeträge."
      >
        <Tabelle
          minBreite={620}
          kopf={["Steuerklasse", "Ab Januar 2027", "Mit Reform", "Netto an der Grenze"]}
          zeilen={grenzen.map((g) => [
            g.name,
            e(g.jetzt),
            e(g.plan),
            e(
              Math.round(
                calculateNetto({
                  bruttoMonat: g.jetzt, jahr: 2027, steuerklasse: g.sk, verheiratet: g.sk >= 3 && g.sk <= 5, kinderlosUeber23: g.sk !== 2, kirche: false,
                }).nettoMonat,
              ),
            ),
          ])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Klasse V und VI fehlen hier, weil der Grundfreibetrag dort nicht eingerechnet ist: Die Lohnsteuer beginnt fast ab dem
          ersten Euro. Zu viel gezahlte Steuer kommt mit der Steuererklärung zurück.
        </p>
      </Abschnitt>

      <Abschnitt
        id="steuer"
        titel="Einkommensteuer 2027 nach zu versteuerndem Einkommen"
        intro="Was der höhere Grundfreibetrag und der neue Tarif im Jahr ausmachen würden, Einzelveranlagung ohne Soli und Kirchensteuer."
      >
        <Tabelle
          minBreite={640}
          kopf={["Zu versteuern", "Geltendes Recht", "Mit Reform", "Ersparnis"]}
          zeilen={[12000, 12500, 15000, 20000, 30000, 40000, 60000].map((z) => {
            const a = est(heute.est, z);
            const b = est(plan.est, z);
            return [e(z), e(a), e(b), e(a - b)];
          })}
        />
      </Abschnitt>

      <Abschnitt id="verlauf" titel="Grundfreibetrag seit 2021" intro="Pro Person und Jahr, bei Zusammenveranlagung das Doppelte.">
        <Tabelle
          kopf={["Jahr", "Grundfreibetrag", "Mehr als im Vorjahr", "Im Monat"]}
          zeilen={[
            ...VERLAUF.map(([j, v], i) => [j, e(v), i ? `+${e(v - VERLAUF[i - 1][1])}` : "+336 €", e(v / 12)]),
            ["2027 (Entwurf)", e(GFB.entwurf2027), `+${e(GFB.entwurf2027 - GFB.amtlich2026)}`, e(GFB.entwurf2027 / 12)],
            ["2028 (Entwurf)", e(GFB.stufe2028), `+${e(GFB.stufe2028 - GFB.entwurf2027)}`, e(GFB.stufe2028 / 12)],
          ]}
        />
      </Abschnitt>

      <Textblock titel="Freibetrag 2027 im Monatsnetto nutzen">
        <p>
          Grundfreibetrag, Arbeitnehmer-Pauschbetrag und Vorsorgepauschale stecken schon in der Lohnsteuertabelle, dafür müssen Sie
          nichts tun. Haben Sie hohe Fahrtkosten, einen zweiten Haushalt oder zahlen Sie Unterhalt, können Sie einen zusätzlichen
          Freibetrag beim Finanzamt eintragen lassen (Antrag auf Lohnsteuer-Ermäßigung, auch über ELSTER). Für 2027 geht das bis
          zum 30. November 2027; bei Werbungskosten muss der Pauschbetrag um mehr als 600 € überschritten sein.
        </p>
        <p>
          Wie viel Einkommensteuer Sie im ganzen Jahr zahlen, rechnet der{" "}
          <Link href="/einkommensteuer-rechner-2027" className={linkKlasse}>Einkommensteuer-Rechner 2027</Link>, den Unterschied durch
          die Reform der <Link href="/brutto-netto-rechner-2027" className={linkKlasse}>Brutto-Netto-Rechner 2027</Link>. Eltern
          prüfen im <Link href="/kindergeld-rechner" className={linkKlasse}>Kindergeld-Rechner</Link>, ob der Kinderfreibetrag mehr
          bringt, und Pendler mit der{" "}
          <Link href="/pendlerpauschale-rechner" className={linkKlasse}>Pendlerpauschale</Link>, ob sie über den
          Arbeitnehmer-Pauschbetrag kommen. Für die Steuererklärung 2026 gelten die Werte unter{" "}
          <Link href="/steuerfreibetrag-2026" className={linkKlasse}>Steuerfreibetrag 2026</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zum Steuerfreibetrag 2027" faqs={faqs} />
    </>
  );
}
