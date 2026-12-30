import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, eurPlus, werteNetto } from "@/lib/ratgeberWerte";
import { nettoFuerJahr } from "@/lib/vergleich2027";
import { LOHNSTEUER_AB_JANUAR_2027, MINDESTLOHN, MINIJOB_GRENZE, PFLEGE_2027_STATUS } from "@/lib/config2027";
import { KASSENLISTE, aenderung2027 } from "@/data/kassenliste";

/*
 * Netto: Steuerklasse I, ohne Kirchensteuer, Zusatzbeitrag 2,9 %. 2027 so, wie
 * ab Januar abgerechnet wird (Lohnsteuer nach den Regeln 2026, Sozialabgaben
 * 2027); die Spalte "mit Reform" nutzt den Tarif aus dem Regierungsentwurf.
 */
const zeilen = [2000, 3000, 4000, 5000, 6000, 8000].map((b) => {
  const n26 = werteNetto(b, 2026).nettoMonat;
  const n27 = werteNetto(b, 2027).nettoMonat;
  const kind = werteNetto(b, 2027, { kinderlos: false }).nettoMonat - werteNetto(b, 2026, { kinderlos: false }).nettoMonat;
  return { b, n26, n27, diff: n27 - n26, kind, reform: nettoFuerJahr(b, 2027).nettoMonat };
});
const z4000 = zeilen.find((z) => z.b === 4000)!;
const z8000 = zeilen.find((z) => z.b === 8000)!;
const STUNDEN_MONAT = 52 / 12;
const mindestlohn = [20, 30, 40].map((h) => {
  const a = MINDESTLOHN[2026] * h * STUNDEN_MONAT;
  const n = MINDESTLOHN[2027] * h * STUNDEN_MONAT;
  return { h, a, n, netto: werteNetto(n, 2027).nettoMonat - werteNetto(a, 2026).nettoMonat };
});
const vollzeit = mindestlohn[2];
const punkt = werteNetto(4000, 2027, { kvZusatzbeitrag: 0.029 }).nettoMonat - werteNetto(4000, 2027, { kvZusatzbeitrag: 0.039 }).nettoMonat;
const KASSEN_HOEHER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) > 0).length;
const KASSEN_NIEDRIGER = KASSENLISTE.filter((k) => (aenderung2027(k) ?? 0) < 0).length;

