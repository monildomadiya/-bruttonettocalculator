import type { BlogPost } from "@/lib/blog";
import { eur0 } from "@/lib/ratgeberWerte";
import { einkommensteuerFuerZvE } from "@/lib/taxCalculator";

/*
 * Günstigerprüfung 2026: Steuerersparnis = ESt(zvE) − ESt(zvE − Freibetrag) nach
 * § 32a EStG (volle Euro, Splitting = Klasse III der Engine) gegen das
 * Kindergeld. Bis 10.2026 stand hier für Ehepaare "etwa 40.000 €" — das war die
 * Hälfte des richtigen Werts (rund 86.000 € gemeinsames zvE).
 */
const FREIBETRAG = 9756;
const KINDERGELD = 259 * 12;
type Fall = "einzel" | "splitting" | "halb";
const ersparnis = (zvE: number, fall: Fall) => {
  const sk = fall === "splitting" ? 3 : 1;
  const frei = fall === "halb" ? FREIBETRAG / 2 : FREIBETRAG;
  return einkommensteuerFuerZvE(zvE, sk) - einkommensteuerFuerZvE(zvE - frei, sk);
};
/** zvE (auf 100 € genau), ab dem der Freibetrag das Kindergeld schlägt. */
const kipppunkt = (fall: Fall) => {
  const kg = fall === "halb" ? KINDERGELD / 2 : KINDERGELD;
  for (let z = 20000; z < 200000; z += 100) if (ersparnis(z, fall) > kg) return z;
  return Infinity;
};
const AB_EINZEL = kipppunkt("einzel");
const AB_HALB = kipppunkt("halb");
const AB_SPLITTING = kipppunkt("splitting");
const zeilen = [30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000].map((zvE) => ({
  zvE,
  einzel: ersparnis(zvE, "einzel"),
  splitting: ersparnis(zvE, "splitting"),
}));
const wer = (n: number) => (n > KINDERGELD ? "Freibetrag" : "Kindergeld");

