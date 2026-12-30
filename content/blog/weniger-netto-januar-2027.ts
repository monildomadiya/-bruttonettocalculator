import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, eurPlus, werteNetto } from "@/lib/ratgeberWerte";
import { reformEntlastung } from "@/lib/vergleich2027";
import { LOHNSTEUER_AB_JANUAR_2027, PFLEGE_2027_STATUS } from "@/lib/config2027";

/*
 * Aktueller Anlass: erste Abrechnung 2027, Reform nicht beschlossen. Abgegrenzt
 * vom Beitrag "gehalt-2027-was-sich-aendert" (alle Änderungen): Hier geht es um
 * die Frage, warum im Januar weniger ankommt und wie viel Lohnsteuer
 * zurückkäme. Nach dem Beschluss: Beträge gegen das verkündete Gesetz prüfen.
 */
const BETRAEGE = [2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000, 9000];
const diff = (b: number, kinderlos: boolean) =>
  werteNetto(b, 2027, { kinderlos }).nettoMonat - werteNetto(b, 2026, { kinderlos }).nettoMonat;
const pm = (n: number) => (Math.abs(n) < 0.005 ? "±0,00 €" : eurPlus(n));
/** Betrag, der in der schmalen ersten Spalte nicht umbricht. */
const fest = (t: string) => t.replace(" ", "&nbsp;");
const sk1 = (b: number) => reformEntlastung(b, 2027, { steuerklasse: 1 });
const sk3 = (b: number) => reformEntlastung(b, 2027, { steuerklasse: 3 });

