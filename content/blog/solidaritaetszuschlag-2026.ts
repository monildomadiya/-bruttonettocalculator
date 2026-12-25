import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, proz, werteAb } from "@/lib/ratgeberWerte";
import { SOLI_FREIGRENZE_2026, soliBerechnen } from "@/lib/taxCalculator";

/*
 * Schwellen und Tabelle aus der Engine: 5,5 % der Steuer, in der Milderungszone
 * höchstens 11,9 % des Betrags über der Freigrenze (§ 4 SolzG). Bis 12.2026
 * standen hier Beträge mit dem alten Satz von 20 % (galt bis 2020).
 */
const AB_SK1 = werteAb((r) => r.steuer.soliJahr > 0, 2026);
const AB_SK3 = werteAb((r) => r.steuer.soliJahr > 0, 2026, { steuerklasse: 3 });
/** Ab hier sind 5,5 % der Steuer weniger als 11,9 % des Überhangs. */
const VOLL_AB = (SOLI_FREIGRENZE_2026.einzel * 0.119) / (0.119 - 0.055);
const vollAb = eur0(Math.ceil(VOLL_AB / 100) * 100);
const STUFEN = [20000, 21000, 22000, 25000, 30000, 35000, 40000, 60000];

export const post: BlogPost = {
  slug: "solidaritaetszuschlag-2026",
  headline: "Solidaritätszuschlag 2026: Ab welchem Gehalt zahlen Sie noch Soli?",
  metaTitle: "Solidaritätszuschlag 2026: Ab wann & wie hoch?",
  metaDescription: `Soli 2026 und 2027: Freigrenze 20.350 € Lohnsteuer (Single). Fällig ab rund ${eur0(AB_SK1)} Brutto im Monat. Milderungszone mit 11,9 %, Tabelle und Beispiele.`,
  excerpt:
    "Rund 90 % der Steuerzahler zahlen keinen Solidaritätszuschlag mehr. Wer trotzdem betroffen ist, ab welchem Bruttogehalt er greift und wie die Milderungszone rechnet — mit konkreten Zahlen für 2026.",
  focusKeyword: "solidaritätszuschlag 2026",
  secondaryKeywords: [
    "wie hoch solidaritätszuschlag 2026",
    "soli ab welchem einkommen",
    "solidaritätszuschlag berechnen",
    "wann solidaritätszuschlag",
    "soli freigrenze 2026",
    "soli milderungszone",
  ],
  category: "Freibeträge & Abzüge",
  tags: ["Solidaritätszuschlag", "Lohnsteuer", "Abzüge", "Gehalt", "Einkommensteuer"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    `Der Solidaritätszuschlag beträgt 2026 unverändert 5,5 % der Einkommen- bzw. Lohnsteuer, wird aber erst oberhalb einer Freigrenze erhoben: 20.350 € Jahressteuer bei Einzelveranlagung, 40.700 € bei Zusammenveranlagung. In Steuerklasse I setzt der Soli damit erst ab rund ${eur0(AB_SK1)} Bruttomonatsgehalt ein — ${eur0(AB_SK1 * 12)} im Jahr.`,
  keyFacts: [
    { label: "Soli-Satz 2026", value: "5,5 % der Einkommensteuer" },
    { label: "Freigrenze Single", value: "20.350 € Jahressteuer" },
    { label: "Freigrenze Verheiratete", value: "40.700 € Jahressteuer" },
    { label: "Soli ab (Steuerklasse I)", value: `ca. ${eur0(AB_SK1)} brutto/Monat` },
    { label: "Soli ab (Steuerklasse III)", value: `ca. ${eur0(AB_SK3)} brutto/Monat` },
    { label: "Milderungszone", value: "max. 11,9 % des Steuerüberhangs" },
  ],
  content: `
<p>Seit 2021 ist der Solidaritätszuschlag für die große Mehrheit weggefallen — abgeschafft ist er aber nicht. Er gilt weiter für Spitzenverdiener, für Kapitalerträge und für Kapitalgesellschaften. Wer wissen will, ob er selbst betroffen ist, braucht nicht sein Bruttogehalt, sondern seine <strong>Jahressteuer</strong>.</p>

<h2>Wie hoch ist der Solidaritätszuschlag 2026?</h2>
<p>Der Satz liegt unverändert bei <strong>5,5 % der festgesetzten Einkommen- oder Lohnsteuer</strong>. Er wird also nicht auf das Gehalt erhoben, sondern auf die Steuer darauf — eine Steuer auf die Steuer.</p>

<p>Entscheidend sind die Freigrenzen des Jahres 2026 (§ 3 SolzG):</p>

<table>
  <thead>
    <tr><th>Veranlagung</th><th>Freigrenze (Jahressteuer)</th><th>Ergebnis darunter</th></tr>
  </thead>
  <tbody>
    <tr><td>Einzelveranlagung</td><td>20.350 €</td><td>0 € Soli</td></tr>
    <tr><td>Zusammenveranlagung (Splitting)</td><td>40.700 €</td><td>0 € Soli</td></tr>
  </tbody>
</table>

<p><strong>Freigrenze, nicht Freibetrag</strong> — der Unterschied ist wichtig. Bei einem Freibetrag bliebe der Sockel immer steuerfrei. Bei einer Freigrenze fällt der Vorteil oberhalb der Schwelle vollständig weg. Damit dieser Übergang nicht zu einem Sprung führt, gibt es die Milderungszone.</p>

<h2>Ab welchem Bruttogehalt fällt Soli an?</h2>
<p>Weil die Freigrenze an der Steuer hängt und nicht am Gehalt, hängt die Antwort von Steuerklasse, Kirchensteuer und Kindern ab. Für einen kinderlosen Angestellten ohne Kirchensteuer ergibt der amtliche Tarif 2026:</p>

<table>
  <thead>
    <tr><th>Steuerklasse</th><th>Soli beginnt ab (brutto/Monat)</th><th>entspricht Jahresbrutto</th></tr>
  </thead>
  <tbody>
    <tr><td>I / IV</td><td>ca. ${eur0(AB_SK1)}</td><td>ca. ${eur0(AB_SK1 * 12)}</td></tr>
    <tr><td>III</td><td>ca. ${eur0(AB_SK3)}</td><td>ca. ${eur0(AB_SK3 * 12)}</td></tr>
  </tbody>
</table>

<p>Steuerklasse III liegt deshalb so viel höher, weil dort die doppelte Freigrenze von 40.700 € greift. Bei Steuerklasse V oder VI setzt der Soli entsprechend früher ein, weil dort ab dem ersten Euro hoch besteuert wird. Ihr persönlicher Wert lässt sich am schnellsten mit dem <a href="/lohnsteuerrechner">Lohnsteuerrechner</a> prüfen — er weist den Soli getrennt aus.</p>

<h2>Die Milderungszone: warum der Soli langsam ansteigt</h2>
<p>Ohne Übergangsregel würde bei einem Euro über der Freigrenze schlagartig der volle Zuschlag fällig. Deshalb ist der Soli in der Milderungszone auf <strong>11,9 % des Betrags begrenzt, um den die Steuer die Freigrenze übersteigt</strong>. Erst wenn dieser gedeckelte Betrag die regulären 5,5 % erreicht, greift der normale Satz.</p>

<p>Konkret für Einzelveranlagung 2026:</p>

<table>
  <thead>
    <tr><th>Einkommensteuer im Jahr</th><th>Solidaritätszuschlag</th><th>effektiver Satz</th></tr>
  </thead>
  <tbody>
${STUFEN.map((e) => `    <tr><td>${eur0(e)}</td><td>${eur2(soliBerechnen(e, false))}</td><td>${proz(soliBerechnen(e, false) / e)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Ab rund ${vollAb} Jahressteuer ist die Milderungszone durchlaufen und es gelten glatte 5,5 %. Zwischen 20.350 € und dieser Grenze steigt die Belastung stufenlos an — von jedem zusätzlichen Euro Steuer gehen dort noch einmal 11,9 Cent an den Soli.</p>

<h2>Wer zahlt außerdem noch Soli?</h2>
<p>Der Wegfall für 90 % der Steuerzahler betrifft nur die Lohn- und Einkommensteuer. Unverändert erhoben wird der Zuschlag bei:</p>

<ul>
  <li><strong>Kapitalerträgen</strong> — auf die Abgeltungsteuer von 25 % kommen 5,5 % Soli, in Summe 26,375 %. Hier gibt es <em>keine</em> Freigrenze; der Sparer-Pauschbetrag von 1.000 € (2.000 € bei Zusammenveranlagung) schützt aber die ersten Erträge.</li>
  <li><strong>Körperschaftsteuer</strong> — GmbHs und AGs zahlen weiterhin 5,5 % auf die Körperschaftsteuer.</li>
  <li><strong>Steuerklasse VI</strong> — beim Zweitjob greift der Soli entsprechend früher, weil dort keine Freibeträge berücksichtigt werden.</li>
</ul>

<h2>Wie Kinder und Kirchensteuer den Soli beeinflussen</h2>
<p>Beim Lohnsteuerabzug wird der Soli nicht aus der tatsächlich einbehaltenen Lohnsteuer berechnet, sondern aus einer <strong>fiktiven Lohnsteuer unter Berücksichtigung der Kinderfreibeträge</strong>. Ein eingetragener Kinderfreibetragszähler senkt also den Soli — auch wenn er die Lohnsteuer selbst nicht verändert. Das ist einer der wenigen Effekte, die der Zähler im Monat überhaupt hat; mehr dazu im Beitrag zum <a href="/blog/kinderfreibetrag-zaehler-bedeutung">Kinderfreibetragszähler</a>.</p>

<p>Die Kirchensteuer folgt derselben Logik, ist aber eine eigenständige Abgabe von 8 % (Bayern, Baden-Württemberg) bzw. 9 % (übrige Länder) auf die Lohnsteuer.</p>

<h2>Wird der Soli abgeschafft?</h2>
<p>Das Bundesverfassungsgericht hat die Fortführung des Solidaritätszuschlags nach dem Auslaufen des Solidarpakts II im Jahr 2025 für verfassungsgemäß erklärt. Eine vollständige Abschaffung ist damit rechtlich nicht erzwungen und politisch aktuell nicht beschlossen. Für die Planung 2026 und 2027 sollten Betroffene den Zuschlag also fest einkalkulieren.</p>

<p>Wer wissen will, wie sich Soli, Lohnsteuer und Sozialabgaben zusammen auf das Monatsnetto auswirken, rechnet das am besten direkt durch — der <a href="/">Brutto-Netto-Rechner</a> weist alle Positionen einzeln aus, inklusive Soli-Zeile.</p>
`,
  faqs: [
    {
      question: "Wie hoch ist der Solidaritätszuschlag 2026?",
      answer:
        "Der Solidaritätszuschlag beträgt 2026 unverändert 5,5 % der Einkommen- bzw. Lohnsteuer. Er wird jedoch erst erhoben, wenn die Jahressteuer die Freigrenze von 20.350 € (Einzelveranlagung) bzw. 40.700 € (Zusammenveranlagung) übersteigt.",
    },
    {
      question: "Ab welchem Gehalt zahlt man Solidaritätszuschlag?",
      answer:
        `In Steuerklasse I oder IV setzt der Soli 2026 bei rund ${eur0(AB_SK1)} Bruttomonatsgehalt ein, also ${eur0(AB_SK1 * 12)} im Jahr. In Steuerklasse III liegt die Schwelle bei rund ${eur0(AB_SK3)} monatlich, weil dort die doppelte Freigrenze gilt.`,
    },
    {
      question: "Was ist die Soli-Milderungszone?",
      answer:
        `Oberhalb der Freigrenze wird der Soli nicht sofort mit vollen 5,5 % erhoben, sondern auf 11,9 % des Betrags begrenzt, um den die Steuer die Freigrenze überschreitet. Erst ab rund ${vollAb} Jahressteuer gilt der reguläre Satz von 5,5 %.`,
    },
    {
      question: "Zahlt man auf Kapitalerträge noch Soli?",
      answer:
        "Ja. Auf die Abgeltungsteuer von 25 % kommen unverändert 5,5 % Solidaritätszuschlag, zusammen also 26,375 %. Eine Freigrenze gibt es hier nicht — nur der Sparer-Pauschbetrag von 1.000 € bzw. 2.000 € stellt die ersten Erträge frei.",
    },
    {
      question: "Senken Kinder den Solidaritätszuschlag?",
      answer:
        "Ja. Beim Lohnsteuerabzug wird der Soli aus einer fiktiven Lohnsteuer berechnet, in der die Kinderfreibeträge bereits berücksichtigt sind. Ein eingetragener Kinderfreibetragszähler senkt deshalb den Soli, obwohl er die Lohnsteuer selbst nicht verändert.",
    },
  ],
  relatedCalculators: [
    "/lohnsteuerrechner",
    "/einkommensteuer-rechner",
    "/",
    "/steuerfreibetrag-2026",
  ],
  sources: [
    { label: "Solidaritätszuschlaggesetz 1995 (SolzG)", url: "https://www.gesetze-im-internet.de/solzg_1995/" },
    { label: "§ 32a EStG — Einkommensteuertarif", url: "https://www.gesetze-im-internet.de/estg/__32a.html" },
    {
      label: "Bundesministerium der Finanzen — Solidaritätszuschlag",
      url: "https://www.bundesfinanzministerium.de/Web/DE/Themen/Steuern/Steuerarten/Solidaritaetszuschlag/solidaritaetszuschlag.html",
    },
  ],
};
