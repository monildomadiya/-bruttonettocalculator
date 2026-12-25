import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, eurPlus } from "@/lib/ratgeberWerte";
import { vergleichePaar } from "@/lib/steuerklassenPaar";

/*
 * Alle Beträge rechnet lib/steuerklassenPaar (Lohnsteuer nach dem amtlichen
 * Programmablaufplan, Splitting nach § 32a Abs. 5 EStG): kinderlos, ohne
 * Kirchensteuer, ab Januar 2027 (Tarif 2026, Sozialabgaben 2027).
 */
const PAARE: [number, number][] = [[5000, 2000], [4500, 2500], [4000, 3000], [3500, 3500]];
const zeilen = PAARE.map(([a, b]) => {
  const r = vergleichePaar({ bruttoA: a, bruttoB: b, kirche: false, kinderlosUeber23: true, jahr: 2027 });
  const k = (key: string) => r.kombinationen.find((x) => x.key === key)!;
  const drei = k("III/V");
  const vier = k("IV/IV");
  const faktor = k("IV/IV-Faktor");
  return { a, b, drei, vier, faktor, plus: drei.nettoMonat - vier.nettoMonat, steuer: r.splittingSteuerJahr };
});
const paar = (a: number) => zeilen.find((x) => x.a === a)!;
const gross = paar(5000);
const mittel = paar(4500);
const gleich = paar(3500);
const ausgleich = (n: number) =>
  Math.abs(n) < 12 ? "nahezu 0 €" : `${eur0(Math.abs(n))} ${n < 0 ? "Nachzahlung" : "Erstattung"}`;

