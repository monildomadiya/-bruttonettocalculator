import type { BlogPost } from "@/lib/blog";
import { eur0, eur2, proz, werteBrutto, werteNetto, wertePlus } from "@/lib/ratgeberWerte";

/*
 * Alle Beträge kommen aus der Engine (lib/ratgeberWerte): Steuerklasse I,
 * kinderlos, ohne Kirchensteuer, Zusatzbeitrag 2,9 %. 2027 so, wie ab Januar
 * abgerechnet wird (Lohnsteuer nach PAP 2026, Sozialabgaben 2027).
 */
const STUFEN = [2000, 2500, 3000, 3500, 4000, 5000, 6000, 8000, 10000];
const zeilen = STUFEN.map((brutto) => {
  const r = werteNetto(brutto, 2027);
  return {
    brutto,
    netto: r.nettoMonat,
    quote: r.nettoMonat / brutto,
    steuer: r.steuer.summeMonat / brutto,
    sv: r.sv.summeMonat / brutto,
    quote2026: werteNetto(brutto, 2026).nettoMonat / brutto,
  };
});
const z = (brutto: number) => zeilen.find((x) => x.brutto === brutto)!;
const plus200 = wertePlus(4000, 200);
const steuerAufPlus = (werteNetto(4200).steuer.summeMonat - werteNetto(4000).steuer.summeMonat) / 200;
const kirche4000 = werteNetto(4000, 2027, { kirche: true }).steuer.kirchensteuerJahr / 12;
const sk3 = werteNetto(3500, 2027, { steuerklasse: 3 }).nettoMonat;
const sk6 = werteNetto(3500, 2027, { steuerklasse: 6 }).nettoMonat;
const p0 = (x: number) => proz(x, 0);

