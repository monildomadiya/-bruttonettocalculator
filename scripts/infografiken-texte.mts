/**
 * Texte zu den 10 Infografiken, mit denselben Engine-Zahlen wie die Bilder
 * (scripts/generate-infografiken.mts). Schreibt
 *   marketing/infografiken/posts.json             Daten für infografiken-hochladen.mjs
 *   marketing/infografiken-formular-fertig.md     zum Kopieren ins Admin-Formular
 *
 * AUSFÜHREN:  npm run infografiken:texte
 *
 * Nach jeder Änderung an der Engine Bilder, Texte und die Beiträge in Cloudinary
 * erneuern: Die Beiträge liegen nicht im Repo, ein lokaler Build zeigt sie nicht.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ARBEITNEHMER_PAUSCHBETRAG, BBG_2026, GRUNDFREIBETRAG, SV_RECHENGROESSEN_2027_ENTWURF } from "../lib/taxCalculator.ts";
import { lohnsteuerMitReform, netto, reformPlus } from "./infografiken-zahlen.mts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STAND = "25.12.2026";

interface Beitrag {
  nr: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  calculator: string;
  alt: string;
  facts: { label: string; value: string }[];
  body: string;
}

const zahl = (n: number, d: number) => n.toLocaleString("de-DE", { minimumFractionDigits: d, maximumFractionDigits: d });
const e0 = (n: number) => `${zahl(n, 0)} €`;
const e2 = (n: number) => `${zahl(n, 2)} €`;
const pct = (n: number) => `${zahl(n, 1)} %`;

const BBG_TEXT = {
  kv2026: e0(BBG_2026.kvPvJahr),
  rv2026: e0(BBG_2026.rvAlvJahr),
  kv2027: e0(SV_RECHENGROESSEN_2027_ENTWURF.kvPvBbgJahr),
};
const GRUNDFREIBETRAG_TEXT = { heute: e0(GRUNDFREIBETRAG.amtlich2026), entwurf: e0(GRUNDFREIBETRAG.entwurf2027) };

const ANNAHME =
  "Die Rechnung gilt für Kinderlose ohne Kirchensteuer mit dem durchschnittlichen Zusatzbeitrag der Krankenkasse von 2,9 %.";
const SK4 = "**Steuerklasse 4** rechnet genauso wie Steuerklasse 1.";

/* ───────────────────────── Gehaltsgrafiken ───────────────────────── */

type Werte = ReturnType<typeof werte>;
function werte(b: number) {
  const r = netto(b, 1);
  return {
    b,
    n1: r.nettoMonat,
    n2: netto(b, 2).nettoMonat,
    n3: netto(b, 3).nettoMonat,
    lst: r.steuer.summeMonat,
    lst3: netto(b, 3).steuer.summeMonat,
    sv: r.sv.summeMonat,
    rv: r.sv.rente / 12,
    kv: r.sv.kranken / 12,
    pv: r.sv.pflege / 12,
    av: r.sv.arbeitslosen / 12,
    n27: netto(b, 1, 2027).nettoMonat,
    kind26: netto(b, 1, 2026, true).nettoMonat,
    kind27: netto(b, 1, 2027, true).nettoMonat,
  };
}

const SK2 = (w: Werte) =>
  `**Steuerklasse 2** für Alleinerziehende kommt auf ${e2(w.n2)}, weil der Entlastungsbetrag die Lohnsteuer senkt und der Kinderlosenzuschlag in der Pflegeversicherung entfällt.`;
const PLUS3 = (w: Werte) =>
  `In **Steuerklasse 3** bleiben ${e2(w.n3)} netto, also ${e2(w.n3 - w.n1)} mehr als in Steuerklasse 1.`;

