import type { BlogPost } from "@/lib/blog";
import { PFLEGE_2027_STATUS } from "@/lib/config2027";

export const post: BlogPost = {
  slug: "rente-netto-berechnen",
  headline: "Wie viel Rente netto bleibt: Abzüge 2027 im Überblick",
  metaTitle: "Rente netto 2027: Wie viel bleibt von der Bruttorente?",
  metaDescription:
    "Von 2.000 € Bruttorente bleiben rund 1.681 € netto. Kranken- und Pflegeversicherung 2027, Zuschlag für Kinderlose, Besteuerungsanteil und Steuer. Mit Tabelle.",
  excerpt:
    "Auch von der Rente gehen Abzüge ab: 8,75 % Krankenversicherung, 3,6 % Pflegeversicherung (kinderlos ab Januar 2027 4,5 %) und ab rund 1.455 € Bruttorente auch Einkommensteuer. Was bei welcher Rentenhöhe übrig bleibt.",
  focusKeyword: "wie viel rente netto",
  secondaryKeywords: [
    "rente netto bei 2000 brutto",
    "rente brutto netto",
    "rentenabzüge 2027",
    "rente netto 2027",
    "wie viel rente bleibt netto",
    "rente netto berechnen",
    "ab wann zahlen rentner steuern",
  ],
  category: "Rente & Vorsorge",
  tags: ["Rente", "Nettorente", "Krankenversicherung", "Rentenbesteuerung", "Ruhestand"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Von der Bruttorente gehen rund 8,75 % Krankenversicherung (7,3 % plus halber Zusatzbeitrag) und 3,6 % Pflegeversicherung ab. Kinderlose zahlen ab Januar 2027 4,5 % statt 4,2 % für die Pflege. Bei 2.000 € Bruttorente bleiben nach Sozialabgaben und Steuer rund 1.681 € netto, also etwa 84 %. Steuern fallen bei Rentenbeginn 2026 ab rund 1.455 € Bruttorente im Monat an.",
  keyFacts: [
    { label: "Krankenversicherung (Rentner)", value: "7,3 % + halber Zusatzbeitrag ≈ 8,75 %" },
    { label: "Pflegeversicherung", value: "3,6 % (kinderlos 2027: 4,5 %, 2026: 4,2 %)" },
    { label: "Rentenversicherung", value: "entfällt" },
    { label: "Arbeitslosenversicherung", value: "entfällt" },
    { label: "Besteuerungsanteil", value: "Rentenbeginn 2027: 84,5 %, 2026: 84 %" },
    { label: "Steuer ab ca.", value: "1.455 € Bruttorente im Monat" },
  ],
  content: `
<p>Die Rentenmitteilung nennt einen Bruttobetrag, überwiesen wird deutlich weniger. Renten- und Arbeitslosenversicherung zahlen Rentner nicht mehr, wohl aber Kranken- und Pflegeversicherung und ab einer gewissen Höhe Einkommensteuer.</p>

<h2>Nettorente nach Rentenhöhe 2027</h2>
<p>Die Tabelle gilt für pflichtversicherte Rentner in der Krankenversicherung der Rentner (KVdR), mit Kindern, Rentenbeginn 2026 und ohne weitere Einkünfte. Die Beitragssätze sind 2027 dieselben wie 2026. Neu wäre nur die Steuer: Beschließt der Bundestag die Steuerreform, gilt die letzte Spalte.</p>

<table>
  <thead>
    <tr><th>Bruttorente / Monat</th><th>KV + PV</th><th>Steuer / Monat</th><th>Netto / Monat</th><th>Netto-Quote</th><th>Netto mit Steuerreform (Entwurf)</th></tr>
  </thead>
  <tbody>
    <tr><td>1.200 €</td><td>148,20 €</td><td>0,00 €</td><td>1.051,80 €</td><td>87,6 %</td><td>1.051,80 €</td></tr>
    <tr><td>1.500 €</td><td>185,25 €</td><td>4,92 €</td><td>1.309,83 €</td><td>87,3 %</td><td>1.312,44 €</td></tr>
    <tr><td>1.800 €</td><td>222,30 €</td><td>41,70 €</td><td>1.536,00 €</td><td>85,3 %</td><td>1.539,23 €</td></tr>
    <tr><td>2.000 €</td><td>247,00 €</td><td>71,86 €</td><td>1.681,14 €</td><td>84,1 %</td><td>1.684,54 €</td></tr>
    <tr><td>2.500 €</td><td>308,75 €</td><td>159,14 €</td><td>2.032,11 €</td><td>81,3 %</td><td>2.035,56 €</td></tr>
    <tr><td>3.000 €</td><td>370,50 €</td><td>252,09 €</td><td>2.377,41 €</td><td>79,2 %</td><td>2.380,95 €</td></tr>
  </tbody>
</table>

<p>Zum Vergleich: Ein kinderloser Angestellter mit 3.000 € Brutto behält ab Januar 2027 rund 68 % netto. Rentner stehen prozentual besser da, weil Renten- und Arbeitslosenversicherung entfallen, zusammen 10,6 Prozentpunkte. Ihre eigene Rente rechnen Sie mit dem <a href="/rente-brutto-netto-rechner">Rente-Brutto-Netto-Rechner</a> durch, die erwartete Bruttorente mit dem <a href="/rentenrechner">Rentenrechner</a>.</p>

<h2>Abzug 1: Krankenversicherung der Rentner</h2>
<p>Pflichtversicherte Rentner zahlen den halben allgemeinen Beitragssatz von <strong>7,3 %</strong> plus die Hälfte des Zusatzbeitrags ihrer Kasse. Beim durchschnittlichen Zusatzbeitrag von 2,9 % (2026 und 2027) sind das 1,45 %, zusammen <strong>8,75 %</strong>. Die andere Hälfte trägt die Deutsche Rentenversicherung.</p>

<p>Ändert Ihre Kasse den Zusatzbeitrag zum 1. Januar 2027, wirkt sich das auf die gesetzliche Rente erst ab dem <strong>1. März 2027</strong> aus. So steht es in § 247 SGB V.</p>

<p>Wichtig ist die Unterscheidung:</p>
<ul>
  <li><strong>KVdR (pflichtversichert):</strong> Sie zahlen nur auf die gesetzliche Rente Beiträge; Betriebsrenten werden gesondert erfasst. Voraussetzung ist die 9/10-Regelung — in der zweiten Hälfte des Erwerbslebens müssen Sie zu 90 % gesetzlich versichert gewesen sein.</li>
  <li><strong>Freiwillig versichert:</strong> Wer die 9/10-Regelung nicht erfüllt, zahlt Beiträge auf <em>alle</em> Einkünfte — auch Mieten, Kapitalerträge und Betriebsrenten. Das kann den Abzug erheblich erhöhen.</li>
  <li><strong>Privat versichert:</strong> Den PKV-Beitrag zahlen Sie selbst. Die Rentenversicherung gibt auf Antrag einen Zuschuss in Höhe des halben allgemeinen Beitragssatzes plus des halben durchschnittlichen Zusatzbeitrags, 2027 also 8,75 % der Rente, höchstens aber die Hälfte des tatsächlichen Beitrags (§ 106 SGB VI).</li>
</ul>

<p>Der Zusatzbeitrag unterscheidet sich 2027 deutlich zwischen den Kassen: Frei wählbare Kassen verlangen zwischen 2,48 und 4,30 %. Bei 2.000 € Rente sind das bis zu 18 € im Monat. Alle Sätze stehen in der <a href="/zusatzbeitrag-2027">Übersicht zum Zusatzbeitrag 2027</a>.</p>

<h2>Abzug 2: Pflegeversicherung</h2>
<p>Die Pflegeversicherung tragen Rentner <strong>vollständig allein</strong>, die Rentenversicherung zahlt nichts dazu. Für Kinderlose steigt der Beitrag zum 1. Januar 2027:</p>

<table>
  <thead>
    <tr><th>Situation</th><th>2026</th><th>ab Januar 2027</th></tr>
  </thead>
  <tbody>
    <tr><td>mit Kindern</td><td>3,6 %</td><td>3,6 %</td></tr>
    <tr><td>kinderlos</td><td>4,2 %</td><td>4,5 %</td></tr>
  </tbody>
</table>

<p>Der Kinderlosenzuschlag gilt auch im Ruhestand und steigt von 0,6 auf 0,9 Prozentpunkte. Der Bundesrat hat die Pflegereform am 18. Dezember 2026 gebilligt. Bei 1.500 € Rente kostet das 4,50 € im Monat oder 54 € im Jahr mehr. Ausgenommen sind Rentner, die vor 1940 geboren sind.</p>

<p>Wer Kinder hat oder hatte, zahlt den Zuschlag nicht, auch wenn die Kinder längst erwachsen sind. Dafür muss die Elterneigenschaft bekannt sein. Steht auf Ihrem Rentenbescheid der höhere Satz, obwohl Sie Kinder haben, reichen Sie der Rentenversicherung oder der Krankenkasse eine Geburtsurkunde nach.</p>

<h2>Abzug 3: Einkommensteuer</h2>
<p>Seit dem Alterseinkünftegesetz wird ein steigender Anteil der Rente besteuert. Entscheidend ist das <strong>Jahr des Rentenbeginns</strong>, nicht das laufende Jahr:</p>

<table>
  <thead>
    <tr><th>Rentenbeginn</th><th>steuerpflichtiger Anteil</th><th>Rentenfreibetrag</th></tr>
  </thead>
  <tbody>
    <tr><td>2020</td><td>80 %</td><td>20 %</td></tr>
    <tr><td>2023</td><td>82,5 %</td><td>17,5 %</td></tr>
    <tr><td>2026</td><td>84 %</td><td>16 %</td></tr>
    <tr><td>2027</td><td>84,5 %</td><td>15,5 %</td></tr>
    <tr><td>2030</td><td>86 %</td><td>14 %</td></tr>
    <tr><td>ab 2058</td><td>100 %</td><td>0 %</td></tr>
  </tbody>
</table>

<p>Der <strong>Rentenfreibetrag wird im Jahr nach dem Rentenbeginn in Euro festgeschrieben und bleibt lebenslang konstant</strong>. Wer 2026 mit 2.000 € Monatsrente startet, hat dauerhaft einen Freibetrag von 16 % aus 24.000 € = 3.840 €. Jede spätere Rentenerhöhung ist damit voll steuerpflichtig. Deshalb zahlen viele Rentner erst nach einigen Rentenerhöhungen Steuern, ohne dass sich am Gesetz etwas ändert.</p>

<h3>Ab wann zahlen Rentner Steuern?</h3>
<p>Bei einem Rentenbeginn 2026 fällt ab rund <strong>1.455 € Bruttorente im Monat</strong> Steuer an, das sind etwa 17.460 € im Jahr. Darunter bleibt nach Abzug von Rentenfreibetrag, Werbungskosten-Pauschbetrag (102 €), abziehbaren Kranken- und Pflegeversicherungsbeiträgen und Sonderausgabenpauschale nichts über dem Grundfreibetrag von 12.348 € übrig. Mit der geplanten Steuerreform stiege der Grundfreibetrag 2027 auf 12.564 €. Die Grenze läge dann bei rund 1.480 €, für Neurentner 2027 bei rund 1.470 €.</p>

<p>Die Schwelle verschiebt sich nach unten, wenn weitere Einkünfte hinzukommen: Betriebsrente, Riester-Auszahlung, Mieteinnahmen, Kapitalerträge oder eine Rente des Ehepartners bei Zusammenveranlagung.</p>

<h2>Was nicht abgezogen wird</h2>
<p>Zur Klarstellung, weil oft gefragt:</p>
<ul>
  <li><strong>Rentenversicherung:</strong> entfällt vollständig.</li>
  <li><strong>Arbeitslosenversicherung:</strong> entfällt vollständig.</li>
  <li><strong>Solidaritätszuschlag:</strong> praktisch nie, weil die Freigrenze von 20.350 € Jahressteuer bei üblichen Renten nicht erreicht wird.</li>
  <li><strong>Kirchensteuer:</strong> nur bei Kirchenmitgliedschaft und nur, wenn überhaupt Einkommensteuer anfällt. Sie wird nicht von der Rente einbehalten, sondern über die Steuererklärung festgesetzt.</li>
</ul>

<h2>Muss ich als Rentner eine Steuererklärung abgeben?</h2>
<p>Ja, wenn der steuerpflichtige Teil aller Einkünfte den Grundfreibetrag von 12.348 € (2026) übersteigt. Kranken- und Pflegebeiträge zählen dabei noch nicht mit. Bei Rentenbeginn 2026 ist die Erklärung deshalb schon ab rund 1.235 € Bruttorente im Monat Pflicht, also bevor tatsächlich Steuer anfällt. Das Finanzamt erfährt die Höhe Ihrer Rente automatisch von der Rentenversicherung.</p>

<p>Auch bei Steuerpflicht bleibt am Ende oft wenig oder nichts zu zahlen, weil viele Posten abziehbar sind:</p>
<ul>
  <li>Kranken- und Pflegeversicherungsbeiträge (in voller Höhe als Sonderausgaben),</li>
  <li>außergewöhnliche Belastungen — Krankheitskosten, Zuzahlungen, Hilfsmittel,</li>
  <li>Behinderten-Pauschbetrag,</li>
  <li>Haushaltsnahe Dienstleistungen und Handwerkerleistungen (20 % direkt von der Steuer),</li>
  <li>Spenden.</li>
</ul>

<h2>Drei Hebel für mehr Nettorente</h2>
<ol>
  <li><strong>Zusatzbeitrag prüfen.</strong> Zwischen günstiger und teurer Kasse liegen bei 2.000 € Rente bis zu 18 € im Monat. Wechseln können auch Rentner.</li>
  <li><strong>Kindernachweis einreichen.</strong> Wer Kinder hat, aber den Satz für Kinderlose zahlt, verschenkt ab 2027 0,9 % der Bruttorente. Bei 2.000 € sind das 18 € im Monat.</li>
  <li><strong>Steuererklärung abgeben.</strong> Krankheitskosten und haushaltsnahe Dienstleistungen bleiben ohne Erklärung unberücksichtigt. Für viele Rentner ist die Erklärung ein Erstattungsfall, kein Nachzahlungsfall.</li>
</ol>
`,
  faqs: [
    {
      question: "Wie viel Rente bleibt netto bei 2.000 € brutto?",
      answer:
        "Bei Rentenbeginn 2026, mit Kindern und Pflichtversicherung in der KVdR bleiben von 2.000 € Bruttorente rund 1.681 € netto, etwa 84 %. Abgezogen werden 247 € für Kranken- und Pflegeversicherung und rund 72 € Einkommensteuer. Mit der geplanten Steuerreform wären es 2027 rund 1.685 €.",
    },
    {
      question: "Welche Abzüge gibt es 2027 von der Rente?",
      answer:
        "Abgezogen werden 7,3 % Krankenversicherung plus die Hälfte des Zusatzbeitrags Ihrer Kasse (im Schnitt 1,45 %) und 3,6 % Pflegeversicherung. Kinderlose zahlen ab Januar 2027 4,5 % statt 4,2 % für die Pflege. Renten- und Arbeitslosenversicherung entfallen. Je nach Höhe kommt Einkommensteuer hinzu.",
    },
    {
      question: "Ab welcher Rente muss man Steuern zahlen?",
      answer:
        "Bei einem Rentenbeginn im Jahr 2026 fällt ab rund 1.455 € Bruttorente im Monat Steuer an, also ab etwa 17.460 € im Jahr. Kommen weitere Einkünfte wie Betriebsrente oder Mieteinnahmen hinzu, liegt die Schwelle niedriger.",
    },
    {
      question: "Wie hoch ist der Besteuerungsanteil der Rente 2027?",
      answer:
        "Wer 2027 in Rente geht, muss 84,5 % der Rente versteuern, 15,5 % bleiben als Rentenfreibetrag steuerfrei (Rentenbeginn 2026: 84 % und 16 %). Dieser Freibetrag wird im Folgejahr in Euro festgeschrieben und bleibt lebenslang unverändert. Spätere Rentenerhöhungen sind voll steuerpflichtig.",
    },
    {
      question: "Zahlen Rentner Rentenversicherungsbeiträge?",
      answer:
        "Nein. Auf die gesetzliche Rente fallen weder Renten- noch Arbeitslosenversicherungsbeiträge an. Das ist der Hauptgrund, weshalb die Netto-Quote bei Rentnern deutlich höher liegt als bei Arbeitnehmern mit gleichem Bruttobetrag.",
    },
    {
      question: "Warum zahle ich 4,2 oder 4,5 % Pflegeversicherung, obwohl ich Kinder habe?",
      answer:
        "Weil kein Nachweis über die Elterneigenschaft vorliegt. Reichen Sie eine Geburtsurkunde nach, sinkt der Beitrag auf 3,6 %. Bei 2.000 € Bruttorente sind das ab 2027 18 € mehr im Monat.",
    },
  ],
  relatedCalculators: [
    "/rente-brutto-netto-rechner",
    "/rentenrechner",
    "/rentenpunkte-rechner",
    "/brutto-netto-rechner-krankenkasse",
    "/witwenrente-rechner",
  ],
  sources: [
    { label: "§ 22 EStG — Besteuerung von Renten", url: "https://www.gesetze-im-internet.de/estg/__22.html" },
    { label: "§ 249a SGB V — Beitragstragung bei Rentnern", url: "https://www.gesetze-im-internet.de/sgb_5/__249a.html" },
    { label: "§ 247 SGB V — Zusatzbeitrag bei Renten ab dem übernächsten Monat", url: "https://www.gesetze-im-internet.de/sgb_5/__247.html" },
    { label: "§ 55 SGB XI — Beitragssatz Pflegeversicherung", url: "https://www.gesetze-im-internet.de/sgb_11/__55.html" },
    { label: PFLEGE_2027_STATUS.quelleName, url: PFLEGE_2027_STATUS.quelle },
  ],
};
