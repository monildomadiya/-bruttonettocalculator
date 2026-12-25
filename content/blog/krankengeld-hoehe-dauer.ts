import type { BlogPost } from "@/lib/blog";
import { eur2, proz, werteNetto } from "@/lib/ratgeberWerte";
import { KRANKENGELD_MAX_TAG, krankengeldTag } from "@/lib/krankengeld";

/* Beispiele 2027: Steuerklasse I, kinderlos, ohne Kirchensteuer, ohne Einmalzahlungen, 30 Tage im Monat. */
const zeilen = [2500, 3000, 3500, 4000, 5000].map((b) => {
  const netto = werteNetto(b, 2027).nettoMonat;
  const kg = krankengeldTag(b, netto, true, 2027).nettoKg * 30;
  return { b, netto, kg, quote: kg / netto };
});
const z3500 = zeilen.find((z) => z.b === 3500)!;

export const post: BlogPost = {
  slug: "krankengeld-hoehe-dauer",
  headline: "Krankengeld 2027: Höhe, Dauer und was nach den sechs Wochen kommt",
  metaTitle: "Krankengeld 2027: Höhe, Dauer & Abzüge",
  metaDescription:
    "Krankengeld 2027: 70 % vom Brutto, höchstens 90 % vom Netto, maximal 78 Wochen. Was nach der Lohnfortzahlung bleibt, welche Abzüge anfallen, mit Tabelle.",
  excerpt:
    `Nach sechs Wochen endet die Lohnfortzahlung, dann zahlt die Krankenkasse. Bei 3.500 € brutto bleiben 2027 rund ${eur2(z3500.kg)} im Monat, das sind knapp 80 % des bisherigen Nettos.`,
  focusKeyword: "wie hoch krankengeld",
  secondaryKeywords: [
    "krankengeld berechnen",
    "krankengeld 70 prozent",
    "wie lange krankengeld",
    "krankengeld abzüge",
    "krankengeld 78 wochen",
    "was ist krankengeld",
  ],
  category: "Sozialversicherung",
  tags: ["Krankengeld", "Entgeltfortzahlung", "Lohnersatzleistung", "Krankenkasse", "Arbeitsunfähigkeit"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Krankengeld beträgt 70 % des Bruttoarbeitsentgelts, höchstens jedoch 90 % des Nettoarbeitsentgelts. Es beginnt nach dem Ende der sechswöchigen Entgeltfortzahlung durch den Arbeitgeber und wird bei derselben Erkrankung höchstens 78 Wochen innerhalb von drei Jahren gezahlt. Die sechs Wochen Lohnfortzahlung zählen mit, es bleiben also 72 Wochen. Vom Krankengeld gehen noch Beiträge zur Renten-, Arbeitslosen- und Pflegeversicherung ab.",
  keyFacts: [
    { label: "Höhe", value: "70 % vom Brutto, max. 90 % vom Netto" },
    { label: "Höchstbetrag 2027", value: `${eur2(KRANKENGELD_MAX_TAG[2027])} pro Tag (2026: ${eur2(KRANKENGELD_MAX_TAG[2026])})` },
    { label: "Beginn", value: "nach 6 Wochen Entgeltfortzahlung" },
    { label: "Maximale Dauer", value: "78 Wochen in 3 Jahren" },
    { label: "Effektive Zahldauer", value: "72 Wochen" },
    { label: "Abzüge", value: "Rente, Arbeitslosen, Pflege: rund 12 bis 13 %" },
  ],
  content: `
<p>In den ersten sechs Wochen einer Krankheit zahlt der Arbeitgeber das Gehalt weiter. Ab Woche sieben springt die Krankenkasse ein. So viel bleibt 2027 netto übrig (Steuerklasse I, kinderlos, voller Monat):</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Netto vorher</th><th>Krankengeld netto</th><th>Anteil</th></tr>
  </thead>
  <tbody>
${zeilen.map((z) => `    <tr><td>${eur2(z.b)}</td><td>${eur2(z.netto)}</td><td><strong>${eur2(z.kg)}</strong></td><td>${proz(z.quote)}</td></tr>`).join("\n")}
  </tbody>
</table>

<h2>Die drei Phasen einer längeren Erkrankung</h2>

<table>
  <thead>
    <tr><th>Zeitraum</th><th>Wer zahlt</th><th>Wie viel</th></tr>
  </thead>
  <tbody>
    <tr><td>Woche 1 – 6</td><td>Arbeitgeber</td><td>100 % Entgeltfortzahlung</td></tr>
    <tr><td>Woche 7 – 78</td><td>Krankenkasse</td><td>70 % vom Brutto, max. 90 % vom Netto</td></tr>
    <tr><td>ab Woche 79</td><td>—</td><td>Aussteuerung: Arbeitslosengeld oder Erwerbsminderungsrente</td></tr>
  </tbody>
</table>

<p>Der Anspruch auf Entgeltfortzahlung setzt vier Wochen ununterbrochene Beschäftigung voraus. Bei einer <em>neuen</em> Erkrankung beginnt er von vorn, bei derselben erst nach sechs Monaten ohne diese Krankheit oder zwölf Monate nach Beginn der ersten Arbeitsunfähigkeit. Wie viele Tage der Arbeitgeber noch zahlt, rechnet der <a href="/lohnfortzahlung-rechner">Lohnfortzahlung-Rechner</a> aus.</p>

<h2>Wie das Krankengeld berechnet wird</h2>
<p>Es gilt eine doppelte Begrenzung (§ 47 SGB V):</p>

<ol>
  <li><strong>70 % des Regelentgelts.</strong> Das ist der beitragspflichtige Bruttolohn des letzten abgerechneten Monats vor der Krankheit, umgerechnet auf einen Tag.</li>
  <li><strong>Höchstens 90 % des Nettolohns.</strong> Diese Grenze greift bei vielen Gehältern, weil 70 % vom Brutto dort mehr wären als 90 % vom Netto.</li>
</ol>

<p>Gezahlt wird der niedrigere Wert. Außerdem zählt nur der Lohn bis zur Beitragsbemessungsgrenze, 2027 sind das 76.500 € im Jahr. Das <strong>höchste Krankengeld beträgt deshalb ${eur2(KRANKENGELD_MAX_TAG[2027])} am Tag</strong> (2026: ${eur2(KRANKENGELD_MAX_TAG[2026])}).</p>

<p><strong>Gerechnet wird in Kalendertagen</strong>, auch Wochenenden und Feiertage zählen. Ein voller Monat wird immer mit 30 Tagen angesetzt, auch der Februar. Für Ihr Gehalt rechnet der <a href="/krankengeld-rechner">Krankengeld-Rechner</a>.</p>

<h3>Einmalzahlungen erhöhen das Krankengeld</h3>
<p>Weihnachtsgeld, Urlaubsgeld und Boni der letzten zwölf Monate zählen anteilig mit. Wer ein 13. Gehalt bekommen hat, erhält dadurch mehr Krankengeld. Fehlt die Einmalzahlung im Bescheid der Kasse, lohnt sich ein Widerspruch. Wie Sonderzahlungen sonst behandelt werden, steht im Beitrag zu <a href="/blog/weihnachtsgeld-urlaubsgeld-unterschied">Weihnachts- und Urlaubsgeld</a>.</p>

<h2>Was netto ankommt</h2>
<p>Vom Krankengeld gehen Ihre Anteile an drei Versicherungen ab:</p>
<ul>
  <li><strong>Rentenversicherung:</strong> 9,3 %</li>
  <li><strong>Arbeitslosenversicherung:</strong> 1,3 %</li>
  <li><strong>Pflegeversicherung:</strong> 1,8 %, für Kinderlose 2027 2,7 % (2026: 2,4 %)</li>
</ul>
<p><strong>Krankenversicherungsbeiträge fallen nicht an.</strong> Zusammen gehen 2027 mit Kind 12,4 % ab, ohne Kind 13,3 %.</p>

<p>Am Ende bleiben meist <strong>knapp 80 % des bisherigen Nettos</strong>. Das ist mehr, als die „70 Prozent“ vermuten lassen, denn sie beziehen sich auf das Brutto, und Lohnsteuer fällt nicht an.</p>

<h2>Neu ab 2027: weniger Krankengeld nach dem Ende des Jobs</h2>
<p>Endet das Arbeitsverhältnis während der Krankschreibung, zahlt die Kasse ab dem Tag danach nur noch 60 % des Nettolohns, mit Kind 67 % (§ 47 Abs. 2a SGB V). Das gilt ab dem 1. Januar 2027. Bisher ändert sich die Höhe durch das Ende des Jobs nicht. Ein Beispiel dazu steht auf der Seite zum <a href="/krankengeld-rechner">Krankengeld-Rechner</a>.</p>

<h2>Steuern: steuerfrei, aber mit Nachzahlungsrisiko</h2>
<p>Krankengeld ist steuerfrei, unterliegt aber dem <strong>Progressionsvorbehalt</strong> (§ 32b EStG): Es erhöht den Steuersatz auf Ihr übriges Einkommen im selben Jahr. Wer einige Monate gearbeitet und einige Monate Krankengeld bezogen hat, muss deshalb oft Steuern nachzahlen.</p>

<p>Ab 410 € Lohnersatzleistungen im Jahr besteht Pflicht zur Abgabe einer Steuererklärung, siehe <a href="/blog/steuererklaerung-pflicht-fristen">Steuererklärungspflicht und Fristen</a>. Legen Sie einen Teil des Krankengeldes zurück.</p>

<h2>Die Lücken-Falle: rechtzeitig zum Arzt</h2>
<p><strong>Die Folgebescheinigung muss spätestens am nächsten Werktag ausgestellt werden</strong> (§ 46 SGB V). Endet die Krankschreibung an einem Freitag, reicht der Montag, denn der Samstag zählt hier nicht als Werktag. Kommt die Bescheinigung später, gibt es für die Tage dazwischen kein Krankengeld. Ist der Job inzwischen beendet, geht der Anspruch ganz verloren, wenn mehr als ein Monat vergeht.</p>

<p>Praktische Regeln:</p>
<ul>
  <li>Termin für die Folgebescheinigung <strong>vor</strong> Ablauf der aktuellen vereinbaren.</li>
  <li>Die elektronische AU-Meldung geht an die Kasse, aber prüfen Sie im Zweifel selbst nach.</li>
  <li>Bei Praxisurlaub rechtzeitig eine Vertretung suchen.</li>
</ul>

<h2>Was daneben gilt</h2>
<ul>
  <li><strong>Urlaubsanspruch</strong> läuft während der Arbeitsunfähigkeit weiter und verfällt in der Regel erst 15 Monate nach Ende des Urlaubsjahres.</li>
  <li><strong>Kündigungsschutz:</strong> Krankheit ist kein Kündigungsgrund, eine krankheitsbedingte Kündigung ist aber unter engen Voraussetzungen möglich.</li>
  <li><strong>Nebentätigkeit</strong> ist während der Arbeitsunfähigkeit grundsätzlich unzulässig, wenn sie die Genesung gefährdet.</li>
  <li><strong>Stufenweise Wiedereingliederung</strong> (Hamburger Modell): Sie bleiben arbeitsunfähig und beziehen weiter Krankengeld, arbeiten aber mit steigender Stundenzahl.</li>
  <li><strong>Kinderkrankengeld</strong> ist eine eigene Leistung: 90 % des ausgefallenen Nettoarbeitsentgelts, 2027 für 10 Tage je Kind und Elternteil, bei Alleinerziehenden 20 Tage. Mehr dazu beim <a href="/kinderkrankengeld-rechner">Kinderkrankengeld-Rechner</a>.</li>
</ul>

<h2>Nach 78 Wochen: die Aussteuerung</h2>
<p>Endet der Krankengeldanspruch, ohne dass Sie arbeitsfähig sind, spricht man von Aussteuerung. Dann kommen drei Wege in Betracht:</p>

<ol>
  <li><strong>Arbeitslosengeld bei Arbeitsunfähigkeit</strong> (Nahtlosigkeitsregelung, § 145 SGB III): Die Agentur zahlt ALG I, obwohl Sie dem Arbeitsmarkt nicht zur Verfügung stehen. Melden Sie sich <strong>spätestens am Tag nach dem Ende des Krankengeldes</strong> arbeitslos. Die Berechnung erklärt der Beitrag zum <a href="/blog/arbeitslosengeld-hoehe-dauer">Arbeitslosengeld I</a>.</li>
  <li><strong>Erwerbsminderungsrente</strong>, wenn Sie dauerhaft nur noch wenig arbeiten können. Stellen Sie den Antrag früh, die Bearbeitung dauert Monate.</li>
  <li><strong>Grundsicherungsgeld</strong> (früher Bürgergeld), wenn beides nicht greift. Die Höhe schätzt der <a href="/buergergeld-rechner">Bürgergeld-Rechner</a>.</li>
</ol>

<p>Die Krankenkasse informiert in der Regel einige Wochen vorher über das absehbare Ende. Nutzen Sie diese Zeit, denn keine dieser Leistungen beginnt automatisch.</p>
`,
  faqs: [
    {
      question: "Wie hoch ist das Krankengeld?",
      answer:
        `70 % des Bruttolohns, höchstens aber 90 % des Nettolohns. Gezahlt wird der niedrigere Wert, 2027 höchstens ${eur2(KRANKENGELD_MAX_TAG[2027])} am Tag. Bei 3.500 € brutto (Steuerklasse I, kinderlos) bleiben nach Abzug der Beiträge rund ${eur2(z3500.kg)} im Monat.`,
    },
    {
      question: "Wie lange bekomme ich Krankengeld?",
      answer:
        "Bei derselben Erkrankung maximal 78 Wochen innerhalb von drei Jahren. Da die ersten sechs Wochen als Entgeltfortzahlung vom Arbeitgeber kommen, zahlt die Krankenkasse effektiv längstens 72 Wochen.",
    },
    {
      question: "Welche Abzüge gibt es beim Krankengeld?",
      answer:
        "Ihre Anteile zur Renten-, Arbeitslosen- und Pflegeversicherung: 2027 zusammen 12,4 % mit Kind und 13,3 % ohne Kind. Krankenversicherung und Lohnsteuer werden nicht abgezogen. Es bleiben meist knapp 80 % des bisherigen Nettos.",
    },
    {
      question: "Muss ich Krankengeld versteuern?",
      answer:
        "Krankengeld selbst ist steuerfrei, unterliegt aber dem Progressionsvorbehalt und erhöht damit den Steuersatz auf Ihr übriges Einkommen. Bei mehr als 410 € im Jahr müssen Sie eine Steuererklärung abgeben, oft wird eine Nachzahlung fällig.",
    },
    {
      question: "Was passiert, wenn die Folgebescheinigung zu spät kommt?",
      answer:
        "Für die Tage der Lücke gibt es kein Krankengeld. Die neue Bescheinigung muss spätestens am nächsten Werktag nach dem Ende der alten ausgestellt werden, Samstage zählen nicht. Ist der Job schon beendet, verfällt der Anspruch, wenn mehr als ein Monat vergeht.",
    },
    {
      question: "Was kommt nach den 78 Wochen Krankengeld?",
      answer:
        "Die Aussteuerung. Danach kommen Arbeitslosengeld nach der Nahtlosigkeitsregelung, eine Erwerbsminderungsrente oder Grundsicherungsgeld (früher Bürgergeld) in Betracht. Wichtig: Melden Sie sich spätestens am Tag nach dem Ende des Krankengeldes bei der Agentur für Arbeit.",
    },
  ],
  relatedCalculators: [
    "/krankengeld-rechner",
    "/arbeitslosengeld-rechner",
    "/buergergeld-rechner",
    "/brutto-netto-rechner-krankenkasse",
  ],
  sources: [
    { label: "§ 47 SGB V — Höhe des Krankengeldes", url: "https://www.gesetze-im-internet.de/sgb_5/__47.html" },
    { label: "§ 46 SGB V — Entstehen des Anspruchs", url: "https://www.gesetze-im-internet.de/sgb_5/__46.html" },
    { label: "§ 48 SGB V — Dauer des Krankengeldes", url: "https://www.gesetze-im-internet.de/sgb_5/__48.html" },
    { label: "§ 145 SGB III — Nahtlosigkeitsregelung", url: "https://www.gesetze-im-internet.de/sgb_3/__145.html" },
  ],
};