/** Der Teil, der je Gehalt anders ist: Vergleich der Steuerklassen, Satz nach den Abzügen, letzter Kernfakt. */
const JE_GEHALT: Record<number, { vergleich: (w: Werte) => string; schluss: (w: Werte) => string; fakt?: (w: Werte) => { label: string; value: string } }> = {
  3000: {
    vergleich: (w) =>
      `Die Sozialabgaben sind in jeder Steuerklasse fast gleich, die Lohnsteuer aber nicht. ${PLUS3(w)} Dafür zahlt der Partner in Steuerklasse 5 entsprechend mehr. ${SK4} ${SK2(w)}`,
    schluss: () => "Einen Solidaritätszuschlag zahlst du bei diesem Gehalt nicht, die Lohnsteuer liegt weit unter der Freigrenze.",
  },
  2000: {
    vergleich: (w) =>
      `Bei diesem Gehalt ist die Lohnsteuer noch niedrig: In Steuerklasse 1 sind es ${e2(w.lst)} im Monat. In **Steuerklasse 3** fällt gar keine Lohnsteuer an, deshalb bleiben ${e2(w.n3)} netto. Dort gehen nur noch die Sozialabgaben ab. ${SK4} ${SK2(w)}`,
    schluss: () => "Bei genau 2.000 € endet der Übergangsbereich (Midijob). Du zahlst also bereits die vollen Sozialversicherungsbeiträge.",
    fakt: () => ({ label: "Lohnsteuer in Steuerklasse 3", value: "0 €" }),
  },
  2500: {
    vergleich: (w) =>
      `In Steuerklasse 1 werden ${e2(w.lst)} Lohnsteuer im Monat fällig. In **Steuerklasse 3** ist es bei diesem Gehalt noch null, deshalb bleiben ${e2(w.n3)} netto, also ${e2(w.n3 - w.n1)} mehr. Der Partner in Steuerklasse 5 zahlt dafür mehr Steuern. ${SK4} ${SK2(w)}`,
    schluss: (w) => `Einen Solidaritätszuschlag zahlst du nicht, und die Sozialabgaben sind mit ${e2(w.sv)} deutlich höher als die Lohnsteuer.`,
    fakt: () => ({ label: "Lohnsteuer in Steuerklasse 3", value: "0 €" }),
  },
  3500: {
    vergleich: (w) =>
      `${PLUS3(w)} Der Grund ist der Splittingtarif: Ein Partner bekommt in der Lohnsteuer praktisch beide Grundfreibeträge, der andere zahlt in Steuerklasse 5 mehr. ${SK4} ${SK2(w)}`,
    schluss: (w) => `Insgesamt gehen ${e2(w.b - w.n1)} im Monat ab. Einen Solidaritätszuschlag zahlst du bei diesem Gehalt nicht.`,
  },
  4000: {
    vergleich: (w) =>
      `${PLUS3(w)} Das lohnt sich für Paare, bei denen einer deutlich mehr verdient. Der Partner in Steuerklasse 5 zahlt dafür mehr. ${SK4} ${SK2(w)}`,
    schluss: () => "Die Lohnsteuer ist bei diesem Gehalt der größte einzelne Abzug. Ein Solidaritätszuschlag fällt trotzdem noch nicht an.",
  },
  5000: {
    vergleich: (w) =>
      `${PLUS3(w)} Der Partner in Steuerklasse 5 zahlt dafür deutlich mehr Lohnsteuer, über das Jahr gleicht die Steuererklärung das wieder aus. ${SK4} ${SK2(w)}`,
    schluss: (w) => `Zusammen gehen ${e2(w.b - w.n1)} im Monat ab. Den Solidaritätszuschlag zahlst du dank der Freigrenze nicht.`,
  },
  6000: {
    vergleich: (w) => `${PLUS3(w)} ${SK4} ${SK2(w)}`,
    schluss: () => "Auch bei diesem Gehalt zahlst du keinen Solidaritätszuschlag, die Lohnsteuer liegt noch unter der Freigrenze.",
    fakt: () => ({ label: "BBG Kranken-/Pflegevers. 2026", value: `${BBG_TEXT.kv2026} im Jahr` }),
  },
};

