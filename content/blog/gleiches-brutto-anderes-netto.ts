import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, werteNetto } from "@/lib/ratgeberWerte";
import { calculateNetto } from "@/lib/taxCalculator";
import { KASSENLISTE, guenstigsteKasse, istWaehlbar, satzImJahr } from "@/data/kassenliste";

/** Alle Beträge: 4.000 € brutto, Netto wie ab Januar 2027 abgerechnet. */
const B = 4000;
const netto = (o: Parameters<typeof werteNetto>[2] = {}) => werteNetto(B, 2027, o).nettoMonat;

const guenstig = guenstigsteKasse(2027);
const teuer = KASSENLISTE.filter((k) => k.offen === "bund" && istWaehlbar(k)).reduce((a, k) => (satzImJahr(k, 2027) > satzImJahr(a, 2027) ? k : a));
const Z_MIN = satzImJahr(guenstig, 2027);
const Z_MAX = satzImJahr(teuer, 2027);
const satz = (n: number) => `${n.toLocaleString("de-DE", { minimumFractionDigits: 2 })} %`;

const mitKindern = (kinder: number) =>
  calculateNetto({ bruttoMonat: B, jahr: 2027, steuerklasse: 1, verheiratet: false, kinderlosUeber23: false, pvKinderUnter25: kinder, kirche: false }).nettoMonat;
const NETTO_SACHSEN = calculateNetto({ bruttoMonat: B, jahr: 2027, steuerklasse: 1, verheiratet: false, kinderlosUeber23: true, kirche: false, sachsen: true }).nettoMonat;

const SK1 = netto();
const SK3 = netto({ steuerklasse: 3 });
const SK5 = netto({ steuerklasse: 5 });
const KIRCHE9 = SK1 - netto({ kirche: true, kirchensteuerSatz: 0.09 });
const KIRCHE8 = SK1 - netto({ kirche: true, kirchensteuerSatz: 0.08 });
const KASSE = netto({ kvZusatzbeitrag: Z_MIN / 100 }) - netto({ kvZusatzbeitrag: Z_MAX / 100 });
const PERSON_A = calculateNetto({ bruttoMonat: B, jahr: 2027, steuerklasse: 3, verheiratet: true, kinderlosUeber23: false, pvKinderUnter25: 2, kirche: false, kvZusatzbeitrag: Z_MIN / 100 }).nettoMonat;
const PERSON_B = netto({ steuerklasse: 5, kirche: true, kirchensteuerSatz: 0.09, kvZusatzbeitrag: Z_MAX / 100 });
const ABSTAND = PERSON_A - PERSON_B;