export const post: BlogPost = {
  slug: "kinderfreibetrag-2026",
  headline: "Kinderfreibetrag 2026: Höhe, Günstigerprüfung und ab wann er sich lohnt",
  metaTitle: "Kinderfreibetrag 2026: 9.756 € — Höhe & Günstigerprüfung",
  metaDescription:
    "Kinderfreibetrag 2026: 9.756 € pro Kind (6.828 € + 2.928 € BEA). Ab welchem Einkommen er das Kindergeld schlägt — mit Ersparnis-Tabelle und Rechenbeispiel.",
  excerpt: `Der Kinderfreibetrag beträgt 2026 insgesamt 9.756 € pro Kind. Ob er günstiger ist als das Kindergeld, entscheidet das Finanzamt automatisch — der Kipppunkt liegt bei rund ${eur0(AB_EINZEL)} zu versteuerndem Einkommen für Alleinstehende und rund ${eur0(AB_SPLITTING)} für Ehepaare.`,
  focusKeyword: "kinderfreibetrag 2026",
  secondaryKeywords: [
    "wie hoch kinderfreibetrag 2026",
    "kinderfreibetrag höhe",
    "günstigerprüfung kinderfreibetrag",
    "kinderfreibetrag oder kindergeld",
    "wann lohnt sich kinderfreibetrag",
    "wie berechnet man kinderfreibetrag",
    "kinderfreibetrag bei 2 kindern",
  ],
  category: "Familie & Kinder",
  tags: ["Kinderfreibetrag", "Kindergeld", "Freibeträge", "Steuererklärung", "Familie"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    "Der Kinderfreibetrag beträgt 2026 insgesamt 9.756 € pro Kind und Jahr: 6.828 € sächliches Existenzminimum plus 2.928 € BEA-Freibetrag. Bei getrennter Veranlagung entfallen 4.878 € auf jeden Elternteil. Das Finanzamt prüft automatisch (Günstigerprüfung), ob der Freibetrag oder das Kindergeld von 259 € monatlich günstiger ist — ein Antrag ist nicht nötig.",
  keyFacts: [
    { label: "Kinderfreibetrag gesamt 2026", value: "9.756 € pro Kind" },
    { label: "davon sächliches Existenzminimum", value: "6.828 €" },
    { label: "davon BEA-Freibetrag", value: "2.928 €" },
    { label: "Je Elternteil", value: "4.878 €" },
    { label: "Kindergeld 2026", value: "259 € / Monat = 3.108 € / Jahr" },
    { label: "Freibetrag lohnt sich ab", value: `ca. ${eur0(AB_EINZEL)} zvE (allein), ca. ${eur0(AB_SPLITTING)} (Ehepaar)` },
  ],
  content: `
<p>Beim Kinderfreibetrag verwechseln viele Eltern zwei Dinge: Der Freibetrag ist <strong>keine zusätzliche Leistung zum Kindergeld</strong>, sondern die Alternative dazu. Sie bekommen entweder das eine oder das andere — das Finanzamt entscheidet, was für Sie günstiger ist. Dieser Beitrag zeigt die genauen Beträge für 2026, wie die Günstigerprüfung rechnet und ab welchem Einkommen der Kipppunkt liegt.</p>

<h2>Wie hoch ist der Kinderfreibetrag 2026?</h2>
<p>Der Kinderfreibetrag besteht aus zwei Bausteinen, die im Gesetz getrennt geregelt sind (§ 32 Abs. 6 EStG):</p>

<table>
  <thead>
    <tr><th>Bestandteil</th><th>Beide Eltern zusammen</th><th>Je Elternteil</th></tr>
  </thead>
  <tbody>
    <tr><td>Sächliches Existenzminimum des Kindes</td><td>6.828 €</td><td>3.414 €</td></tr>
    <tr><td>BEA-Freibetrag (Betreuung, Erziehung, Ausbildung)</td><td>2.928 €</td><td>1.464 €</td></tr>
    <tr><td><strong>Kinderfreibetrag gesamt</strong></td><td><strong>9.756 €</strong></td><td><strong>4.878 €</strong></td></tr>
  </tbody>
</table>

<p>Der sächliche Freibetrag stellt sicher, dass das Existenzminimum eines Kindes nicht besteuert wird — das ist verfassungsrechtlich vorgegeben. Der BEA-Freibetrag deckt Betreuung, Erziehung und Ausbildung ab und ist seit Jahren unverändert bei 2.928 €.</p>

<p>Bei zusammen veranlagten Eltern zählt immer der volle Betrag von 9.756 €. Leben die Eltern getrennt, bekommt jeder Elternteil die Hälfte — 4.878 €. Unter bestimmten Voraussetzungen kann ein Elternteil den halben Anteil des anderen auf sich übertragen lassen, etwa wenn der andere seiner Unterhaltspflicht nicht zu mindestens 75 % nachkommt.</p>

<h2>Kinderfreibetrag oder Kindergeld — die Günstigerprüfung</h2>
<p>Sie müssen sich nicht entscheiden. Das Finanzamt führt bei jeder Einkommensteuererklärung automatisch die <strong>Günstigerprüfung</strong> durch und rechnet beide Varianten durch:</p>

<ul>
  <li><strong>Variante A — Kindergeld:</strong> Sie behalten die ausgezahlten 259 € pro Monat (3.108 € im Jahr).</li>
  <li><strong>Variante B — Kinderfreibetrag:</strong> Das zu versteuernde Einkommen sinkt um 9.756 €. Das bereits gezahlte Kindergeld wird der Steuer wieder hinzugerechnet, damit Sie nicht doppelt profitieren.</li>
</ul>

<p>Gewinnt Variante B, taucht das im Steuerbescheid als "Hinzurechnung Kindergeld" auf — für Laien verwirrend, rechnerisch aber korrekt: Sie bekommen nur die <em>Differenz</em> zwischen Steuerersparnis und bereits erhaltenem Kindergeld ausgezahlt.</p>

<h2>Ab welchem Einkommen lohnt sich der Kinderfreibetrag?</h2>
<p>Die Antwort hängt am Grenzsteuersatz. Der Freibetrag spart genau so viel Steuer, wie 9.756 € multipliziert mit Ihrem persönlichen Grenzsteuersatz ergeben. Damit er das Kindergeld von 3.108 € schlägt, muss dieser Satz über rund 32 % liegen.</p>

<p>Mit dem amtlichen Tarif 2026 (§ 32a EStG) ergibt sich für ein Kind und den vollen Freibetrag folgendes Bild:</p>

<table>
  <thead>
    <tr><th>Zu versteuerndes Einkommen</th><th>Ersparnis Einzelveranlagung</th><th>Günstiger</th><th>Ersparnis Zusammenveranlagung</th><th>Günstiger</th></tr>
  </thead>
  <tbody>
${zeilen
  .map((x) => `    <tr><td>${eur0(x.zvE)}</td><td>${eur0(x.einzel)}</td><td>${wer(x.einzel)}</td><td>${eur0(x.splitting)}</td><td>${wer(x.splitting)}</td></tr>`)
  .join("\n")}
  </tbody>
</table>

<p>Zum Vergleich: Das Kindergeld beträgt 2026 ${eur0(KINDERGELD)} im Jahr.</p>

<p><strong>Der Kipppunkt liegt bei rund ${eur0(AB_EINZEL)} zu versteuerndem Einkommen</strong> für Alleinstehende, denen der volle Freibetrag zusteht. Haben getrennte Eltern je den halben Freibetrag, sind es rund ${eur0(AB_HALB)} — gerechnet gegen das halbe Kindergeld. Bei zusammen veranlagten Ehepaaren verteilt das Splitting das Einkommen auf zwei Personen; dort liegt die Schwelle erst bei rund ${eur0(AB_SPLITTING)} gemeinsamem zu versteuerndem Einkommen.</p>

<p>Wichtig: Das <em>zu versteuernde Einkommen</em> ist nicht Ihr Bruttogehalt. Vom Brutto gehen zuerst Sozialversicherungsbeiträge, Werbungskosten und Sonderausgaben ab. Wer ${eur0(AB_EINZEL)} zvE hat, verdient brutto typischerweise deutlich mehr. Vom Bruttolohn aus rechnet der <a href="/kindergeld-rechner">Kindergeld-Rechner</a> die Günstigerprüfung. Ihr konkretes zvE finden Sie im letzten Steuerbescheid oder über den <a href="/einkommensteuer-rechner">Einkommensteuer-Rechner</a>.</p>

<h2>Warum sehen Sie den Kinderfreibetrag nicht auf der Gehaltsabrechnung?</h2>
<p>Das ist der am häufigsten missverstandene Punkt. Auf der Lohnabrechnung steht ein Kinderfreibetragszähler (z. B. "1,0"), aber Ihre <strong>Lohnsteuer sinkt dadurch nicht</strong>. Der Grund: Beim monatlichen Lohnsteuerabzug wird bereits unterstellt, dass Sie Kindergeld bekommen. Der Freibetrag wirkt dort nur auf zwei Nebensteuern:</p>

<ul>
  <li><strong>Solidaritätszuschlag</strong> — die Bemessungsgrundlage sinkt</li>
  <li><strong>Kirchensteuer</strong> — ebenfalls reduzierte Bemessungsgrundlage</li>
</ul>

<p>Die eigentliche Entlastung durch den Kinderfreibetrag entsteht erst in der Jahressteuererklärung. Wer keine Kirchensteuer zahlt und unter der Soli-Freigrenze liegt, spürt den Zähler in der monatlichen Abrechnung überhaupt nicht — was jedes Jahr zu Nachfragen bei der Lohnbuchhaltung führt. Wie sich das konkret in Ihrem Netto auswirkt, zeigt der <a href="/lohnsteuerrechner">Lohnsteuerrechner</a>.</p>

<h2>Kinderfreibetrag bei zwei, drei oder mehr Kindern</h2>
<p>Der Freibetrag gilt pro Kind. Bei mehreren Kindern addieren sich die Beträge einfach:</p>

<table>
  <thead>
    <tr><th>Anzahl Kinder</th><th>Freibetrag gesamt (Eltern zusammen)</th><th>Kindergeld pro Jahr</th></tr>
  </thead>
  <tbody>
    <tr><td>1 Kind</td><td>9.756 €</td><td>3.108 €</td></tr>
    <tr><td>2 Kinder</td><td>19.512 €</td><td>6.216 €</td></tr>
    <tr><td>3 Kinder</td><td>29.268 €</td><td>9.324 €</td></tr>
    <tr><td>4 Kinder</td><td>39.024 €</td><td>12.432 €</td></tr>
  </tbody>
</table>

<p>Die Günstigerprüfung erfolgt dabei <strong>für jedes Kind einzeln</strong>. Es kann also passieren, dass beim ersten Kind der Freibetrag gewinnt und beim zweiten das Kindergeld — weil jedes weitere Kind das zu versteuernde Einkommen weiter senkt und damit den Grenzsteuersatz drückt.</p>

<h2>Wer bekommt den Kinderfreibetrag?</h2>
<p>Anspruch besteht für jedes Kind, für das auch Kindergeldanspruch besteht:</p>
<ul>
  <li>bis zum 18. Geburtstag ohne weitere Bedingungen,</li>
  <li>bis 25, wenn das Kind in Ausbildung, Studium oder einem Freiwilligendienst ist,</li>
  <li>bis 21, wenn das Kind arbeitslos gemeldet ist,</li>
  <li>ohne Altersgrenze bei Behinderung, wenn diese vor dem 25. Geburtstag eingetreten ist und das Kind sich nicht selbst unterhalten kann.</li>
</ul>

<p>Der Freibetrag wird zeitanteilig gewährt: Ein im Juli geborenes Kind bringt für das Geburtsjahr 6/12 des Jahresbetrags.</p>

<h2>Was Sie konkret tun sollten</h2>
<ol>
  <li><strong>Steuererklärung abgeben.</strong> Ohne Erklärung gibt es keine Günstigerprüfung — bei höheren Einkommen verschenken Sie damit bares Geld.</li>
  <li><strong>Anlage Kind ausfüllen</strong>, pro Kind eine. Ohne sie läuft die Prüfung nicht.</li>
  <li><strong>Kinderfreibetragszähler prüfen.</strong> Steht er falsch (z. B. 0,5 statt 1,0 nach einer Trennung oder umgekehrt), korrigieren Sie ihn über ELSTER oder das Finanzamt — er beeinflusst Soli und Kirchensteuer sofort.</li>
  <li><strong>Kindergeld weiter beantragen</strong>, auch wenn der Freibetrag günstiger ist. Die Familienkasse zahlt aus, das Finanzamt verrechnet später.</li>
</ol>
`,
  faqs: [
    {
      question: "Wie hoch ist der Kinderfreibetrag 2026?",
      answer:
        "2026 beträgt der Kinderfreibetrag 9.756 € pro Kind und Jahr. Er setzt sich zusammen aus 6.828 € für das sächliche Existenzminimum und 2.928 € BEA-Freibetrag für Betreuung, Erziehung und Ausbildung. Je Elternteil sind das 4.878 €.",
    },
    {
      question: "Bekommt man Kindergeld und Kinderfreibetrag gleichzeitig?",
      answer:
        "Nein. Beides zusammen gibt es nicht. Das Finanzamt führt automatisch eine Günstigerprüfung durch und gewährt die für Sie vorteilhaftere Variante. Gewinnt der Freibetrag, wird das bereits ausgezahlte Kindergeld der Steuer wieder hinzugerechnet.",
    },
    {
      question: "Ab welchem Einkommen lohnt sich der Kinderfreibetrag?",
      answer:
        `Für Alleinstehende mit einem Kind und vollem Freibetrag liegt der Kipppunkt 2026 bei rund ${eur0(AB_EINZEL)} zu versteuerndem Einkommen. Bei zusammen veranlagten Ehepaaren mit einem Kind liegt er bei rund ${eur0(AB_SPLITTING)} gemeinsamem zvE. Darunter ist das Kindergeld günstiger.`,
    },
    {
      question: "Warum sinkt meine Lohnsteuer trotz Kinderfreibetrag nicht?",
      answer:
        "Beim monatlichen Lohnsteuerabzug ist bereits unterstellt, dass Sie Kindergeld erhalten. Der Kinderfreibetragszähler wirkt deshalb nur auf Solidaritätszuschlag und Kirchensteuer. Die volle Entlastung entsteht erst in der Einkommensteuererklärung.",
    },
    {
      question: "Wie hoch ist der Kinderfreibetrag bei 2 Kindern?",
      answer:
        "Bei zwei Kindern beträgt der Kinderfreibetrag 2026 insgesamt 19.512 € (2 × 9.756 €). Die Günstigerprüfung gegen das Kindergeld führt das Finanzamt für jedes Kind getrennt durch.",
    },
    {
      question: "Muss ich den Kinderfreibetrag beantragen?",
      answer:
        "Nein, ein gesonderter Antrag ist nicht nötig. Es genügt, in der Einkommensteuererklärung für jedes Kind die Anlage Kind auszufüllen. Das Finanzamt prüft dann selbst, ob Freibetrag oder Kindergeld günstiger ist.",
    },
  ],
  relatedCalculators: [
    "/kindergeld-rechner",
    "/einkommensteuer-rechner",
    "/lohnsteuerrechner",
    "/steuerfreibetrag-2026",
    "/steuerrueckerstattung-rechner",
  ],
  sources: [
    { label: "§ 32 Abs. 6 EStG — Kinderfreibetrag", url: "https://www.gesetze-im-internet.de/estg/__32.html" },
    {
      label: "BMFSFJ — Freibeträge für Kinder",
      url: "https://www.bmbfsfj.bund.de/bmbfsfj/themen/familie/familienleistungen/freibetraege-fuer-kinder",
    },
    { label: "§ 32a EStG — Einkommensteuertarif", url: "https://www.gesetze-im-internet.de/estg/__32a.html" },
  ],
};