function ab2027(w: Werte): string {
  const weniger = e2(w.n1 - w.n27);
  const basis =
    "Zum 1. Januar 2027 steigt der Pflegebeitrag für Kinderlose ab 23 um 0,3 Prozentpunkte. Die Lohnsteuer bleibt vorerst gleich, weil die Steuerreform noch nicht beschlossen ist.";
  const verlust = w.kind26 - w.kind27;
  return verlust < 0.005
    ? `${basis} In Steuerklasse 1 bleiben ab Januar ${e2(w.n27)} netto, ${weniger} weniger als 2026. Mit Kind ändert sich bei diesem Gehalt nichts.`
    : `${basis} Außerdem steigt die Beitragsbemessungsgrenze der Kranken- und Pflegeversicherung auf ${BBG_TEXT.kv2027} im Jahr. In Steuerklasse 1 bleiben ab Januar ${e2(w.n27)} netto, ${weniger} weniger als 2026. Mit Kind sind es ${e2(verlust)} weniger.`;
}

const BBG_ABSATZ = `## Die Beitragsbemessungsgrenze greift

Mit 72.000 € im Jahr liegst du 2026 über der **Beitragsbemessungsgrenze** der Kranken- und Pflegeversicherung von ${BBG_TEXT.kv2026}. Für das Einkommen darüber zahlst du keine weiteren Beiträge in diese beiden Versicherungen. Renten- und Arbeitslosenversicherung laufen dagegen bis ${BBG_TEXT.rv2026} voll weiter.

`;

function gehalt(nr: number, b: number): Beitrag {
  const w = werte(b);
  const x = JE_GEHALT[b];
  const B = e0(b);
  return {
    nr,
    slug: `${b}-euro-brutto-in-netto-2026`,
    title: `${B} brutto in netto 2026: So viel bleibt übrig`,
    description: `${B} brutto ergeben 2026 in Steuerklasse 1 rund ${e0(w.n1)} netto, ab Januar 2027 rund ${e0(w.n27)}. Alle Steuerklassen und Abzüge im Überblick.`,
    category: "Gehalt & Netto",
    calculator: "/",
    alt: `Balkendiagramm: ${B} brutto ergeben 2026 netto ${e0(w.n1)} in Steuerklasse I, ${e0(w.n2)} in II, ${e0(w.n3)} in III und ${e0(w.n1)} in IV.`,
    facts: [
      { label: "Netto in Steuerklasse 1", value: e2(w.n1) },
      { label: "Netto in Steuerklasse 3", value: e2(w.n3) },
      { label: "Netto ab Januar 2027 (SK 1)", value: e2(w.n27) },
      { label: "Sozialabgaben (SK 1)", value: e2(w.sv) },
      { label: "Lohnsteuer (SK 1)", value: e2(w.lst) },
      x.fakt?.(w) ?? { label: "Netto-Quote (SK 1)", value: pct((w.n1 / b) * 100) },
    ],
    body: `Bei ${B} brutto im Monat bleiben 2026 in Steuerklasse 1 genau ${e2(w.n1)} netto übrig. Das sind ${pct((w.n1 / b) * 100)} deines Bruttogehalts. ${ANNAHME}

## Was sich ab Januar 2027 ändert

${ab2027(w)}

## Warum die Steuerklasse den Unterschied macht

${x.vergleich(w)}

${b === 6000 ? BBG_ABSATZ : ""}## Wohin die Abzüge gehen

- Rentenversicherung: ${e2(w.rv)}
- Krankenversicherung: ${e2(w.kv)}
- Pflegeversicherung: ${e2(w.pv)}
- Arbeitslosenversicherung: ${e2(w.av)}
- Lohnsteuer: ${e2(w.lst)}

${x.schluss(w)}

## Was die Rechnung nicht berücksichtigt

Mit Kirchensteuer, Kindern, einem anderen Zusatzbeitrag deiner Krankenkasse oder einem Freibetrag ändert sich dein Netto. Mit dem Brutto-Netto-Rechner prüfst du dein genaues Ergebnis.`,
  };
}

/* ───────────────────────── Übrige Grafiken ───────────────────────── */