export const post: BlogPost = {
  slug: "steuerklasse-3-5-oder-4-4",
  headline: "Steuerklasse 3/5 oder 4/4: Welche Kombination lohnt sich für Ehepaare?",
  metaTitle: "Steuerklasse 3/5 oder 4/4 — was lohnt sich 2027?",
  metaDescription: `Bei 5.000 € und 2.000 € Brutto bringt III/V ${eur0(gross.plus)} mehr netto im Monat, bei gleichen Gehältern weniger als IV/IV. Tabelle 2027 mit Nachzahlung und Erstattung.`,
  excerpt:
    "Die Kombination III/V bringt nur bei deutlich ungleichen Gehältern mehr Monatsnetto als IV/IV — an der Jahressteuer ändert sie nichts. Wo die Grenze liegt, wann IV/IV mit Faktor die bessere Wahl ist und was bei Lohnersatzleistungen auf dem Spiel steht.",
  focusKeyword: "steuerklasse 3 und 5 oder 4 und 4",
  secondaryKeywords: [
    "lohnt sich steuerklasse 3 und 5",
    "steuerklasse 4 mit faktor",
    "steuerklassenkombination ehepaar",
    "steuerklasse 3 5 nachzahlung",
    "welche steuerklasse als ehepaar",
    "steuerklasse wechseln verheiratet",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["Steuerklassen", "Ehepaar", "Steuerklassenwechsel", "Faktorverfahren", "Elterngeld"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer: `Die Kombination III/V bringt Ehepaaren nur dann mehr Monatsnetto als IV/IV, wenn die Gehälter deutlich auseinanderliegen — bei 5.000 € und 2.000 € Brutto sind es rund ${eur0(gross.plus)} im Monat. Bei 4.000 € und 3.000 € ist der Unterschied nahezu null, bei gleichen Gehältern bringt III/V sogar weniger. An der Jahressteuer ändert die Steuerklasse nichts: Sie wird über die gemeinsame Veranlagung nach dem Splittingtarif festgesetzt. IV/IV mit Faktor trifft sie am genauesten.`,
  keyFacts: [
    ...zeilen.map((x) => ({
      label: `${eur0(x.a)} + ${eur0(x.b)}`,
      value: `III/V: ${eurPlus(x.plus, 0)}/Monat gegenüber IV/IV`,
    })),
    { label: "Jahressteuer-Unterschied", value: "0 € — identisch bei allen Kombis" },
    { label: "Pflicht zur Steuererklärung", value: "bei III/V und IV/IV mit Faktor" },
  ],
  content: `
<p>Kaum eine Steuerfrage wird so oft falsch beantwortet wie diese. "Mit III/V spart ihr Steuern" hört man ständig — und es stimmt nicht. Was III/V tatsächlich tut, wann es trotzdem sinnvoll ist und wo es richtig teuer werden kann.</p>

<h2>Der Vergleich in Zahlen</h2>
<p>Die folgenden Werte gelten ab Januar 2027 für kinderlose Paare ohne Kirchensteuer. Netto ist die Summe beider Partner. Die letzte Spalte zeigt, was mit der Steuererklärung nachkommt:</p>

<table>
  <thead>
    <tr><th>Brutto Partner A + B</th><th>Netto mit III/V</th><th>Netto mit IV/IV</th><th>Differenz / Monat</th><th>Steuererklärung bei III/V</th></tr>
  </thead>
  <tbody>
${zeilen
  .map((x) => `    <tr><td>${eur0(x.a)} + ${eur0(x.b)}</td><td>${eur2(x.drei.nettoMonat)}</td><td>${eur2(x.vier.nettoMonat)}</td><td>${eurPlus(x.plus)}</td><td>${ausgleich(x.drei.ausgleichJahr)}</td></tr>`)
  .join("\n")}
  </tbody>
</table>

<p>Zwei Muster fallen sofort auf:</p>
<ol>
  <li><strong>Je ungleicher die Gehälter, desto größer der Vorteil von III/V.</strong> Bei 5.000/2.000 € sind es ${eur0(gross.plus)} im Monat, bei 4.500/2.500 € noch ${eur0(mittel.plus)}.</li>
  <li><strong>Bei ähnlichen Gehältern kehrt sich das um.</strong> Bei 4.000/3.000 € liegen beide Kombinationen praktisch gleichauf, bei zwei gleichen Gehältern bringt III/V ${eur0(Math.abs(gleich.plus))} weniger im Monat: Klasse V kostet dann mehr, als Klasse III spart. Die Grenze liegt ungefähr bei einem Gehaltsverhältnis von 60 zu 40.</li>
</ol>

<h2>Warum das keine Steuerersparnis ist</h2>
<p>Die Steuerklasse bestimmt <strong>ausschließlich die monatliche Vorauszahlung</strong>. Die endgültige Steuerschuld eines zusammen veranlagten Ehepaars ergibt sich aus dem gemeinsamen zu versteuernden Einkommen nach dem Splittingtarif — unabhängig davon, welche Steuerklassen im Jahr eingetragen waren.</p>

<p>Das heißt: Ein Paar mit 7.000 € Gesamtbrutto zahlt für das Jahr dieselbe Einkommensteuer — nach dem Tarif 2026 rund ${eur0(gross.steuer)} —, egal ob III/V, IV/IV oder IV/IV mit Faktor. Der Unterschied liegt nur darin, <em>wann</em> gezahlt wird. Beispiel 5.000 € und 2.000 €:</p>

<ul>
  <li><strong>III/V:</strong> zu wenig im Monat einbehalten → ${ausgleich(gross.drei.ausgleichJahr)} mit dem Steuerbescheid</li>
  <li><strong>IV/IV:</strong> zu viel einbehalten → ${ausgleich(gross.vier.ausgleichJahr)}</li>
  <li><strong>IV/IV mit Faktor:</strong> trifft die tatsächliche Jahressteuer am genauesten → ${ausgleich(gross.faktor.ausgleichJahr)}</li>
</ul>

<p>Die ${eur0(gross.plus)} Mehrnetto pro Monat sind also ein zinsloser Kredit vom Finanzamt. Übers Jahr sind das ${eur0(gross.plus * 12)} — genau so viel, wie Sie später nachzahlen und an Erstattung verlieren. Wer damit nicht rechnet, gerät in Erklärungsnot. Die Kombinationen für Ihr Gehalt vergleicht der <a href="/steuerklassenwechsel-rechner">Steuerklassenwechsel-Rechner</a> direkt gegeneinander.</p>

<h2>Steuerklasse IV mit Faktor — die unterschätzte Option</h2>
<p>Das Faktorverfahren (§ 39f EStG) ist der Kompromiss, den kaum jemand nutzt, obwohl er für die meisten Paare am besten passt. Das Finanzamt berechnet aus den voraussichtlichen Jahresbruttolöhnen beider Partner einen Faktor kleiner 1 und multipliziert damit die Lohnsteuer beider.</p>

<p>Das Ergebnis:</p>
<ul>
  <li>Jeder Partner zahlt <strong>anteilig zu seinem Beitrag zum Familieneinkommen</strong> — keiner wird wie in Klasse V überproportional belastet.</li>
  <li>Der Splittingvorteil wird bereits im Monat berücksichtigt, nicht erst im Bescheid.</li>
  <li>Nachzahlungen und Erstattungen fallen minimal aus.</li>
</ul>

<p>Der Preis: etwas weniger Monatsnetto als bei III/V und die Pflicht, den Faktor nach Gehaltsänderungen neu beantragen zu lassen — er gilt maximal zwei Kalenderjahre.</p>

<h2>Wann III/V trotzdem die richtige Wahl ist</h2>
<p>Es gibt gute Gründe für III/V, sie haben nur nichts mit Steuerersparnis zu tun:</p>

<h3>1. Lohnersatzleistungen stehen an</h3>
<p>Das ist der wichtigste Fall. <strong>Elterngeld, Arbeitslosengeld I, Krankengeld, Mutterschaftsgeld und Kurzarbeitergeld bemessen sich am Nettoeinkommen der letzten Monate.</strong> Wer vor der Elternzeit in Steuerklasse III wechselt, erhöht sein maßgebliches Netto — und damit die Leistung. Das ist ein echter, dauerhafter Vorteil, der nicht später zurückgezahlt wird.</p>

<p>Wichtig sind die Fristen: Beim Elterngeld muss der Wechsel in der überwiegenden Zahl der Monate des Bemessungszeitraums gegolten haben — planen Sie mindestens sieben Monate vor Beginn des Mutterschutzes. Beim <a href="/arbeitslosengeld-rechner">Arbeitslosengeld</a> zählt die Steuerklasse zu Beginn des Jahres, in dem der Anspruch entsteht.</p>

<h3>2. Liquidität ist wichtiger als Planbarkeit</h3>
<p>Wer laufende Kreditraten bedient oder knapp kalkuliert, kann die monatliche Entlastung gut brauchen — vorausgesetzt, die Nachzahlung wird zurückgelegt.</p>

<h3>3. Ein Partner verdient sehr wenig</h3>
<p>Liegt das Einkommen des Partners in Klasse V unter dem Grundfreibetrag, wäre in Klasse IV ohnehin kaum Steuer angefallen. Der Nachteil von V ist dann klein, der Vorteil von III groß.</p>

<h2>Wann Sie III/V vermeiden sollten</h2>
<ul>
  <li><strong>Bei annähernd gleichen Gehältern.</strong> III/V bringt dann weniger Monatsnetto als IV/IV, und die Pflicht zur Steuererklärung kommt dazu. IV/IV ist klar besser.</li>
  <li><strong>Wenn Sie Nachzahlungen fürchten.</strong> Ab einer gewissen Höhe setzt das Finanzamt Vorauszahlungen für die Folgejahre fest — dann trifft Sie die Belastung doppelt.</li>
  <li><strong>Wenn der Partner in Klasse V demotiviert ist.</strong> Ein psychologischer, aber realer Effekt: Wer von 2.000 € Brutto kaum etwas übrig behält, empfindet Erwerbsarbeit als sinnlos. Die Zahlen auf der Abrechnung bilden die tatsächliche Belastung nicht ab.</li>
</ul>

<h2>Steuererklärungspflicht beachten</h2>
<p>Bei III/V und bei IV/IV mit Faktor sind Sie zur Abgabe einer Einkommensteuererklärung <strong>verpflichtet</strong> (§ 46 Abs. 2 Nr. 3a EStG). Nur bei IV/IV ohne Faktor ist die Abgabe freiwillig — lohnt sich aber praktisch immer, weil dort typischerweise zu viel einbehalten wurde.</p>

<h2>So wechseln Sie die Steuerklasse</h2>
<ol>
  <li><strong>Formular:</strong> "Antrag auf Steuerklassenwechsel bei Ehegatten" — online über ELSTER oder in Papierform beim Finanzamt.</li>
  <li><strong>Häufigkeit:</strong> Seit 2020 ist der Wechsel mehrfach pro Jahr möglich, nicht mehr nur einmal.</li>
  <li><strong>Wirkung:</strong> ab dem Monat, der auf den Antrag folgt.</li>
  <li><strong>Für das laufende Jahr:</strong> Anträge sind bis zum 30. November möglich.</li>
</ol>

<p>Nach der Eheschließung werden beide Partner automatisch in Steuerklasse IV eingestuft. Wer III/V will, muss aktiv wechseln — das passiert nicht von selbst. Welche Klasse in Ihrer Situation zusteht, klärt der <a href="/welche-steuerklasse-bin-ich">Steuerklassen-Finder</a> in wenigen Schritten.</p>

<h2>Die Kurzfassung</h2>
<table>
  <thead>
    <tr><th>Situation</th><th>Empfehlung</th></tr>
  </thead>
  <tbody>
    <tr><td>Sehr ungleiche Gehälter, Liquidität wichtig</td><td>III/V — mit Rücklage für die Nachzahlung</td></tr>
    <tr><td>Elterngeld, ALG I oder Krankengeld absehbar</td><td>III für den betroffenen Partner, rechtzeitig wechseln</td></tr>
    <tr><td>Ähnliche Gehälter</td><td>IV/IV</td></tr>
    <tr><td>Genaue monatliche Abrechnung gewünscht</td><td>IV/IV mit Faktor</td></tr>
    <tr><td>Ein Partner verdient unter dem Grundfreibetrag</td><td>III/V</td></tr>
  </tbody>
</table>
`,
  faqs: [
    {
      question: "Ist Steuerklasse 3/5 oder 4/4 besser?",
      answer:
        "An der Jahressteuer ändert die Kombination nichts — sie wird bei Zusammenveranlagung immer nach dem Splittingtarif berechnet. III/V bringt bei deutlich ungleichen Gehältern monatlich mehr Netto, führt dann aber zu Nachzahlungen; bei ähnlichen Gehältern ist IV/IV besser. IV/IV mit Faktor trifft die tatsächliche Jahressteuer am genauesten und ist für die meisten Paare die ausgewogenste Wahl.",
    },
    {
      question: "Wie viel mehr Netto bringt Steuerklasse 3/5?",
      answer:
        `Das hängt vom Gehaltsabstand ab. Bei 5.000 € und 2.000 € Brutto bringt III/V rund ${eur0(gross.plus)} mehr Netto pro Monat als IV/IV, bei 4.500 € und 2.500 € rund ${eur0(mittel.plus)}. Bei 4.000 € und 3.000 € ist der Unterschied nahezu null, bei zwei Gehältern von je 3.500 € bringt III/V ${eur0(Math.abs(gleich.plus))} weniger.`,
    },
    {
      question: "Muss man bei Steuerklasse 3/5 eine Steuererklärung abgeben?",
      answer:
        "Ja. Bei der Kombination III/V und bei IV/IV mit Faktor besteht Pflicht zur Abgabe einer Einkommensteuererklärung nach § 46 Abs. 2 Nr. 3a EStG. Nur bei IV/IV ohne Faktor ist die Abgabe freiwillig.",
    },
    {
      question: "Warum kommt es bei Steuerklasse 3/5 zu Nachzahlungen?",
      answer:
        `Weil in dieser Kombination bei ungleichen Gehältern im Laufe des Jahres zu wenig Lohnsteuer einbehalten wird. Die endgültige Steuer wird erst bei der Veranlagung nach dem Splittingtarif berechnet; die Differenz wird dann nachgefordert. Bei 5.000 € und 2.000 € Brutto sind das rund ${eur0(Math.abs(gross.drei.ausgleichJahr))} im Jahr.`,
    },
    {
      question: "Welche Steuerklasse ist vor dem Elterngeld die richtige?",
      answer:
        "Steuerklasse III für den Elternteil, der Elterngeld beziehen wird — das erhöht das maßgebliche Nettoeinkommen und damit die Leistung. Der Wechsel muss in der überwiegenden Zahl der Monate des Bemessungszeitraums gegolten haben, also idealerweise mindestens sieben Monate vor Beginn des Mutterschutzes.",
    },
    {
      question: "Wie oft kann man die Steuerklasse wechseln?",
      answer:
        "Seit 2020 ist ein Wechsel mehrfach pro Kalenderjahr möglich. Der Antrag wirkt ab dem Folgemonat; für das laufende Jahr können Anträge bis zum 30. November gestellt werden.",
    },
  ],
  relatedCalculators: [
    "/steuerklassenwechsel-rechner",
    "/welche-steuerklasse-bin-ich",
    "/steuerklassen",
    "/elterngeld-rechner",
    "/arbeitslosengeld-rechner",
  ],
  sources: [
    { label: "§ 38b EStG — Lohnsteuerklassen", url: "https://www.gesetze-im-internet.de/estg/__38b.html" },
    { label: "§ 39f EStG — Faktorverfahren", url: "https://www.gesetze-im-internet.de/estg/__39f.html" },
    { label: "§ 46 EStG — Veranlagungspflicht", url: "https://www.gesetze-im-internet.de/estg/__46.html" },
  ],
};
