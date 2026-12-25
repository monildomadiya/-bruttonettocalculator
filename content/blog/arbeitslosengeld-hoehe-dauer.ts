import type { BlogPost } from "@/lib/blog";
import { eur0 } from "@/lib/ratgeberWerte";
import { arbeitslosengeldMonat } from "@/lib/arbeitslosengeld";

/* Beispiele für einen Anspruch, der 2027 entsteht (30 Tage je Monat). */
const zeilen = [2000, 2500, 3000, 3500, 4000, 5000, 6000].map((b) => ({ b, i: arbeitslosengeldMonat(b, 1), iii: arbeitslosengeldMonat(b, 3), v: arbeitslosengeldMonat(b, 5) }));
const z3500 = zeilen.find((z) => z.b === 3500)!;

export const post: BlogPost = {
  slug: "arbeitslosengeld-hoehe-dauer",
  headline: "Arbeitslosengeld I 2027: Höhe, Dauer und wie das Amt wirklich rechnet",
  metaTitle: "Arbeitslosengeld I 2027: Höhe, Dauer & Tabelle",
  metaDescription:
    `Arbeitslosengeld 2027: Bei 3.500 € brutto rund ${eur0(z3500.i.ohneKind)} im Monat, mit Kind ${eur0(z3500.i.mitKind)}. So rechnet die Agentur, so lange wird gezahlt, mit Tabelle nach Steuerklasse.`,
  excerpt:
    "60 Prozent klingt eindeutig — gemeint ist aber nicht das Bruttogehalt, sondern ein eigens berechnetes Leistungsentgelt. Wie die Agentur für Arbeit tatsächlich rechnet, wie lange gezahlt wird und welcher Fehler Betroffene Tausende kostet.",
  focusKeyword: "wie hoch arbeitslosengeld 1",
  secondaryKeywords: [
    "arbeitslosengeld 1 höhe 2026",
    "wie berechnet man arbeitslosengeld",
    "wie lange arbeitslosengeld 1",
    "arbeitslosengeld 60 oder 67 prozent",
    "wie lange arbeitslosengeld mit 58",
    "leistungsentgelt arbeitslosengeld",
  ],
  category: "Sozialversicherung",
  tags: ["Arbeitslosengeld", "ALG I", "Lohnersatzleistung", "Steuerklasse", "Progressionsvorbehalt"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Das Arbeitslosengeld I beträgt 60 % des Leistungsentgelts, mit mindestens einem Kind 67 %. Das Leistungsentgelt ist nicht das Bruttogehalt: Von den letzten zwölf Monaten Bruttoverdienst zieht die Agentur pauschal 20 % Sozialversicherung sowie Lohnsteuer und Soli nach Ihrer Steuerklasse ab. Erst auf diesen Rest werden die 60 bzw. 67 % angewendet. Die Bezugsdauer reicht von 6 Monaten bis zu 24 Monaten ab dem 58. Lebensjahr.",
  keyFacts: [
    { label: "Leistungssatz ohne Kind", value: "60 % des Leistungsentgelts" },
    { label: "Leistungssatz mit Kind", value: "67 %" },
    { label: "Bemessungszeitraum", value: "letzte 12 Monate" },
    { label: "Pauschaler SV-Abzug", value: "20 % vom Bemessungsentgelt" },
    { label: "Anwartschaft", value: "12 Monate in den letzten 30" },
    { label: "Bezugsdauer", value: "6 bis 24 Monate" },
  ],
  content: `
<p>„60 Prozent vom letzten Gehalt“ stimmt nur ungefähr. Die 60 % beziehen sich weder auf das Brutto noch auf Ihr tatsächliches Netto, sondern auf ein Netto, das die Agentur für Arbeit pauschal berechnet. So viel kommt 2027 heraus:</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Klasse I / IV</th><th>Klasse I / IV mit Kind</th><th>Klasse III</th><th>Klasse V</th></tr>
  </thead>
  <tbody>
${zeilen.map((z) => `    <tr><td>${eur0(z.b)}</td><td><strong>${eur0(z.i.ohneKind)}</strong></td><td>${eur0(z.i.mitKind)}</td><td>${eur0(z.iii.ohneKind)}</td><td>${eur0(z.v.ohneKind)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Beträge im Monat (30 Tage), Klasse III und V ohne Kind. Ihren eigenen Fall rechnet der <a href="/arbeitslosengeld-rechner">Arbeitslosengeld-Rechner</a> aus.</p>

<h2>Wie die Agentur für Arbeit rechnet</h2>
<p>Die Berechnung läuft in drei Schritten (§§ 149 ff. SGB III):</p>

<table>
  <thead>
    <tr><th>Schritt</th><th>Was passiert</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bemessungsentgelt</td><td>Beitragspflichtiges Bruttoentgelt der letzten 12 Monate, geteilt durch 365 → Tagesentgelt</td></tr>
    <tr><td>2. Leistungsentgelt</td><td>Davon ab: pauschal <strong>20 % Sozialversicherung</strong>, dazu Lohnsteuer und Soli nach Ihrer Steuerklasse</td></tr>
    <tr><td>3. Leistungssatz</td><td><strong>60 %</strong> des Leistungsentgelts, mit mindestens einem Kind <strong>67 %</strong></td></tr>
  </tbody>
</table>

<p>Zwei Dinge sind daran wichtig. Erstens: Der Sozialversicherungsabzug ist eine <strong>Pauschale von 20 %</strong>, nicht Ihr tatsächlicher Beitrag von rund 22 %. Zweitens: Die Lohnsteuer wird nach der Steuerklasse abgezogen, die am <strong>1. Januar des Jahres</strong> galt, in dem der Anspruch entsteht. Nicht nach der aktuellen.</p>

<h2>Die Steuerklasse entscheidet mit</h2>
<p>Weil in Schritt 2 die Lohnsteuer nach Steuerklasse abgezogen wird, macht die Klasse viel aus. Bei 3.500 € brutto gibt es in Klasse III ${eur0(z3500.iii.ohneKind)} im Monat, in Klasse V nur ${eur0(z3500.v.ohneKind)}.</p>

<p><strong>Es zählt die Steuerklasse zu <em>Jahresbeginn</em>.</strong> Wer im Herbst mit einer Kündigung rechnet und erst dann in Klasse III wechselt, ändert für das laufende Jahr nichts mehr am ALG. Der Wechsel muss vor dem 1. Januar des Anspruchsjahres wirksam sein.</p>

<p>Einen späteren Wechsel berücksichtigt die Agentur nur, wenn die neuen Klassen zum Verhältnis der beiden Löhne passen oder das Arbeitslosengeld dadurch niedriger wird (§ 153 Abs. 3 SGB III). Welche Kombination für Sie günstiger ist, vergleicht der <a href="/steuerklassenwechsel-rechner">Steuerklassenwechsel-Rechner</a>; die Wirkung auf das ALG selbst schätzt der <a href="/arbeitslosengeld-rechner">Arbeitslosengeld-Rechner</a> ab.</p>

<h2>Wie lange wird gezahlt?</h2>
<p>Die Bezugsdauer hängt von zwei Dingen ab: wie lange Sie versichert waren und wie alt Sie sind (§ 147 SGB III).</p>

<table>
  <thead>
    <tr><th>Versicherungspflichtzeit in den letzten 5 Jahren</th><th>Alter</th><th>Anspruchsdauer</th></tr>
  </thead>
  <tbody>
    <tr><td>12 Monate</td><td>—</td><td>6 Monate</td></tr>
    <tr><td>16 Monate</td><td>—</td><td>8 Monate</td></tr>
    <tr><td>20 Monate</td><td>—</td><td>10 Monate</td></tr>
    <tr><td>24 Monate</td><td>—</td><td>12 Monate</td></tr>
    <tr><td>30 Monate</td><td>ab 50</td><td>15 Monate</td></tr>
    <tr><td>36 Monate</td><td>ab 55</td><td>18 Monate</td></tr>
    <tr><td>48 Monate</td><td>ab 58</td><td>24 Monate</td></tr>
  </tbody>
</table>

<p>Die Altersgrenzen greifen mit dem Geburtstag: Wer bei Entstehung des Anspruchs 57 ist, bekommt höchstens 18 Monate, auch wenn der 58. Geburtstag zwei Wochen später ist. Bei einem absehbaren Ende des Arbeitsverhältnisses kann das ein Grund sein, über den Beendigungszeitpunkt zu verhandeln.</p>

<h2>Voraussetzungen für den Anspruch</h2>
<ul>
  <li><strong>Anwartschaftszeit:</strong> mindestens 12 Monate versicherungspflichtige Beschäftigung in den letzten 30 Monaten.</li>
  <li><strong>Arbeitslosmeldung:</strong> persönlich bei der Agentur für Arbeit oder online mit dem Online-Ausweis.</li>
  <li><strong>Verfügbarkeit:</strong> Sie können und wollen mindestens 15 Stunden pro Woche arbeiten.</li>
  <li><strong>Arbeitsuchendmeldung:</strong> spätestens <strong>drei Monate vor</strong> dem Ende des Arbeitsverhältnisses, bei kürzerer Kündigungsfrist innerhalb von drei Tagen. Wer das versäumt, bekommt eine Woche Sperrzeit.</li>
</ul>

<h2>Sperrzeiten: wann das Geld später kommt</h2>
<p>Eine Sperrzeit verschiebt nicht nur den Beginn, sie <strong>verkürzt auch den Anspruch</strong>, bei zwölf Wochen Sperrzeit um mindestens ein Viertel.</p>

<table>
  <thead>
    <tr><th>Anlass</th><th>Sperrzeit</th></tr>
  </thead>
  <tbody>
    <tr><td>Eigenkündigung ohne wichtigen Grund</td><td>12 Wochen</td></tr>
    <tr><td>Aufhebungsvertrag ohne wichtigen Grund</td><td>12 Wochen</td></tr>
    <tr><td>Ablehnung einer zumutbaren Arbeit</td><td>3 bis 12 Wochen</td></tr>
    <tr><td>Verspätete Arbeitsuchendmeldung</td><td>1 Woche</td></tr>
  </tbody>
</table>

<p>Bei einem Aufhebungsvertrag mit Abfindung kommt häufig noch ein <em>Ruhen</em> des Anspruchs hinzu, wenn die ordentliche Kündigungsfrist nicht eingehalten wurde. Wie die Abfindung selbst besteuert wird, rechnet der <a href="/abfindungsrechner">Abfindungsrechner</a> mit der Fünftelregelung durch.</p>

<h2>Steuern: steuerfrei, aber mit Folgen</h2>
<p>Arbeitslosengeld ist <strong>steuerfrei</strong>, unterliegt aber dem <strong>Progressionsvorbehalt</strong> (§ 32b EStG): Es zählt mit, wenn das Finanzamt den Steuersatz für Ihr übriges Einkommen bestimmt. Wer im selben Jahr gearbeitet und Arbeitslosengeld bekommen hat, zahlt deshalb auf den Lohn einen höheren Satz. Ob am Ende eine Nachzahlung oder eine Erstattung steht, hängt davon ab, wie viele Monate Sie gearbeitet haben.</p>

<p><strong>Bei mehr als 410 € Lohnersatzleistungen im Jahr müssen Sie eine Steuererklärung abgeben.</strong> Das gilt für Arbeitslosengeld, Krankengeld, Elterngeld und Kurzarbeitergeld. Details zu den Fristen im Beitrag zur <a href="/blog/steuererklaerung-pflicht-fristen">Steuererklärungspflicht</a>.</p>

<h2>Was daneben erlaubt ist</h2>
<ul>
  <li><strong>Nebenjob:</strong> unter 15 Stunden pro Woche zulässig. Anrechnungsfrei bleiben 165 € im Monat, darüber wird angerechnet.</li>
  <li><strong>Minijob:</strong> möglich, aber der Verdienst über 165 € mindert das ALG.</li>
  <li><strong>Ehrenamt:</strong> Eine Pauschale für Auslagen bis 275 € im Monat ist erlaubt.</li>
  <li><strong>Krankenversicherung:</strong> läuft während des ALG-Bezugs weiter, die Agentur zahlt die Beiträge. Auch Renten- und Pflegeversicherung laufen weiter.</li>
</ul>

<h2>Drei Dinge, die den Betrag spürbar verändern</h2>
<ol>
  <li><strong>Steuerklasse vor dem Jahreswechsel prüfen.</strong> Zwischen Klasse III und V liegen oft mehrere Hundert Euro im Monat.</li>
  <li><strong>Kind angeben.</strong> Mit Kind steigt der Satz von 60 auf 67 %. Bei 3.500 € brutto sind das ${eur0(z3500.i.mitKind - z3500.i.ohneKind)} mehr im Monat.</li>
  <li><strong>Beendigungszeitpunkt verhandeln.</strong> Wenige Wochen können über eine Altersstufe und damit über sechs Monate zusätzlichen Anspruch entscheiden.</li>
</ol>
`,
  faqs: [
    {
      question: "Wie hoch ist das Arbeitslosengeld 1?",
      answer:
        `60 % eines pauschal berechneten Nettos, mit Kind 67 %. Bei 3.500 € brutto in Steuerklasse I sind das 2027 rund ${eur0(z3500.i.ohneKind)} im Monat, mit Kind ${eur0(z3500.i.mitKind)}. Abgezogen werden vom Brutto pauschal 20 % Sozialversicherung sowie Lohnsteuer und Soli nach Ihrer Steuerklasse.`,
    },
    {
      question: "Wie berechnet man das Arbeitslosengeld?",
      answer:
        "In drei Schritten: Zuerst wird aus dem beitragspflichtigen Brutto der letzten zwölf Monate ein Tagesentgelt gebildet. Davon werden pauschal 20 % Sozialversicherung sowie Lohnsteuer und Soli nach Steuerklasse abgezogen. Von diesem Leistungsentgelt gibt es 60 oder 67 %.",
    },
    {
      question: "Wie lange bekomme ich Arbeitslosengeld 1?",
      answer:
        "Zwischen 6 und 24 Monaten. Bei 12 Monaten Versicherungszeit sind es 6 Monate, bei 24 Monaten sind es 12. Ab 50 Jahren steigt die Höchstdauer stufenweise: 15 Monate ab 50, 18 Monate ab 55 und 24 Monate ab 58, jeweils mit entsprechend längerer Versicherungszeit.",
    },
    {
      question: "Wie lange bekomme ich Arbeitslosengeld mit 58?",
      answer:
        "Bis zu 24 Monate, sofern in den letzten fünf Jahren mindestens 48 Monate Versicherungspflicht bestanden. Es zählt das Alter, wenn der Anspruch entsteht. Wer am Ende des Jobs erst 57 ist, bekommt höchstens 18 Monate.",
    },
    {
      question: "Welche Steuerklasse ist beim Arbeitslosengeld am besten?",
      answer:
        "Steuerklasse III führt zum höchsten Leistungsentgelt und damit zum höchsten ALG. Maßgeblich ist allerdings die Steuerklasse, die am 1. Januar des Jahres eingetragen war, in dem der Anspruch entsteht. Ein Wechsel im Herbst wirkt für dieses Jahr meist nicht mehr.",
    },
    {
      question: "Muss ich für Arbeitslosengeld Steuern zahlen?",
      answer:
        "Das Arbeitslosengeld selbst ist steuerfrei, unterliegt aber dem Progressionsvorbehalt: Es erhöht den Steuersatz auf Ihr übriges Einkommen. Bei mehr als 410 € Lohnersatzleistungen im Jahr müssen Sie eine Steuererklärung abgeben.",
    },
  ],
  relatedCalculators: [
    "/arbeitslosengeld-rechner",
    "/steuerklassenwechsel-rechner",
    "/abfindungsrechner",
    "/buergergeld-rechner",
  ],
  sources: [
    { label: "§ 149 SGB III — Höhe des Arbeitslosengeldes", url: "https://www.gesetze-im-internet.de/sgb_3/__149.html" },
    { label: "§ 147 SGB III — Dauer des Anspruchs", url: "https://www.gesetze-im-internet.de/sgb_3/__147.html" },
    { label: "§ 153 SGB III — Leistungsentgelt", url: "https://www.gesetze-im-internet.de/sgb_3/__153.html" },
    { label: "§ 32b EStG — Progressionsvorbehalt", url: "https://www.gesetze-im-internet.de/estg/__32b.html" },
  ],
};