function abzuege3000(nr: number): Beitrag {
  const w = werte(3000);
  return {
    nr,
    slug: "wohin-gehen-3000-euro-brutto-abzuege-2026",
    title: "Wohin gehen 3.000 € brutto? Alle Abzüge 2026",
    description: `Von 3.000 € brutto gehen 2026 in Steuerklasse 1 genau ${e2(3000 - w.n1)} ab. So verteilen sich Rente, Krankenkasse, Pflege und Lohnsteuer.`,
    category: "Gehalt & Netto",
    calculator: "/",
    alt: `Balkendiagramm: Von 3.000 € brutto bleiben ${e2(w.n1)} netto, Abzüge ${e2(w.lst)} Lohnsteuer, 279 € Rente, 262,50 € Krankenkasse, 72 € Pflege, 39 € ALV.`,
    facts: [
      { label: "Netto", value: e2(w.n1) },
      { label: "Abzüge gesamt", value: e2(3000 - w.n1) },
      { label: "Lohnsteuer", value: e2(w.lst) },
      { label: "Rentenversicherung", value: `${e2(w.rv)} (9,3 %)` },
      { label: "Krankenversicherung", value: `${e2(w.kv)} (8,75 %)` },
      { label: "Pflegeversicherung", value: `${e2(w.pv)} (2,4 % kinderlos)` },
    ],
    body: `Von 3.000 € brutto gehen 2026 in Steuerklasse 1 insgesamt ${e2(3000 - w.n1)} ab. Netto bleiben ${e2(w.n1)}, also ${pct((w.n1 / 3000) * 100)}. ${ANNAHME}

## So setzen sich die Abzüge zusammen

- **Lohnsteuer:** ${e2(w.lst)}
- **Rentenversicherung:** ${e2(w.rv)} (9,3 % Arbeitnehmeranteil)
- **Krankenversicherung:** ${e2(w.kv)} (7,3 % plus halber Zusatzbeitrag von 1,45 %)
- **Pflegeversicherung:** ${e2(w.pv)} (1,8 % plus 0,6 % Kinderlosenzuschlag)
- **Arbeitslosenversicherung:** ${e2(w.av)} (1,3 %)

## Was sich ab Januar 2027 ändert

Der Kinderlosenzuschlag in der Pflegeversicherung steigt von 0,6 % auf 0,9 %. Bei 3.000 € brutto sind das ${e2(w.n1 - w.n27)} mehr im Monat, netto bleiben dann ${e2(w.n27)}. Mit Kind ändert sich nichts.

## Sozialabgaben sind der größere Block

Die vier Sozialversicherungen kosten zusammen ${e2(w.sv)}, mehr als doppelt so viel wie die Lohnsteuer. Dein Arbeitgeber zahlt noch einmal ungefähr den gleichen Betrag obendrauf.

## Was du selbst beeinflussen kannst

Die Lohnsteuer hängt an Steuerklasse und Freibeträgen. In Steuerklasse 3 wären es bei gleichem Brutto nur ${e2(w.lst3)}. Den Zusatzbeitrag bestimmt deine Krankenkasse, ein Wechsel kann sich lohnen. Kirchensteuer und Kinder verändern das Ergebnis ebenfalls, ebenso ein Freibetrag für Fahrtkosten oder andere Werbungskosten. Im Lohnabrechnung-Rechner siehst du jede Zeile für dein eigenes Gehalt.`,
  };
}

