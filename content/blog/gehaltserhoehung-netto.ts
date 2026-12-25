import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, proz, werteNetto, wertePlus } from "@/lib/ratgeberWerte";

/*
 * Alle Beträge kommen aus der Engine (lib/ratgeberWerte): Steuerklasse I,
 * kinderlos, ohne Kirchensteuer. 2027 so, wie ab Januar abgerechnet wird
 * (Lohnsteuer nach PAP 2026, Sozialabgaben 2027).
 */
const FAELLE: [number, number][] = [[2500, 100], [3000, 150], [3500, 200], [4000, 200], [5000, 300], [6500, 500]];
const zeilen = FAELLE.map(([brutto, plus]) => {
  const netto = wertePlus(brutto, plus);
  return { brutto, plus, netto, anteil: netto / plus };
});
const f = (brutto: number) => zeilen.find((x) => x.brutto === brutto)!;
const bsp = f(4000);
const alt4000 = werteNetto(4000).nettoMonat;
const quote4000 = alt4000 / 4000;
const plusProzent = bsp.netto / alt4000;
const hoch = Math.round(f(2500).anteil * 100);
const tief = Math.round(f(5000).anteil * 100);
const bruttoFuer50 = 50 / bsp.anteil;

export const post: BlogPost = {
  slug: "gehaltserhoehung-netto",
  headline: `Gehaltserhöhung: Warum von 200 € brutto nur ${eur0(bsp.netto)} netto ankommen`,
  metaTitle: "Gehaltserhöhung netto 2027: Was von der Erhöhung bleibt",
  metaDescription: `Von einer Gehaltserhöhung bleiben 2027 nur ${tief}–${hoch} % netto — nicht die übliche Netto-Quote. Tabelle nach Gehalt und Alternativen, die mehr netto bringen.`,
  excerpt: `Bei 4.000 € Brutto bleiben von 200 € Erhöhung nur ${eur0(bsp.netto)} netto übrig. Der Grund ist der Grenzsteuersatz, nicht die durchschnittliche Abgabenquote — und genau deshalb sind steuerfreie Gehaltsbausteine oft die bessere Verhandlung.`,
  focusKeyword: "gehaltserhöhung netto",
  secondaryKeywords: [
    "wie viel bleibt von der gehaltserhöhung",
    "wie berechnet man gehaltserhöhung",
    "lohnt sich gehaltserhöhung",
    "wie hoch gehaltserhöhung 2027",
    "gehaltserhöhung brutto netto",
    "grenzsteuersatz gehaltserhöhung",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["Gehaltserhöhung", "Grenzsteuersatz", "Gehaltsverhandlung", "Netto", "Sachbezug"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer: `Von einer Gehaltserhöhung bleibt deutlich weniger als die übliche Netto-Quote übrig — 2027 typischerweise ${tief} bis ${hoch} %. Bei 4.000 € Ausgangsgehalt in Steuerklasse I kommen von 200 € mehr Brutto nur ${eur2(bsp.netto)} netto an. Der Grund: Der zusätzliche Betrag wird komplett mit dem Grenzsteuersatz belastet, also dem Satz auf den zuletzt verdienten Euro, nicht mit dem niedrigeren Durchschnittssteuersatz.`,
  keyFacts: [
    ...zeilen.slice(0, 5).map((x) => ({
      label: `${eur0(x.brutto)} + ${eur0(x.plus)}`,
      value: `${eur2(x.netto)} netto — ${proz(x.anteil)}`,
    })),
    { label: "Steuerfreier Sachbezug", value: "50 € / Monat — 100 % netto" },
  ],
  content: `
<p>Die Gehaltsverhandlung lief gut, 200 € mehr sind zugesagt — und auf der ersten Abrechnung stehen ${eur0(bsp.netto)}. Das ist kein Fehler der Lohnbuchhaltung, sondern die zwangsläufige Folge eines progressiven Steuertarifs. Wer das vorher weiß, verhandelt anders.</p>

<h2>Was von der Erhöhung tatsächlich bleibt</h2>
<p>Werte ab Januar 2027, Steuerklasse I, kinderlos, ohne Kirchensteuer:</p>

<table>
  <thead>
    <tr><th>Ausgangsgehalt</th><th>Erhöhung brutto</th><th>davon netto</th><th>Anteil</th><th>Grenzbelastung</th></tr>
  </thead>
  <tbody>
${zeilen
  .map((x) => `    <tr><td>${eur0(x.brutto)}</td><td>${eur0(x.plus)}</td><td>${eur2(x.netto)}</td><td>${proz(x.anteil)}</td><td>${proz(1 - x.anteil)}</td></tr>`)
  .join("\n")}
  </tbody>
</table>

<p>Zwei Beobachtungen lohnen den zweiten Blick.</p>

<p><strong>Die Quote sinkt mit steigendem Gehalt</strong> — von ${hoch} % bei 2.500 € auf rund ${tief} % bei 5.000 €. Das ist die Steuerprogression: Jeder zusätzliche Euro wird höher besteuert als der vorherige.</p>

<p><strong>Bei 6.500 € steigt sie wieder auf ${proz(f(6500).anteil)}.</strong> Das wirkt widersprüchlich, hat aber einen klaren Grund: Ab einem Monatsbrutto von 6.375 € ist 2027 die Beitragsbemessungsgrenze für Kranken- und Pflegeversicherung erreicht. Auf den Teil darüber fallen keine KV- und PV-Beiträge mehr an — für Kinderlose rund 11 Prozentpunkte weniger Abgaben auf jeden weiteren Euro. Details zu den Grenzwerten auf der Seite zur <a href="/beitragsbemessungsgrenze-2027">Beitragsbemessungsgrenze 2027</a>.</p>

<h2>Warum Durchschnitt und Grenze so weit auseinanderliegen</h2>
<p>Bei 4.000 € Brutto liegt die Netto-Quote insgesamt bei ${proz(quote4000)}. Auf die Erhöhung bezogen sind es nur ${proz(bsp.anteil)}. Der Unterschied von rund ${Math.round((quote4000 - bsp.anteil) * 100)} Prozentpunkten hat zwei Ursachen:</p>

<ul>
  <li><strong>Grundfreibetrag und Pauschbeträge sind bereits verbraucht.</strong> Die ersten 12.348 € Jahreseinkommen bleiben steuerfrei, dazu kommen Arbeitnehmer-Pauschbetrag und Vorsorgeaufwendungen. Diese Entlastungen drücken den Durchschnitt — auf den zusätzlichen Euro wirken sie nicht mehr.</li>
  <li><strong>Der Tarif steigt.</strong> Der Grenzsteuersatz klettert von 14 % oberhalb des Grundfreibetrags bis auf 42 %. Zusammen mit rund 22 % Sozialabgaben landet die Grenzbelastung schnell bei 45 % und mehr.</li>
</ul>

<p>Ihr persönlicher Wert lässt sich exakt bestimmen — der <a href="/gehaltserhoehung-rechner">Gehaltserhöhungs-Rechner</a> zeigt für eine konkrete Erhöhung, was netto ankommt.</p>

<h2>Was stattdessen mehr bringt</h2>
<p>Wenn vom Bruttoplus die Hälfte verloren geht, lohnt der Blick auf Bausteine, die steuer- und beitragsfrei bleiben. Aus Arbeitgebersicht kosten sie dasselbe — bei Ihnen kommt deutlich mehr an.</p>

<table>
  <thead>
    <tr><th>Baustein</th><th>Grenze</th><th>Was netto ankommt</th></tr>
  </thead>
  <tbody>
    <tr><td>Sachbezug (z. B. Gutscheinkarte)</td><td>50 € / Monat</td><td>100 %</td></tr>
    <tr><td>Kinderbetreuungszuschuss (nicht schulpflichtige Kinder)</td><td>unbegrenzt</td><td>100 %</td></tr>
    <tr><td>Jobticket (zusätzlich zum Lohn)</td><td>tatsächliche Kosten</td><td>100 %</td></tr>
    <tr><td>Dienstfahrrad (zusätzlich zum Lohn)</td><td>—</td><td>100 %</td></tr>
    <tr><td>Aufmerksamkeiten zu persönlichen Anlässen</td><td>60 € je Anlass</td><td>100 %</td></tr>
    <tr><td>Betriebliche Altersvorsorge</td><td>354 € / Monat SV-frei (2027)</td><td>voll gespart, später versteuert</td></tr>
    <tr><td>Gehaltserhöhung</td><td>—</td><td>ca. ${tief} – ${hoch} %</td></tr>
  </tbody>
</table>

<p>Ein Rechenbeispiel: 50 € Sachbezug entsprechen für Sie netto einer Bruttoerhöhung von rund ${eur0(bruttoFuer50)} — fast das Doppelte, bei geringeren Kosten für den Arbeitgeber, weil auch dessen Sozialversicherungsanteil entfällt.</p>

<p><strong>Wichtige Einschränkung:</strong> Diese Bausteine erhöhen nicht Ihr Bruttogehalt. Das ist relevant für alles, was daran hängt — Rentenanwartschaften, Arbeitslosengeld, Krankengeld, Elterngeld und die Verhandlungsbasis beim nächsten Arbeitgeber. Wer kurz vor Elternzeit oder Ruhestand steht oder in absehbarer Zeit wechseln will, fährt mit dem Brutto besser. Bei der bAV kommt hinzu, dass die Auszahlung später verbeitragt wird — siehe <a href="/blog/betriebliche-altersvorsorge-lohnt-sich">bAV: lohnt sich die Entgeltumwandlung?</a></p>

<h2>Reicht die Erhöhung gegen die Inflation?</h2>
<p>Eine Erhöhung ist real nur dann eine Verbesserung, wenn sie nach Steuern über der Preissteigerung liegt. Die Rechnung dazu:</p>

<ol>
  <li>Netto-Plus ermitteln — bei 4.000 € und 200 € Erhöhung sind das ${eur2(bsp.netto)}.</li>
  <li>Ins Verhältnis zum bisherigen Netto setzen: ${eur2(bsp.netto)} auf ${eur2(alt4000)} entspricht <strong>${proz(plusProzent)} mehr netto</strong>.</li>
  <li>Mit der Inflationsrate vergleichen. Liegt sie darunter, ist es ein realer Zuwachs.</li>
</ol>

<p>Der Bruttoanstieg von 5,0 % schrumpft netto also auf ${proz(plusProzent)}. Wer in der Verhandlung nur die Brutto-Prozentzahl im Blick hat, überschätzt den tatsächlichen Zugewinn systematisch.</p>

<h2>Der Sonderfall: kalte Progression</h2>
<p>Eine Erhöhung, die exakt die Inflation ausgleicht, führt trotzdem zu einer höheren Steuerquote — weil der Tarif in einen höheren Bereich hineinwächst. Der Gesetzgeber verschiebt die Eckwerte deshalb regelmäßig nach rechts; der Regierungsentwurf zur Steuerreform sieht einen Grundfreibetrag von 12.564 € für 2027 und 12.900 € für 2028 vor (2026: 12.348 €). Beschlossen ist er noch nicht. Was die Reform netto bringen würde, zeigt die Seite zur <a href="/brutto-netto-rechner-2027">Steuerreform 2027</a>.</p>

<h2>Für die Verhandlung</h2>
<ol>
  <li><strong>Fordern Sie brutto, planen Sie netto.</strong> Rechnen Sie vorher aus, welches Brutto Ihr Netto-Ziel erreicht — der <a href="/rechner/netto-zu-brutto">Netto-zu-Brutto-Rechner</a> macht genau das.</li>
  <li><strong>Fragen Sie nach dem Gesamtbudget, nicht nach dem Gehalt.</strong> Wenn der Arbeitgeber 250 € pro Monat aufwenden kann, lässt sich daraus mit Sachbezug und Jobticket mehr Netto bauen als mit einer reinen Erhöhung.</li>
  <li><strong>Prüfen Sie den Zeitpunkt.</strong> Eine Erhöhung im Januar wirkt zwölf Monate, eine im Oktober drei — für das Jahresergebnis ein Unterschied, der in der Verhandlung selten angesprochen wird.</li>
  <li><strong>Denken Sie an Folgewirkungen.</strong> Ein höheres Brutto erhöht Rentenpunkte und die Bemessungsgrundlage aller Lohnersatzleistungen. Steuerfreie Extras tun das nicht.</li>
</ol>
`,
  faqs: [
    {
      question: "Wie viel bleibt von einer Gehaltserhöhung netto übrig?",
      answer:
        `2027 typischerweise ${tief} bis ${hoch} %. Bei 4.000 € Ausgangsgehalt in Steuerklasse I bleiben von 200 € Erhöhung ${eur2(bsp.netto)} netto, bei 2.500 € und 100 € Erhöhung sind es ${eur2(f(2500).netto)}. Die Quote sinkt mit steigendem Einkommen, weil der Grenzsteuersatz steigt.`,
    },
    {
      question: "Warum bleibt von der Gehaltserhöhung so wenig übrig?",
      answer:
        "Weil der zusätzliche Betrag mit dem Grenzsteuersatz belastet wird, nicht mit dem Durchschnittssteuersatz. Grundfreibetrag und Pauschbeträge sind bereits durch das bisherige Gehalt verbraucht; auf jeden weiteren Euro wirken sie nicht mehr. Dazu kommen rund 22 % Sozialabgaben.",
    },
    {
      question: "Wie berechnet man das Netto einer Gehaltserhöhung?",
      answer:
        "Nicht durch Multiplikation mit der bisherigen Netto-Quote — das überschätzt das Ergebnis deutlich. Berechnen Sie stattdessen das Netto für das alte und für das neue Bruttogehalt und bilden Sie die Differenz. Genau das macht der Gehaltserhöhungs-Rechner.",
    },
    {
      question: "Was bringt netto mehr als eine Gehaltserhöhung?",
      answer:
        "Steuer- und beitragsfreie Bausteine: Sachbezug bis 50 € monatlich, Kinderbetreuungszuschuss für nicht schulpflichtige Kinder, Jobticket und Dienstfahrrad bei Gewährung zusätzlich zum Arbeitslohn. Davon kommen 100 % an statt gut der Hälfte — sie erhöhen allerdings nicht die Bemessungsgrundlage für Rente und Lohnersatzleistungen.",
    },
    {
      question: "Warum bleibt bei sehr hohen Gehältern anteilig wieder mehr übrig?",
      answer:
        "Ab 6.375 € Monatsbrutto ist 2027 die Beitragsbemessungsgrenze für Kranken- und Pflegeversicherung erreicht (2026: 5.812,50 €). Auf den darüber liegenden Teil fallen diese Beiträge nicht mehr an — je nach Kinderzahl rund 10 bis 11 Prozentpunkte weniger Abgaben auf jeden weiteren Euro, was die steigende Steuerprogression teilweise ausgleicht.",
    },
  ],
  relatedCalculators: [
    "/gehaltserhoehung-rechner",
    "/rechner/netto-zu-brutto",
    "/brutto-netto-rechner-2027",
    "/beitragsbemessungsgrenze-2027",
    "/bav-rechner",
  ],
  sources: [
    { label: "§ 32a EStG — Einkommensteuertarif", url: "https://www.gesetze-im-internet.de/estg/__32a.html" },
    { label: "§ 8 Abs. 2 EStG — Sachbezüge und 50-Euro-Freigrenze", url: "https://www.gesetze-im-internet.de/estg/__8.html" },
    { label: "§ 3 Nr. 33 EStG — Kinderbetreuungszuschuss", url: "https://www.gesetze-im-internet.de/estg/__3.html" },
  ],
};