export const post: BlogPost = {
  slug: "gehalt-2027-was-sich-aendert",
  headline: "Gehalt 2027: Das ändert sich am 1. Januar für Ihr Netto",
  metaTitle: "Gehalt 2027: Alle Änderungen für Ihr Netto im Überblick",
  metaDescription:
    "Was sich ab Januar 2027 beim Gehalt ändert: Mindestlohn 14,60 €, Minijob 633 €, neue Beitragsgrenzen, Pflegebeitrag. Netto-Tabelle 2026 und 2027 im Vergleich.",
  excerpt:
    `Ab Januar 2027 gelten neue Beitragsgrenzen, ein höherer Mindestlohn und ein höherer Pflegebeitrag für Kinderlose. Die Steuerreform ist noch nicht beschlossen. Bei 4.000 € brutto bleiben Kinderlosen ${eur0(Math.abs(z4000.diff))} weniger im Monat.`,
  focusKeyword: "gehalt 2027 änderungen",
  secondaryKeywords: [
    "was ändert sich 2027",
    "netto 2027",
    "gehaltsabrechnung januar 2027",
    "mindestlohn 2027",
    "minijob grenze 2027",
    "steueränderungen 2027",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["2027", "Mindestlohn", "Minijob", "Sozialversicherung", "Steuertarif"],
  publishedISO: "2026-08-23",
  updatedISO: "2026-12-30",
  answer:
    `Ab Januar 2027 steigen der Mindestlohn auf 14,60 €, die Minijob-Grenze auf ${MINIJOB_GRENZE[2027]} € und die Beitragsgrenzen der Sozialversicherung. Kinderlose ab 23 zahlen 0,3 Prozentpunkte mehr Pflegebeitrag. Die Lohnsteuer bleibt vorerst wie 2026, weil die Steuerreform noch nicht beschlossen ist. Bei 4.000 € brutto (Steuerklasse I) bleiben Kinderlosen ${eur2(z4000.n27)} netto, ${eur0(Math.abs(z4000.diff))} weniger als 2026. Mit Kindern ändert sich nichts.`,
  keyFacts: [
    { label: "Mindestlohn", value: "14,60 € (2026: 13,90 €)" },
    { label: "Minijob-Grenze", value: `${MINIJOB_GRENZE[2027]} € (2026: ${MINIJOB_GRENZE[2026]} €)` },
    { label: "Beitragsgrenze Kranken/Pflege", value: "6.375 € im Monat" },
    { label: "Beitragsgrenze Rente/Arbeitslose", value: "8.850 € im Monat" },
    { label: "Pflegebeitrag Kinderlose", value: "4,5 % (2026: 4,2 %)" },
    { label: "Lohnsteuer ab Januar", value: "vorerst wie 2026" },
  ],
  content: `
<h2>Netto 2026 und 2027 im Vergleich</h2>
<p>Die erste Gehaltsabrechnung im neuen Jahr fällt bei vielen etwas anders aus als im Dezember. Die Tabelle zeigt das Netto in Steuerklasse I, kinderlos, ohne Kirchensteuer und mit dem durchschnittlichen Zusatzbeitrag von 2,9 %:</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Netto 2026</th><th>Netto ab Januar 2027</th><th>Änderung</th><th>Änderung mit Kind</th><th>Mit Steuerreform (Entwurf)</th></tr>
  </thead>
  <tbody>
${zeilen.map((z) => `    <tr><td>${eur0(z.b)}</td><td>${eur2(z.n26)}</td><td><strong>${eur2(z.n27)}</strong></td><td>${eurPlus(z.diff)}</td><td>${Math.abs(z.kind) < 0.005 ? "±0,00 €" : eurPlus(z.kind)}</td><td>${eur2(z.reform)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Bis 5.812,50 € brutto ändert sich für Eltern nichts. Kinderlosen fehlen 3 € je 1.000 € Brutto, das ist der höhere Pflegebeitrag. Darüber wirken die neuen Beitragsgrenzen: Bei 8.000 € brutto sind es ${eur0(Math.abs(z8000.diff))} weniger im Monat. Ihr eigenes Gehalt rechnen Sie im <a href="/">Brutto-Netto-Rechner</a> aus, er zeigt beide Jahre nebeneinander. Fehlt auf Ihrer Abrechnung mehr als hier steht, hilft der Beitrag <a href="/blog/weniger-netto-januar-2027">Weniger Netto im Januar 2027</a>.</p>

<h2>Lohnsteuer: ab Januar vorerst wie 2026</h2>
<p>Die Steuerreform 2027 ist noch nicht beschlossen. Der Bundestag hat den Entwurf im Oktober 2026 zum ersten Mal beraten, die Schlussabstimmung steht aus. ${LOHNSTEUER_AB_JANUAR_2027.satz}. Auf der Januar-Abrechnung steht deshalb bei gleichem Gehalt fast derselbe Steuerbetrag wie im Dezember. Wie viel bei einem späteren Beschluss <a href="/blog/weniger-netto-januar-2027">je Monat zurückkäme</a>, steht in einem eigenen Beitrag.</p>

<p>Das plant die Bundesregierung für 2027:</p>

<ul>
  <li><strong>Grundfreibetrag:</strong> 12.564 € statt 12.348 €, ab 2028 dann 12.900 €</li>
  <li><strong>Arbeitnehmer-Pauschbetrag:</strong> 1.430 € statt 1.230 €</li>
  <li><strong>Kindergeld:</strong> 267 € statt 259 € im Monat, ab 2028 dann 272 €</li>
  <li><strong>Zur Finanzierung:</strong> höhere Steuersätze ab 250.000 € Einkommen, 5 % statt 2 % Pauschsteuer auf Minijobs und nur noch 15 % statt 20 % Abzug für Handwerkerleistungen</li>
</ul>

<p>Wie viel davon bei Ihrem Gehalt ankommt, steht auf der Seite zur <a href="/brutto-netto-rechner-2027">Steuerreform 2027</a>. Bis zum Beschluss können sich die Beträge noch ändern.</p>

<h2>Beitragsgrenzen: Gutverdiener zahlen mehr</h2>
<p>Beiträge zur Sozialversicherung fallen nur bis zu einer Obergrenze an. Diese Grenzen steigen zum 1. Januar 2027. Der Bundesrat hat am 20. November 2026 zugestimmt:</p>

<table>
  <thead>
    <tr><th>Versicherung</th><th>2026 im Monat</th><th>2027 im Monat</th><th>2027 im Jahr</th></tr>
  </thead>
  <tbody>
    <tr><td>Kranken- und Pflegeversicherung</td><td>5.812,50 €</td><td>6.375 €</td><td>76.500 €</td></tr>
    <tr><td>Renten- und Arbeitslosenversicherung</td><td>8.450 €</td><td>8.850 €</td><td>106.200 €</td></tr>
  </tbody>
</table>

<p>Wer weniger als 5.812,50 € verdient, merkt davon nichts. Alle Werte und die Folgen für privat Versicherte stehen auf der Seite zur <a href="/beitragsbemessungsgrenze-2027">Beitragsbemessungsgrenze 2027</a>.</p>

<h2>Pflegeversicherung: Kinderlose zahlen 0,3 Punkte mehr</h2>
<p>Der Zuschlag für Kinderlose ab 23 Jahren steigt von 0,6 auf 0,9 Prozentpunkte. Ihr Anteil am Pflegebeitrag liegt damit bei 2,7 % des Bruttolohns. ${PFLEGE_2027_STATUS.satz}. Für Eltern bleibt es bei 1,8 %, ab dem zweiten Kind wird es günstiger. Wer als kinderlos gilt, erklärt der Beitrag zur <a href="/blog/pflegeversicherung-kinderlos">Pflegeversicherung für Kinderlose</a>.</p>

<h2>Krankenkasse: ${KASSEN_HOEHER} Kassen werden teurer, ${KASSEN_NIEDRIGER} günstiger</h2>
<p>Der durchschnittliche Zusatzbeitrag bleibt bei 2,9 %. Ihre eigene Kasse kann trotzdem mehr oder weniger verlangen. Ein Prozentpunkt macht bei 4.000 € brutto 20 € Beitrag im Monat aus, nach Steuern rund ${eur0(punkt)}. Erhöht Ihre Kasse zum 1. Januar, können Sie bis zum 31. Januar 2027 kündigen, auch wenn Sie noch keine zwölf Monate dort versichert sind. Alle Sätze stehen in der Übersicht zum <a href="/zusatzbeitrag-2027">Zusatzbeitrag 2027</a>.</p>

<h2>Mindestlohn: 14,60 € je Stunde</h2>
<p>Der gesetzliche Mindestlohn steigt um 70 Cent oder 5 %. In Vollzeit sind das ${eur2(vollzeit.n - vollzeit.a)} brutto mehr im Monat, netto bleiben in Steuerklasse I ${eur2(vollzeit.netto)}:</p>

<table>
  <thead>
    <tr><th>Wochenstunden</th><th>Brutto 2026</th><th>Brutto 2027</th><th>Mehr brutto</th><th>Mehr netto</th></tr>
  </thead>
  <tbody>
${mindestlohn.map((m) => `    <tr><td>${m.h} Std.</td><td>${eur2(m.a)}</td><td>${eur2(m.n)}</td><td>${eurPlus(m.n - m.a)}</td><td>${eurPlus(m.netto)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Andere Stunden und Steuerklassen rechnet der <a href="/mindestlohn">Mindestlohn-Rechner</a> aus.</p>

<h2>Minijob und Midijob: neue Untergrenze</h2>
<p>Die Minijob-Grenze hängt am Mindestlohn (Mindestlohn × 130 ÷ 3, aufgerundet) und steigt auf ${MINIJOB_GRENZE[2027]} € im Monat. Zehn Stunden pro Woche zum Mindestlohn bleiben damit möglich. Der Midijob beginnt 2027 bei 633,01 € und endet wie bisher bei 2.000 €. Mehr dazu im Beitrag zum <a href="/blog/minijob-2027">Minijob 2027</a> und im <a href="/midijob-rechner">Midijob-Rechner</a>.</p>

<h2>Was Sie jetzt tun können</h2>
<ol>
  <li><strong>Januar-Abrechnung prüfen:</strong> Stimmen Steuerklasse, Kinderzahl und der Zusatzbeitrag Ihrer Kasse?</li>
  <li><strong>Krankenkasse vergleichen:</strong> Bei einer Erhöhung endet die Frist für die Sonderkündigung am 31. Januar 2027.</li>
  <li><strong>Freibetrag eintragen lassen:</strong> Wer einen langen Arbeitsweg oder hohe Werbungskosten hat, bekommt so jeden Monat mehr ausgezahlt.</li>
  <li><strong>Gehalt neu verhandeln:</strong> Rechnen Sie mit den Abzügen, die ab Januar gelten, nicht mit der geplanten Entlastung. Was von einer Erhöhung bleibt, zeigt der <a href="/gehaltserhoehung-rechner">Gehaltserhöhungs-Rechner</a>.</li>
</ol>
`,
  faqs: [
    {
      question: "Bekomme ich 2027 mehr oder weniger Netto?",
      answer:
        `Bei gleichem Brutto bis 5.812,50 € ändert sich für Eltern ab Januar nichts, Kinderlose bekommen etwas weniger: 3 € je 1.000 € Brutto. Bei 8.000 € brutto sind es ${eur0(Math.abs(z8000.diff))} weniger im Monat, weil die Beitragsgrenzen steigen. Kommt die Steuerreform wie geplant, bleibt bei Einkommen bis knapp 6.000 € brutto etwas mehr als 2026.`,
    },
    {
      question: "Wie hoch ist die Lohnsteuer ab Januar 2027?",
      answer:
        "Vorerst so hoch wie 2026. Das Bundesfinanzministerium hat am 4. Dezember 2026 festgelegt, dass Arbeitgeber weiter nach den Regeln 2026 rechnen, bis die Steuerreform beschlossen ist. Danach wird der Lohnsteuerabzug in der Regel nachträglich korrigiert.",
    },
    {
      question: "Wie viel mehr Netto bringt der höhere Mindestlohn?",
      answer:
        `Bei 40 Stunden pro Woche steigt das Brutto um ${eur0(vollzeit.n - vollzeit.a)} auf ${eur2(vollzeit.n)} im Monat. Davon bleiben in Steuerklasse I ohne Kinder ${eur0(vollzeit.netto)} netto mehr.`,
    },
    {
      question: "Wie hoch ist die Minijob-Grenze 2027?",
      answer:
        `${MINIJOB_GRENZE[2027]} € im Monat (2026: ${MINIJOB_GRENZE[2026]} €). Sie steigt automatisch mit dem Mindestlohn: 14,60 € × 130 ÷ 3 ergibt 632,67 €, aufgerundet ${MINIJOB_GRENZE[2027]} €.`,
    },
    {
      question: "Wie hoch ist der Grundfreibetrag 2027?",
      answer:
        "Geplant sind 12.564 € für 2027 und 12.900 € für 2028. Bis der Bundestag die Steuerreform beschließt, gelten die 12.348 € aus dem Jahr 2026 weiter.",
    },
    {
      question: "Steigen 2027 die Beitragsbemessungsgrenzen?",
      answer:
        "Ja. Ab 1. Januar 2027 gelten 76.500 € im Jahr für die Kranken- und Pflegeversicherung (2026: 69.750 €) und 106.200 € für die Renten- und Arbeitslosenversicherung (2026: 101.400 €).",
    },
  ],
  relatedCalculators: [
    "/",
    "/brutto-netto-rechner-2027",
    "/sozialabgaben-rechner-2027",
    "/zusatzbeitrag-2027",
    "/mindestlohn",
  ],
  sources: [
    { label: LOHNSTEUER_AB_JANUAR_2027.quelleName, url: LOHNSTEUER_AB_JANUAR_2027.quelle },
    { label: "BT-Drs. 21/8235 — Entwurf Einkommensteuerreformgesetz 2027", url: "https://dserver.bundestag.de/btd/21/082/2108235.pdf" },
    { label: "BMAS — Das ändert sich im neuen Jahr (21.12.2026)", url: "https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2026/das-aendert-sich-im-neuen-jahr.html" },
    { label: PFLEGE_2027_STATUS.quelleName, url: PFLEGE_2027_STATUS.quelle },
    { label: "§ 8 SGB IV — Geringfügige Beschäftigung", url: "https://www.gesetze-im-internet.de/sgb_4/__8.html" },
  ],
};
