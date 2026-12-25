import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, werteNetto } from "@/lib/ratgeberWerte";

/** Kirchensteuer im Monat, Steuerklasse I, kinderlos — aus der Engine. */
const kist = (brutto: number, satz = 0.09) =>
  werteNetto(brutto, 2026, { kirche: true, kirchensteuerSatz: satz }).steuer.kirchensteuerJahr / 12;
const STUFEN = [2500, 3000, 3500, 4000, 4500, 5000, 6000];

export const post: BlogPost = {
  slug: "kirchensteuer-2026",
  headline: "Kirchensteuer 2026: 8 oder 9 Prozent — wie viel kostet sie wirklich?",
  metaTitle: "Kirchensteuer 2026: 8 % oder 9 % — Höhe & Kappung",
  metaDescription:
    "Kirchensteuer 2026: 8 % in Bayern und Baden-Württemberg, 9 % in allen anderen Ländern. Was das netto kostet, wie die Kappung wirkt und was beim Austritt passiert.",
  excerpt:
    "Die Kirchensteuer wird nicht auf das Gehalt erhoben, sondern auf die Lohnsteuer — 8 % in Bayern und Baden-Württemberg, 9 % im Rest der Republik. Was das konkret im Monat ausmacht und wie die Kappungsgrenze Besserverdiener entlastet.",
  focusKeyword: "kirchensteuer 2026",
  secondaryKeywords: [
    "wie hoch kirchensteuer 2026",
    "kirchensteuer 8 oder 9 prozent",
    "kirchensteuer berechnen",
    "kirchensteuer kappung",
    "kirchensteuer austritt sparen",
    "wie viel kirchensteuer zahle ich",
  ],
  category: "Freibeträge & Abzüge",
  tags: ["Kirchensteuer", "Lohnsteuer", "Abzüge", "Bundesländer", "Gehaltsabrechnung"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer: `Die Kirchensteuer beträgt 2026 und 2027 in Bayern und Baden-Württemberg 8 % der Lohn- bzw. Einkommensteuer, in allen übrigen 14 Bundesländern 9 %. Sie wird nicht auf das Bruttogehalt erhoben, sondern auf die darauf entfallende Steuer — bei 4.000 € Brutto in Steuerklasse I sind das mit 9 % rund ${eur0(kist(4000))} im Monat. Die gezahlte Kirchensteuer ist in voller Höhe als Sonderausgabe absetzbar.`,
  keyFacts: [
    { label: "Satz Bayern & Baden-Württemberg", value: "8 % der Lohnsteuer" },
    { label: "Satz übrige 14 Länder", value: "9 % der Lohnsteuer" },
    { label: "Bemessungsgrundlage", value: "Lohnsteuer, nicht das Brutto" },
    { label: "Kappungsgrenze", value: "2,75 – 4 % des zvE (je Land)" },
    { label: "Bayern", value: "keine Kappung" },
    { label: "Absetzbar als", value: "Sonderausgabe, in voller Höhe" },
  ],
  content: `
<p>Auf der Gehaltsabrechnung steht die Kirchensteuer direkt unter der Lohnsteuer — und wird regelmäßig falsch verstanden. "9 % vom Gehalt" wäre ein gewaltiger Betrag. Tatsächlich sind es 9 % <em>von der Lohnsteuer</em>, und das ist eine ganz andere Größenordnung.</p>

<h2>Wie hoch ist die Kirchensteuer 2026?</h2>
<p>Die Sätze sind Ländersache und seit Jahren stabil:</p>

<table>
  <thead>
    <tr><th>Bundesland</th><th>Kirchensteuersatz</th></tr>
  </thead>
  <tbody>
    <tr><td>Bayern</td><td>8 %</td></tr>
    <tr><td>Baden-Württemberg</td><td>8 %</td></tr>
    <tr><td>alle übrigen 14 Bundesländer</td><td>9 %</td></tr>
  </tbody>
</table>

<p>Maßgeblich ist Ihr <strong>Wohnsitz</strong>, nicht der Sitz des Arbeitgebers. Wer in München wohnt und in Frankfurt arbeitet, zahlt 8 %.</p>

<p>Erhoben wird die Steuer von den öffentlich-rechtlich verfassten Religionsgemeinschaften — vor allem der evangelischen und der katholischen Kirche, aber auch von jüdischen Gemeinden, altkatholischen und freireligiösen Gemeinschaften. Der Arbeitgeber behält sie ein und führt sie über das Finanzamt ab; dieses behält dafür eine Verwaltungsgebühr von 2 bis 4 % ein.</p>

<h2>Was kostet die Kirchensteuer im Monat?</h2>
<p>Weil die Bemessungsgrundlage die Lohnsteuer ist, wächst die Kirchensteuer überproportional mit dem Einkommen — genau wie die Lohnsteuer selbst. Steuerklasse I, kinderlos:</p>

<table>
  <thead>
    <tr><th>Brutto / Monat</th><th>Kirchensteuer 9 % / Monat</th><th>Kirchensteuer 8 % / Monat</th><th>9 % / Jahr</th></tr>
  </thead>
  <tbody>
${STUFEN.map((b) => `    <tr><td>${eur0(b)}</td><td>${eur2(kist(b))}</td><td>${eur2(kist(b, 0.08))}</td><td>${eur0(kist(b) * 12)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Die Werte gelten 2026 und ab Januar 2027, solange der Lohnsteuertarif 2026 weiterläuft. Steuerklasse und Kinderfreibeträge verschieben sie. Für Ihr konkretes Gehalt liefert der <a href="/">Brutto-Netto-Rechner</a> den Betrag; die Kirchensteuer lässt sich dort einzeln zu- und abschalten, sodass Sie die Differenz direkt sehen.</p>

<h2>Kinder senken die Kirchensteuer — anders als die Lohnsteuer</h2>
<p>Ein Detail, das viele überrascht: Die Kirchensteuer wird nicht aus der tatsächlich einbehaltenen Lohnsteuer berechnet, sondern aus einer <strong>fiktiven Lohnsteuer unter Abzug der Kinderfreibeträge</strong>. Ein eingetragener Kinderfreibetragszähler senkt also die Kirchensteuer sofort im Monat — obwohl er die Lohnsteuer selbst unberührt lässt. Dasselbe gilt für den Solidaritätszuschlag. Mehr dazu im Beitrag zum <a href="/blog/kinderfreibetrag-zaehler-bedeutung">Kinderfreibetragszähler</a>.</p>

<h2>Die Kappungsgrenze: Entlastung für hohe Einkommen</h2>
<p>Ohne Deckelung würde die Kirchensteuer bei sehr hohen Einkommen stark ansteigen. Deshalb begrenzen die meisten Landeskirchen sie auf einen Prozentsatz des <strong>zu versteuernden Einkommens</strong> — je nach Land zwischen 2,75 % und 4 %.</p>

<p>Wichtig ist, wie die Kappung gewährt wird:</p>

<table>
  <thead>
    <tr><th>Regelung</th><th>Bundesländer (Beispiele)</th></tr>
  </thead>
  <tbody>
    <tr><td>Keine Kappung</td><td>Bayern</td></tr>
    <tr><td>Kappung nur auf Antrag</td><td>Baden-Württemberg, Hessen, Nordrhein-Westfalen, Rheinland-Pfalz, Saarland</td></tr>
    <tr><td>Kappung automatisch</td><td>u. a. Berlin, Hamburg, Niedersachsen, Schleswig-Holstein</td></tr>
  </tbody>
</table>

<p>Wo ein Antrag nötig ist, wird die Kappung <strong>nicht von selbst gewährt</strong> — auch dann nicht, wenn Sie eine Steuererklärung abgeben. Sie müssen sich formlos an das zuständige Kirchensteueramt wenden, in der Regel nach Erhalt des Steuerbescheids. Bei entsprechend hohem Einkommen geht es dabei schnell um vierstellige Beträge pro Jahr.</p>

<h2>Kirchensteuer auf Kapitalerträge</h2>
<p>Auch auf die Abgeltungsteuer von 25 % wird Kirchensteuer erhoben. Die Bank fragt Ihre Religionszugehörigkeit automatisch beim Bundeszentralamt für Steuern ab und behält den Betrag direkt ein. Ein Vorteil: Die auf Kapitalerträge gezahlte Kirchensteuer mindert die Abgeltungsteuer selbst, sodass der effektive Steuersatz leicht sinkt — auf 24,45 % (9 %) bzw. 24,51 % (8 %) statt 25 %.</p>

<h2>Kirchensteuer als Sonderausgabe absetzen</h2>
<p>Die gezahlte Kirchensteuer ist in <strong>voller Höhe als Sonderausgabe abziehbar</strong> (§ 10 Abs. 1 Nr. 4 EStG) — ohne Höchstbetrag. Bei einem Grenzsteuersatz von 35 % kostet Sie eine Kirchensteuer von 600 € effektiv also nur rund 390 €.</p>

<p>Beim Lohnsteuerabzug ist dieser Effekt bereits eingearbeitet; wer eine Steuererklärung abgibt, trägt die Beträge aus der Lohnsteuerbescheinigung in der Anlage Sonderausgaben ein. Erstattete Kirchensteuer aus Vorjahren wird gegengerechnet. Die Gesamtwirkung auf Ihre Erstattung zeigt der <a href="/steuerrueckerstattung-rechner">Steuerrückerstattung-Rechner</a>.</p>

<h2>Was beim Kirchenaustritt passiert</h2>
<p>Der Austritt wird beim Standesamt oder Amtsgericht erklärt — je nach Bundesland — und kostet eine Gebühr zwischen 0 € (Bremen, Brandenburg) und rund 60 €.</p>

<p>Steuerlich gilt:</p>
<ul>
  <li>Die Kirchensteuerpflicht endet je nach Bundesland mit Ablauf des Austrittsmonats oder des Folgemonats.</li>
  <li>Für den Rest des Jahres wird sie <strong>zeitanteilig</strong> berechnet — nicht rückwirkend erstattet.</li>
  <li>Der Sonderausgabenabzug entfällt entsprechend, die Netto-Ersparnis ist also kleiner als der Bruttobetrag.</li>
</ul>

<p>Rechnerisch bleibt bei 9 % Kirchensteuer und 35 % Grenzsteuersatz von 100 € gesparter Kirchensteuer rund 65 € tatsächliche Netto-Ersparnis übrig. Nicht-steuerliche Folgen — kirchliche Trauung, Beerdigung, Patenamt, Arbeitsverhältnisse bei kirchlichen Trägern — sollten Sie unabhängig davon abwägen.</p>

<h2>Besondere Konstellationen</h2>

<h3>Konfessionsverschiedene Ehe</h3>
<p>Gehören beide Partner unterschiedlichen kirchensteuererhebenden Konfessionen an, wird die Kirchensteuer bei Zusammenveranlagung hälftig auf beide Kirchen aufgeteilt.</p>

<h3>Glaubensverschiedene Ehe</h3>
<p>Ist nur ein Partner Mitglied, wird die Kirchensteuer nur auf dessen Anteil an der gemeinsamen Steuer erhoben. In einigen Landeskirchen kann zusätzlich ein <strong>besonderes Kirchgeld</strong> anfallen, wenn der kirchenangehörige Partner deutlich weniger verdient — gestaffelt nach gemeinsamem zu versteuerndem Einkommen, meist zwischen 96 € und 3.600 € im Jahr.</p>

<h3>Umzug zwischen Bundesländern</h3>
<p>Der Satz richtet sich nach dem Wohnsitz. Bei einem Umzug von Nordrhein-Westfalen nach Bayern sinkt er von 9 % auf 8 % — ab dem Folgemonat der Ummeldung.</p>
`,
  faqs: [
    {
      question: "Wie hoch ist die Kirchensteuer 2026?",
      answer:
        "Die Kirchensteuer beträgt 2026 in Bayern und Baden-Württemberg 8 % der Lohn- bzw. Einkommensteuer, in den übrigen 14 Bundesländern 9 %. Bemessungsgrundlage ist nicht das Bruttogehalt, sondern die darauf entfallende Steuer.",
    },
    {
      question: "Wie viel Kirchensteuer zahle ich bei 4.000 € brutto?",
      answer:
        `In Steuerklasse I sind es mit 9 % ${eur2(kist(4000))} im Monat, mit 8 % (Bayern, Baden-Württemberg) ${eur2(kist(4000, 0.08))}. Andere Steuerklassen und Kinderfreibeträge ändern den Betrag; der Brutto-Netto-Rechner bestimmt ihn genau.`,
    },
    {
      question: "Was ist die Kappungsgrenze bei der Kirchensteuer?",
      answer:
        "Die Kappung begrenzt die Kirchensteuer auf 2,75 bis 4 % des zu versteuernden Einkommens statt auf 8 oder 9 % der Steuer. Bayern kennt keine Kappung. In Baden-Württemberg, Hessen, Nordrhein-Westfalen, Rheinland-Pfalz und dem Saarland wird sie nur auf Antrag beim Kirchensteueramt gewährt.",
    },
    {
      question: "Kann man Kirchensteuer von der Steuer absetzen?",
      answer:
        "Ja, in voller Höhe als Sonderausgabe nach § 10 Abs. 1 Nr. 4 EStG, ohne Höchstbetrag. Bei einem Grenzsteuersatz von 35 % reduziert sich die tatsächliche Belastung dadurch um gut ein Drittel. Kirchensteuer auf Kapitalerträge ist davon ausgenommen, mindert dafür aber direkt die Abgeltungsteuer.",
    },
    {
      question: "Wie viel spare ich netto durch einen Kirchenaustritt?",
      answer:
        "Weniger als den vollen Kirchensteuerbetrag, weil der Sonderausgabenabzug entfällt. Bei 9 % Kirchensteuer und einem Grenzsteuersatz von 35 % bleiben von 100 € eingesparter Kirchensteuer rund 65 € echte Netto-Ersparnis.",
    },
    {
      question: "Ab wann endet die Kirchensteuerpflicht nach dem Austritt?",
      answer:
        "Je nach Bundesland mit Ablauf des Austrittsmonats oder des Folgemonats. Für das Austrittsjahr wird die Kirchensteuer zeitanteilig berechnet; eine rückwirkende Erstattung für bereits vergangene Monate gibt es nicht.",
    },
  ],
  relatedCalculators: [
    "/",
    "/lohnsteuerrechner",
    "/steuerrueckerstattung-rechner",
    "/einkommensteuer-rechner",
  ],
  sources: [
    { label: "§ 10 Abs. 1 Nr. 4 EStG — Sonderausgabenabzug", url: "https://www.gesetze-im-internet.de/estg/__10.html" },
    { label: "§ 51a EStG — Zuschlagsteuern", url: "https://www.gesetze-im-internet.de/estg/__51a.html" },
    { label: "§ 32d EStG — Abgeltungsteuer", url: "https://www.gesetze-im-internet.de/estg/__32d.html" },
  ],
};
