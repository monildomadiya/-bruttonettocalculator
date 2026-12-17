import type { BlogPost } from "@/lib/blog";
import { PFLEGE_2027_STATUS } from "@/lib/config2027";
import { BBG_2026, PV_ABSCHLAG_JE_KIND, PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF, SV_RECHENGROESSEN_2027_ENTWURF } from "@/lib/taxCalculator";

/*
 * Anlass: Google Trends DE (7 Tage bis 17.12.2026), Thema „pflegeversicherung“:
 * „wer gilt als kinderlos in der pflegeversicherung“, „was bedeutet kinderlos …“
 * und „wer ist kinderlos im sinne der pflegeversicherung“ jeweils Breakout,
 * „zahlen beamte pflegeversicherung“ +190 %, „pflegeversicherung minijob“ +160 %.
 *
 * Geprüft am 17.12.2026:
 *  - § 55 Abs. 3, 3a, 4 und § 59 Abs. 5 SGB XI (gesetze-im-internet.de): 23. Lebensjahr,
 *    Ausnahmen, Abschläge 0,25 je Kind, Nachweisfrist sechs Monate, Stief-/Adoptivkinder.
 *  - § 56 Abs. 3 SGB I: Stief- und Pflegeeltern.
 *  - Grundsätzliche Hinweise GKV-Spitzenverband vom 28.03.2024, Abschnitt 2.6: Elterneigenschaft
 *    bleibt lebenslang, verstorbenes Kind zählt. (Die dort genannte 3-Monats-Frist ist überholt.)
 *  - PNOG: BT-Drs. 21/9687 — § 55 Abs. 3 „0,6“ → „0,9“ ab 1.1.2027; § 55c (Ehegatten, 0,52) und
 *    § 59b (Arbeitgeberbeitrag Minijob) ab 1.1.2028.
 * Nach dem Bundesrat (18.12.2026) nur PFLEGE_2027_STATUS anpassen.
 */

// + 1e-9: 57,375 liegt als Gleitkommazahl knapp darunter und würde sonst abgerundet.
const eur = (n: number) => (n + 1e-9).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const pct = (n: number) => n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " %";

const Z26 = 0.006;
const Z27 = PV_ZUSCHLAG_KINDERLOS_2027_ENTWURF;
const BBG26 = BBG_2026.kvPvJahr / 12;
const BBG27 = SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr / 12;
const z26 = (b: number) => Math.min(b, BBG26) * Z26;
const z27 = (b: number) => Math.min(b, BBG27) * Z27;

const kostenZeilen = [2500, 3000, 3500, 4000, 5000, 6500]
  .map((b) => `<tr><td>${eur(b)}</td><td>${eur(z26(b))}</td><td>${eur(z27(b))}</td><td>${eur((z27(b) - z26(b)) * 12)}</td></tr>`)
  .join("\n    ");

// Arbeitnehmeranteil je Kinderzahl: 1,8 % Grundbeitrag, Zuschlag bzw. Abschläge allein beim Arbeitnehmer.
const anteil = (kinder: number, zuschlag: number) =>
  (0.018 + (kinder === 0 ? zuschlag : 0) - (kinder >= 2 ? PV_ABSCHLAG_JE_KIND * (Math.min(kinder, 5) - 1) : 0)) * 100;
const satzZeilen = [0, 1, 2, 3, 4, 5]
  .map((k) => {
    const label = k === 0 ? "kinderlos, ab 23 Jahren" : k === 1 ? "1 Kind (jedes Alter)" : k === 5 ? "5 und mehr Kinder unter 25" : `${k} Kinder unter 25`;
    return `<tr><td>${label}</td><td>${pct(anteil(k, Z26))}</td><td>${pct(anteil(k, Z27))}</td><td>${pct(anteil(k, Z27) + 0.5)}</td></tr>`;
  })
  .join("\n    ");