export const post: BlogPost = {
  slug: "gleiches-brutto-anderes-netto",
  headline: `Gleiches Brutto, ${eur0(ABSTAND)} Unterschied im Netto: Woran das liegt`,
  metaTitle: "Gleiches Brutto, anderes Netto: Die 7 Gründe",
  metaDescription:
    `Zwei Kollegen, beide 4.000 € brutto: Einer bekommt ${eur0(PERSON_A)}, der andere ${eur0(PERSON_B)}. Die sieben Gründe mit Beträgen für 2027 und was Sie selbst ändern können.`,
  excerpt:
    `Zwei Kollegen verdienen 4.000 € brutto. Einer bekommt ${eur0(PERSON_A)} ausgezahlt, der andere ${eur0(PERSON_B)}. Das ist kein Fehler der Lohnbuchhaltung, sondern liegt an sieben Punkten. Vier davon können Sie selbst beeinflussen.`,
  focusKeyword: "gleiches brutto unterschiedliches netto",
  secondaryKeywords: [
    "warum weniger netto als kollege",
    "netto unterschied steuerklasse",
    "was beeinflusst das nettogehalt",
    "netto berechnen faktoren",
    "warum so wenig netto",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["Nettogehalt", "Steuerklassen", "Krankenkasse", "Kirchensteuer", "Lohnabrechnung"],
  publishedISO: "2026-08-23",
  updatedISO: "2026-12-25",
  answer:
    `Das Brutto allein bestimmt Ihr Netto nicht. Dazu kommen die Steuerklasse, die Kirchensteuer, der Zusatzbeitrag der Krankenkasse, die Zahl der Kinder, das Bundesland, eingetragene Freibeträge und die betriebliche Altersvorsorge. Am stärksten wirkt die Steuerklasse: Bei 4.000 € brutto liegen 2027 zwischen Klasse III und V ${eur0(SK3 - SK5)} im Monat.`,
  keyFacts: [
    { label: "Steuerklasse III statt V", value: `${eur0(SK3 - SK5)} im Monat` },
    { label: "Kirchensteuer in Klasse I", value: `${eur0(KIRCHE8)} bis ${eur0(KIRCHE9)}` },
    { label: "Günstigste statt teuerste Kasse", value: `rund ${eur0(KASSE)}` },
    { label: "Kinderlos ab 23 (2027)", value: "+0,9 Punkte Pflegebeitrag" },
    { label: "Pflegeversicherung Sachsen", value: "Arbeitnehmer +0,5 Punkte" },
    { label: "Selbst beeinflussbar", value: "4 von 7 Gründen" },
  ],
  content: `
<p>Zwei Kolleginnen mit demselben Bruttogehalt vergleichen ihre Abrechnung, und die Auszahlungen liegen Hunderte Euro auseinander. Der erste Verdacht fällt oft auf die Lohnbuchhaltung. Meist ist die Rechnung aber richtig. Alle Beträge in diesem Beitrag gelten für 4.000 € brutto im Monat und die Abrechnung ab Januar 2027.</p>

<h2>1. Die Steuerklasse: der größte Unterschied</h2>
<p>In Steuerklasse I bleiben von 4.000 € brutto ${eur2(SK1)}, in Klasse III ${eur2(SK3)} und in Klasse V ${eur2(SK5)} (jeweils kinderlos, ohne Kirchensteuer). Zwischen III und V liegen damit ${eur2(SK3 - SK5)} im Monat.</p>

<p>Die Steuerklasse ändert aber <strong>nicht die Steuer für das ganze Jahr</strong>, sondern nur, wie viel jeden Monat einbehalten wird. Ein Ehepaar mit III/V schuldet am Ende dieselbe Steuer wie mit IV/IV. Ausgeglichen wird das über die Steuererklärung. Welche Kombination im Monat am meisten bringt, zeigt der <a href="/steuerklassenwechsel-rechner">Steuerklassenwechsel-Rechner</a>.</p>

<h2>2. Kirchensteuer: 8 oder 9 Prozent der Lohnsteuer</h2>
<p>Kirchenmitglieder zahlen 8 % (Bayern und Baden-Württemberg) oder 9 % (alle anderen Länder), und zwar auf die <em>Lohnsteuer</em>, nicht auf das Brutto. Bei 4.000 € in Steuerklasse I sind das ${eur2(KIRCHE8)} oder ${eur2(KIRCHE9)} im Monat. Mehr dazu im Beitrag zur <a href="/blog/kirchensteuer-2026">Kirchensteuer</a>.</p>

<h2>3. Der Zusatzbeitrag Ihrer Krankenkasse</h2>
<p>Der allgemeine Beitragssatz von 14,6 % ist bei allen gesetzlichen Kassen gleich. Den <strong>Zusatzbeitrag</strong> legt jede Kasse selbst fest. Bei den bundesweit wählbaren Kassen reicht er ab Januar 2027 von ${satz(Z_MIN)} (${guenstig.name}) bis ${satz(Z_MAX)} (${teuer.name}).</p>

<p>Die Hälfte trägt der Arbeitgeber. Netto macht der Abstand zwischen beiden Kassen bei 4.000 € brutto ${eur2(KASSE)} im Monat aus, im Jahr ${eur0(KASSE * 12)}. Die meisten Leistungen sind gesetzlich festgelegt und überall gleich, Unterschiede gibt es bei Service, Bonusprogrammen und Zusatzleistungen. Erhöht Ihre Kasse den Beitrag, dürfen Sie ohne die übliche Bindung von zwölf Monaten kündigen. Den passenden Vergleich mit allen Kassen finden Sie im <a href="/brutto-netto-rechner-krankenkasse">Rechner mit Krankenkassenauswahl</a>.</p>

<h2>4. Kinder: Kinderlose zahlen mehr Pflegebeitrag</h2>
<p>Die Pflegeversicherung kostet 3,6 %, davon trägt der Arbeitnehmer die Hälfte. Kinderlose ab 23 Jahren zahlen einen Zuschlag, und zwar <strong>allein</strong>: 2026 sind es 0,6 Prozentpunkte, ab Januar 2027 0,9. Ab dem zweiten Kind sinkt der Beitrag um 0,25 Prozentpunkte je Kind unter 25 Jahren, höchstens um einen Punkt.</p>

<p>Bei 4.000 € brutto in Klasse I heißt das 2027: ${eur2(SK1)} netto ohne Kinder, ${eur2(mitKindern(1))} mit einem und ${eur2(mitKindern(3))} mit drei Kindern. Der Beitrag zum Thema <a href="/blog/pflegeversicherung-kinderlos">kinderlos in der Pflegeversicherung</a> erklärt, wer den Zuschlag zahlt und welchen Nachweis die Kasse braucht.</p>

<h2>5. Das Bundesland: Sachsen ist anders</h2>
<p>In <strong>Sachsen</strong> blieb der Buß- und Bettag ein Feiertag. Dafür tragen Arbeitnehmer dort einen halben Prozentpunkt mehr Pflegebeitrag und der Arbeitgeber entsprechend weniger. Aus ${eur2(SK1)} netto werden so ${eur2(NETTO_SACHSEN)}. Dazu kommt der Unterschied bei der Kirchensteuer aus Punkt 2.</p>

<h2>6. Eingetragene Freibeträge</h2>
<p>Wer beim Finanzamt einen Freibetrag eintragen lässt, bekommt jeden Monat mehr ausgezahlt. Typische Gründe:</p>

<ul>
  <li>hohe Werbungskosten, etwa durch einen langen Arbeitsweg oder doppelte Haushaltsführung,</li>
  <li>Unterhaltszahlungen,</li>
  <li>außergewöhnliche Belastungen wie Pflegekosten,</li>
  <li>ein Behinderten-Pauschbetrag.</li>
</ul>

<p>Geschenkt ist das nicht: Sie bekommen das Geld nur früher statt nach der Steuererklärung. Was der Arbeitsweg bringt, rechnet der <a href="/pendlerpauschale-rechner">Pendlerpauschale-Rechner</a> aus.</p>

<h2>7. Betriebliche Altersvorsorge und vermögenswirksame Leistungen</h2>
<p>Wer einen Teil des Gehalts in eine <a href="/bav-rechner">betriebliche Altersvorsorge</a> umwandelt, hat weniger Brutto und damit weniger Netto auf der Abrechnung. Das Geld ist nicht weg, es fließt in die Vorsorge. Steuerfrei sind Beiträge bis 8 % der Beitragsbemessungsgrenze in der Rentenversicherung, frei von Sozialabgaben bis 4 %.</p>

<p>Bei vermögenswirksamen Leistungen erhöht der Zuschuss des Arbeitgebers das Brutto. Er wird normal versteuert und verbeitragt und geht dann direkt in den Sparvertrag.</p>

<h2>Rechenbeispiel: zweimal 4.000 € brutto, ${eur0(ABSTAND)} Unterschied</h2>

<table>
  <thead>
    <tr><th>Merkmal</th><th>Person A</th><th>Person B</th></tr>
  </thead>
  <tbody>
    <tr><td>Steuerklasse</td><td>III (verheiratet)</td><td>V (verheiratet)</td></tr>
    <tr><td>Kirchensteuer</td><td>nein</td><td>ja (9 %)</td></tr>
    <tr><td>Zusatzbeitrag der Kasse</td><td>${satz(Z_MIN)}</td><td>${satz(Z_MAX)}</td></tr>
    <tr><td>Kinder</td><td>zwei</td><td>keine, über 23</td></tr>
    <tr><td><strong>Netto ab Januar 2027</strong></td><td><strong>${eur2(PERSON_A)}</strong></td><td><strong>${eur2(PERSON_B)}</strong></td></tr>
  </tbody>
</table>

<p>Der größte Teil des Abstands stammt aus der Steuerklasse und gleicht sich bei Ehepaaren über die gemeinsame Steuererklärung aus. Kirchensteuer, Kassenbeitrag und Pflegezuschlag bleiben. Ihre eigene Kombination rechnen Sie im <a href="/">Brutto-Netto-Rechner</a> aus.</p>

<h2>Was Sie davon selbst ändern können</h2>

<ol>
  <li><strong>Krankenkasse:</strong> Wechsel nach zwölf Monaten Mitgliedschaft, bei einer Beitragserhöhung schon vorher. Die Kündigung wirkt zum Ende des übernächsten Monats.</li>
  <li><strong>Steuerklasse:</strong> Ehepaare können mehrmals im Jahr wechseln, für das laufende Jahr bis zum 30. November.</li>
  <li><strong>Freibeträge:</strong> Antrag auf Lohnsteuer-Ermäßigung beim Finanzamt.</li>
  <li><strong>Entgeltumwandlung:</strong> Höhe und Beginn vereinbaren Sie mit dem Arbeitgeber.</li>
</ol>

<p>Die Krankenkasse ist der einfachste Anfang: Der Wechsel kostet nichts, und die eingesparten Beiträge bleiben dauerhaft im Portemonnaie.</p>
`,
  faqs: [
    {
      question: "Warum hat mein Kollege bei gleichem Brutto mehr netto?",
      answer:
        `Weil Steuerklasse, Kirchensteuer, Krankenkasse, Kinderzahl, Bundesland, Freibeträge und Entgeltumwandlung das Netto verändern. Bei 4.000 € brutto kann das zusammen mehrere Hundert Euro ausmachen: Im Beispiel dieses Beitrags bekommt eine Person ${eur0(PERSON_A)}, die andere ${eur0(PERSON_B)}.`,
    },
    {
      question: "Wie groß ist der Unterschied zwischen Steuerklasse III und V?",
      answer:
        `Bei 4.000 € brutto sind es ${eur0(SK3 - SK5)} im Monat: ${eur0(SK3)} netto in Klasse III und ${eur0(SK5)} in Klasse V (ab Januar 2027, kinderlos, ohne Kirchensteuer). Die Steuer für das ganze Jahr bleibt gleich, der Unterschied wird über die gemeinsame Steuererklärung ausgeglichen.`,
    },
    {
      question: "Wie viel macht der Zusatzbeitrag der Krankenkasse aus?",
      answer:
        `Ein Prozentpunkt mehr Zusatzbeitrag kostet bei 4.000 € brutto 20 € im Monat, wegen der etwas niedrigeren Steuer netto rund ${eur0(netto({ kvZusatzbeitrag: 0.029 }) - netto({ kvZusatzbeitrag: 0.039 }))}. Zwischen der günstigsten und der teuersten bundesweit wählbaren Kasse liegen 2027 ${eur0(KASSE * 12)} netto im Jahr.`,
    },
    {
      question: "Warum zahle ich als Kinderloser mehr Pflegeversicherung?",
      answer:
        "Kinderlose ab 23 Jahren zahlen einen Zuschlag, den der Arbeitgeber nicht mitträgt: 0,6 Prozentpunkte im Jahr 2026 und 0,9 Prozentpunkte ab Januar 2027. Eltern zahlen ab dem zweiten Kind unter 25 Jahren weniger, je Kind 0,25 Prozentpunkte und höchstens einen Punkt.",
    },
    {
      question: "Warum haben Arbeitnehmer in Sachsen weniger netto?",
      answer:
        `In Sachsen blieb der Buß- und Bettag ein Feiertag. Dafür zahlen Arbeitnehmer dort einen halben Prozentpunkt mehr Pflegebeitrag, bei 4.000 € brutto sind das netto rund ${eur0(SK1 - NETTO_SACHSEN)} im Monat.`,
    },
    {
      question: "Was kann ich am schnellsten ändern?",
      answer:
        "Die Krankenkasse. Nach zwölf Monaten Mitgliedschaft können Sie jederzeit wechseln, bei einer Beitragserhöhung auch früher. Die Kündigung wirkt zum Ende des übernächsten Monats, die neue Kasse erledigt die Formalitäten.",
    },
  ],
  relatedCalculators: [
    "/",
    "/steuerklassenwechsel-rechner",
    "/brutto-netto-rechner-krankenkasse",
    "/pendlerpauschale-rechner",
    "/bav-rechner",
  ],
  sources: [
    { label: "§ 38b EStG — Lohnsteuerklassen", url: "https://www.gesetze-im-internet.de/estg/__38b.html" },
    { label: "§ 55 SGB XI — Beitragssatz Pflegeversicherung", url: "https://www.gesetze-im-internet.de/sgb_11/__55.html" },
    { label: "§ 58 SGB XI — Tragung der Beiträge (Sachsen)", url: "https://www.gesetze-im-internet.de/sgb_11/__58.html" },
    { label: "§ 175 SGB V — Ausübung des Wahlrechts (Kassenwechsel)", url: "https://www.gesetze-im-internet.de/sgb_5/__175.html" },
    { label: "§ 39a EStG — Freibetrag beim Lohnsteuerabzug", url: "https://www.gesetze-im-internet.de/estg/__39a.html" },
  ],
};