function leiter(nr: number): Beitrag {
  const reihe = [2000, 3000, 4000, 5000, 6000].map(werte);
  return {
    nr,
    slug: "brutto-netto-steuerklasse-1-2026-tabelle",
    title: "Brutto Netto Steuerklasse 1 2026: 2.000 bis 6.000 €",
    description: "Steuerklasse 1: So viel netto bleibt 2026 bei 2.000 bis 6.000 € brutto. Mit Netto-Quote für jede Stufe und den Beträgen ab Januar 2027.",
    category: "Gehalt & Netto",
    calculator: "/",
    alt: `Balkendiagramm Steuerklasse 1 2026: ${reihe.map((w, i) => (i === 0 ? `${e0(w.b)} brutto ${e0(w.n1)} netto` : `${e0(w.b)} ${e0(w.n1)}`)).join(", ")}.`,
    facts: [
      ...reihe.map((w) => ({ label: `${e0(w.b)} brutto`, value: `${e2(w.n1)} netto` })),
      { label: "Grundfreibetrag 2026", value: GRUNDFREIBETRAG_TEXT.heute },
    ],
    body: `In Steuerklasse 1 bleiben 2026 bei 2.000 € brutto ${e2(reihe[0].n1)} netto, bei 6.000 € brutto ${e2(reihe[4].n1)}. ${ANNAHME}

## Mehr Brutto, kleinerer Netto-Anteil

${reihe.map((w) => `- ${e0(w.b)} brutto: ${e2(w.n1)} netto (${pct((w.n1 / w.b) * 100)})`).join("\n")}

Der Grund ist der progressive Steuertarif: Jeder zusätzliche Euro wird höher besteuert als der vorherige. Steuerfrei bleibt nur der Grundfreibetrag von ${GRUNDFREIBETRAG_TEXT.heute} im Jahr.

## Ab Januar 2027

${reihe.map((w) => `- ${e0(w.b)} brutto: ${e2(w.n27)} netto`).join("\n")}

Kinderlose ab 23 zahlen dann 0,3 Prozentpunkte mehr für die Pflegeversicherung. Bei 6.000 € kommt die höhere Beitragsbemessungsgrenze dazu. Die Lohnsteuer bleibt vorerst gleich.

## Die Beitragsbemessungsgrenze

Ab ${BBG_TEXT.kv2026} im Jahr greift 2026 die Beitragsbemessungsgrenze der Kranken- und Pflegeversicherung, 2027 sind es ${BBG_TEXT.kv2027}. Darüber steigen diese Beiträge nicht weiter. Die Lohnsteuer wächst dagegen weiter. Einen Solidaritätszuschlag zahlst du in allen fünf Stufen nicht, weil die Lohnsteuer unter der Freigrenze bleibt.

## Wer in Steuerklasse 1 ist

Steuerklasse 1 gilt für Ledige, Geschiedene und dauernd getrennt Lebende, die nicht alleinerziehend sind. Für dein genaues Netto, auch mit Kirchensteuer oder Kindern, nutze den Brutto-Netto-Rechner.`,
  };
}

function reform(nr: number): Beitrag {
  const stufen = [3000, 4000, 5000];
  const w3 = werte(3000);
  const plus = stufen.map(reformPlus);
  return {
    nr,
    slug: "netto-2027-steuerreform-mehr-netto",
    title: "Netto 2027: So viel mehr bringt die Steuerreform",
    description: `Laut Gesetzentwurf bringt die Steuerreform 2027 in Steuerklasse 1 rund ${Math.round(plus[0])} bis ${Math.round(plus[2])} € mehr Netto im Monat. Noch nicht beschlossen, Stand Dezember 2026.`,
    category: "Steuern",
    calculator: "/brutto-netto-rechner-2027",
    alt: `Balkendiagramm: Netto-Plus durch die Steuerreform 2027 (Entwurf): ${stufen.map((b, i) => `${e0(b)} brutto +${e2(plus[i])}`).join(", ")} im Monat.`,
    facts: [
      { label: "Grundfreibetrag 2027 (Entwurf)", value: GRUNDFREIBETRAG_TEXT.entwurf },
      { label: "Grundfreibetrag heute", value: GRUNDFREIBETRAG_TEXT.heute },
      ...stufen.map((b, i) => ({ label: `Plus bei ${e0(b)} brutto`, value: `+${e2(plus[i])} im Monat` })),
      { label: "Status", value: "Entwurf, nicht beschlossen" },
    ],
    body: `Die geplante Steuerreform bringt 2027 nur wenig mehr Netto: In Steuerklasse 1 sind es je nach Gehalt rund ${Math.round(plus[0])} bis ${Math.round(plus[2])} € im Monat. **Das Gesetz ist noch nicht beschlossen.** Der Bundestag hat den Entwurf (Drucksache 21/8235) am 8. Oktober 2026 in erster Lesung beraten. Ein Termin für den Beschluss steht noch nicht fest.

## Lohnsteuer heute und mit Reform

${stufen.map((b, i) => `- ${e0(b)} brutto: ${e2(werte(b).lst)} heute, ${e2(lohnsteuerMitReform(b))} mit Reform (${e2(plus[i])} weniger)`).join("\n")}

Die Werte gelten im Monat für Steuerklasse 1, kinderlos, ohne Kirchensteuer.

## Was sich ändern soll

Der Grundfreibetrag soll von ${GRUNDFREIBETRAG_TEXT.heute} auf ${GRUNDFREIBETRAG_TEXT.entwurf} steigen, der Arbeitnehmer-Pauschbetrag von ${e0(ARBEITNEHMER_PAUSCHBETRAG.amtlich2026)} auf ${e0(ARBEITNEHMER_PAUSCHBETRAG.reform)}. Dadurch sinkt die Lohnsteuer bei normalen Gehältern ein wenig. Für sehr hohe Einkommen steigt der Steuersatz dagegen: 45 % ab 250.000 € und 47 % ab 280.000 € im Jahr.

## Was im Januar 2027 auf der Abrechnung steht

Arbeitgeber rechnen die Lohnsteuer ab Januar vorerst nach den Regeln von 2026 weiter. Für Kinderlose ab 23 steigt aber der Pflegebeitrag um 0,3 Prozentpunkte. Bei 3.000 € brutto sind das ${e2(w3.n1 - w3.n27)} weniger Netto im Monat, also etwas mehr, als die Reform bringen würde.

Sobald das Gesetz beschlossen ist, aktualisieren wir diese Grafik. Im Steuerreform-2027-Rechner kannst du dein eigenes Gehalt testen.`,
  };
}

