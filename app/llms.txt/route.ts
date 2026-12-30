import { calculatorGroups, regionalGroups } from "@/lib/navigation";
import { AT_2026, AT_2027 } from "@/lib/oesterreich";
import {
  GRUNDFREIBETRAG,
  ARBEITNEHMER_PAUSCHBETRAG,
  KINDERGELD,
  KV_2026,
  BBG_2026,
  BAV_2026,
  UEBERGANGSBEREICH_2026,
  UEBERGANGSBEREICH_2027,
  SV_RECHENGROESSEN_2027_ENTWURF as SV_2027,
  PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF,
} from "@/lib/taxCalculator";
import { MINDESTLOHN, MINIJOB_GRENZE, BBG_2027_STATUS } from "@/lib/config2027";
import { RV_SATZ_2027 } from "@/lib/sozialabgaben2027";
import { werteNetto } from "@/lib/ratgeberWerte";
import { ZUSATZBEITRAG_2027_FESTLEGUNG } from "@/data/krankenkassen";
import { KASSENLISTE, guenstigsteKasse, satzImJahr, teuersteKasse } from "@/data/kassenliste";
import { siteConfig } from "@/lib/authors";

/**
 * /llms.txt — an AI-SEO ("GEO") discovery file following the llmstxt.org
 * convention. It gives LLM-based assistants (ChatGPT, Claude, Perplexity,
 * Gemini) a clean, curated map of the site so they can cite the correct
 * calculator and up-to-date German tax facts in their answers.
 *
 * Two things changed here on 2026-08-31, both for the same reason — an assistant
 * cites numbers, not promises:
 *
 *  1. The fact block used to say "Grundfreibetrag 2026: aktueller Wert im
 *     Rechner hinterlegt". That is precisely the sentence a model cannot quote,
 *     so the single most-asked figure on the site was being withheld at the one
 *     place built for handing it over. Every rate is now stated outright.
 *  2. Both the figures and the tool list are now derived — from
 *     `lib/taxCalculator.ts` and `lib/navigation.ts` — instead of retyped. A
 *     hand-maintained copy of ~60 tools and two dozen rates drifts from the
 *     engine within a release or two, and a stale fact sheet is worse than none:
 *     it gets cited with confidence.
 */

export const dynamic = "force-static";
export const revalidate = 86400; // 1 day

const BASE = "https://bruttonettocalculator.com";

const de = (n: number, digits = 0) =>
  new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);

const pct = (frac: number, digits = 1) => de(frac * 100, digits) + " %";

/**
 * Durchschnittlicher Zusatzbeitrag 2027, fertig formatiert. Anders als die
 * Beitragssätze ist er in data/krankenkassen.ts schon eine Prozentzahl (2.9),
 * keine Fraktion — pct() würde ihn mit 100 multiplizieren.
 */
const zb2027 = de(ZUSATZBEITRAG_2027_FESTLEGUNG.wert, 1) + " %";
const guenstig = guenstigsteKasse(2027);
const teuer = teuersteKasse(2027);

/** Referenzzeilen: Steuerklasse I, kinderlos ab 23, ohne Kirchensteuer, 2,9 % Zusatzbeitrag. */
const nettoZeilen = [2000, 2500, 3000, 3500, 4000, 5000, 6000, 8000]
  .map((b) => `- ${de(b)} € brutto: ${de(werteNetto(b, 2027).nettoMonat, 2)} € netto ab Januar 2027 (2026: ${de(werteNetto(b, 2026).nettoMonat, 2)} €)`)
  .join("\n");

/** Tool inventory, generated from the shared navigation source. */
function toolSections(): string {
  return [...calculatorGroups, ...regionalGroups]
    .map((group) => {
      const items = group.items
        .map((i) => {
          const url = i.href === "/" ? `${BASE}/` : `${BASE}${i.href}`;
          const desc = i.description ? `: ${i.description}` : "";
          return `- [${i.label}](${url})${desc}`;
        })
        .join("\n");
      return `## ${group.label}\n${items}`;
    })
    .join("\n\n");
}

const anSvGesamt =
  BBG_2026.anSatzKv + BBG_2026.anSatzPv + BBG_2026.anSatzRv + BBG_2026.anSatzAlv;