export const post: BlogPost = {
  slug: "wie-viel-prozent-brutto-netto",
  headline: "Wie viel Prozent bleiben vom Brutto netto? Die Quote nach Gehaltsstufen 2027",
  metaTitle: "Wie viel Prozent bleiben vom Brutto? Tabelle 2027",
  metaDescription: `Vom Brutto bleiben 2027 je nach Gehalt ${p0(z(10000).quote).replace(" %", "")}–${p0(z(2000).quote)} netto. Tabelle mit der Quote je Gehaltsstufe, Vergleich mit 2026 und warum die Quote mit steigendem Gehalt sinkt.`,
  excerpt: `Bei 2.000 € Brutto bleiben rund ${p0(z(2000).quote)} netto, bei 10.000 € nur noch ${p0(z(10000).quote)}. Warum die Netto-Quote mit steigendem Gehalt fällt, wo die Beitragsbemessungsgrenzen gegensteuern und was das für Gehaltsverhandlungen bedeutet.`,
  focusKeyword: "wie viel prozent brutto netto",
  secondaryKeywords: [
    "brutto netto unterschied prozent",
    "wie viel prozent bleibt vom brutto",
    "wie viel prozent gehen vom brutto ab",
    "brutto netto unterschied gehalt",
    "wie viel netto vom brutto",
    "netto quote gehalt",
  ],
  category: "Steuerklassen & Gehalt",
  tags: ["Brutto Netto", "Gehalt", "Sozialabgaben", "Lohnsteuer", "Gehaltsverhandlung"],
  publishedISO: "2026-08-22",
  updatedISO: "2026-12-25",
  answer: `Vom Bruttogehalt bleiben 2027 in Steuerklasse I zwischen ${p0(z(10000).quote)} und ${p0(z(2000).quote)} netto — je nach Gehaltshöhe. Bei 2.000 € Brutto sind es rund ${p0(z(2000).quote)}, bei 3.000 € etwa ${p0(z(3000).quote)}, bei 5.000 € rund ${p0(z(5000).quote)} und bei 10.000 € nur noch etwa ${p0(z(10000).quote)}. Die Quote sinkt, weil der Einkommensteuertarif progressiv ist: Jeder zusätzliche Euro wird höher besteuert als der vorherige.`,
  keyFacts: [
    ...[2000, 3000, 4000, 5000, 10000].map((b) => ({
      label: `${eur0(b)} brutto`,
      value: `${eur0(z(b).netto)} netto = ${proz(z(b).quote)}`,
    })),
    { label: "Sozialabgaben (AN-Anteil)", value: `rund ${proz(z(3000).sv)} bis zur BBG` },
  ],
  content: `
<p>"Wie viel Prozent bleiben eigentlich übrig?" ist die häufigste Frage rund um die Gehaltsabrechnung — und eine, auf die es keine einzelne Zahl gibt. Die Antwort hängt von der Gehaltshöhe ab, und zwar systematisch: <strong>Je mehr Sie verdienen, desto kleiner wird der prozentuale Anteil, der bei Ihnen ankommt.</strong></p>

<h2>Die Netto-Quote nach Gehaltsstufen</h2>
<p>Die folgende Tabelle zeigt die Werte ab Januar 2027. Annahmen: Steuerklasse I, kinderlos (also mit Pflegeversicherungszuschlag), keine Kirchensteuer, durchschnittlicher Krankenkassen-Zusatzbeitrag von 2,9 %. Die Lohnsteuer rechnen Arbeitgeber bis zu einem Beschluss der Steuerreform mit dem Programmablaufplan 2026 weiter, die Sozialabgaben gelten schon nach den Werten 2027.</p>

<table>
  <thead>
    <tr><th>Brutto / Monat</th><th>Netto / Monat 2027</th><th>Netto-Quote</th><th>Steuern</th><th>Sozialabgaben</th><th>Quote 2026</th></tr>
  </thead>
  <tbody>
${zeilen
  .map((x) => `    <tr><td>${eur0(x.brutto)}</td><td>${eur2(x.netto)}</td><td>${proz(x.quote)}</td><td>${proz(x.steuer)}</td><td>${proz(x.sv)}</td><td>${proz(x.quote2026)}</td></tr>`)
  .join("\n")}
  </tbody>
</table>

<p>Als Faustregel für Steuerklasse I gilt: <strong>Um 3.500 € Brutto bleiben rund zwei Drittel, bei 6.000 € noch etwa ${p0(z(6000).quote)}.</strong> Ihr individueller Wert weicht davon ab — Steuerklasse, Kirchensteuer, Kinder und die gewählte Krankenkasse verschieben das Ergebnis um mehrere Prozentpunkte. Für Ihr konkretes Gehalt rechnet der <a href="/">Brutto-Netto-Rechner</a> die exakte Quote aus.</p>

<p>Gegenüber 2026 sinkt die Quote leicht: Kinderlose zahlen ab Januar 2027 0,3 Prozentpunkte mehr in die Pflegeversicherung, und oberhalb der alten Beitragsbemessungsgrenzen werden Beiträge auf einen größeren Teil des Gehalts fällig. Wer Kinder hat und unter 5.812,50 € verdient, behält denselben Anteil wie 2026.</p>

<h2>Warum sinkt die Quote mit steigendem Gehalt?</h2>
<p>Zwei gegenläufige Effekte bestimmen die Kurve.</p>

<h3>1. Die Steuerprogression zieht nach oben</h3>
<p>Der deutsche Einkommensteuertarif ist progressiv aufgebaut. Er beginnt oberhalb des Grundfreibetrags von 12.348 € mit einem Eingangssteuersatz von 14 % und steigt kontinuierlich bis zum Spitzensteuersatz von 42 %. Wichtig zu verstehen: Das gilt für den <strong>Grenzsteuersatz</strong> — den Satz auf den zuletzt verdienten Euro — nicht für das gesamte Einkommen.</p>

<p>In der Tabelle sieht man das deutlich: Der Steueranteil steigt von ${proz(z(2000).steuer)} bei 2.000 € auf ${proz(z(10000).steuer)} bei 10.000 € Brutto.</p>

<h3>2. Die Sozialabgaben deckeln sich selbst</h3>
<p>Die Sozialversicherungsbeiträge wirken genau umgekehrt. Sie sind bis zu den Beitragsbemessungsgrenzen (BBG) prozentual konstant — und darüber gar nicht mehr. Für 2027:</p>

<table>
  <thead>
    <tr><th>Zweig</th><th>AN-Anteil</th><th>Beitragsbemessungsgrenze 2027</th></tr>
  </thead>
  <tbody>
    <tr><td>Rentenversicherung</td><td>9,3 %</td><td>106.200 € / Jahr (8.850 €/Monat)</td></tr>
    <tr><td>Arbeitslosenversicherung</td><td>1,3 %</td><td>106.200 € / Jahr</td></tr>
    <tr><td>Krankenversicherung</td><td>7,3 % + halber Zusatzbeitrag</td><td>76.500 € / Jahr (6.375 €/Monat)</td></tr>
    <tr><td>Pflegeversicherung</td><td>1,8 % (+0,9 % kinderlos)</td><td>76.500 € / Jahr</td></tr>
  </tbody>
</table>

<p>Deshalb fällt der Sozialabgaben-Anteil in der Tabelle bei 8.000 € Brutto: Über 6.375 € monatlich steigen KV und PV nicht mehr mit. Ab 8.850 € gilt dasselbe für Rente und Arbeitslosenversicherung. Bei 10.000 € Brutto liegt die Sozialabgabenquote nur noch bei ${proz(z(10000).sv)} statt ${proz(z(5000).sv)}.</p>

<p><strong>Die Gesamtbelastung steigt trotzdem</strong>, weil die Steuerprogression den Deckelungseffekt überkompensiert. Details zu den Grenzwerten finden Sie auf der Seite zur <a href="/beitragsbemessungsgrenze-2027">Beitragsbemessungsgrenze 2027</a>.</p>

<h2>Was das für Gehaltsverhandlungen bedeutet</h2>
<p>Der praktisch wichtigste Punkt: <strong>Von einer Gehaltserhöhung bleibt Ihnen nicht die Netto-Quote, sondern deutlich weniger.</strong> Denn der zusätzliche Betrag wird komplett mit Ihrem Grenzsteuersatz belastet — dem höchsten Satz, den Sie zahlen, nicht dem Durchschnitt.</p>

<p>Ein Beispiel: Wer bei 4.000 € Brutto ${proz(z(4000).quote)} netto behält, bekommt von 200 € mehr Brutto nicht ${eur0(200 * z(4000).quote)} netto, sondern nur rund ${eur0(plus200)} — weil auf diese 200 € rund ${p0(steuerAufPlus)} Lohnsteuer und ${proz(z(4000).sv)} Sozialabgaben entfallen. Genau das rechnet der <a href="/gehaltserhoehung-rechner">Gehaltserhöhungs-Rechner</a> exakt aus.</p>

<p>Für die Verhandlung heißt das: Argumentieren Sie in Brutto-Beträgen, aber planen Sie mit Netto. Und prüfen Sie Alternativen, die günstiger besteuert werden — Jobticket, betriebliche Altersvorsorge, Sachbezüge bis 50 € monatlich oder Zuschüsse zur Kinderbetreuung kommen oft mit deutlich höherer Netto-Ausbeute an.</p>

<h2>Was die Quote sonst noch verschiebt</h2>

<h3>Steuerklasse</h3>
<p>Der größte Hebel überhaupt. Bei gleichem Brutto von 3.500 € reicht das Netto von rund ${eur0(sk3)} in Steuerklasse III bis ${eur0(sk6)} in Steuerklasse VI. Das ist allerdings nur eine Verschiebung der monatlichen Vorauszahlung — die endgültige Jahressteuer entscheidet die Veranlagung. Der <a href="/steuerklassen">Steuerklassen-Vergleich</a> zeigt alle sechs Klassen nebeneinander.</p>

<h3>Krankenkasse</h3>
<p>Der Zusatzbeitrag variiert auch 2027 je nach Kasse deutlich. Zwischen der günstigsten bundesweiten Kasse (2,59 %) und der teuersten (4,30 %) liegen bei 4.000 € Brutto rund 24 € netto im Monat. Alle Sätze stehen in der <a href="/zusatzbeitrag-2027">Übersicht der Zusatzbeiträge 2027</a>, den Unterschied im Netto zeigt der <a href="/brutto-netto-rechner-krankenkasse">Rechner mit Krankenkassenwahl</a>.</p>

<h3>Kirchensteuer</h3>
<p>8 % (Bayern, Baden-Württemberg) oder 9 % (übrige Länder) auf die Lohnsteuer. Bei 4.000 € Brutto in Steuerklasse I sind das mit 9 % rund ${eur0(kirche4000)} im Monat — gut ein Prozentpunkt der Netto-Quote.</p>

<h3>Kinderlosenzuschlag in der Pflegeversicherung</h3>
<p>Wer über 23 ist und keine Kinder hat, zahlt ab 2027 0,9 Prozentpunkte mehr Pflegeversicherung (2026: 0,6). Umgekehrt sinkt der Beitrag mit mehreren Kindern gestaffelt — ab zwei Kindern unter 25 Jahren um je 0,25 Prozentpunkte pro Kind, bis maximal 1,0 Prozentpunkt.</p>

<h2>Die drei Zahlen, die Sie kennen sollten</h2>
<ol>
  <li><strong>Netto-Quote</strong> — was insgesamt vom Brutto übrig bleibt. Relevant für die Haushaltsplanung.</li>
  <li><strong>Durchschnittssteuersatz</strong> — Ihre gesamte Steuer geteilt durch das zu versteuernde Einkommen. Relevant für den Vergleich über Jahre.</li>
  <li><strong>Grenzsteuersatz</strong> — was der nächste verdiente Euro kostet. Relevant für jede Entscheidung über Mehrarbeit, Nebenjob oder Gehaltserhöhung.</li>
</ol>

<p>Verwechselt werden vor allem die letzten beiden — mit dem Ergebnis, dass Menschen Gehaltserhöhungen systematisch überschätzen und Zusatzverdienste falsch bewerten.</p>
`,
  faqs: [
    {
      question: "Wie viel Prozent bleiben vom Brutto netto?",
      answer:
        `2027 bleiben in Steuerklasse I je nach Gehaltshöhe zwischen ${p0(z(10000).quote)} und ${p0(z(2000).quote)} des Bruttos übrig. Bei 2.000 € Brutto sind es rund ${p0(z(2000).quote)}, bei 3.000 € etwa ${p0(z(3000).quote)}, bei 5.000 € rund ${p0(z(5000).quote)} und bei 10.000 € nur noch etwa ${p0(z(10000).quote)}.`,
    },
    {
      question: "Warum bleibt bei höherem Gehalt prozentual weniger übrig?",
      answer:
        "Weil der Einkommensteuertarif progressiv ist: Der Grenzsteuersatz steigt von 14 % oberhalb des Grundfreibetrags bis auf 42 %. Die Sozialabgaben wirken zwar gegenläufig, weil sie oberhalb der Beitragsbemessungsgrenzen nicht weiter steigen, gleichen die Progression aber nicht aus.",
    },
    {
      question: "Wie viel Prozent sind Sozialabgaben vom Brutto?",
      answer:
        "Der Arbeitnehmeranteil liegt 2027 bei 21,15 % des Bruttos, für Kinderlose ab 23 bei 22,05 %: 9,3 % Rente, 1,3 % Arbeitslosenversicherung, 7,3 % plus halber Zusatzbeitrag Krankenversicherung und 1,8 % Pflegeversicherung (plus 0,9 % für Kinderlose). Oberhalb der Beitragsbemessungsgrenzen sinkt der prozentuale Anteil.",
    },
    {
      question: "Wie viel netto bleibt von einer Gehaltserhöhung?",
      answer:
        `Deutlich weniger als die durchschnittliche Netto-Quote. Der zusätzliche Betrag wird mit dem Grenzsteuersatz belastet. Bei 4.000 € Ausgangsgehalt bleiben von 200 € mehr Brutto nur rund ${eur0(plus200)} netto, obwohl die durchschnittliche Netto-Quote bei ${proz(z(4000).quote)} liegt.`,
    },
    {
      question: "Bei welchem Brutto bleiben 3.000 € netto?",
      answer:
        `In Steuerklasse I ohne Kirchensteuer sind dafür 2027 rund ${eur0(werteBrutto(3000))} Bruttomonatsgehalt nötig. Der genaue Wert hängt von Steuerklasse, Krankenkasse und Kinderfreibeträgen ab und lässt sich mit dem Netto-zu-Brutto-Rechner exakt bestimmen.`,
    },
  ],
  relatedCalculators: [
    "/",
    "/gehaltserhoehung-rechner",
    "/rechner/netto-zu-brutto",
    "/beitragsbemessungsgrenze-2027",
    "/brutto-netto-rechner-krankenkasse",
  ],
  sources: [
    { label: "§ 32a EStG — Einkommensteuertarif", url: "https://www.gesetze-im-internet.de/estg/__32a.html" },
    { label: "BMF — Programmablaufpläne für den Lohnsteuerabzug", url: "https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml" },
    { label: "§ 241 SGB V — Allgemeiner Beitragssatz", url: "https://www.gesetze-im-internet.de/sgb_5/__241.html" },
  ],
};