export const post: BlogPost = {
  slug: "pflegeversicherung-kinderlos",
  headline: "Wer gilt in der Pflegeversicherung als kinderlos?",
  metaTitle: "Pflegeversicherung: Wer gilt als kinderlos? Zuschlag 2027",
  metaDescription:
    "Kinderlos in der Pflegeversicherung ist, wer ab 23 nie ein Kind hatte. Erwachsene, Stief- und Pflegekinder zählen. Zuschlag 2027: 0,9 statt 0,6 Punkte.",
  excerpt:
    "Der Zuschlag für Kinderlose steigt 2027 von 0,6 auf 0,9 Prozentpunkte. Ob Sie ihn zahlen, hängt nicht davon ab, ob ein Kind bei Ihnen lebt: Auch erwachsene, verstorbene, Stief- und Pflegekinder zählen. Was gilt und wie Sie es nachweisen.",
  focusKeyword: "wer gilt als kinderlos in der pflegeversicherung",
  secondaryKeywords: [
    "was bedeutet kinderlos in der pflegeversicherung",
    "pflegeversicherung kinderlose",
    "pflegeversicherung beitrag kinderlose 2027",
    "kinderlosenzuschlag 2027",
    "pflegeversicherung stiefkind",
    "pflegeversicherung minijob",
    "zahlen beamte pflegeversicherung",
  ],
  category: "Sozialversicherung",
  tags: ["Pflegeversicherung", "Kinderlosenzuschlag", "Elterneigenschaft", "Sozialabgaben", "2027"],
  publishedISO: "2026-12-17",
  updatedISO: "2026-12-17",
  answer:
    "Als kinderlos gilt in der Pflegeversicherung, wer das 23. Lebensjahr vollendet hat und nie Mutter oder Vater geworden ist. Leibliche, Adoptiv-, Stief- und Pflegekinder zählen. Ein einziges Kind genügt, und zwar lebenslang, auch wenn es längst erwachsen ist oder nicht mehr lebt. Kinderlose zahlen 0,6 Prozentpunkte mehr, ab 2027 sollen es 0,9 Punkte sein.",
  keyFacts: [
    { label: "Zuschlag 2026", value: "0,6 Prozentpunkte" },
    { label: "Zuschlag ab 1.1.2027", value: `0,9 Prozentpunkte (${PFLEGE_2027_STATUS.kurz})` },
    { label: "Beginn", value: "Monat nach dem 23. Geburtstag" },
    { label: "Wer zahlt", value: "nur der Versicherte, nicht der Arbeitgeber" },
    { label: "Höchstbetrag 2027", value: `${eur(z27(99999))} im Monat` },
    { label: "Nachweis", value: "innerhalb von 6 Monaten, sonst erst ab Folgemonat" },
  ],
  content: `
<p>Auf der Lohnabrechnung steht bei der Pflegeversicherung für manche ein höherer Satz als für andere. Der Grund ist der Beitragszuschlag für Kinderlose nach § 55 Abs. 3 SGB XI. Das Gesetz meint mit „kinderlos“ aber etwas anderes als der Alltag: Es kommt nicht darauf an, ob heute ein Kind im Haushalt lebt.</p>

<h2>Was bedeutet kinderlos im Sinne der Pflegeversicherung?</h2>
<p>Kinderlos ist, wer keine <strong>Elterneigenschaft</strong> hat. Eltern sind nach dem Gesetz leibliche Eltern, Adoptiveltern, Stiefeltern und Pflegeeltern (§ 55 Abs. 3 SGB XI, § 56 SGB I). Liegt die Elterneigenschaft einmal vor, bleibt sie laut GKV-Spitzenverband lebenslang wirksam.</p>
<table>
  <thead>
    <tr><th>Situation</th><th>Gilt als kinderlos?</th></tr>
  </thead>
  <tbody>
    <tr><td>Leibliches Kind, auch erwachsen oder ausgezogen</td><td>nein</td></tr>
    <tr><td>Kind lebt beim anderen Elternteil oder im Ausland</td><td>nein</td></tr>
    <tr><td>Kind ist verstorben</td><td>nein, eine Lebendgeburt genügt</td></tr>
    <tr><td>Stiefkind, das als Kind im gemeinsamen Haushalt gelebt hat</td><td>nein</td></tr>
    <tr><td>Stiefkind, das bei der Heirat schon über der Altersgrenze war oder nie im Haushalt lebte</td><td>ja</td></tr>
    <tr><td>Pflegekind, auf Dauer aufgenommen</td><td>nein</td></tr>
    <tr><td>Adoption eines Erwachsenen über der Altersgrenze</td><td>ja</td></tr>
    <tr><td>Partner hat ein Kind, Sie sind nicht verheiratet oder verpartnert</td><td>ja</td></tr>
    <tr><td>Schwangerschaft, Kind noch nicht geboren</td><td>ja, bis zum Geburtsmonat</td></tr>
  </tbody>
</table>
<p>Die Altersgrenze bei Stief- und Adoptivkindern ist die der Familienversicherung: 18 Jahre, 23 Jahre ohne Erwerbstätigkeit und 25 Jahre in Schule oder Ausbildung.</p>

<h3>Kinderfreibetrag 0 heißt nicht kinderlos</h3>
<p>Viele verwechseln den Zuschlag mit dem Kinderfreibetrag auf der Abrechnung. Der <a href="/blog/kinderfreibetrag-zaehler-bedeutung">Kinderfreibetrag-Zähler</a> fällt weg, wenn das Kind aus dem Kindergeld herausfällt. Für die Pflegeversicherung bleiben Sie trotzdem Mutter oder Vater. Springt Ihr Pflegesatz nach dem 25. Geburtstag des einzigen Kindes auf den Satz für Kinderlose, ist die Abrechnung falsch. Nur die Abschläge ab dem zweiten Kind enden mit dem 25. Geburtstag.</p>

<h2>Wer zahlt den Zuschlag nicht, obwohl er keine Kinder hat?</h2>
<ul>
  <li><strong>Unter 23-Jährige:</strong> Der Zuschlag beginnt erst nach Ablauf des Monats, in dem Sie 23 werden.</li>
  <li><strong>Vor dem 1. Januar 1940 Geborene.</strong></li>
  <li><strong>Wehr- und Zivildienstleistende.</strong></li>
  <li><strong>Bezieher von Grundsicherungsgeld</strong> (bis Juni 2026 Bürgergeld).</li>
</ul>
<p>Rentnerinnen und Rentner ab Jahrgang 1940 zahlen den Zuschlag dagegen weiter, wenn sie nie Kinder hatten. Sie tragen den Pflegebeitrag außerdem ganz allein. Was das von der Rente übrig lässt, zeigt der <a href="/rente-brutto-netto-rechner">Rente-Brutto-Netto-Rechner</a>.</p>

<h2>Wie hoch ist der Beitrag 2026 und 2027?</h2>
<p>Der Grundbeitrag bleibt bei 3,6 %, davon zahlen Beschäftigte 1,8 %. Der Zuschlag steigt zum 1. Januar 2027 von 0,6 auf 0,9 Punkte. ${PFLEGE_2027_STATUS.satz}. Ab dem zweiten Kind unter 25 sinkt der Beitrag um je 0,25 Punkte, höchstens bis zum fünften Kind.</p>
<table>
  <thead>
    <tr><th>Arbeitnehmeranteil</th><th>2026</th><th>ab 2027</th><th>Sachsen ab 2027</th></tr>
  </thead>
  <tbody>
    ${satzZeilen}
  </tbody>
</table>
<p>In Sachsen liegt der Arbeitnehmeranteil 0,5 Punkte höher, weil der Arbeitgeber dort weniger trägt.</p>

<h3>So viel kostet der Zuschlag im Monat</h3>
<table>
  <thead>
    <tr><th>Monatsbrutto</th><th>Zuschlag 2026</th><th>Zuschlag 2027</th><th>Mehrkosten im Jahr</th></tr>
  </thead>
  <tbody>
    ${kostenZeilen}
  </tbody>
</table>
<p>Gerechnet wird bis zur Beitragsbemessungsgrenze: 2026 sind das ${eur(BBG26)} im Monat, 2027 dann ${eur(BBG27)}. Netto ist der Unterschied etwas kleiner, weil der Pflegebeitrag das zu versteuernde Einkommen mindert. Alle Sozialabgaben für Ihr Gehalt vergleicht der <a href="/sozialabgaben-rechner-2027">Sozialabgaben-Rechner 2027</a>, das gesamte Netto der <a href="/">Brutto-Netto-Rechner</a>.</p>

<h2>Wie weise ich nach, dass ich ein Kind habe?</h2>
<p>Zuständig ist die Stelle, die Ihren Beitrag abführt: bei Beschäftigten der Arbeitgeber, bei Rentnern die Rentenversicherung, bei freiwillig Versicherten und Selbstständigen die Pflegekasse. Geeignet sind zum Beispiel Geburtsurkunde, Adoptionsurkunde oder bei Stiefkindern Heiratsurkunde und Meldebescheinigung. Viele Angaben rufen die Stellen inzwischen automatisch ab.</p>
<p><strong>Die Frist kostet Geld:</strong> Weisen Sie das Kind innerhalb von sechs Monaten nach der Geburt nach, gilt der niedrigere Beitrag ab Beginn des Geburtsmonats. Danach wirkt der Nachweis erst ab dem Folgemonat (§ 55 Abs. 3a SGB XI). Für die Monate dazwischen gibt es nichts zurück.</p>
<p>Prüfen Sie deshalb die Januarabrechnung 2027. Steht dort ein Pflegesatz von 2,70 % (Sachsen 3,20 %), obwohl Sie ein Kind haben, fehlt der Nachweis. Wo die Zeile steht, zeigt der <a href="/lohnabrechnung-rechner">Lohnabrechnung-Rechner</a>.</p>

<h2>Zahlen Beamte, Minijobber und Privatversicherte den Zuschlag?</h2>
<ul>
  <li><strong>Beamte:</strong> Sie brauchen eine Pflegeversicherung, meist eine private, die die Beihilfe ergänzt. Dort richtet sich der Beitrag nicht nach dem Einkommen, einen Kinderlosenzuschlag gibt es nicht. Freiwillig gesetzlich versicherte Beamte zahlen den halben Beitragssatz und, wenn sie kinderlos sind, den Zuschlag. Was netto bleibt, zeigt der <a href="/brutto-netto-rechner-beamte">Beamten-Rechner</a>.</li>
  <li><strong>Privatversicherte Angestellte:</strong> Auch hier gibt es keinen Kinderlosenzuschlag.</li>
  <li><strong>Minijob:</strong> Auf den Minijob selbst fällt kein Pflegebeitrag an, also auch kein Zuschlag. Ab 2028 soll der Arbeitgeber einen Pflegebeitrag zahlen; Ihnen wird davon nichts abgezogen. Mehr dazu unter <a href="/blog/minijob-2027">Minijob 2027</a>.</li>
</ul>

<h2>Was sich 2028 zusätzlich ändert</h2>
<p>Das Pflegeneuordnungsgesetz führt ab 1. Januar 2028 einen weiteren Zuschlag ein: 0,52 Prozentpunkte für Mitglieder, deren Ehe- oder Lebenspartner beitragsfrei familienversichert ist. Er hat mit dem Kinderlosenzuschlag nichts zu tun. Für bestimmte Fälle gelten Ausnahmen, etwa wie in der Krankenversicherung nach § 242b SGB V.</p>

<p><em>Stand: 17. Dezember 2026. Alle Angaben ohne Gewähr, keine Rechts- oder Steuerberatung.</em></p>
`,
  faqs: [
    {
      question: "Wer gilt als kinderlos in der Pflegeversicherung?",
      answer:
        "Alle Versicherten ab 23 Jahren, die nie ein leibliches, Adoptiv-, Stief- oder Pflegekind hatten. Wer einmal Mutter oder Vater geworden ist, gilt lebenslang nicht als kinderlos, auch wenn das Kind erwachsen ist oder nicht mehr lebt.",
    },
    {
      question: "Bin ich kinderlos, wenn mein Kind über 25 ist?",
      answer:
        "Nein. Für den Kinderlosenzuschlag spielt das Alter des Kindes keine Rolle. Nur die Abschläge für das zweite bis fünfte Kind enden, sobald das jeweilige Kind 25 wird.",
    },
    {
      question: "Zählt ein Stiefkind in der Pflegeversicherung?",
      answer:
        "Ja, wenn Sie mit dem Elternteil verheiratet oder verpartnert sind und das Kind vor Erreichen der Altersgrenzen der Familienversicherung in den gemeinsamen Haushalt aufgenommen wurde. Das Kind eines Partners ohne Trauschein zählt nicht.",
    },
    {
      question: "Wie hoch ist der Pflegebeitrag für Kinderlose 2027?",
      answer: `Insgesamt 4,5 % vom Brutto, davon zahlen Beschäftigte 2,7 % (Sachsen 3,2 %). 2026 sind es 4,2 % und 2,4 %. Bei ${eur(3000)} brutto kostet der Zuschlag 2027 ${eur(z27(3000))} statt ${eur(z26(3000))} im Monat. ${PFLEGE_2027_STATUS.satz}.`,
    },
    {
      question: "Bekomme ich zu viel gezahlte Beiträge zurück?",
      answer:
        "Nach einer Geburt ja, wenn Sie das Kind innerhalb von sechs Monaten nachweisen: Dann gilt der niedrigere Beitrag rückwirkend ab dem Geburtsmonat. Kommt der Nachweis später, wirkt er erst ab dem folgenden Monat.",
    },
    {
      question: "Zahlen Beamte in die Pflegeversicherung ein?",
      answer:
        "Ja, auch Beamte müssen pflegeversichert sein. Die meisten haben neben der Beihilfe eine private Pflegepflichtversicherung. Dort gibt es keinen Kinderlosenzuschlag. Freiwillig gesetzlich versicherte Beamte zahlen den halben Beitragssatz und als Kinderlose den Zuschlag.",
    },
  ],
  relatedCalculators: [
    "/sozialabgaben-rechner-2027",
    "/",
    "/lohnabrechnung-rechner",
    "/rente-brutto-netto-rechner",
    "/brutto-netto-rechner-krankenkasse",
  ],
  sources: [
    { label: "§ 55 SGB XI — Beitragssatz, Zuschlag für Kinderlose und Abschläge", url: "https://www.gesetze-im-internet.de/sgb_11/__55.html" },
    { label: "§ 59 SGB XI — Beitragstragung (Abs. 5: Zuschlag trägt das Mitglied)", url: "https://www.gesetze-im-internet.de/sgb_11/__59.html" },
    { label: "§ 56 SGB I — Stief- und Pflegeeltern", url: "https://www.gesetze-im-internet.de/sgb_1/__56.html" },
    { label: "GKV-Spitzenverband — Grundsätzliche Hinweise zur Elterneigenschaft (PDF)", url: "https://informationsportal.de/wp-content/uploads/2024-03-28_Endfassung_GH_Beitragssatzdifferenzierung_Pflege.pdf" },
    { label: "BT-Drs. 21/9687 — Pflegeneuordnungsgesetz, Beschlussempfehlung (PDF)", url: "https://dserver.bundestag.de/btd/21/096/2109687.pdf" },
    { label: PFLEGE_2027_STATUS.quelleName, url: PFLEGE_2027_STATUS.quelle },
  ],
};
