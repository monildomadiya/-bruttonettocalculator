import type { BlogPost } from "@/lib/blog";
import { eur0, werteNetto } from "@/lib/ratgeberWerte";

/** Was 200 € Umwandlung netto kosten (Steuerklasse I, kinderlos, ab Januar 2027). */
const aufwand200 = (b: number) => werteNetto(b).nettoMonat - werteNetto(b - 200).nettoMonat;

export const post: BlogPost = {
  slug: "betriebliche-altersvorsorge-lohnt-sich",
  headline: "Betriebliche Altersvorsorge: Lohnt sich die Entgeltumwandlung wirklich?",
  metaTitle: "bAV 2027: Lohnt sich die Entgeltumwandlung?",
  metaDescription:
    "Entgeltumwandlung spart heute Steuern und Sozialabgaben — kostet aber Rentenpunkte und wird später voll verbeitragt. Wann sich die bAV rechnet und wann nicht.",
  excerpt:
    "Die bAV wird als Selbstläufer verkauft: heute sparen, später kassieren. Die Rechnung geht nur mit Arbeitgeberzuschuss auf — ohne ihn frisst die Verbeitragung in der Auszahlungsphase den Vorteil oft komplett auf.",
  focusKeyword: "lohnt sich betriebliche altersvorsorge",
  secondaryKeywords: [
    "betriebliche altersvorsorge 2027",
    "entgeltumwandlung lohnt sich",
    "wie hoch betriebliche altersvorsorge",
    "bav auszahlung krankenversicherung",
    "doppelverbeitragung betriebsrente",
    "wann lohnt sich betriebliche altersvorsorge",
  ],
  category: "Rente & Vorsorge",
  tags: ["Betriebliche Altersvorsorge", "Entgeltumwandlung", "bAV", "Altersvorsorge", "Betriebsrente"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Bei der Entgeltumwandlung fließt ein Teil Ihres Bruttogehalts in die betriebliche Altersvorsorge, 2027 bis 708 € im Monat steuerfrei und bis 354 € auch frei von Sozialabgaben. Der Haken: Auf die spätere Betriebsrente fallen Steuern und der volle Krankenkassenbeitrag an, abzüglich eines Freibetrags von 206,50 € im Monat. Ohne den gesetzlich vorgeschriebenen Arbeitgeberzuschuss von mindestens 15 % geht die Rechnung häufig nicht auf.",
  keyFacts: [
    { label: "Steuerfrei bis", value: "708 € / Monat (2026: 676 €)" },
    { label: "Sozialabgabenfrei bis", value: "354 € / Monat (2026: 338 €)" },
    { label: "AG-Pflichtzuschuss", value: "mind. 15 % des Umwandlungsbetrags" },
    { label: "KV-Freibetrag in der Auszahlung", value: "206,50 € / Monat (2026: 197,75 €)" },
    { label: "Pflegeversicherung", value: "auf die volle Betriebsrente" },
    { label: "Rentenpunkte", value: "sinken — Brutto wird kleiner" },
  ],
  content: `
<p>Die betriebliche Altersvorsorge wird meist mit einer einzigen Zahl beworben: "Aus 100 € Aufwand werden 200 € Sparleistung." Das stimmt für die Einzahlungsphase. Die Frage ist, was in der Auszahlungsphase davon übrig bleibt — und dort sieht die Rechnung deutlich anders aus.</p>

<h2>Wie die Entgeltumwandlung funktioniert</h2>
<p>Sie verzichten auf einen Teil Ihres Bruttogehalts, der Arbeitgeber zahlt ihn in einen Versorgungsvertrag ein. Weil das Brutto sinkt, sinken auch Lohnsteuer und Sozialabgaben.</p>

<table>
  <thead>
    <tr><th>Grenze 2027</th><th>Betrag / Monat</th><th>Betrag / Jahr</th><th>2026 / Monat</th></tr>
  </thead>
  <tbody>
    <tr><td>Steuerfrei (8 %)</td><td>708 €</td><td>8.496 €</td><td>676 €</td></tr>
    <tr><td>Sozialabgabenfrei (4 %)</td><td>354 €</td><td>4.248 €</td><td>338 €</td></tr>
  </tbody>
</table>

<p>Beide Werte folgen aus der Beitragsbemessungsgrenze der Rentenversicherung von 106.200 € im Jahr 2027. Zwischen 354 € und 708 € spart der Beitrag nur noch Steuern, keine Sozialabgaben mehr.</p>

<h3>Der Arbeitgeberzuschuss ist Pflicht</h3>
<p>Seit 2022 muss der Arbeitgeber <strong>mindestens 15 % des umgewandelten Betrags</strong> zuschießen — sofern er durch die Umwandlung Sozialabgaben spart (§ 1a Abs. 1a BetrAVG). Bei 100 € Umwandlung sind das mindestens 15 € obendrauf.</p>

<p>15 % ist die Untergrenze, nicht die Norm. Der Arbeitgeber spart durch die Umwandlung selbst rund 20 % Sozialabgaben — viele Tarifverträge und Betriebsvereinbarungen sehen deshalb 20 %, 30 % oder mehr vor. <strong>Fragen Sie nach dem tatsächlichen Zuschuss, bevor Sie unterschreiben.</strong> Er ist der wichtigste Hebel der gesamten Rechnung.</p>

<h2>Was die Umwandlung heute kostet</h2>
<p>Wer 200 € im Monat umwandelt, hat bei 3.000 € brutto ${eur0(aufwand200(3000))} weniger netto, bei 5.000 € brutto ${eur0(aufwand200(5000))} (Steuerklasse I). Den Rest sparen Sie an Steuern und Sozialabgaben. Zusammen mit 15 % Arbeitgeberzuschuss fließen 230 € in den Vertrag. Den exakten Wert für Ihr Gehalt rechnet der <a href="/bav-rechner">bAV-Rechner</a> aus.</p>

<p>So weit die Werbebotschaft. Jetzt die Kehrseite.</p>

<h2>Der Preis, über den selten gesprochen wird</h2>

<h3>1. Volle Verbeitragung in der Auszahlungsphase</h3>
<p>Das ist der größte Posten. Auf die spätere Betriebsrente zahlen Sie als gesetzlich Versicherter den <strong>vollen Krankenkassenbeitrag allein</strong>, im Durchschnitt 17,5 % statt 8,75 % wie beim Gehalt. Dazu kommt die Pflegeversicherung mit 3,6 %, für Kinderlose ab 2027 mit 4,5 % (2026: 4,2 %).</p>

<p>Seit 2020 gibt es dafür einen <strong>Freibetrag, 2027 sind es 206,50 € im Monat</strong> (2026: 197,75 €). Nur der Teil der Betriebsrente darüber wird mit dem KV-Beitrag belegt. Wichtig: <strong>Der Freibetrag gilt nur für die Krankenversicherung.</strong> In der Pflegeversicherung gilt derselbe Betrag nur als Freigrenze: Liegt die Betriebsrente darüber, wird der Beitrag auf die ganze Betriebsrente fällig.</p>

<p>Das Ganze wird "Doppelverbeitragung" genannt, weil auf Beiträge zwischen 354 € und 708 € schon beim Einzahlen Sozialabgaben anfallen und auf die Auszahlung trotzdem noch einmal Beiträge erhoben werden.</p>

<h3>2. Volle Besteuerung der Rente</h3>
<p>Was in der Ansparphase steuerfrei blieb, ist in der Auszahlung voll steuerpflichtig — nachgelagerte Besteuerung. Das ist nur dann ein Vorteil, wenn Ihr Steuersatz im Ruhestand niedriger ist als heute. Bei guter gesetzlicher Rente plus Betriebsrente plus eventuell Mieteinnahmen ist das keineswegs sicher. Wie hoch die Steuer auf Renteneinkünfte ausfällt, zeigt der Beitrag zur <a href="/blog/rente-netto-berechnen">Nettorente</a>.</p>

<h3>3. Weniger gesetzliche Rente</h3>
<p>Weil das beitragspflichtige Brutto sinkt, sammeln Sie weniger Entgeltpunkte. Bei 200 € Umwandlung über 30 Jahre summiert sich das auf einen spürbaren Betrag — er fehlt lebenslang. Der <a href="/rentenpunkte-rechner">Rentenpunkte-Rechner</a> zeigt, was ein bestimmtes Bruttoentgelt an Punkten bringt.</p>

<h3>4. Kleinere Lohnersatzleistungen</h3>
<p>Elterngeld, Arbeitslosengeld, Krankengeld und Kurzarbeitergeld bemessen sich am Brutto- bzw. Nettoentgelt. Ein durch Umwandlung gesenktes Brutto senkt auch diese Leistungen. Wer eine Elternzeit oder einen Jobwechsel plant, sollte die Umwandlung für diese Zeit aussetzen.</p>

<h2>Wann sich die bAV lohnt — und wann nicht</h2>

<table>
  <thead>
    <tr><th>Spricht dafür</th><th>Spricht dagegen</th></tr>
  </thead>
  <tbody>
    <tr><td>Arbeitgeberzuschuss deutlich über 15 %</td><td>Nur der gesetzliche Mindestzuschuss</td></tr>
    <tr><td>Hoher Grenzsteuersatz heute, absehbar niedriger im Alter</td><td>Voraussichtlich ähnlich hohes Einkommen im Ruhestand</td></tr>
    <tr><td>Umwandlung bis 354 € (volle Ersparnis)</td><td>Umwandlung zwischen 354 € und 708 €</td></tr>
    <tr><td>Guter, kostengünstiger Vertrag über den Arbeitgeber</td><td>Alter Vertrag mit hohen Abschlusskosten</td></tr>
    <tr><td>Sicherer Arbeitgeber, langfristige Beschäftigung</td><td>Häufige Jobwechsel absehbar</td></tr>
    <tr><td>Privat krankenversichert im Ruhestand</td><td>Gesetzlich versichert — volle KV-Beiträge auf die Rente</td></tr>
  </tbody>
</table>

<p><strong>Die klarste Regel:</strong> Ohne einen Zuschuss deutlich über dem Minimum ist die bAV für gesetzlich Versicherte oft kein guter Deal. Mit 30 % oder mehr Zuschuss wird sie schwer zu schlagen — dieser Zuschuss ist geschenktes Geld, das keine private Anlage nachbildet.</p>

<h2>Was beim Jobwechsel passiert</h2>
<ul>
  <li><strong>Unverfallbarkeit:</strong> Arbeitgeberfinanzierte Zusagen sind nach drei Jahren und ab dem 21. Lebensjahr unverfallbar. Selbst finanzierte Beiträge aus Entgeltumwandlung sind es <strong>sofort</strong>.</li>
  <li><strong>Mitnahme:</strong> Innerhalb von zwölf Monaten nach dem Wechsel können Sie das Kapital auf den neuen Arbeitgeber übertragen — Anspruch besteht bei Direktversicherung, Pensionskasse und Pensionsfonds.</li>
  <li><strong>Beitragsfrei stellen:</strong> Der Vertrag ruht, das Kapital bleibt. Bei Verträgen mit hohen laufenden Kosten ist das oft die schlechtere Variante.</li>
  <li><strong>Privat weiterzahlen:</strong> Möglich, aber dann ohne Steuer- und SV-Vorteil und ohne Arbeitgeberzuschuss — dann meist besser ein eigener, günstigerer Vertrag.</li>
</ul>

<h2>Kapital oder Rente?</h2>
<p>Viele Verträge erlauben ein Wahlrecht bei Renteneintritt. Beide Wege haben Nachteile:</p>

<ul>
  <li><strong>Monatliche Rente:</strong> Der Freibetrag von 206,50 € gilt jeden Monat. Eine kleine Betriebsrente bleibt damit ganz oder fast ganz beitragsfrei.</li>
  <li><strong>Kapitalauszahlung:</strong> Der Betrag wird für die Beitragsberechnung auf zehn Jahre (120 Monate) verteilt. Der Freibetrag wirkt dabei ebenfalls monatlich — steuerlich schlägt die Einmalzahlung aber in einem Jahr zu und trifft dort den höchsten Grenzsteuersatz.</li>
</ul>

<p>Bei kleineren Beträgen ist die monatliche Rente meist günstiger. Bei größeren lohnt eine konkrete Vergleichsrechnung, gegebenenfalls mit steuerlicher Beratung — die Beträge rechtfertigen den Aufwand.</p>

<h2>Was Sie prüfen sollten, bevor Sie unterschreiben</h2>
<ol>
  <li><strong>Wie hoch ist der Arbeitgeberzuschuss wirklich?</strong> 15 % ist das Minimum, nicht der Standard. Diese eine Zahl entscheidet fast alles.</li>
  <li><strong>Bleiben Sie unter 354 € im Monat?</strong> Darüber sparen Sie nur noch Steuern, keine Sozialabgaben.</li>
  <li><strong>Welche Kosten hat der Vertrag?</strong> Abschluss- und Verwaltungskosten fressen bei schlechten Tarifen den Steuervorteil auf.</li>
  <li><strong>Wie ist Ihre Krankenversicherung im Alter?</strong> Gesetzlich Versicherte zahlen den vollen Beitrag auf die Betriebsrente; privat Versicherte nicht.</li>
  <li><strong>Steht eine Elternzeit oder ein Wechsel an?</strong> Dann Umwandlung für diesen Zeitraum aussetzen.</li>
</ol>
`,
  faqs: [
    {
      question: "Lohnt sich die betriebliche Altersvorsorge?",
      answer:
        "Das hängt fast vollständig am Arbeitgeberzuschuss. Mit dem gesetzlichen Minimum von 15 % ist die Rechnung für gesetzlich Versicherte oft knapp, weil die spätere Betriebsrente voll versteuert und mit dem vollen Krankenkassenbeitrag belegt wird. Bei 30 % Zuschuss oder mehr ist sie kaum zu schlagen.",
    },
    {
      question: "Wie viel kann ich 2027 steuerfrei in die bAV einzahlen?",
      answer:
        "2027 bis zu 708 € im Monat steuerfrei (8 % der Beitragsbemessungsgrenze der Rentenversicherung), davon 354 € auch ohne Sozialabgaben (4 %). 2026 waren es 676 € und 338 €.",
    },
    {
      question: "Wie hoch ist der Freibetrag bei der Auszahlung der Betriebsrente?",
      answer:
        "2027 bleiben 206,50 € der monatlichen Betriebsrente frei vom Krankenkassenbeitrag (2026: 197,75 €), nur auf den Teil darüber wird er fällig. In der Pflegeversicherung ist derselbe Betrag eine Freigrenze: Liegt die Betriebsrente darüber, zählt sie ganz.",
    },
    {
      question: "Was ist die Doppelverbeitragung bei der bAV?",
      answer:
        "Auf Umwandlungsbeträge zwischen 354 € und 708 € im Monat fallen schon beim Einzahlen Sozialabgaben an, auf die spätere Betriebsrente dann noch einmal Krankenkassenbeiträge. Der Freibetrag von 206,50 € mildert das nur.",
    },
    {
      question: "Senkt die Entgeltumwandlung meine gesetzliche Rente?",
      answer:
        "Ja. Da das beitragspflichtige Bruttoentgelt sinkt, sammeln Sie weniger Entgeltpunkte. Über eine lange Ansparzeit summiert sich das zu einem spürbaren, lebenslangen Abschlag bei der gesetzlichen Rente — das muss die Betriebsrente erst wieder ausgleichen.",
    },
    {
      question: "Muss mein Arbeitgeber etwas dazuzahlen?",
      answer:
        "Ja, seit 2022 mindestens 15 % des umgewandelten Betrags, sofern er durch die Umwandlung Sozialabgaben spart (§ 1a Abs. 1a BetrAVG). Da er selbst rund 20 % spart, sehen viele Tarifverträge deutlich mehr vor — fragen Sie nach dem konkreten Prozentsatz.",
    },
  ],
  relatedCalculators: [
    "/bav-rechner",
    "/rentenpunkte-rechner",
    "/rentenrechner",
    "/gehaltserhoehung-rechner",
  ],
  sources: [
    { label: "§ 1a BetrAVG — Anspruch auf Entgeltumwandlung", url: "https://www.gesetze-im-internet.de/betravg/__1a.html" },
    { label: "§ 3 Nr. 63 EStG — Steuerfreiheit der Beiträge", url: "https://www.gesetze-im-internet.de/estg/__3.html" },
    { label: "§ 226 SGB V — Beitragspflichtige Einnahmen bei Versorgungsbezügen", url: "https://www.gesetze-im-internet.de/sgb_5/__226.html" },
  ],
};
