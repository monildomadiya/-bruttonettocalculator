import type { BlogPost } from "@/lib/blog";
import { elterngeld, elterngeldEntwurf, elterngeldNetto } from "@/lib/elterngeld";
import { eur2, werteNetto } from "@/lib/ratgeberWerte";

// Beispiel 3.000 € brutto; Rechenweg §§ 2c, 2e, 2f BEEG in lib/elterngeld.ts
const N1 = elterngeldNetto({ bruttoMonat: 3000, steuerklasse: 1 });
const EG = ([1, 3, 5] as const).map((steuerklasse) => elterngeld(elterngeldNetto({ bruttoMonat: 3000, steuerklasse }).netto).basis);
const REFORM = elterngeldEntwurf(N1.netto);

export const post: BlogPost = {
  slug: "elterngeld-hoehe-berechnen",
  headline: "Elterngeld 2027: Höhe, Dauer und warum es nur 14 Monate gibt",
  metaTitle: "Elterngeld 2027: Höhe, Dauer & Einkommensgrenze",
  metaDescription:
    "Elterngeld 2027: 65 bis 67 % vom Netto, mindestens 300 €, höchstens 1.800 €. Mit Einkommensgrenze, ElterngeldPlus, Steuerklasse und der geplanten Reform.",
  excerpt:
    "65 bis 67 Prozent vom Netto klingt einfach — gemeint ist aber ein eigens berechnetes Elterngeld-Netto, nicht Ihre Gehaltsabrechnung. Wie gerechnet wird, warum es 12+2 Monate sind und welcher Schritt vor der Geburt vierstellig wirkt.",
  focusKeyword: "wie hoch elterngeld 2027",
  secondaryKeywords: [
    "elterngeld berechnen 2027",
    "elterngeld höchstbetrag 1800",
    "elterngeld einkommensgrenze 175000",
    "was ist elterngeld plus",
    "warum elterngeld nur 14 monate",
    "elterngeld steuerklasse wechseln",
  ],
  category: "Familie & Kinder",
  tags: ["Elterngeld", "ElterngeldPlus", "Elternzeit", "Familie", "Lohnersatzleistung"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Das Basiselterngeld beträgt 65 bis 67 % des Elterngeld-Nettos der zwölf Monate vor der Geburt, mindestens 300 € und höchstens 1.800 € im Monat. Gezahlt wird es 12 Monate, plus 2 Partnermonate, wenn beide Elternteile Elterngeld beziehen — daher die verbreiteten 14 Monate. Ab einem zu versteuernden Jahreseinkommen von 175.000 € entfällt der Anspruch vollständig.",
  keyFacts: [
    { label: "Ersatzrate", value: "65 – 67 % vom Elterngeld-Netto" },
    { label: "Mindestbetrag", value: "300 € / Monat" },
    { label: "Höchstbetrag", value: "1.800 € / Monat" },
    { label: "Bezugsdauer", value: "12 Monate + 2 Partnermonate" },
    { label: "ElterngeldPlus", value: "halber Betrag, doppelte Dauer" },
    { label: "Einkommensgrenze", value: "175.000 € zvE" },
  ],
  content: `
<p>Elterngeld gehört zu den Leistungen, bei denen die Rechnung fast niemand vorher richtig macht — und der wichtigste Schritt liegt oft schon Monate vor der Geburt.</p>

<h2>Wie hoch ist das Elterngeld?</h2>
<p>Grundlage ist das <strong>Elterngeld-Netto</strong> der zwölf Kalendermonate vor dem Geburtsmonat. Das ist nicht die Zahl auf Ihrer Gehaltsabrechnung: Die Elterngeldstelle nimmt das laufende Brutto und zieht davon ab: 102,50 € Arbeitnehmer-Pauschbetrag (1.230 € im Jahr), pauschal 21 % Sozialabgaben und die Steuern nach Ihrer Steuerklasse. Weihnachtsgeld und andere Einmalzahlungen zählen nicht mit.</p>

<p>Beispiel mit 3.000 € brutto in Steuerklasse I: 3.000 € − 102,50 € − ${eur2(N1.sozialabgaben)} Sozialabgaben − ${eur2(N1.steuern)} Steuern = <strong>${eur2(N1.netto)}</strong> Elterngeld-Netto. Davon 65 % sind <strong>${eur2(EG[0])}</strong> im Monat. Auf dem Gehaltszettel stehen ab Januar 2027 ${eur2(werteNetto(3000).nettoMonat)} netto (kinderlos); wer damit rechnet, erwartet zu viel.</p>

<p>Auf dieses Elterngeld-Netto wird die Ersatzrate angewendet:</p>

<table>
  <thead>
    <tr><th>Elterngeld-Netto vor der Geburt</th><th>Ersatzrate</th></tr>
  </thead>
  <tbody>
    <tr><td>unter 1.000 €</td><td>bis zu 100 % — steigt gleitend, je niedriger das Einkommen</td></tr>
    <tr><td>1.000 € bis 1.200 €</td><td>67 %</td></tr>
    <tr><td>1.200 € bis 1.240 €</td><td>gleitend von 67 % auf 65 %</td></tr>
    <tr><td>über 1.240 €</td><td>65 %</td></tr>
  </tbody>
</table>

<p>Gedeckelt wird das Ergebnis bei <strong>1.800 €</strong>, der Mindestbetrag von <strong>300 €</strong> steht auch Eltern ohne vorheriges Einkommen zu. Der Höchstbetrag ist mit einem Elterngeld-Netto von rund 2.770 € erreicht — wer mehr verdient, bekommt trotzdem nur 1.800 €. Eine Orientierung liefert der <a href="/elterngeld-rechner">Elterngeld-Rechner</a>.</p>

<p><strong>Beide Beträge sind seit Einführung 2007 unverändert.</strong> Real hat das Elterngeld dadurch erheblich an Wert verloren. Der Reformentwurf hebt sie für Geburten ab dem 1. November 2027 auf 330 und 1.900 € an.</p>

<h2>Reform 2027: was der Entwurf vorsieht</h2>
<p>Das Kabinett hat die Reform am 12. November 2026 beschlossen, der Entwurf liegt als <a href="https://dserver.bundestag.de/btd/21/097/2109748.pdf" target="_blank" rel="noopener">Drucksache 21/9748</a> im Bundestag. Es bleibt bei zusammen 14 Monaten. Vier davon wären für jeden Elternteil reserviert, sechs frei verteilbar. Für die ersten vier Monate jedes Elternteils gäbe es 80 % des Elterngeld-Nettos, für jeden weiteren 50 %.</p>
<p>Bei 3.000 € brutto in Klasse I wären das ${eur2(REFORM.ersteVier)} in den ersten vier Monaten und danach ${eur2(REFORM.weitere)}, statt heute durchgehend ${eur2(EG[0])}. Der Bundesrat hat die Staffel am 18. Dezember 2026 abgelehnt; beschlossen ist noch nichts. Für Kinder, die vor dem 1. November 2027 geboren werden, bleibt das heutige Recht. Den vollständigen Vergleich zeigt der <a href="/elterngeld-rechner">Elterngeld-Rechner</a>.</p>

<h2>Warum nur 14 Monate?</h2>
<p>Die häufigste Frage — und sie beruht auf einem Missverständnis. Es gibt nicht "14 Monate Elterngeld", sondern:</p>

<ul>
  <li><strong>12 Monatsbeträge</strong> für ein Elternteil allein,</li>
  <li><strong>+ 2 Partnermonate</strong>, wenn der andere Elternteil ebenfalls mindestens zwei Monate bezieht und dabei Erwerbseinkommen wegfällt,</li>
  <li><strong>14 Monate für Alleinerziehende</strong>, die die Partnermonate allein nutzen dürfen.</li>
</ul>

<p>Die zwei Zusatzmonate sind also ein Anreiz, dass sich beide Elternteile beteiligen — nimmt ein Partner sie nicht in Anspruch, verfallen sie. Aufteilen können Sie die Monate frei. Gleichzeitig Basiselterngeld beziehen dürfen beide aber nur einen Monat lang, und nur in den ersten zwölf Lebensmonaten.</p>

<h2>ElterngeldPlus: halber Betrag, doppelte Dauer</h2>
<p>Ein Monat Basiselterngeld lässt sich in zwei Monate ElterngeldPlus umwandeln. Der monatliche Betrag halbiert sich, gedeckelt bei <strong>900 €</strong>.</p>

<p>Der eigentliche Vorteil liegt aber woanders: <strong>ElterngeldPlus ist für Teilzeitarbeit gebaut.</strong> Beim Basiselterngeld wird Teilzeiteinkommen so angerechnet, dass vom Zuverdienst wenig übrig bleibt. Bei ElterngeldPlus fällt die Anrechnung deutlich milder aus — wer während der Elternzeit 20 bis 30 Stunden arbeitet, kommt damit meist auf ein spürbar höheres Gesamteinkommen.</p>

<p>Zusätzlich gibt es den <strong>Partnerschaftsbonus</strong>: vier weitere ElterngeldPlus-Monate, wenn beide Elternteile gleichzeitig zwischen 24 und 32 Wochenstunden arbeiten.</p>

<h2>Die Einkommensgrenze: 175.000 €</h2>
<p>Ab einem zu versteuernden Jahreseinkommen von <strong>175.000 €</strong> entfällt der Anspruch vollständig — einheitlich für Paare und Alleinerziehende. Die Grenze wurde zuletzt mehrfach abgesenkt: von 300.000 € für Paare auf 200.000 €, dann auf 175.000 €.</p>

<p>Maßgeblich ist das zu versteuernde Einkommen des Kalenderjahres vor der Geburt, nicht das Bruttogehalt. Es liegt typischerweise deutlich darunter — den Wert finden Sie im Steuerbescheid oder ermitteln ihn mit dem <a href="/einkommensteuer-rechner">Einkommensteuer-Rechner</a>. Es handelt sich um eine harte Grenze: ein Euro darüber bedeutet null Elterngeld.</p>

<h2>Der Steuerklassen-Schritt vor der Geburt</h2>
<p>Weil das Elterngeld-Netto mit der <strong>Steuerklasse</strong> berechnet wird, verändert ein Wechsel das Ergebnis erheblich. Bei 3.000 € brutto sind es in Klasse V ${eur2(EG[2])}, in Klasse III ${eur2(EG[1])}: ${eur2(EG[1] - EG[2])} mehr in jedem Monat, über zwölf Monate ein vierstelliger Betrag.</p>

<p><strong>Die Frist ist das Entscheidende.</strong> Die neue Steuerklasse muss in der <em>überwiegenden Zahl</em> der Monate des Bemessungszeitraums gegolten haben — also in mindestens sieben der zwölf Monate vor dem Geburtsmonat. Bei Müttern beginnt der Bemessungszeitraum vor dem Mutterschutz. Praktisch heißt das: <strong>Der Wechsel muss rund zehn Monate vor dem errechneten Geburtstermin beantragt sein.</strong></p>

<p>Das ist legal und von der Rechtsprechung bestätigt; die Elterngeldstelle prüft die Motive nicht. An der Jahressteuer ändert der Wechsel nichts — er verschiebt nur die monatliche Vorauszahlung, siehe <a href="/blog/steuerklasse-3-5-oder-4-4">Steuerklasse 3/5 oder 4/4</a>. Die Kombination vergleicht der <a href="/steuerklassenwechsel-rechner">Steuerklassenwechsel-Rechner</a>.</p>

<h2>Weitere Zuschläge</h2>
<ul>
  <li><strong>Geschwisterbonus:</strong> 10 % des Elterngeldes, mindestens 75 €, wenn ein Geschwisterkind unter drei Jahren oder zwei unter sechs Jahren im Haushalt leben.</li>
  <li><strong>Mehrlingszuschlag:</strong> 300 € pro weiterem Kind bei Zwillingen oder Drillingen.</li>
  <li><strong>Frühchen-Regelung:</strong> Bei deutlich zu früh geborenen Kindern gibt es zusätzliche Monatsbeträge, gestaffelt nach dem Abstand zum Termin.</li>
</ul>

<h2>Was angerechnet wird</h2>
<p>Zwei Leistungen mindern das Elterngeld vollständig:</p>
<ul>
  <li><strong>Mutterschaftsgeld</strong> samt Arbeitgeberzuschuss — es wird taggenau angerechnet. Für die Monate des Mutterschutzes bleibt daher meist kein Elterngeld übrig; diese Monate gelten trotzdem als verbraucht.</li>
  <li><strong>Elterngeld anderer Kinder</strong>, das im selben Zeitraum bezogen wird.</li>
</ul>
<p>Nicht angerechnet werden Kindergeld, Wohngeld und Kinderzuschlag.</p>

<h2>Steuern: steuerfrei, aber teuer</h2>
<p>Elterngeld ist steuerfrei — unterliegt aber dem <strong>Progressionsvorbehalt</strong> (§ 32b EStG). Es erhöht den Steuersatz auf Ihr übriges Einkommen im selben Jahr. Wer einige Monate gearbeitet und einige Monate Elterngeld bezogen hat, zahlt auf das Gehalt einen höheren Satz.</p>

<p><strong>Rechnen Sie mit einer Nachzahlung.</strong> Ab 410 € Lohnersatzleistungen im Jahr besteht ohnehin Pflicht zur Abgabe einer Steuererklärung — siehe <a href="/blog/steuererklaerung-pflicht-fristen">Steuererklärungspflicht und Fristen</a>. Bei zusammen veranlagten Paaren trifft der erhöhte Satz auch das Einkommen des Partners.</p>

<h2>Antrag: worauf es ankommt</h2>
<ol>
  <li><strong>Rückwirkend nur drei Monate.</strong> Wer später beantragt, verliert die davor liegenden Monatsbeträge endgültig.</li>
  <li><strong>Erst nach der Geburt möglich</strong> — die Geburtsurkunde wird benötigt. Vorbereiten lässt sich der Antrag aber vorher.</li>
  <li><strong>Zuständig</strong> ist die Elterngeldstelle am Wohnort; in vielen Bundesländern geht der Antrag online.</li>
  <li><strong>Beide Elternteile</strong> stellen den Antrag gemeinsam auf einem Formular, auch wenn nur einer bezieht.</li>
  <li><strong>Aufteilung planen, bevor Sie einreichen.</strong> Eine spätere Änderung ist nur eingeschränkt möglich.</li>
</ol>
`,
  faqs: [
    {
      question: "Wie hoch ist das Elterngeld 2027?",
      answer:
        "Das Basiselterngeld beträgt 65 bis 67 % des Elterngeld-Nettos der zwölf Monate vor der Geburt, mindestens 300 € und höchstens 1.800 € im Monat. Bei niedrigem Einkommen steigt die Ersatzrate gleitend bis auf 100 %.",
    },
    {
      question: "Warum bekommt man Elterngeld nur 14 Monate?",
      answer:
        "Es sind 12 Monatsbeträge für ein Elternteil plus 2 Partnermonate, die nur anfallen, wenn auch der andere Elternteil mindestens zwei Monate bezieht und dabei Erwerbseinkommen wegfällt. Alleinerziehende dürfen alle 14 Monate allein nutzen.",
    },
    {
      question: "Wie hoch ist die Einkommensgrenze beim Elterngeld?",
      answer:
        "175.000 € zu versteuerndes Jahreseinkommen — einheitlich für Paare und Alleinerziehende. Maßgeblich ist das Kalenderjahr vor der Geburt. Es ist eine harte Grenze: Wer darüber liegt, erhält gar kein Elterngeld.",
    },
    {
      question: "Was ist ElterngeldPlus?",
      answer:
        "Ein Monat Basiselterngeld lässt sich in zwei Monate ElterngeldPlus umwandeln; der Betrag halbiert sich und ist auf 900 € gedeckelt. Der Vorteil liegt in der milderen Anrechnung von Teilzeiteinkommen — für Eltern, die während der Elternzeit arbeiten, ergibt das meist ein höheres Gesamteinkommen.",
    },
    {
      question: "Lohnt sich ein Steuerklassenwechsel vor dem Elterngeld?",
      answer:
        "Ja, oft erheblich. Da das Elterngeld-Netto mit der Steuerklasse berechnet wird, kann ein Wechsel von Klasse V nach III mehrere hundert Euro monatlich ausmachen. Die neue Klasse muss aber in mindestens sieben der zwölf Monate des Bemessungszeitraums gegolten haben — der Antrag sollte rund zehn Monate vor dem Termin gestellt sein.",
    },
    {
      question: "Muss ich Elterngeld versteuern?",
      answer:
        "Elterngeld selbst ist steuerfrei, unterliegt aber dem Progressionsvorbehalt und erhöht damit den Steuersatz auf Ihr übriges Einkommen. Ab 410 € Lohnersatzleistungen im Jahr sind Sie zur Abgabe einer Steuererklärung verpflichtet; eine Nachzahlung ist der Regelfall.",
    },
  ],
  relatedCalculators: [
    "/elterngeld-rechner",
    "/steuerklassenwechsel-rechner",
    "/einkommensteuer-rechner",
    "/teilzeitrechner",
  ],
  sources: [
    { label: "BEEG — Bundeselterngeld- und Elternzeitgesetz", url: "https://www.gesetze-im-internet.de/beeg/" },
    { label: "§ 2 BEEG — Höhe des Elterngeldes", url: "https://www.gesetze-im-internet.de/beeg/__2.html" },
    { label: "§ 2f BEEG — Abzüge für Sozialabgaben", url: "https://www.gesetze-im-internet.de/beeg/__2f.html" },
    { label: "BT-Drs. 21/9748 — Gesetzentwurf zur Reform des Elterngeldes", url: "https://dserver.bundestag.de/btd/21/097/2109748.pdf" },
    { label: "BR-Drs. 675/26 (Beschluss) — Stellungnahme des Bundesrates", url: "https://www.bundesrat.de/SharedDocs/drucksachen/2026/0601-0700/675-26(B).pdf?__blob=publicationFile&v=1" },
    { label: "§ 32b EStG — Progressionsvorbehalt", url: "https://www.gesetze-im-internet.de/estg/__32b.html" },
  ],
};
