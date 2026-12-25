import type { BlogPost } from "@/lib/blog";
import { eur0, wertePlus } from "@/lib/ratgeberWerte";

/** Steuern und Sozialabgaben auf 40 € Zuschuss bei 3.500 € brutto (Steuerklasse I, ab Januar 2027). */
const ABZUG = 40 - wertePlus(3500, 40);

export const post: BlogPost = {
  slug: "vermoegenswirksame-leistungen",
  headline: "Vermögenswirksame Leistungen 2027: Bis zu 40 € vom Chef – lohnt sich das?",
  metaTitle: "Vermögenswirksame Leistungen 2027: Höhe & Sparzulage",
  metaDescription:
    "VL 2027: bis zu 40 € im Monat vom Arbeitgeber plus bis zu 123 € Sparzulage im Jahr. Einkommensgrenzen, Anlageformen und wann sich VL wirklich lohnen.",
  excerpt:
    "Viele Arbeitnehmer haben Anspruch auf bis zu 40 € vermögenswirksame Leistungen im Monat — und rufen sie nie ab. Was VL sind, welche Förderung der Staat draufsattelt und welche Anlageform am meisten bringt.",
  focusKeyword: "vermögenswirksame leistungen 2027",
  secondaryKeywords: [
    "wie hoch vermögenswirksame leistungen",
    "lohnt sich vermögenswirksame leistungen",
    "arbeitnehmersparzulage 2027",
    "vl einkommensgrenze",
    "was sind vermögenswirksame leistungen",
    "vl sparen anlage",
  ],
  category: "Rente & Vorsorge",
  tags: ["Vermögenswirksame Leistungen", "Arbeitnehmersparzulage", "Sparen", "Arbeitgeberleistung", "Altersvorsorge"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Vermögenswirksame Leistungen sind ein Zuschuss des Arbeitgebers von in der Regel 6 bis 40 € im Monat, der direkt in einen Sparvertrag fließt. Zusätzlich zahlt der Staat die Arbeitnehmersparzulage: 20 % auf bis zu 400 € jährlich beim Fondssparen und 9 % auf bis zu 470 € beim Bausparen — maximal 123 € im Jahr für Alleinstehende. Die Einkommensgrenze liegt 2027 wie 2026 bei 40.000 € zu versteuerndem Einkommen (80.000 € bei Zusammenveranlagung).",
  keyFacts: [
    { label: "Arbeitgeberzuschuss", value: "meist 6 – 40 € / Monat" },
    { label: "Sparzulage Fondssparen", value: "20 % auf max. 400 € = 80 €" },
    { label: "Sparzulage Bausparen", value: "9 % auf max. 470 € = 42,30 €" },
    { label: "Maximale Zulage", value: "123 € (Single) · 246 € (Paar)" },
    { label: "Einkommensgrenze", value: "40.000 € / 80.000 € zvE" },
    { label: "Vertragslaufzeit", value: "6 Jahre sparen + 1 Ruhejahr" },
  ],
  content: `
<p>Vermögenswirksame Leistungen sind die vermutlich am häufigsten liegen gelassene Arbeitgeberleistung in Deutschland. Der Anspruch steht im Tarifvertrag oder Arbeitsvertrag — abgerufen wird er nur, wenn der Arbeitnehmer selbst einen Vertrag abschließt und die Daten weitergibt. Wer das nicht tut, bekommt schlicht nichts.</p>

<h2>Was sind vermögenswirksame Leistungen?</h2>
<p>VL sind ein zweckgebundener Zuschuss: Der Arbeitgeber überweist einen festen Monatsbetrag <strong>nicht auf Ihr Gehaltskonto, sondern direkt in einen Sparvertrag</strong>. Sie können das Geld während der Laufzeit nicht abheben.</p>

<p>Die Höhe richtet sich nach Tarifvertrag, Betriebsvereinbarung oder Arbeitsvertrag. Übliche Werte:</p>

<table>
  <thead>
    <tr><th>Branche / Regelung</th><th>typischer VL-Betrag</th></tr>
  </thead>
  <tbody>
    <tr><td>Metall- und Elektroindustrie</td><td>bis 40 € / Monat</td></tr>
    <tr><td>Öffentlicher Dienst (TVöD)</td><td>6,65 € / Monat</td></tr>
    <tr><td>Bauhauptgewerbe</td><td>bis 40 € / Monat</td></tr>
    <tr><td>ohne Tarifbindung</td><td>0 – 40 €, frei vereinbar</td></tr>
  </tbody>
</table>

<p>Der gesetzliche Höchstbetrag für die staatliche Förderung liegt bei <strong>40 € im Monat</strong> (480 € im Jahr). Zahlt Ihr Arbeitgeber weniger, können Sie die Differenz aus dem eigenen Netto aufstocken — die Sparzulage bemisst sich am eingezahlten Gesamtbetrag, nicht nur am Arbeitgeberanteil.</p>

<h2>Die Arbeitnehmersparzulage: was der Staat draufzahlt</h2>
<p>Neben dem Arbeitgeberzuschuss fördert der Staat das Sparen — allerdings nur bei bestimmten Anlageformen und unterhalb von Einkommensgrenzen.</p>

<table>
  <thead>
    <tr><th>Anlageform</th><th>Fördersatz</th><th>geförderter Höchstbetrag</th><th>maximale Zulage / Jahr</th></tr>
  </thead>
  <tbody>
    <tr><td>Beteiligungssparen (Aktienfonds, Belegschaftsaktien)</td><td>20 %</td><td>400 €</td><td>80 €</td></tr>
    <tr><td>Bausparen / Baufinanzierung</td><td>9 %</td><td>470 €</td><td>42,30 €</td></tr>
    <tr><td><strong>beides kombiniert</strong></td><td>—</td><td>870 €</td><td><strong>123 € (gerundet)</strong></td></tr>
  </tbody>
</table>

<p>Beide Töpfe lassen sich kombinieren: Wer 400 € in einen Fondssparplan und 470 € in einen Bausparvertrag einzahlt, bekommt beide Zulagen. Bei Ehepaaren, die beide berufstätig sind, verdoppelt sich das auf bis zu <strong>246 € im Jahr</strong>.</p>

<h3>Einkommensgrenzen 2026 und 2027</h3>
<p>Die Sparzulage gibt es nur unterhalb dieser Grenzen — maßgeblich ist das <strong>zu versteuernde Einkommen</strong>, nicht das Bruttogehalt:</p>

<table>
  <thead>
    <tr><th>Veranlagung</th><th>Einkommensgrenze (zvE)</th></tr>
  </thead>
  <tbody>
    <tr><td>Einzelveranlagung</td><td>40.000 €</td></tr>
    <tr><td>Zusammenveranlagung</td><td>80.000 €</td></tr>
  </tbody>
</table>

<p>Die Grenze wurde 2024 deutlich angehoben — vorher lag sie bei 20.000 € bzw. 40.000 € und schloss die meisten Vollzeitbeschäftigten aus. Seither profitieren deutlich mehr Arbeitnehmer.</p>

<p><strong>Wichtig:</strong> Das zu versteuernde Einkommen liegt erheblich unter dem Bruttogehalt. Nach Abzug von Sozialversicherungsbeiträgen, Werbungskosten und Sonderausgaben entspricht ein zvE von 40.000 € bei Alleinstehenden ungefähr 51.500 € brutto im Jahr. Wer hohe Werbungskosten hat, darf noch mehr verdienen. Ihren genauen Wert finden Sie im Steuerbescheid oder ermitteln ihn mit dem <a href="/einkommensteuer-rechner">Einkommensteuer-Rechner</a>.</p>

<h2>Welche Anlageform lohnt sich?</h2>

<h3>Aktienfonds-Sparplan — meist die beste Wahl</h3>
<p>Mit 20 % Fördersatz ist das Beteiligungssparen deutlich attraktiver als Bausparen. Rechnung für einen typischen Fall über die siebenjährige Bindung:</p>
<ul>
  <li>Arbeitgeber zahlt 40 € × 12 × 6 Jahre = <strong>2.880 €</strong></li>
  <li>Sparzulage 80 € × 6 Jahre = <strong>480 €</strong> (bei 400 € geförderter Einzahlung pro Jahr)</li>
  <li>Eigener Aufwand: <strong>0 €</strong></li>
</ul>
<p>Selbst ohne jede Wertentwicklung stehen nach sechs Jahren rund 3.360 € auf dem Konto, die vollständig aus Fremdmitteln stammen. Kommt eine durchschnittliche Fondsrendite hinzu, liegt der Endwert deutlich höher. Das Kursrisiko besteht, ist über sechs bis sieben Jahre aber vertretbar — und Sie riskieren kein eigenes Geld.</p>

<h3>Bausparvertrag</h3>
<p>Sinnvoll, wenn ohnehin eine Immobilienfinanzierung geplant ist. Der Fördersatz von 9 % ist niedriger, dafür entfällt das Kursrisiko und Sie sichern sich Darlehenszinsen. Zusätzlich kann die Wohnungsbauprämie greifen.</p>

<h3>Banksparplan</h3>
<p>Sicher, aber <strong>nicht durch die Arbeitnehmersparzulage gefördert</strong>. Nur sinnvoll, wenn Sie über der Einkommensgrenze liegen und maximale Sicherheit wollen — dann ist der Arbeitgeberzuschuss allein immer noch geschenktes Geld.</p>

<h3>Tilgung eines Immobiliendarlehens</h3>
<p>VL dürfen auch direkt in die Tilgung eines Baudarlehens fließen — mit 9 % Förderung wie beim Bausparen. Für Immobilienbesitzer oft die einfachste Variante.</p>

<h2>Wie VL steuerlich behandelt werden</h2>
<p>Der Arbeitgeberzuschuss ist <strong>steuer- und sozialversicherungspflichtiger Arbeitslohn</strong>. Er erhöht also Ihr Bruttogehalt und wird ganz normal verbeitragt — netto kommt entsprechend weniger als der Bruttobetrag im Sparvertrag an, weil die Abgaben auf den VL-Betrag von Ihrem übrigen Netto abgehen.</p>

<p>Auf 40 € Zuschuss fallen bei 3.500 € brutto in Steuerklasse I rund ${eur0(ABZUG)} Steuern und Sozialabgaben an. So viel weniger landet jeden Monat auf dem Konto, während 40 € in den Sparvertrag fließen. Wie sich zusätzlicher Bruttolohn bei Ihnen auswirkt, zeigt der <a href="/gehaltserhoehung-rechner">Gehaltserhöhungs-Rechner</a>.</p>

<h2>Laufzeit und Verfügbarkeit</h2>
<p>Ein VL-Vertrag läuft nach einem festen Muster:</p>
<ol>
  <li><strong>6 Jahre Sparphase</strong> — monatliche Einzahlungen,</li>
  <li><strong>1 Ruhejahr</strong> — keine Einzahlung, Kapital bleibt gebunden,</li>
  <li>danach freie Verfügung über das Guthaben.</li>
</ol>

<p>Nach sieben Jahren können Sie das Geld entnehmen und einen neuen Vertrag beginnen. Wer den Vertrag vorzeitig auflöst, verliert die Arbeitnehmersparzulage rückwirkend — außer bei anerkannten Gründen wie längerer Arbeitslosigkeit, Erwerbsunfähigkeit, Heirat oder Aufnahme einer selbstständigen Tätigkeit.</p>

<h2>So kommen Sie an Ihre VL</h2>
<ol>
  <li><strong>Anspruch prüfen.</strong> Schauen Sie in Arbeitsvertrag, Tarifvertrag oder Betriebsvereinbarung — oder fragen Sie direkt in der Personalabteilung.</li>
  <li><strong>Vertrag abschließen.</strong> Fondssparplan, Bausparvertrag oder Banksparplan bei einem Anbieter Ihrer Wahl. Der Arbeitgeber darf Ihnen keinen bestimmten Anbieter vorschreiben.</li>
  <li><strong>Daten weitergeben.</strong> Vertragsnummer und Bankverbindung an die Personalabteilung — ab dem Folgemonat fließt der Zuschuss.</li>
  <li><strong>Sparzulage beantragen.</strong> Der Anbieter übermittelt die Daten elektronisch; Sie kreuzen die Sparzulage in der Steuererklärung an (Anlage N). Ausgezahlt wird sie gesammelt am Ende der Sparphase, nicht jährlich.</li>
</ol>

<p><strong>Rückwirkend geht nichts.</strong> Wer den Vertrag erst im Oktober abschließt, bekommt für Januar bis September nichts nachgezahlt. Je früher im Jahr, desto besser.</p>

<h2>VL oder betriebliche Altersvorsorge?</h2>
<p>Beides sind Arbeitgeberleistungen, funktionieren aber gegensätzlich:</p>

<table>
  <thead>
    <tr><th>Merkmal</th><th>Vermögenswirksame Leistungen</th><th>Betriebliche Altersvorsorge</th></tr>
  </thead>
  <tbody>
    <tr><td>Herkunft</td><td>zusätzlich zum Gehalt</td><td>meist Umwandlung aus dem Gehalt</td></tr>
    <tr><td>Steuer & SV in der Ansparphase</td><td>voll pflichtig</td><td>steuer- und beitragsfrei im Rahmen der Grenzen</td></tr>
    <tr><td>Verfügbarkeit</td><td>nach 7 Jahren</td><td>erst im Ruhestand</td></tr>
    <tr><td>Staatliche Förderung</td><td>Sparzulage bis 123 €</td><td>Steuer- und SV-Ersparnis</td></tr>
  </tbody>
</table>

<p>Sie schließen sich nicht aus — im Gegenteil. VL sind zusätzliches Geld vom Arbeitgeber, die bAV verschiebt eigenes Geld in die Zukunft. Wer beides nutzen kann, sollte VL zuerst abrufen, weil dort kein eigener Gehaltsverzicht nötig ist. Was die Entgeltumwandlung netto kostet, rechnet der <a href="/bav-rechner">bAV-Rechner</a> aus.</p>
`,
  faqs: [
    {
      question: "Wie hoch sind vermögenswirksame Leistungen 2027?",
      answer:
        "Der Arbeitgeberzuschuss liegt je nach Tarif- oder Arbeitsvertrag meist zwischen 6 und 40 € im Monat. Staatlich gefördert werden Einzahlungen bis 40 € monatlich, also 480 € im Jahr. Zahlt der Arbeitgeber weniger, können Sie aus eigenem Netto aufstocken.",
    },
    {
      question: "Wie hoch ist die Arbeitnehmersparzulage 2027?",
      answer:
        "20 % auf bis zu 400 € jährlich beim Beteiligungssparen (maximal 80 €) und 9 % auf bis zu 470 € beim Bausparen (maximal 42,30 €). Kombiniert ergibt das bis zu 123 € im Jahr für Alleinstehende und 246 € für zusammen veranlagte Paare, wenn beide berufstätig sind.",
    },
    {
      question: "Wie hoch ist die Einkommensgrenze für vermögenswirksame Leistungen?",
      answer:
        "Die Arbeitnehmersparzulage gibt es 2027 bis zu einem zu versteuernden Einkommen von 40.000 € bei Einzelveranlagung und 80.000 € bei Zusammenveranlagung. Maßgeblich ist das zu versteuernde Einkommen laut Steuerbescheid, nicht das Bruttogehalt.",
    },
    {
      question: "Lohnen sich vermögenswirksame Leistungen?",
      answer:
        `In der Regel ja. Auf 40 € Zuschuss zahlen Sie rund ${eur0(ABZUG)} Steuern und Sozialabgaben, gespart werden aber 40 €, dazu kommt die Sparzulage. In sechs Jahren sind das 2.880 € Einzahlung, ohne dass Sie selbst etwas dazulegen.`,
    },
    {
      question: "Welche Anlageform ist bei VL die beste?",
      answer:
        "Für die meisten der Aktienfonds-Sparplan: 20 % Fördersatz gegenüber 9 % beim Bausparen, und über sechs bis sieben Jahre Laufzeit ist das Kursrisiko vertretbar. Bausparen lohnt sich, wenn ohnehin eine Immobilienfinanzierung geplant ist. Banksparpläne werden gar nicht gefördert.",
    },
    {
      question: "Wann kann ich über das VL-Guthaben verfügen?",
      answer:
        "Nach sieben Jahren: sechs Jahre Sparphase plus ein Ruhejahr. Eine vorzeitige Auflösung führt zum rückwirkenden Verlust der Arbeitnehmersparzulage — außer bei anerkannten Gründen wie längerer Arbeitslosigkeit, Erwerbsunfähigkeit, Heirat oder Aufnahme einer Selbstständigkeit.",
    },
  ],
  relatedCalculators: [
    "/bav-rechner",
    "/einkommensteuer-rechner",
    "/gehaltserhoehung-rechner",
    "/riester-rechner",
  ],
  sources: [
    { label: "Fünftes Vermögensbildungsgesetz (5. VermBG)", url: "https://www.gesetze-im-internet.de/vermbg_5/" },
    { label: "§ 13 5. VermBG — Arbeitnehmersparzulage", url: "https://www.gesetze-im-internet.de/vermbg_5/__13.html" },
    {
      label: "BMF — Vermögensbildung der Arbeitnehmer",
      url: "https://www.bundesfinanzministerium.de/Web/DE/Themen/Steuern/Steuerarten/Lohnsteuer/lohnsteuer.html",
    },
  ],
};
