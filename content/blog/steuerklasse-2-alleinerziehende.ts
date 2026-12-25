import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, eurPlus, werteNetto } from "@/lib/ratgeberWerte";

/*
 * Alle Beträge kommen aus der Engine (lib/ratgeberWerte): mit einem Kind, ohne
 * Kirchensteuer, ab Januar 2027. Weil Eltern vom höheren Pflegezuschlag nicht
 * betroffen sind und der Tarif 2026 vorerst weiter gilt, sind die Werte bis zur
 * alten Beitragsbemessungsgrenze dieselben wie 2026.
 */
const zeilen = [2000, 2500, 3000, 3500, 4000, 5000].map((brutto) => {
  const eins = werteNetto(brutto, 2027, { steuerklasse: 1, kinderlos: false }).nettoMonat;
  const zwei = werteNetto(brutto, 2027, { steuerklasse: 2, kinderlos: false }).nettoMonat;
  return { brutto, eins, zwei, plus: zwei - eins };
});
const plus = (brutto: number) => zeilen.find((x) => x.brutto === brutto)!.plus;

export const post: BlogPost = {
  slug: "steuerklasse-2-alleinerziehende",
  headline: "Steuerklasse 2: Was der Entlastungsbetrag für Alleinerziehende wirklich bringt",
  metaTitle: "Steuerklasse 2: 4.260 € Entlastungsbetrag — was bleibt?",
  metaDescription: `Steuerklasse 2 bringt Alleinerziehenden bei 3.000 € Brutto rund ${eur0(plus(3000))} mehr netto im Monat. Voraussetzungen, der 240-€-Fehler ab zwei Kindern und der Wechsel.`,
  excerpt: `Der Entlastungsbetrag von 4.260 € bringt bei 3.000 € Brutto rund ${eur0(plus(3000) * 12)} mehr netto im Jahr. Wer Anspruch hat, warum die 240 € je weiterem Kind fast immer verschenkt werden und was den Anspruch sofort kippen lässt.`,
  focusKeyword: "lohnt sich steuerklasse 2",
  secondaryKeywords: [
    "was ist lohnsteuerklasse 2",
    "wann lohnsteuerklasse 2",
    "steuerklasse 2 alleinerziehend",
    "entlastungsbetrag alleinerziehende 2026",
    "steuerklasse 2 voraussetzungen",
    "steuerklasse 2 beantragen",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["Steuerklasse 2", "Alleinerziehende", "Entlastungsbetrag", "Freibeträge", "Familie"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer: `Steuerklasse II ist die Klasse für Alleinerziehende. Sie enthält den Entlastungsbetrag von 4.260 € pro Jahr und senkt — anders als der Kinderfreibetragszähler — tatsächlich die monatliche Lohnsteuer. Bei 3.000 € Bruttogehalt sind das rund ${eur0(plus(3000))} mehr netto im Monat, also etwa ${eur0(plus(3000) * 12)} im Jahr. Voraussetzung: mindestens ein Kind mit Kindergeldanspruch ist bei Ihnen gemeldet und es lebt keine weitere volljährige Person im Haushalt.`,
  keyFacts: [
    { label: "Entlastungsbetrag", value: "4.260 € für das erste Kind" },
    { label: "Je weiterem Kind", value: "+ 240 € — nur auf Antrag" },
    { label: "Vorteil bei 3.000 € brutto", value: `${eur2(plus(3000))} / Monat` },
    { label: "Vorteil bei 4.000 € brutto", value: `${eur2(plus(4000))} / Monat` },
    { label: "Wirkt auf", value: "die Lohnsteuer selbst, nicht nur Soli" },
    { label: "Rechtsgrundlage", value: "§ 24b EStG, § 38b Abs. 1 Nr. 2 EStG" },
  ],
  content: `
<p>Steuerklasse II ist die einzige Steuerklasse, in der Kinder die monatliche Lohnsteuer tatsächlich senken. Der Kinderfreibetragszähler tut das nämlich nicht — er wirkt nur auf Soli und Kirchensteuer. Der Entlastungsbetrag für Alleinerziehende dagegen fließt direkt in den Lohnsteuerabzug ein.</p>

<h2>Was Steuerklasse 2 konkret bringt</h2>
<p>Der Entlastungsbetrag beträgt <strong>4.260 € im Jahr</strong> und mindert das zu versteuernde Einkommen. Gegenüber Steuerklasse I ergibt das mit einem Kind, ohne Kirchensteuer:</p>

<table>
  <thead>
    <tr><th>Brutto / Monat</th><th>Netto Steuerklasse I</th><th>Netto Steuerklasse II</th><th>Vorteil / Monat</th><th>Vorteil / Jahr</th></tr>
  </thead>
  <tbody>
${zeilen
  .map((x) => `    <tr><td>${eur0(x.brutto)}</td><td>${eur2(x.eins)}</td><td>${eur2(x.zwei)}</td><td>${eurPlus(x.plus)}</td><td>${eur0(x.plus * 12)}</td></tr>`)
  .join("\n")}
  </tbody>
</table>

<p>Die Werte gelten 2026 und ab Januar 2027: Der Lohnsteuertarif 2026 läuft bis zu einem Beschluss der Steuerreform weiter, und der höhere Pflegezuschlag 2027 trifft nur Kinderlose.</p>

<p>Der Vorteil wächst mit dem Einkommen, weil der Freibetrag mit dem persönlichen Grenzsteuersatz wirkt. Ihr konkretes Ergebnis rechnet der <a href="/lohnsteuerrechner">Lohnsteuerrechner</a> mit Steuerklassenwahl aus.</p>

<h2>Der 240-Euro-Fehler bei mehreren Kindern</h2>
<p>Hier verschenken die meisten Alleinerziehenden Geld — und zwar systematisch, weil die Regelung schlicht nicht bekannt ist.</p>

<p>Der Entlastungsbetrag steigt für <strong>jedes weitere Kind um 240 €</strong> pro Jahr. Steuerklasse II berücksichtigt aber <strong>nur den Grundbetrag von 4.260 €</strong>. Die zusätzlichen 240 € je Kind sind in der Klasse nicht enthalten — sie müssen separat über einen <strong>Antrag auf Lohnsteuer-Ermäßigung</strong> als Freibetrag eingetragen werden.</p>

<table>
  <thead>
    <tr><th>Kinder im Haushalt</th><th>Entlastungsbetrag gesamt</th><th>davon automatisch in StKl II</th><th>separat zu beantragen</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>4.260 €</td><td>4.260 €</td><td>—</td></tr>
    <tr><td>2</td><td>4.500 €</td><td>4.260 €</td><td>240 €</td></tr>
    <tr><td>3</td><td>4.740 €</td><td>4.260 €</td><td>480 €</td></tr>
    <tr><td>4</td><td>4.980 €</td><td>4.260 €</td><td>720 €</td></tr>
  </tbody>
</table>

<p>Wer den Antrag nicht stellt, bekommt den Rest erst über die Einkommensteuererklärung zurück — dort wird der volle Betrag angesetzt. Verloren ist das Geld also nicht, aber es liegt bis zu 18 Monate beim Finanzamt statt auf Ihrem Konto.</p>

<h2>Wer Anspruch hat</h2>
<p>Nach § 24b EStG müssen drei Bedingungen gleichzeitig erfüllt sein:</p>

<ol>
  <li><strong>Sie sind alleinstehend.</strong> Sie dürfen die Voraussetzungen für das Ehegattensplitting nicht erfüllen, sind also ledig, geschieden oder dauernd getrennt — oder Sie sind verwitwet (§ 24b Abs. 3 EStG).</li>
  <li><strong>Mindestens ein Kind mit Kindergeldanspruch gehört zu Ihrem Haushalt.</strong> Ist das Kind in Ihrer Wohnung gemeldet, wird das angenommen. Bei Meldung bei beiden Eltern steht der Betrag dem zu, der das Kindergeld erhält.</li>
  <li><strong>Keine weitere volljährige Person lebt im Haushalt.</strong> Das ist die Bedingung, an der es am häufigsten scheitert.</li>
</ol>

<h3>Die Haushaltsgemeinschaft — die häufigste Stolperfalle</h3>
<p>Der Gesetzgeber unterstellt: Lebt eine weitere erwachsene Person mit im Haushalt, sind Sie nicht mehr "allein" erziehend. Der Anspruch entfällt dann — auch ohne Partnerschaft.</p>

<p><strong>Unschädlich</strong> ist das Zusammenleben mit:</p>
<ul>
  <li>eigenen Kindern, für die Kindergeldanspruch besteht (auch volljährig, z. B. in Ausbildung),</li>
  <li>Personen, die pflegebedürftig sind (Pflegegrad 1 bis 5) oder blind,</li>
  <li>Kindern, die Grundwehr- oder Freiwilligendienst leisten.</li>
</ul>

<p><strong>Schädlich</strong> ist dagegen:</p>
<ul>
  <li>ein neuer Partner, der einzieht — ab dem folgenden Monat entfällt der Betrag,</li>
  <li>ein volljähriges Kind ohne Kindergeldanspruch, das noch zu Hause wohnt,</li>
  <li>ein Elternteil oder Geschwisterteil im gemeinsamen Haushalt (ohne Pflegegrad),</li>
  <li>eine Wohngemeinschaft mit einer nicht verwandten erwachsenen Person.</li>
</ul>

<p>Ist die andere Person in Ihrer Wohnung gemeldet, vermutet das Finanzamt eine Haushaltsgemeinschaft. Die Vermutung lässt sich widerlegen, etwa mit getrennter Wirtschaftsführung — nicht aber, wenn Sie in einer eheähnlichen Gemeinschaft leben (§ 24b Abs. 3 Satz 3 EStG).</p>

<h2>Zeitanteilige Berechnung</h2>
<p>Der Entlastungsbetrag sinkt um ein Zwölftel für <strong>jeden vollen Kalendermonat</strong>, in dem die Voraussetzungen nicht vorgelegen haben (§ 24b Abs. 4 EStG). Angebrochene Monate zählen also noch mit.</p>

<p>Zieht ein Partner Mitte August ein, fehlen die Voraussetzungen in den vier vollen Monaten September bis Dezember — es bleiben 8/12 von 4.260 €, also 2.840 €. Umgekehrt genauso: Trennen Sie sich im März und leben danach allein mit Ihrem Kind, zählen März bis Dezember. Im Trennungsjahr steht Ihnen der zeitanteilige Betrag bei Einzelveranlagung zu (BFH, Urteil vom 28.10.2021, III R 17/20).</p>

<h2>So wechseln Sie in Steuerklasse 2</h2>
<ol>
  <li><strong>Formular:</strong> "Versicherung zum Entlastungsbetrag für Alleinerziehende" (Anlage zum Antrag auf Lohnsteuer-Ermäßigung), online über ELSTER oder in Papierform.</li>
  <li><strong>Nachweis:</strong> in der Regel eine Meldebescheinigung, aus der hervorgeht, dass nur Sie und Ihre Kinder im Haushalt gemeldet sind.</li>
  <li><strong>Bei mehr als einem Kind:</strong> zusätzlich die 240 € je weiterem Kind als Freibetrag beantragen — das passiert nicht automatisch.</li>
  <li><strong>Wirkung:</strong> ab dem Folgemonat über ELStAM. Für zurückliegende Monate des laufenden Jahres holen Sie den Betrag über die Steuererklärung.</li>
</ol>

<p><strong>Meldepflicht nicht vergessen:</strong> Entfallen die Voraussetzungen — typischerweise durch einen einziehenden Partner — sind Sie verpflichtet, das dem Finanzamt mitzuteilen. Wer das unterlässt, bekommt die Differenz über den Steuerbescheid zurückgefordert, im Zweifel für mehrere Jahre.</p>

<h2>Steuerklasse 2 und Kinderfreibetrag zusammen</h2>
<p>Beides greift nebeneinander, wirkt aber unterschiedlich:</p>

<table>
  <thead>
    <tr><th></th><th>Entlastungsbetrag (StKl II)</th><th>Kinderfreibetragszähler</th></tr>
  </thead>
  <tbody>
    <tr><td>Senkt die Lohnsteuer im Monat</td><td>ja</td><td>nein</td></tr>
    <tr><td>Senkt Soli und Kirchensteuer</td><td>ja</td><td>ja</td></tr>
    <tr><td>Günstigerprüfung gegen Kindergeld</td><td>nein — gilt immer</td><td>ja</td></tr>
  </tbody>
</table>

<p>Warum der Kinderfreibetragszähler die Lohnsteuer nicht senkt, erklärt der Beitrag zum <a href="/blog/kinderfreibetrag-zaehler-bedeutung">Kinderfreibetragszähler</a>; die Beträge und die Günstigerprüfung stehen im Beitrag zum <a href="/blog/kinderfreibetrag-2026">Kinderfreibetrag 2026</a>.</p>
`,
  faqs: [
    {
      question: "Lohnt sich Steuerklasse 2?",
      answer:
        `Ja, sofern Sie die Voraussetzungen erfüllen — sie ist gegenüber Steuerklasse I immer günstiger. Der Entlastungsbetrag von 4.260 € bringt bei 3.000 € Brutto rund ${eur0(plus(3000))} mehr netto im Monat, bei 4.000 € rund ${eur0(plus(4000))}.`,
    },
    {
      question: "Was ist Lohnsteuerklasse 2?",
      answer:
        "Steuerklasse II ist die Klasse für Alleinerziehende. Sie entspricht Steuerklasse I, enthält zusätzlich aber den Entlastungsbetrag für Alleinerziehende nach § 24b EStG — 4.260 € im Jahr, die direkt beim monatlichen Lohnsteuerabzug berücksichtigt werden.",
    },
    {
      question: "Wann bekomme ich Steuerklasse 2?",
      answer:
        "Wenn Sie alleinstehend sind, mindestens ein Kind mit Kindergeldanspruch bei Ihnen gemeldet ist und keine weitere volljährige Person im Haushalt lebt. Eigene Kinder mit Kindergeldanspruch sowie pflegebedürftige Personen sind dabei unschädlich.",
    },
    {
      question: "Bekomme ich bei zwei Kindern mehr Entlastungsbetrag?",
      answer:
        "Ja, 240 € zusätzlich je weiterem Kind. Steuerklasse II berücksichtigt aber nur den Grundbetrag von 4.260 €. Die zusätzlichen 240 € müssen Sie separat über einen Antrag auf Lohnsteuer-Ermäßigung als Freibetrag eintragen lassen — sonst bekommen Sie sie erst mit der Steuererklärung.",
    },
    {
      question: "Verliere ich Steuerklasse 2, wenn mein Partner einzieht?",
      answer:
        "Ja, ab dem Monat nach dem Einzug. Eine weitere volljährige Person im Haushalt lässt den Anspruch entfallen, unabhängig davon, ob eine Partnerschaft besteht. Sie sind verpflichtet, das dem Finanzamt zu melden — sonst wird die Differenz später zurückgefordert.",
    },
    {
      question: "Wie beantrage ich Steuerklasse 2?",
      answer:
        "Über die \"Versicherung zum Entlastungsbetrag für Alleinerziehende\" beim Finanzamt, online über ELSTER oder in Papierform. Meist genügt eine Meldebescheinigung als Nachweis. Die Änderung wirkt ab dem Folgemonat über ELStAM.",
    },
  ],
  relatedCalculators: [
    "/lohnsteuerrechner",
    "/welche-steuerklasse-bin-ich",
    "/steuerklassen",
    "/steuerfreibetrag-2026",
  ],
  sources: [
    { label: "§ 24b EStG — Entlastungsbetrag für Alleinerziehende", url: "https://www.gesetze-im-internet.de/estg/__24b.html" },
    { label: "§ 38b EStG — Lohnsteuerklassen", url: "https://www.gesetze-im-internet.de/estg/__38b.html" },
    { label: "§ 39a EStG — Freibetrag im Lohnsteuerabzugsverfahren", url: "https://www.gesetze-im-internet.de/estg/__39a.html" },
  ],
};
