import type { BlogPost } from "@/lib/blog";
import { eur0, werteNetto } from "@/lib/ratgeberWerte";

/** Netto-Kosten des geldwerten Vorteils bei 4.000 € brutto, Steuerklasse I, kinderlos, ab Januar 2027. */
const kosten = (vorteil: number) => werteNetto(4000).nettoMonat - (werteNetto(4000 + vorteil).nettoMonat - vorteil);
const VERBRENNER = kosten(720);
const E_AUTO = kosten(180);

export const post: BlogPost = {
  slug: "geldwerter-vorteil-firmenwagen",
  headline: "Geldwerter Vorteil 2027: Firmenwagen, 1-%-Regel und Fahrtenbuch im Vergleich",
  metaTitle: "Geldwerter Vorteil Firmenwagen 2027: 1 % oder 0,25 %",
  metaDescription:
    "Geldwerter Vorteil beim Dienstwagen: 1 % vom Listenpreis, bei E-Autos nur 0,25 %, plus 0,03 % je Entfernungskilometer. Wann das Fahrtenbuch lohnt.",
  excerpt:
    "Ein Firmenwagen zur Privatnutzung ist steuerpflichtiger Arbeitslohn. Was die 1-%-Regel wirklich kostet, warum E-Autos nur ein Viertel davon zahlen und ab wann sich das Fahrtenbuch rechnet.",
  focusKeyword: "geldwerter vorteil firmenwagen 2027",
  secondaryKeywords: [
    "1 prozent regelung firmenwagen",
    "geldwerter vorteil berechnen",
    "dienstwagen versteuern",
    "0,25 prozent elektroauto firmenwagen",
    "fahrtenbuch oder 1 prozent",
    "was ist geldwerter vorteil",
  ],
  category: "Job & Sonderfälle",
  tags: ["Firmenwagen", "Geldwerter Vorteil", "Dienstwagen", "1-Prozent-Regel", "Elektroauto"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Der geldwerte Vorteil für die Privatnutzung eines Firmenwagens beträgt pauschal 1 % des inländischen Bruttolistenpreises pro Monat. Bei reinen Elektrofahrzeugen bis 100.000 € Listenpreis sind es nur 0,25 %, bei Plug-in-Hybriden und teureren E-Autos 0,5 %. Zusätzlich werden für Fahrten zwischen Wohnung und Arbeitsstätte 0,03 % des Listenpreises je Entfernungskilometer angesetzt.",
  keyFacts: [
    { label: "Verbrenner", value: "1 % des Bruttolistenpreises / Monat" },
    { label: "E-Auto bis 100.000 €", value: "0,25 %" },
    { label: "E-Auto über 100.000 € / Hybrid", value: "0,5 %" },
    { label: "Arbeitsweg-Zuschlag", value: "0,03 % je Entfernungskilometer" },
    { label: "Alternative", value: "Fahrtenbuch mit tatsächlichen Kosten" },
    { label: "Maßgeblich", value: "Listenpreis bei Erstzulassung, nicht Kaufpreis" },
  ],
  content: `
<p>Ein Dienstwagen, den Sie auch privat fahren dürfen, ist kein Geschenk — sondern <strong>Arbeitslohn in Sachform</strong>. Der Gesetzgeber bewertet diesen Vorteil, versteuert ihn und belegt ihn mit Sozialabgaben. Wie viel das kostet, hängt an drei Zahlen: Listenpreis, Antriebsart und Arbeitsweg.</p>

<h2>Die 1-%-Regel: wie der geldwerte Vorteil berechnet wird</h2>
<p>Der pauschale Ansatz besteht aus zwei Komponenten:</p>

<h3>Baustein 1 — Privatnutzung</h3>
<p><strong>1 % des inländischen Bruttolistenpreises pro Monat</strong>, abgerundet auf volle 100 €.</p>

<p>Maßgeblich ist der <em>unverbindliche Listenpreis zum Zeitpunkt der Erstzulassung</em> inklusive Sonderausstattung und Umsatzsteuer — <strong>nicht</strong> der tatsächlich gezahlte Kaufpreis. Rabatte, Leasingkonditionen und Gebrauchtwagenpreise spielen keine Rolle. Das ist der häufigste Irrtum: Ein zehn Jahre alter Firmenwagen wird weiterhin nach seinem Neupreis besteuert.</p>

<h3>Baustein 2 — Fahrten zur Arbeit</h3>
<p><strong>0,03 % des Bruttolistenpreises je Entfernungskilometer pro Monat.</strong></p>

<p>Auch hier zählt die einfache Strecke. Wer selten fährt, kann alternativ die <strong>0,002-%-Einzelbewertung</strong> je tatsächlicher Fahrt wählen — das lohnt sich ab weniger als 15 Fahrten im Monat und ist für Beschäftigte mit viel Homeoffice der wichtigste Hebel. Der Arbeitgeber muss dafür die Fahrten dokumentieren; ein Anspruch auf diese Methode besteht im Lohnsteuerabzug nicht, in der Steuererklärung können Sie aber selbst darauf umstellen.</p>

<h2>Beispielrechnung</h2>
<p>Firmenwagen mit 45.000 € Bruttolistenpreis, 20 km einfache Entfernung zur Arbeit:</p>

<table>
  <thead>
    <tr><th>Position</th><th>Berechnung</th><th>Betrag / Monat</th></tr>
  </thead>
  <tbody>
    <tr><td>Privatnutzung</td><td>45.000 € × 1 %</td><td>450,00 €</td></tr>
    <tr><td>Fahrten zur Arbeit</td><td>45.000 € × 0,03 % × 20 km</td><td>270,00 €</td></tr>
    <tr><td><strong>Geldwerter Vorteil gesamt</strong></td><td>—</td><td><strong>720,00 €</strong></td></tr>
  </tbody>
</table>

<p>Diese 720 € werden Ihrem Bruttogehalt zugerechnet, darauf fallen Steuern und Sozialabgaben an. Ausgezahlt wird der Betrag nicht. Bei 4.000 € Gehalt in Steuerklasse I kostet der Wagen damit <strong>${eur0(VERBRENNER)} netto im Monat</strong>. Ihren eigenen Wert rechnet der <a href="/firmenwagenrechner">Firmenwagenrechner</a> aus.</p>

<p><strong>Gegenrechnung nicht vergessen:</strong> Die Fahrten zur Arbeit dürfen Sie gleichzeitig als Werbungskosten ansetzen, 2027 wie 2026 mit 0,38 € je Entfernungskilometer. Bei 20 km und 220 Arbeitstagen sind das 1.672 € im Jahr, die den versteuerten Vorteil teilweise ausgleichen. Details in der <a href="/blog/pendlerpauschale-2026-38-cent">Pendlerpauschale 2026</a>.</p>

<h2>Elektroautos: der große Steuervorteil</h2>
<p>Für emissionsfreie Fahrzeuge hat der Gesetzgeber die Bemessungsgrundlage stark reduziert:</p>

<table>
  <thead>
    <tr><th>Fahrzeugtyp</th><th>Ansatz Privatnutzung</th><th>Fahrten zur Arbeit</th></tr>
  </thead>
  <tbody>
    <tr><td>Verbrenner</td><td>1 %</td><td>0,03 %</td></tr>
    <tr><td>Reines E-Auto bis 100.000 € Listenpreis</td><td>0,25 %</td><td>0,0075 %</td></tr>
    <tr><td>Reines E-Auto über 100.000 €</td><td>0,5 %</td><td>0,015 %</td></tr>
    <tr><td>Plug-in-Hybrid (bei Erfüllung der Reichweiten-/Emissionsvoraussetzungen)</td><td>0,5 %</td><td>0,015 %</td></tr>
  </tbody>
</table>

<p>Der Unterschied ist dramatisch. Dasselbe Fahrzeug für 45.000 € als E-Auto:</p>

<table>
  <thead>
    <tr><th>Position</th><th>Verbrenner</th><th>E-Auto (0,25 %)</th></tr>
  </thead>
  <tbody>
    <tr><td>Privatnutzung</td><td>450,00 €</td><td>112,50 €</td></tr>
    <tr><td>Fahrten zur Arbeit (20 km)</td><td>270,00 €</td><td>67,50 €</td></tr>
    <tr><td><strong>Gesamt / Monat</strong></td><td><strong>720,00 €</strong></td><td><strong>180,00 €</strong></td></tr>
  </tbody>
</table>

<p>Bei 4.000 € Gehalt in Steuerklasse I kostet das E-Auto ${eur0(E_AUTO)} netto im Monat statt ${eur0(VERBRENNER)}. Das sind <strong>rund ${eur0((VERBRENNER - E_AUTO) * 12)} weniger im Jahr</strong>.</p>

<p>Zusätzlich ist das <strong>Laden beim Arbeitgeber steuerfrei</strong>, und für privat geladenen Strom kann der Arbeitgeber eine steuerfreie Pauschale erstatten.</p>

<h2>Fahrtenbuch: wann sich der Aufwand lohnt</h2>
<p>Statt der Pauschale können Sie die <strong>tatsächlichen Kosten</strong> ansetzen, aufgeteilt nach dem Verhältnis privater zu gesamter Fahrleistung. Dafür ist ein ordnungsgemäßes Fahrtenbuch zwingend.</p>

<p>Das Fahrtenbuch lohnt sich, wenn:</p>
<ul>
  <li>der <strong>private Nutzungsanteil gering</strong> ist — etwa unter 20 % bei einem reinen Pendlerfahrzeug,</li>
  <li>der <strong>Listenpreis hoch, das Fahrzeug aber alt</strong> ist, sodass die tatsächlichen Kosten niedrig sind,</li>
  <li>Sie <strong>wenig fahren</strong> und die Fixkosten sich auf wenige Kilometer verteilen.</li>
</ul>

<h3>Anforderungen an ein ordnungsgemäßes Fahrtenbuch</h3>
<p>Die Finanzverwaltung ist hier kompromisslos. Erforderlich sind für jede dienstliche Fahrt:</p>
<ol>
  <li>Datum,</li>
  <li>Kilometerstand bei Beginn und Ende,</li>
  <li>Reiseziel und Reiseroute bei Umwegen,</li>
  <li>Reisezweck,</li>
  <li>aufgesuchter Geschäftspartner.</li>
</ol>
<p>Privatfahrten genügt die Angabe der gefahrenen Kilometer. Das Buch muss <strong>zeitnah, lückenlos und in geschlossener Form</strong> geführt werden. Eine Excel-Tabelle wird regelmäßig verworfen, weil sie nachträglich änderbar ist — anerkannt sind gebundene Bücher und zertifizierte elektronische Systeme mit Änderungsprotokoll.</p>

<p><strong>Ein einziges fehlerhaftes Quartal kippt das gesamte Jahr</strong> zurück auf die 1-%-Regel. Wer sich nicht sicher ist, das Fahrtenbuch durchzuhalten, fährt mit der Pauschale ruhiger.</p>

<h2>Zuzahlungen mindern den Vorteil</h2>
<p>Leisten Sie eigene Zahlungen für den Wagen, mindern diese den geldwerten Vorteil unmittelbar:</p>
<ul>
  <li><strong>Monatliche Nutzungspauschale</strong> — wird direkt vom geldwerten Vorteil abgezogen.</li>
  <li><strong>Einmalige Zuzahlung zu den Anschaffungskosten</strong> — kann im Zahlungsjahr abgezogen und ein verbleibender Betrag auf Folgejahre verteilt werden.</li>
  <li><strong>Selbst getragene Kosten</strong> wie Kraftstoff bei einer entsprechenden Vereinbarung — ebenfalls anrechenbar.</li>
</ul>
<p>Der geldwerte Vorteil kann dadurch auf null sinken, aber nicht negativ werden — ein Überhang führt nicht zu negativem Arbeitslohn.</p>

<h2>Sonderfälle</h2>
<ul>
  <li><strong>Kein Privatnutzungsverbot vereinbart?</strong> Dann unterstellt die Finanzverwaltung Privatnutzung — auch wenn Sie den Wagen tatsächlich nie privat fahren. Ein schriftliches, tatsächlich überwachtes Verbot ist die einzige verlässliche Gegenmaßnahme.</li>
  <li><strong>Mehrere Fahrzeuge im Wechsel:</strong> Angesetzt wird das Fahrzeug mit dem höchsten Listenpreis, wenn keine eindeutige Zuordnung möglich ist.</li>
  <li><strong>Poolfahrzeuge</strong> ohne feste Zuordnung: Der Vorteil wird auf die nutzungsberechtigten Arbeitnehmer aufgeteilt.</li>
  <li><strong>Familienangehörige</strong> dürfen mitfahren, ohne dass sich der Vorteil erhöht — sofern die Nutzung im Rahmen der Privatnutzung bleibt.</li>
  <li><strong>Dienstfahrrad:</strong> Wird das Rad zusätzlich zum Arbeitslohn überlassen, ist der Vorteil vollständig steuerfrei — deutlich günstiger als jeder Firmenwagen.</li>
</ul>

<h2>Lohnt sich der Firmenwagen überhaupt?</h2>
<p>Die ehrliche Rechnung stellt den Nettoaufwand den Kosten eines privaten Fahrzeugs gegenüber. Zum Firmenwagen gehören in der Regel Versicherung, Steuer, Wartung, Reifen und häufig auch der Kraftstoff — Posten, die beim Privatwagen zusätzlich anfallen.</p>

<p>Grobe Orientierung: Bei einem Verbrenner mit 45.000 € Listenpreis und 20 km Arbeitsweg zahlen Sie bei 4.000 € Gehalt rund ${eur0(VERBRENNER)} netto im Monat und bekommen dafür ein Fahrzeug inklusive aller laufenden Kosten. Ein vergleichbarer Privatwagen kostet mit Abschreibung, Versicherung, Steuer und Wartung deutlich mehr. Bei einem E-Auto verschiebt sich das Verhältnis noch einmal klar zugunsten des Firmenwagens.</p>

<p>Kritisch wird es bei sehr geringer Privatnutzung, sehr hohem Listenpreis oder wenn stattdessen eine Gehaltserhöhung möglich wäre — dann lohnt der direkte Vergleich mit dem <a href="/gehaltserhoehung-rechner">Gehaltserhöhungs-Rechner</a>.</p>
`,
  faqs: [
    {
      question: "Wie wird der geldwerte Vorteil beim Firmenwagen berechnet?",
      answer:
        "Pauschal mit 1 % des inländischen Bruttolistenpreises pro Monat für die Privatnutzung, zuzüglich 0,03 % des Listenpreises je Entfernungskilometer für Fahrten zwischen Wohnung und Arbeitsstätte. Maßgeblich ist der Listenpreis bei Erstzulassung inklusive Sonderausstattung, nicht der tatsächlich gezahlte Kaufpreis.",
    },
    {
      question: "Wie hoch ist der geldwerte Vorteil bei einem Elektroauto?",
      answer:
        "Bei reinen Elektrofahrzeugen mit einem Bruttolistenpreis bis 100.000 € nur 0,25 % statt 1 %. Über 100.000 € sowie bei Plug-in-Hybriden sind es 0,5 %. Entsprechend sinkt auch der Arbeitsweg-Zuschlag auf 0,0075 % beziehungsweise 0,015 % je Kilometer.",
    },
    {
      question: "Was kostet mich ein Firmenwagen netto?",
      answer:
        `Bei 45.000 € Listenpreis und 20 km Arbeitsweg beträgt der geldwerte Vorteil 720 € im Monat. Bei 4.000 € Gehalt in Steuerklasse I kostet das ${eur0(VERBRENNER)} netto im Monat, als E-Auto nur ${eur0(E_AUTO)}.`,
    },
    {
      question: "Wann lohnt sich ein Fahrtenbuch statt der 1-%-Regel?",
      answer:
        "Wenn der private Nutzungsanteil gering ist, das Fahrzeug einen hohen Listenpreis, aber niedrige tatsächliche Kosten hat, oder Sie wenig fahren. Das Fahrtenbuch muss zeitnah, lückenlos und in geschlossener, nicht nachträglich änderbarer Form geführt werden — sonst greift rückwirkend wieder die Pauschale.",
    },
    {
      question: "Zählt beim geldwerten Vorteil der Kaufpreis oder der Listenpreis?",
      answer:
        "Ausschließlich der inländische Bruttolistenpreis zum Zeitpunkt der Erstzulassung, inklusive Sonderausstattung und Umsatzsteuer. Rabatte, Leasingkonditionen und der Gebrauchtwagenwert bleiben unberücksichtigt — auch ein zehn Jahre altes Fahrzeug wird nach seinem damaligen Neupreis bewertet.",
    },
    {
      question: "Kann ich die Fahrten zur Arbeit trotz Firmenwagen absetzen?",
      answer:
        "Ja. Die Entfernungspauschale von 0,38 € je Kilometer steht Ihnen zu, obwohl die Fahrten über die 0,03-%-Regel bereits als geldwerter Vorteil versteuert werden. Bei 20 km und 220 Arbeitstagen sind das 1.672 € Werbungskosten im Jahr.",
    },
  ],
  relatedCalculators: [
    "/firmenwagenrechner",
    "/gehaltserhoehung-rechner",
    "/pendlerpauschale-rechner",
    "/",
  ],
  sources: [
    { label: "§ 8 Abs. 2 EStG — Bewertung von Sachbezügen", url: "https://www.gesetze-im-internet.de/estg/__8.html" },
    { label: "§ 6 Abs. 1 Nr. 4 EStG — Private Nutzung von Kfz", url: "https://www.gesetze-im-internet.de/estg/__6.html" },
    { label: "§ 9 EStG — Entfernungspauschale", url: "https://www.gesetze-im-internet.de/estg/__9.html" },
  ],
};