export const post: BlogPost = {
  slug: "weniger-netto-januar-2027",
  headline: "Weniger Netto im Januar 2027: Das sind die Gründe, und so viel kommt zurück",
  metaTitle: "Weniger Netto im Januar 2027? Gründe & Rückzahlung",
  metaDescription:
    "Warum im Januar 2027 weniger Netto ankommt, mit Tabelle für jedes Gehalt. Und wie viel Lohnsteuer Sie zurückbekommen, wenn die Steuerreform beschlossen wird.",
  excerpt:
    `Bei 3.500 € brutto bekommen Kinderlose im Januar ${eur2(Math.abs(diff(3500, true)))} weniger als im Vorjahr. Wird die Steuerreform rückwirkend beschlossen, kämen in Steuerklasse I rund ${eur2(sk1(3500))} je Monat zurück.`,
  focusKeyword: "weniger netto januar 2027",
  secondaryKeywords: [
    "warum weniger netto 2027",
    "gehaltsabrechnung januar 2027",
    "lohnsteuer 2027 rückwirkend",
    "zu viel lohnsteuer januar 2027",
    "steuerreform 2027 rückzahlung",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["2027", "Gehaltsabrechnung", "Lohnsteuer", "Steuerreform"],
  publishedISO: "2026-12-30",
  updatedISO: "2026-12-30",
  answer:
    `Im Januar 2027 kommt weniger an, wenn Sie kinderlos sind, mehr als 5.812,50 € brutto verdienen oder Ihre Krankenkasse teurer wird. Bei 3.500 € brutto fehlen Kinderlosen ${eur2(Math.abs(diff(3500, true)))}. Die Steuerentlastung ist noch nicht eingerechnet, weil das Gesetz nicht beschlossen ist. Gilt es später rückwirkend, kommen in Steuerklasse I bei 3.500 € rund ${eur2(sk1(3500))} je Monat zurück.`,
  keyFacts: [
    { label: "Kinderlose", value: "3 € weniger je 1.000 € brutto" },
    { label: "Mit Kind bis 5.812,50 €", value: "unverändert" },
    { label: "Lohnsteuer im Januar", value: "nach den Regeln von 2026" },
    { label: "Rückzahlung bei 3.500 €", value: `rund ${eur2(sk1(3500))} je Monat (Entwurf)` },
    { label: "Beschluss der Reform", value: "offen, Termin nicht bekannt" },
  ],
  content: `
<h2>So viel weniger kommt im Januar an</h2>
<p>Die Tabelle vergleicht das Netto bei gleichem Gehalt im Dezember 2026 und im Januar 2027. Gerechnet ist mit Steuerklasse I, ohne Kirchensteuer und mit einem Zusatzbeitrag von 2,9 % in beiden Jahren:</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Netto Dezember</th><th>Netto Januar</th><th>Kinderlose</th><th>Mit einem Kind</th></tr>
  </thead>
  <tbody>
${BETRAEGE.map((b) => `    <tr><td>${fest(eur0(b))}</td><td>${eur2(werteNetto(b, 2026).nettoMonat)}</td><td><strong>${eur2(werteNetto(b, 2027).nettoMonat)}</strong></td><td>${pm(diff(b, true))}</td><td>${pm(diff(b, false))}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Die Netto-Spalten gelten für Kinderlose ab 23 Jahren. Ihr eigenes Gehalt rechnet der <a href="/">Brutto-Netto-Rechner</a> für beide Jahre.</p>

<h2>Drei Gründe, die 2027 neu sind</h2>
<ol>
  <li><strong>Höherer Pflegebeitrag für Kinderlose.</strong> Der Zuschlag steigt von 0,6 auf 0,9 %. Das sind 3 € je 1.000 € brutto. ${PFLEGE_2027_STATUS.satz}.</li>
  <li><strong>Höhere Beitragsgrenzen.</strong> Kranken- und Pflegebeitrag fallen jetzt bis 6.375 € im Monat an statt bis 5.812,50 €, Renten- und Arbeitslosenbeitrag bis 8.850 € statt 8.450 €. Wer weniger verdient, merkt davon nichts.</li>
  <li><strong>Neuer Zusatzbeitrag Ihrer Krankenkasse.</strong> Erhöht Ihre Kasse um einen Prozentpunkt, kostet das bei 3.500 € brutto 17,50 € Beitrag im Monat. Alle Sätze stehen in der Übersicht zum <a href="/zusatzbeitrag-2027">Zusatzbeitrag 2027</a>.</li>
</ol>

<h2>Es fehlt deutlich mehr? Das kommt auch infrage</h2>
<p>Machen die drei Gründe zusammen weniger aus als Ihr Minus, liegt es meist nicht am neuen Jahr, sondern an einem dieser Punkte:</p>
<ul>
  <li><strong>Jahresausgleich im Dezember.</strong> Viele Arbeitgeber rechnen mit dem Dezembergehalt die Lohnsteuer des ganzen Jahres ab. Schwankte Ihr Gehalt, war der Dezember dadurch höher als sonst. Vergleichen Sie besser mit dem Oktober.</li>
  <li><strong>Freibetrag abgelaufen.</strong> Ein eingetragener Freibetrag gilt höchstens zwei Jahre und muss dann neu beantragt werden.</li>
  <li><strong>Andere Steuerklasse oder Kinderzahl.</strong> Prüfen Sie beides auf der Abrechnung. Nach einer Trennung wechselt die Steuerklasse zum 1. Januar des Folgejahres.</li>
  <li><strong>Sonderzahlung oder Zuschläge.</strong> Weihnachtsgeld, Überstunden und Nachtzuschläge aus dem Dezember fehlen im Januar.</li>
</ul>
<p>Ihre Abrechnung Zeile für Zeile rechnet der <a href="/lohnabrechnung-rechner">Lohnabrechnung-Rechner</a> nach.</p>

<h2>Lohnsteuer: So viel kommt zurück, wenn die Reform beschlossen wird</h2>
<p>${LOHNSTEUER_AB_JANUAR_2027.satz}. Nach dem Entwurf soll die Entlastung ab dem 1. Januar 2027 gelten. Die Tabelle zeigt, wie viel Lohnsteuer Sie bis dahin je Monat zu viel zahlen:</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Klasse I je Monat</th><th>nach 3 Monaten</th><th>nach 6 Monaten</th><th>Klasse III je Monat</th></tr>
  </thead>
  <tbody>
${BETRAEGE.map((b) => `    <tr><td>${fest(eur0(b))}</td><td>${eur2(sk1(b))}</td><td><strong>${eur0(sk1(b) * 3)}</strong></td><td>${eur0(sk1(b) * 6)}</td><td>${eur2(sk3(b))}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Das sind Werte nach dem Gesetzentwurf, ohne Kirchensteuer. Bis zum Beschluss können sie sich ändern. Was die Reform im Einzelnen bringt, steht auf der Seite zur <a href="/brutto-netto-rechner-2027">Steuerreform 2027</a>.</p>

<h2>Wie Sie das Geld bekommen</h2>
<ul>
  <li><strong>Über den Arbeitgeber:</strong> In der Regel korrigiert er die Monate nachträglich und zahlt die Differenz mit einem späteren Gehalt aus. Sie müssen nichts beantragen. Ab wann das geschieht, legt das Bundesfinanzministerium erst nach dem Beschluss fest.</li>
  <li><strong>Über die Steuererklärung:</strong> Wurde nicht korrigiert, etwa nach einem Jobwechsel, verrechnet das Finanzamt die zu viel gezahlte Steuer mit der Erklärung für 2027. Verloren geht nichts.</li>
</ul>
<p>Die höheren Sozialabgaben kommen dagegen nicht zurück. Sie gelten bereits.</p>

<h2>Was Sie jetzt tun können</h2>
<ol>
  <li><strong>Januar mit Oktober vergleichen:</strong> Prüfen Sie Steuerklasse, Kinderzahl, Freibetrag und Zusatzbeitrag.</li>
  <li><strong>Elternschaft nachweisen:</strong> Haben Sie Kinder und zahlen trotzdem den Zuschlag, fehlt dem Arbeitgeber der Nachweis. Wer als kinderlos gilt, steht im Beitrag zur <a href="/blog/pflegeversicherung-kinderlos">Pflegeversicherung für Kinderlose</a>.</li>
  <li><strong>Krankenkasse wechseln:</strong> Erhöht Ihre Kasse zum 1. Januar, können Sie bis zum 31. Januar 2027 kündigen.</li>
</ol>
<p>Alle anderen Neuerungen, vom Mindestlohn bis zum Minijob, stehen im Überblick <a href="/blog/gehalt-2027-was-sich-aendert">Gehalt 2027: Das ändert sich</a>.</p>
`,
  faqs: [
    {
      question: "Warum habe ich im Januar 2027 weniger Netto?",
      answer:
        "Meist wegen des höheren Pflegebeitrags für Kinderlose, der höheren Beitragsgrenzen ab 5.812,50 € brutto oder eines teureren Zusatzbeitrags. Fehlt deutlich mehr, war oft der Dezember durch den Jahresausgleich oder eine Sonderzahlung höher als sonst.",
    },
    {
      question: "Bekomme ich zu viel gezahlte Lohnsteuer 2027 zurück?",
      answer:
        `Ja, wenn die Steuerreform rückwirkend zum 1. Januar 2027 beschlossen wird. In Steuerklasse I wären das bei 3.000 € brutto rund ${eur2(sk1(3000))} und bei 5.000 € rund ${eur2(sk1(5000))} je Monat. Der Arbeitgeber korrigiert die Abrechnung in der Regel, sonst holt die Steuererklärung den Betrag zurück.`,
    },
    {
      question: "Wann wird die Steuerreform 2027 beschlossen?",
      answer:
        "Das ist offen. Der Bundestag hat den Entwurf im Oktober 2026 zum ersten Mal beraten, ein Termin für die Schlussabstimmung ist nicht bekannt.",
    },
    {
      question: "Muss ich die Korrektur der Lohnsteuer beantragen?",
      answer:
        "Nein. Der Arbeitgeber rechnet die betroffenen Monate in der Regel nachträglich neu, sobald der neue Programmablaufplan gilt. Nur wenn das nicht geschieht, brauchen Sie die Steuererklärung für 2027.",
    },
    {
      question: "Ändert sich das Netto im Januar 2027 für Eltern?",
      answer:
        "Bis 5.812,50 € brutto im Monat nicht, wenn Zusatzbeitrag und Steuerklasse gleich bleiben. Darüber steigen die Beiträge zur Kranken- und Pflegeversicherung, bei 6.000 € brutto um " +
        `${eur2(Math.abs(diff(6000, false)))} netto im Monat.`,
    },
  ],
  relatedCalculators: ["/", "/brutto-netto-rechner-2027", "/zusatzbeitrag-2027", "/lohnabrechnung-rechner"],
  sources: [
    { label: LOHNSTEUER_AB_JANUAR_2027.quelleName, url: LOHNSTEUER_AB_JANUAR_2027.quelle },
    { label: PFLEGE_2027_STATUS.quelleName, url: PFLEGE_2027_STATUS.quelle },
    { label: "Gesetzentwurf Einkommensteuerreformgesetz 2027, BT-Drs. 21/8235", url: "https://dserver.bundestag.de/btd/21/082/2108235.pdf" },
    { label: "§ 41c EStG: Änderung des Lohnsteuerabzugs", url: "https://www.gesetze-im-internet.de/estg/__41c.html" },
    { label: "§ 42b EStG: Lohnsteuer-Jahresausgleich durch den Arbeitgeber", url: "https://www.gesetze-im-internet.de/estg/__42b.html" },
  ],
};