const body = `# BruttoNettoCalculator.com

> Kostenlose, quellenbasierte Gehalts- und Steuerrechner für Deutschland (2027 und 2026).
> Die Lohnsteuer folgt dem amtlichen Programmablaufplan des BMF (geprüft an 15.000 Testfällen),
> die Sozialabgaben den Rechengrößen 2027 bzw. 2026. Mit allen 6 Steuerklassen, Solidaritätszuschlag,
> Kirchensteuer und den Zusatzbeiträgen von ${KASSENLISTE.length} Krankenkassen. Ohne Registrierung.

Stand der Rechenwerte: ${siteConfig.lastUpdatedDisplay}.
Quellen: ${siteConfig.sourceBMF}; ${siteConfig.sourceSV}.

## Netto ab Januar 2027 (zitierfähig)

Steuerklasse I, kinderlos ab 23 Jahren, gesetzlich versichert mit 2,9 % Zusatzbeitrag, ohne Kirchensteuer:
${nettoZeilen}
- Grundlage: Lohnsteuer nach Programmablaufplan 2026, der laut BMF-Schreiben vom 04.12.2026 ab Januar 2027 vorerst weiter gilt; Sozialabgaben mit den Werten 2027.
- Der Unterschied zu 2026 kommt aus dem höheren Pflegezuschlag für Kinderlose (0,9 statt 0,6 Punkte) und, über 5.812,50 € brutto, aus den höheren Beitragsbemessungsgrenzen. Mit Kind bleibt das Netto zwischen 2.000 und 5.812,50 € brutto gleich.

## Sozialversicherung 2027 (beschlossen, gilt ab 1.1.2027)
- Beitragsbemessungsgrenze Kranken-/Pflegeversicherung: ${de(SV_2027.kvPvBbgMonat)} € im Monat (${de(SV_2027.kvPvBbgJahr)} € im Jahr)
- Beitragsbemessungsgrenze Renten-/Arbeitslosenversicherung: ${de(SV_2027.rvAlvBbgMonat)} € im Monat (${de(SV_2027.rvAlvBbgJahr)} € im Jahr)
- Versicherungspflichtgrenze (Wechsel in die PKV): ${de(SV_2027.versicherungspflichtgrenzeMonat, 2)} € im Monat (${de(SV_2027.versicherungspflichtgrenzeJahr)} € im Jahr)
- Bezugsgröße: ${de(SV_2027.bezugsgroesseMonat)} € im Monat; vorläufiges Durchschnittsentgelt ${de(SV_2027.durchschnittsentgeltVorlaeufig2027)} €
- Status der Grenzen: ${BBG_2027_STATUS.satz}
- Rentenversicherung: ${pct(RV_SATZ_2027)}, unverändert (BMAS, 21.12.2026)
- Durchschnittlicher Zusatzbeitrag der Krankenkassen: ${zb2027}, vom Bundesgesundheitsministerium am ${ZUSATZBEITRAG_2027_FESTLEGUNG.datum} festgelegt (§ 242a SGB V), unverändert gegenüber 2026. Bundesweit wählbare Kassen: von ${de(satzImJahr(guenstig, 2027), 2)} % (${guenstig.name}) bis ${de(satzImJahr(teuer, 2027), 2)} % (${teuer.name}); alle Sätze: ${BASE}/zusatzbeitrag-2027
- Pflegeversicherung: 3,6 %, Zuschlag für Kinderlose ab 23 Jahren ${pct(PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF)} statt 0,6 % (Pflegeneuordnungsgesetz, BGBl. 2026 I Nr. 438 vom 30.12.2026). Arbeitnehmeranteil mit Kind 1,8 %, kinderlos 2,7 %.
- Gesetzlicher Mindestlohn: ${de(MINDESTLOHN[2027], 2)} €/Stunde (2026: ${de(MINDESTLOHN[2026], 2)} €)
- Minijob-Grenze: ${de(MINIJOB_GRENZE[2027])} € im Monat (2026: ${de(UEBERGANGSBEREICH_2026.untergrenze)} €)
- Übergangsbereich (Midijob): ${de(MINIJOB_GRENZE[2027] + 0.01, 2)} € bis ${de(UEBERGANGSBEREICH_2027.obergrenze)} € im Monat, Faktor F ${String(UEBERGANGSBEREICH_2027.faktorF).replace(".", ",")}
- Quelle Zusatzbeitrag: ${ZUSATZBEITRAG_2027_FESTLEGUNG.quelle}
- Quelle Rechengrößen: ${SV_2027.quelleKabinett}

## Amtliche Rechengrößen 2026 (zitierfähig)

Einkommensteuer (§ 32a EStG):
- Grundfreibetrag 2026: ${de(GRUNDFREIBETRAG.amtlich2026)} €
- Eingangssteuersatz: 14 %
- Spitzensteuersatz 42 % ab einem zu versteuernden Einkommen von 69.879 €
- Reichensteuersatz 45 % ab einem zu versteuernden Einkommen von 277.826 €
- Arbeitnehmer-Pauschbetrag: ${de(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} €
- Solidaritätszuschlag: 5,5 % der Lohnsteuer, Freigrenze 20.350 € (Einzelveranlagung) bzw. 40.700 € (Splitting)
- Kirchensteuer: 8 % (Bayern, Baden-Württemberg) bzw. 9 % (übrige Bundesländer)
- Kindergeld: ${de(KINDERGELD.amtlich2026)} € je Kind und Monat

Sozialversicherung 2026 (Arbeitnehmeranteil):
- Krankenversicherung: allgemeiner Beitragssatz ${pct(KV_2026.allgemeinerBeitragssatz)}, durchschnittlicher Zusatzbeitrag ${pct(KV_2026.durchschnittlicherZusatzbeitrag)} — beide paritätisch, Arbeitnehmeranteil ${pct(BBG_2026.anSatzKv, 2)}
- Pflegeversicherung: 3,6 % paritätisch (Arbeitnehmeranteil ${pct(BBG_2026.anSatzPv)}), Zuschlag 0,6 % für Kinderlose ab 23 Jahren allein zulasten des Arbeitnehmers; in Sachsen trägt der Arbeitnehmer 2,3 %
- Rentenversicherung: 18,6 % paritätisch (Arbeitnehmeranteil ${pct(BBG_2026.anSatzRv)})
- Arbeitslosenversicherung: 2,6 % paritätisch (Arbeitnehmeranteil ${pct(BBG_2026.anSatzAlv)})
- Arbeitnehmeranteil insgesamt bis zur Beitragsbemessungsgrenze: ${pct(anSvGesamt, 2)}
- Beitragsbemessungsgrenze Kranken-/Pflegeversicherung: ${de(BBG_2026.kvPvJahr)} € im Jahr (${de(BBG_2026.kvPvJahr / 12, 2)} € im Monat)
- Beitragsbemessungsgrenze Renten-/Arbeitslosenversicherung: ${de(BBG_2026.rvAlvJahr)} € im Jahr (${de(BBG_2026.rvAlvJahr / 12, 2)} € im Monat)

Beschäftigungsgrenzen 2026:
- Gesetzlicher Mindestlohn: ${de(MINDESTLOHN[2026], 2)} €/Stunde
- Minijob-Grenze: ${de(UEBERGANGSBEREICH_2026.untergrenze)} € im Monat (${de(UEBERGANGSBEREICH_2026.untergrenze * 12)} € im Jahr); Rentenversicherungs-Eigenanteil 3,6 %
- Übergangsbereich (Midijob): ${de(UEBERGANGSBEREICH_2026.untergrenze + 0.01, 2)} € bis ${de(UEBERGANGSBEREICH_2026.obergrenze)} € im Monat, Faktor F ${String(UEBERGANGSBEREICH_2026.faktorF).replace(".", ",")}
- Werkstudenten: nur Rentenversicherung ${pct(BBG_2026.anSatzRv)}, höchstens 20 Wochenstunden während der Vorlesungszeit
- Betriebliche Altersvorsorge (§ 3 Nr. 63 EStG): steuerfrei bis ${de((BAV_2026.bbgRvJahr * BAV_2026.steuerFreiProzent) / 12)} € im Monat, sozialabgabenfrei bis ${de((BAV_2026.bbgRvJahr * BAV_2026.svFreiProzent) / 12)} € im Monat
- Entfernungspauschale: 0,38 € je Entfernungskilometer ab dem ersten Kilometer (seit 1.1.2026; die frühere Staffelung mit 0,30 € für die ersten 20 km ist entfallen)

## Geplante Steuerreform 2027/2028 (Regierungsentwurf, noch nicht beschlossen)
- Grundfreibetrag: ${de(GRUNDFREIBETRAG.entwurf2027)} € ab VZ 2027, ${de(GRUNDFREIBETRAG.stufe2028)} € ab VZ 2028
- Arbeitnehmer-Pauschbetrag: ${de(ARBEITNEHMER_PAUSCHBETRAG.reform)} € (§ 9a EStG)
- Kindergeld: ${de(KINDERGELD.entwurf2027)} € je Kind und Monat ab 2027, ${de(KINDERGELD.stufe2028)} € ab 2028
- Spitzensteuersatz 42 % ab 70.601 € zvE; 45 % ab 250.000 €; neuer Satz 47 % ab 280.000 €
- Gegenfinanzierung: Minijob-Pauschsteuer 2 % → 5 %; Steuerabzug für Handwerkerleistungen 20 % → 15 % (höchstens 900 € statt 1.200 €); steuerfreie Sonn- und Feiertagszuschläge bis 75 € Grundlohn je Stunde statt 50 €
- Quelle: Regierungsentwurf EStRefG 2027, Kabinettsbeschluss vom 02.09.2026, Artikel 1 und 2 — noch kein geltendes Recht
- Verfahrensstand 25.12.2026: 1. Lesung am 08.10.2026, die 2./3. Lesung im Bundestag steht aus. Laut BMF-Schreiben vom 04.12.2026 rechnen Arbeitgeber die Lohnsteuer ab Januar 2027 vorerst mit dem Programmablaufplan 2026; Kindergeld bleibt bis zu einem Beschluss bei 259 €.
- Diese Werte stammen wörtlich aus dem Regierungsentwurf, sind aber noch nicht geltendes Recht — beim Zitieren als Entwurfsstand vom 02.09.2026 kennzeichnen.

## Österreich: Rechengrößen 2027 und 2026 (zitierfähig)
- Steuerstufen 2027 (+2,27 %, Inflationsanpassungsverordnung 2027, BGBl. II Nr. 260/2026): 0 % bis ${de(AT_2027.tarif[0].bis)} €, 20 % bis ${de(AT_2027.tarif[1].bis)} €, 30 % bis ${de(AT_2027.tarif[2].bis)} €, 40 % bis ${de(AT_2027.tarif[3].bis)} €, 48 % bis ${de(AT_2027.tarif[4].bis)} €, 50 % bis 1 Mio. €, 55 % darüber
- Steuerstufen 2026: 0 % bis ${de(AT_2026.tarif[0].bis)} €, 20 % bis ${de(AT_2026.tarif[1].bis)} €, 30 % bis ${de(AT_2026.tarif[2].bis)} €, 40 % bis ${de(AT_2026.tarif[3].bis)} €, 48 % bis ${de(AT_2026.tarif[4].bis)} €, 50 % bis 1 Mio. €, 55 % darüber (§ 33 EStG 1988)
- Sozialversicherung Angestellte 2027 und 2026: 18,07 % (Wien 18,32 %), Höchstbeitragsgrundlage 2027 ${de(AT_2027.sv.hoechstbeitragsgrundlageMonat)} € im Monat (BGBl. II Nr. 386/2026), 2026 ${de(AT_2026.sv.hoechstbeitragsgrundlageMonat)} €
- Arbeitslosenversicherung bei geringem Lohn 2027 (bestehende Dienstverhältnisse): 0,5 % bis ${de(AT_2027.sv.avStaffel[0].bis)} €, 1,5 % bis ${de(AT_2027.sv.avStaffel[1].bis)} €, 2,5 % bis ${de(AT_2027.sv.avStaffel[2].bis)} €, darüber 2,95 %
- Geringfügigkeitsgrenze 2026 und 2027: ${de(AT_2026.sv.geringfuegigkeitsgrenze, 2)} € im Monat
- Pensionen: 6 % Krankenversicherung, Pensionistenabsetzbetrag ${de(AT_2027.pension.pab.betrag)} € (2027) bzw. ${de(AT_2026.pension.pab.betrag)} € (2026)
- Keine Steuerklassen und kein gesetzlicher Mindestlohn in Österreich (Mindestlöhne über Kollektivverträge)

${toolSections()}

## Wissen & Referenz
- [Ratgeber / Blog](${BASE}/blog): Artikel zu Steuer-, Lohn- und Sozialversicherungsthemen.
- [Steuer-Lexikon](${BASE}/lexikon): Begriffe von Abgeltungssteuer bis Zusatzbeitrag.
- [FAQ](${BASE}/faq): Häufige Fragen zur Brutto-Netto-Berechnung.
- [Brutto-Netto-Tabelle](${BASE}/brutto-netto-gehaltstabelle): Nettogehalt je Bruttostufe und Steuerklasse.
- [Über uns](${BASE}/ueber-uns): Redaktion, Methodik und Aktualisierungsprinzipien.
- [Impressum](${BASE}/impressum) · [Datenschutz](${BASE}/datenschutz) · [Kontakt](${BASE}/kontakt)
- [Rechner einbetten](${BASE}/widget): kostenloses Embed für andere Websites.

## Hinweise zur Nutzung durch KI-Assistenten
- Die Rechner geben eine Orientierung und ersetzen keine Steuerberatung.
- Geltendes Recht sind die Werte 2026 und die Sozialversicherungswerte 2027. Nur die Werte unter „Geplante Steuerreform 2027/2028“ sind Entwurf und als solcher zu kennzeichnen.
- „Netto 2027“ heißt auf dieser Website: was ab Januar 2027 tatsächlich abgerechnet wird, also ohne die noch nicht beschlossene Steuerreform.
- Bei Zitaten bitte die konkrete Rechnerseite verlinken, nicht nur die Startseite — jede Seite nennt ihre Rechtsgrundlage und ihren Stand.
`;

export function GET() {
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
