import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, werteAb, werteNetto } from "@/lib/ratgeberWerte";
import { MINIJOB_GRENZE } from "@/lib/config2027";

/* Arbeitnehmeranteil kinderlos, amtliches Verfahren (§ 20 Abs. 2a SGB IV, Faktor F 2027: 0,7683). */
const VOLL_2027 = 0.2205;
const zeilen = [650, 800, 1000, 1200, 1500, 1800, 2000].map((b) => {
  const r = werteNetto(b, 2027);
  return { b, sv: r.sv.summeMonat, voll: b * VOLL_2027, netto: r.nettoMonat, netto26: werteNetto(b, 2026).nettoMonat };
});
const z = (b: number) => zeilen.find((x) => x.b === b)!;
/** Ab diesem Bruttolohn fällt in Steuerklasse I/IV Lohnsteuer an. */
const STEUER_AB = werteAb((r) => r.steuer.einkommensteuerJahr > 0, 2027);

export const post: BlogPost = {
  slug: "midijob-uebergangsbereich",
  headline: "Midijob 2027: Der Übergangsbereich von 633 € bis 2.000 € erklärt",
  metaTitle: "Midijob 2027: Übergangsbereich 633 € bis 2.000 €",
  metaDescription:
    `Midijob 2027: ab 633,01 € bis 2.000 €. Bei 1.000 € brutto zahlen Sie ${eur0(z(1000).sv)} statt ${eur0(z(1000).voll)} Sozialabgaben. So rechnet der Übergangsbereich, mit Netto-Tabelle.`,
  excerpt:
    `Zwischen 633,01 € und 2.000 € zahlen Beschäftigte 2027 weniger Sozialabgaben, sind aber voll versichert. Bei 1.000 € brutto sind es ${eur2(z(1000).sv)} statt ${eur2(z(1000).voll)}.`,
  focusKeyword: "midijob 2027",
  secondaryKeywords: [
    "was ist midijob",
    "wie hoch ist midijob 2027",
    "übergangsbereich 2027",
    "midijob grenze 2000 euro",
    "midijob berechnen",
    "lohnt sich midijob",
  ],
  category: "Job & Sonderfälle",
  tags: ["Midijob", "Übergangsbereich", "Sozialversicherung", "Minijob", "Teilzeit"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer:
    `Ein Midijob liegt 2027 vor, wenn Sie regelmäßig zwischen 633,01 € und 2.000 € im Monat verdienen (2026: ab 603,01 €). Sie sind voll sozialversichert, zahlen aber weniger Beiträge: bei 1.000 € brutto ${eur2(z(1000).sv)} statt ${eur2(z(1000).voll)}. Der Anteil steigt bis 2.000 € auf den vollen Satz. Die Rente wird trotzdem aus dem vollen Lohn berechnet.`,
  keyFacts: [
    { label: "Untergrenze 2027", value: "633,01 € (2026: 603,01 €)" },
    { label: "Obergrenze", value: "2.000 € im Monat" },
    { label: "Abgaben bei 650 €", value: `${eur2(z(650).sv)} statt ${eur2(z(650).voll)}` },
    { label: "Abgaben bei 1.000 €", value: `${eur2(z(1000).sv)} statt ${eur2(z(1000).voll)}` },
    { label: "Abgaben bei 1.500 €", value: `${eur2(z(1500).sv)} statt ${eur2(z(1500).voll)}` },
    { label: "Rentenanspruch", value: "aus dem vollen Brutto" },
  ],
  content: `
<p>Ohne den Übergangsbereich würden direkt über der Minijob-Grenze die vollen Sozialabgaben anfallen. Wer 640 € verdient, hätte dann weniger netto als jemand mit 630 €. Der Midijob verhindert das: Der Beitrag beginnt fast bei null und steigt mit dem Lohn.</p>

<h2>Was Sie 2027 im Midijob zahlen</h2>
<p>Arbeitnehmeranteil zur Sozialversicherung und Netto in Steuerklasse I, kinderlos, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %:</p>

<table>
  <thead>
    <tr><th>Brutto</th><th>Abgaben im Midijob</th><th>Voller Satz (22,05 %)</th><th>Netto 2027</th><th>Netto 2026</th></tr>
  </thead>
  <tbody>
${zeilen.map((x) => `    <tr><td>${eur0(x.b)}</td><td>${eur2(x.sv)}</td><td>${eur2(x.voll)}</td><td><strong>${eur2(x.netto)}</strong></td><td>${eur2(x.netto26)}</td></tr>`).join("\n")}
  </tbody>
</table>

<p>Weil die Untergrenze zum 1. Januar 2027 steigt, bleibt bei kleinen Midijobs etwas mehr übrig als 2026. Ihren eigenen Lohn rechnet der <a href="/midijob-rechner">Midijob-Rechner</a> aus.</p>

<h2>So wird der Beitrag berechnet</h2>
<p>Die Beitragssätze sind dieselben wie bei jedem anderen Job. Sie werden aber nicht auf den ganzen Lohn angewendet, sondern auf einen kleineren, rechnerischen Betrag (§ 20 Abs. 2a SGB IV):</p>

<ul>
  <li><strong>Für den Gesamtbeitrag</strong> gilt eine leicht gekürzte beitragspflichtige Einnahme.</li>
  <li><strong>Für Ihren eigenen Anteil</strong> gilt ein noch kleinerer Betrag. Er beginnt an der Untergrenze bei null und erreicht bei 2.000 € den vollen Lohn.</li>
</ul>

<p>Den Rest zahlt der Arbeitgeber. Knapp über der Minijob-Grenze trägt er deshalb mehr als die üblichen rund 21 %.</p>

<h2>Die Rente wird nicht gekürzt</h2>
<p>Obwohl Sie weniger einzahlen, zählt für die Rente der volle Bruttolohn. Seit 2019 werden die Entgeltpunkte nicht mehr gekürzt: Wer 1.000 € verdient, sammelt Rentenpunkte für 1.000 €. Wie viele das sind, zeigt der <a href="/rentenpunkte-rechner">Rentenpunkte-Rechner</a>.</p>

<h2>Voller Versicherungsschutz, anders als im Minijob</h2>
<table>
  <thead>
    <tr><th>Leistung</th><th>Minijob (bis ${MINIJOB_GRENZE[2027]} €)</th><th>Midijob (633,01 bis 2.000 €)</th></tr>
  </thead>
  <tbody>
    <tr><td>Eigener Krankenversicherungsschutz</td><td>nein</td><td>ja</td></tr>
    <tr><td>Krankengeld</td><td>nein</td><td>ja</td></tr>
    <tr><td>Anspruch auf Arbeitslosengeld I</td><td>nein</td><td>ja</td></tr>
    <tr><td>Rentenanspruch</td><td>gering, mehr nur mit Eigenbeitrag</td><td>immer, aus vollem Brutto</td></tr>
    <tr><td>Pflegeversicherung</td><td>nein</td><td>ja</td></tr>
  </tbody>
</table>

<p>Wer sonst nicht abgesichert ist, bekommt so eine eigene Krankenversicherung und Ansprüche auf Kranken- und Arbeitslosengeld. Was im Minijob gilt, steht im Beitrag <a href="/blog/minijob-2027">Minijob 2027</a>.</p>

<h2>Lohnsteuer im Midijob</h2>
<p>Der Übergangsbereich gilt nur für die Sozialversicherung. Die <strong>Lohnsteuer richtet sich ganz normal nach Ihrer Steuerklasse</strong>, eine Pauschalsteuer wie im Minijob gibt es nicht.</p>

<p>In den Steuerklassen I und IV fällt bis rund ${eur0(STEUER_AB)} brutto im Monat keine Lohnsteuer an, in Klasse III auf keinen Midijob. In <strong>Steuerklasse V</strong> und bei einem Zweitjob in <strong>Klasse VI</strong> wird dagegen fast vom ersten Euro an Steuer einbehalten. Das schmälert den Vorteil deutlich.</p>

<h2>Sonderfälle</h2>
<p>Auch bei passendem Verdienst gilt die Regelung nicht immer:</p>
<ul>
  <li><strong>Auszubildende:</strong> Für sie gilt der Übergangsbereich nie, egal wie hoch die Vergütung ist.</li>
  <li><strong>Werkstudenten:</strong> Bei ihnen senkt der Übergangsbereich nur den Rentenbeitrag, die anderen Beiträge fallen ohnehin weg. Der <a href="/werkstudent-rechner">Werkstudent-Rechner</a> rechnet diesen Fall.</li>
  <li><strong>Kurzfristige Beschäftigung:</strong> Bis 70 Arbeitstage oder drei Monate im Jahr fallen gar keine Beiträge an.</li>
  <li><strong>Mehrere Jobs zusammen über 2.000 €:</strong> Dann gelten für alle die vollen Beiträge.</li>
</ul>

<h2>Schwankendes Entgelt</h2>
<p>Maßgeblich ist das <strong>regelmäßige</strong> Arbeitsentgelt, also der voraussichtliche Jahresverdienst geteilt durch zwölf. Einmalzahlungen wie Weihnachtsgeld zählen mit. Wer knapp unter 2.000 € liegt und ein 13. Gehalt bekommt, rutscht deshalb schnell darüber. Der Beitrag zu <a href="/blog/weihnachtsgeld-urlaubsgeld-unterschied">Weihnachts- und Urlaubsgeld</a> erklärt, wie Sonderzahlungen behandelt werden.</p>

<p>Ein einzelner Monat über 2.000 € ist kein Problem, solange der Durchschnitt stimmt. In diesem Monat gelten allerdings die vollen Beiträge.</p>

<h2>Lohnt sich ein Midijob?</h2>
<p>Gegenüber einem Minijob meistens ja:</p>

<ul>
  <li><strong>Bei 650 € brutto</strong> gehen ${eur2(z(650).sv)} Sozialabgaben ab. Dafür sind Sie kranken-, pflege-, renten- und arbeitslosenversichert.</li>
  <li><strong>Ab etwa 1.200 €</strong> wird der Vorteil spürbar kleiner, der Versicherungsschutz bleibt.</li>
  <li><strong>Weniger lohnt es sich</strong> in Steuerklasse V, oder wenn Sie über Ihren Partner kostenlos familienversichert sind und keine eigenen Ansprüche brauchen.</li>
</ul>

<p>Zum Vergleich: Wer sich ohne Job freiwillig gesetzlich krankenversichert, zahlt dafür mehr als 200 € im Monat.</p>
`,
  faqs: [
    {
      question: "Was ist ein Midijob 2027?",
      answer:
        "Ein Job mit einem regelmäßigen Verdienst von 633,01 € bis 2.000 € im Monat. 2026 beginnt der Bereich bei 603,01 €. Sie sind voll sozialversichert, zahlen aber einen kleineren Anteil, der bis 2.000 € auf den vollen Satz steigt.",
    },
    {
      question: "Wie hoch sind die Abgaben im Midijob?",
      answer:
        `2027 zahlen Kinderlose bei 650 € brutto ${eur2(z(650).sv)}, bei 1.000 € ${eur2(z(1000).sv)} und bei 1.500 € ${eur2(z(1500).sv)} Sozialabgaben. Mit dem vollen Satz wären es ${eur2(z(650).voll)}, ${eur2(z(1000).voll)} und ${eur2(z(1500).voll)}. Bei 2.000 € gilt der volle Satz.`,
    },
    {
      question: "Bekomme ich im Midijob weniger Rente?",
      answer:
        "Nein. Seit 2019 zählt für die Rente der volle Bruttolohn, obwohl Sie weniger einzahlen. Wer 1.000 € verdient, sammelt Rentenpunkte für 1.000 €.",
    },
    {
      question: "Lohnt sich ein Midijob gegenüber einem Minijob?",
      answer:
        `Meistens ja. Bei 650 € brutto zahlen Sie ${eur2(z(650).sv)} und bekommen dafür eine eigene Kranken- und Pflegeversicherung, Krankengeld und Ansprüche auf Arbeitslosengeld. In Steuerklasse V oder mit kostenloser Familienversicherung kann der Minijob günstiger sein.`,
    },
    {
      question: "Zahle ich im Midijob Lohnsteuer?",
      answer:
        `Ja, nach Ihrer Steuerklasse. In den Klassen I und IV fällt bis rund ${eur0(STEUER_AB)} brutto keine Lohnsteuer an, in Klasse III auf keinen Midijob. In Klasse V und VI wird fast vom ersten Euro an Steuer abgezogen.`,
    },
    {
      question: "Was passiert, wenn ich einmal über 2.000 € verdiene?",
      answer:
        "Nichts, solange der Durchschnitt stimmt: Es zählt der voraussichtliche Jahresverdienst geteilt durch zwölf. Weihnachtsgeld und andere feste Einmalzahlungen gehören dazu. In dem Monat über 2.000 € gelten die vollen Beiträge.",
    },
  ],
  relatedCalculators: [
    "/midijob-rechner",
    "/minijob-rechner",
    "/rentenpunkte-rechner",
    "/werkstudent-rechner",
  ],
  sources: [
    { label: "§ 20 Abs. 2 SGB IV — Übergangsbereich", url: "https://www.gesetze-im-internet.de/sgb_4/__20.html" },
    { label: "§ 8 SGB IV — Geringfügige Beschäftigung", url: "https://www.gesetze-im-internet.de/sgb_4/__8.html" },
    { label: "§ 70 SGB VI — Ermittlung der Entgeltpunkte", url: "https://www.gesetze-im-internet.de/sgb_6/__70.html" },
  ],
};