/* ───────────────────────── Ausgabe ───────────────────────── */

const BEITRAEGE: Beitrag[] = [
  gehalt(0, 3000),
  gehalt(1, 2000),
  gehalt(2, 2500),
  gehalt(3, 3500),
  gehalt(4, 4000),
  gehalt(5, 5000),
  gehalt(6, 6000),
  abzuege3000(7),
  leiter(8),
  reform(9),
];

// Grenzen aus lib/posts.ts (POST_LIMITS) und die Empfehlungen der Admin-Checkliste
const fehler: string[] = [];
for (const p of BEITRAEGE) {
  const woerter = p.body.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (p.title.length > 60) fehler.push(`${p.slug}: Titel ${p.title.length}`);
  if (p.description.length < 120 || p.description.length > 160) fehler.push(`${p.slug}: Beschreibung ${p.description.length}`);
  if (p.alt.length < 20 || p.alt.length > 150) fehler.push(`${p.slug}: Alt-Text ${p.alt.length}`);
  if (woerter < 150 || p.body.length > 8000) fehler.push(`${p.slug}: Text ${woerter} Wörter`);
  if (p.facts.length > 6 || p.facts.some((f) => f.label.length > 60 || f.value.length > 60)) fehler.push(`${p.slug}: Kernfakten`);
  if (/NaN|undefined/.test(JSON.stringify(p))) fehler.push(`${p.slug}: NaN/undefined`);
}
if (fehler.length) {
  console.error(fehler.join("\n"));
  process.exit(1);
}

fs.writeFileSync(path.join(ROOT, "marketing", "infografiken", "posts.json"), JSON.stringify(BEITRAEGE, null, 2) + "\n");

const md = `# Infografiken: fertige Formular-Inhalte (copy & paste)

Erzeugt mit \`npm run infografiken:texte\`, nicht von Hand ändern. Zahlen: Engine 2026 und Januar 2027, Stand ${STAND}.

**Bilder:** \`marketing/infografiken/\`, neu mit \`npm run infografiken:bilder\`. Die Nummer im Dateinamen
entspricht dem Block hier. Alle Beiträge auf einmal erneuern: siehe \`scripts/infografiken-hochladen.mjs\`.

${BEITRAEGE.map(
  (p) => `---

## ${p.nr} — ${p.title}

**Titel:** ${p.title}

**URL:** ${p.slug}

**Beschreibung:** ${p.description}

**Kategorie:** ${p.category}

**Passender Rechner:** \`${p.calculator}\`

**Alt-Text:** ${p.alt}

**Kernfakten:**

| Label | Wert |
|---|---|
${p.facts.map((f) => `| ${f.label} | ${f.value} |`).join("\n")}

**Text zur Grafik:**

\`\`\`text
${p.body}
\`\`\`
`,
).join("\n")}`;
fs.writeFileSync(path.join(ROOT, "marketing", "infografiken-formular-fertig.md"), md);

console.log(`✓ ${BEITRAEGE.length} Beiträge`);
