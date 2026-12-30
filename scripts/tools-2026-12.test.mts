/**
 * Prüfpunkte für die Rechner vom 2026-12-09:
 * Mütterrente III, Urlaubsabgeltung, Grenzsteuersatz/Progressionsvorbehalt,
 * Altersteilzeit. Run: npm run test:tools-2026-12
 */
import { register } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";

const root = pathToFileURL(path.resolve(import.meta.dirname, "..") + "/").href;
register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { if (s.startsWith("@/")) return n(${JSON.stringify(root)} + s.slice(2) + ".ts", c); return n(s, c); }`
    )
);
const { muetterrenteRechnen, muetterrenteZuschlagBrutto } = await import("../lib/muetterrente.ts");
const { urlaubsabgeltungRechnen, tagesentgelt, urlaubImAustrittsjahr } = await import("../lib/urlaubsabgeltung.ts");
const { teilurlaub } = await import("../lib/urlaub.ts");
const { isoWoche, tag, arbeitstage, arbeitstageZwischen, LAENDER } = await import("../lib/feiertage.ts");
const { kalenderwochen } = await import("../lib/feiertageSeiten.ts");
const { grenzsteuersatzRechnen, progressionsvorbehalt, estTarif } = await import("../lib/grenzsteuersatz.ts");
const { altersteilzeitRechnen } = await import("../lib/altersteilzeit.ts");
const { nettoEinmalzahlung } = await import("../lib/einmalzahlung.ts");

let failed = 0;
function ok(name: string, cond: boolean, extra = "") {
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failed++;
}
function approx(name: string, got: number, want: number, eps = 0.01) {
  ok(name, Math.abs(got - want) <= eps, `${got.toFixed(4)} (erwartet ${want})`);
}

console.log("── Mütterrente III");
approx("1 Kind = 0,5 × 42,52 €", muetterrenteZuschlagBrutto(1), 21.26);
approx("3 Kinder = 63,78 €", muetterrenteZuschlagBrutto(3), 63.78);
const m = muetterrenteRechnen({ kinderVor1992: 2, bruttoRente: 1200, rentenbeginn: 2015 });
approx("2 Kinder brutto", m.plusBrutto, 42.52);
ok("Netto-Zuschlag < Brutto", m.plusNetto < m.plusBrutto && m.plusNetto > 0.8 * m.plusBrutto, m.plusNetto.toFixed(2));
approx("Nachzahlung 2027 = 12 × Zuschlag", m.nachzahlung2027Brutto, 42.52 * 12);
const m0 = muetterrenteRechnen({ kinderVor1992: 2, bruttoRente: 900, rentenbeginn: 2010 });
approx("unter Steuergrenze: keine Steuer auf den Zuschlag", m0.abzuegeSteuer, 0);

console.log("── Urlaubsabgeltung");
approx("Tagesentgelt 3.000 €/5-Tage", tagesentgelt(3000, 5), 138.4615, 0.001);
const u = urlaubsabgeltungRechnen({ bruttoMonat: 3000, tageWoche: 5, offeneTage: 5, austrittsMonat: 6, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
approx("5 Tage brutto", u.brutto, 692.31);
ok("Netto plausibel (45–70 %)", u.nettoQuotePct > 45 && u.nettoQuotePct < 70, u.nettoQuotePct.toFixed(1) + " %");
ok("6 Beschäftigungsmonate", u.beschaeftigungsMonate === 6);
const u12 = urlaubsabgeltungRechnen({ bruttoMonat: 3000, tageWoche: 5, offeneTage: 5, austrittsMonat: 12, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
ok("Austritt im Juni: weniger Lohnsteuer als im Dezember", u.lohnsteuer < u12.lohnsteuer, `${u.lohnsteuer.toFixed(2)} < ${u12.lohnsteuer.toFixed(2)}`);
// 2027 (Standard): Lohnsteuer wie 2026 (PAP 2026 gilt weiter), kinderlos 22,05 statt 21,75 % Sozialabgaben.
const u26 = urlaubsabgeltungRechnen({ jahr: 2026, bruttoMonat: 3000, tageWoche: 5, offeneTage: 5, austrittsMonat: 6, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
approx("Sozialabgaben 2027 kinderlos 22,05 %", u.svSumme, 692.31 * 0.2205, 0.02);
approx("Sozialabgaben 2026 kinderlos 21,75 %", u26.svSumme, 692.31 * 0.2175, 0.02);
approx("Lohnsteuer 2026 = 2027 bis auf den Pflegezuschlag (Vorsorgepauschale unverändert)", u.lohnsteuer, u26.lohnsteuer, 0.01);
ok("Teilurlaub März, 30 Tage → 7,5 → 8", urlaubImAustrittsjahr(30, 5, 3).anspruch === 8);
ok("Austritt August → voller Urlaub", urlaubImAustrittsjahr(30, 5, 8).anspruch === 30);
ok("Austritt August, Vertrag anteilig → 20 (gesetzlich)", urlaubImAustrittsjahr(30, 5, 8, true).anspruch === 20);
// Teilurlaub: genau ein halber Tag wird aufgerundet (§ 5 Abs. 2 BUrlG), weniger bleibt stehen.
ok("30 Tage × 5/12 = 12,5 → 13", teilurlaub(30, 5) === 13);
ok("28 Tage × 7/12 = 16,33 bleibt", Math.abs(teilurlaub(28, 7) - 16.3333) < 0.001);
ok("20 Tage × 12/12 = 20", teilurlaub(20, 12) === 20);
// Kalender
ok("1.1.2027 → KW 53/2026", isoWoche(tag(2027, 1, 1)).nummer === 53 && isoWoche(tag(2027, 1, 1)).jahr === 2026);
ok("4.1.2027 → KW 1/2027", isoWoche(tag(2027, 1, 4)).nummer === 1 && isoWoche(tag(2027, 1, 4)).jahr === 2027);
ok("31.12.2029 → KW 1/2030", isoWoche(tag(2029, 12, 31)).nummer === 1 && isoWoche(tag(2029, 12, 31)).jahr === 2030);
ok("isoWoche = kalenderwochen(2027)", kalenderwochen(2027).every((w) => isoWoche(w.sonntag).nummer === w.nummer && isoWoche(w.montag).nummer === w.nummer));
ok("arbeitstageZwischen (ganzes Jahr) = arbeitstage", LAENDER.every((l) => arbeitstageZwischen(tag(2027, 1, 1), tag(2027, 12, 31), l.code).tage === arbeitstage(2027, l.code)));
// Rückwärtskompatibilität der Einmalzahlungs-Engine
const a = nettoEinmalzahlung({ bruttoMonat: 4000, einmal: 2000, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
const b = nettoEinmalzahlung({ bruttoMonat: 4000, einmal: 2000, steuerklasse: 1, kirche: false, kinderlosUeber23: true, beschaeftigtBisMonat: 12 });
approx("Einmalzahlung unverändert ohne Austritt", a.netto, b.netto, 1e-9);

console.log("── Grenzsteuersatz");
approx("2026 Grundfreibetrag 12.348 → 0 %", grenzsteuersatzRechnen(2026, 12000, false).grenzPct, 0);
approx("2026 Eingang 14 %", grenzsteuersatzRechnen(2026, 12400, false).grenzPct, 14.1, 0.2);
approx("2026 bei 80.000 → 42 %", grenzsteuersatzRechnen(2026, 80000, false).grenzPct, 42);
approx("2027 bei 260.000 → 45 %", grenzsteuersatzRechnen(2027, 260000, false).grenzPct, 45);
approx("2027 bei 300.000 → 47 %", grenzsteuersatzRechnen(2027, 300000, false).grenzPct, 47);
approx("Splitting 60.000 = Einzel 30.000", grenzsteuersatzRechnen(2026, 60000, true).grenzPct, grenzsteuersatzRechnen(2026, 30000, false).grenzPct, 0.01);
const sz = grenzsteuersatzRechnen(2026, 85000, false);
ok("Soli-Milderungszone erhöht die Grenzbelastung", sz.grenzbelastungPct > 42.5, sz.grenzbelastungPct.toFixed(2) + " %");
approx("ESt 2026 auf 40.000 € (Formel)", estTarif(2026, 40000, false), 7209.63, 0.01);
const p = progressionsvorbehalt(2026, 30000, 10000, false);
ok("Progressionsvorbehalt erhöht die Steuer", p.mehrsteuer > 0 && p.mit > p.ohne, `+${p.mehrsteuer} €`);
ok("ohne Leistungen keine Mehrsteuer", progressionsvorbehalt(2026, 30000, 0, false).mehrsteuer === 0);

console.log("── Altersteilzeit");
const atz = altersteilzeitRechnen({ vollzeitBrutto: 4000, aufstockungPct: 20, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
approx("Regelarbeitsentgelt 50 %", atz.regelarbeitsentgelt, 2000);
approx("Aufstockung 20 %", atz.aufstockung, 400);
approx("RV-Zusatzbasis 80 %", atz.rvZusatzBasis, 1600);
ok("Netto-Quote 65–85 % (gesetzliche 20 %)", atz.nettoQuotePct > 65 && atz.nettoQuotePct < 85, atz.nettoQuotePct.toFixed(1) + " %");
ok("Entgeltpunkte ATZ = 90 % von Vollzeit", Math.abs(atz.epAltersteilzeit / atz.epVollzeit - 0.9) < 1e-9);
ok("Progressionsvorbehalt > 0", atz.progressionNachzahlungJahr > 0, atz.progressionNachzahlungJahr + " €");
const hoch = altersteilzeitRechnen({ vollzeitBrutto: 9000, aufstockungPct: 20, steuerklasse: 1, kirche: false, kinderlosUeber23: true });
approx("RV-Zusatz gedeckelt auf 90 % BBG − RAE", hoch.rvZusatzBasis, 0.9 * (106200 / 12) - 4500);

console.log("── Kinderkrankengeld");
const { kinderkrankengeldRechnen, kinderkrankentage, KKG_HOECHST_TAG } = await import("../lib/kinderkrankengeld.ts");
approx("Höchstbetrag 2026 = 135,63 €", KKG_HOECHST_TAG[2026], 135.625, 0.005);
approx("Höchstbetrag 2027 = 148,75 €", KKG_HOECHST_TAG[2027], 148.75, 0.005);
ok("Tage 2026: 2 Kinder = 30", kinderkrankentage(2026, 2, false) === 30);
ok("Tage 2026: 3 Kinder gedeckelt 35", kinderkrankentage(2026, 3, false) === 35);
ok("Tage 2027: 2 Kinder = 20", kinderkrankentage(2027, 2, false) === 20);
ok("Tage 2027: alleinerziehend 3 Kinder = 50", kinderkrankentage(2027, 3, true) === 50);
const kk = kinderkrankengeldRechnen({ jahr: 2026, nettoMonat: 2600, fehltage: 5, einmalzahlung: false });
approx("Netto je Arbeitstag = 2600 / 21,67", kk.nettoTag, 2600 / (65 / 3));
approx("Brutto-KKG = 90 %", kk.bruttoTag, 0.9 * 2600 / (65 / 3));
approx("Abzüge RV/ALV/PV 12,4 %", kk.svTag / kk.bruttoTag, 0.124, 1e-9);
const kkHoch = kinderkrankengeldRechnen({ jahr: 2026, nettoMonat: 5000, fehltage: 1, einmalzahlung: true });
ok("Hohes Netto wird gedeckelt", kkHoch.gedeckelt && Math.abs(kkHoch.bruttoTag - 135.625) < 0.01);

console.log("── Rentenbesteuerung");
const { rentenbesteuerungRechnen, steuerfreieRenteBis } = await import("../lib/rentenbesteuerung.ts");
const { calculateRentenNetto } = await import("../lib/renteNetto.ts");
const rb = rentenbesteuerungRechnen({ jahr: 2026, bruttoRenteMonat: 1800, rentenbeginn: 2020 });
const rn = calculateRentenNetto({ bruttoRenteMonat: 1800, rentenbeginn: 2020, jahr: 2026, kinderlos: false });
approx("ohne Zusatzangaben = Rente-Netto-Engine (ESt)", rb.est, Math.floor(rn.einkommensteuerJahr), 1);
approx("Besteuerungsanteil 2020 = 80 %", rb.besteuerungsanteilProzent, 80);
approx("Freibetrag = 20 % der Jahresrente", rb.rentenfreibetrag, 4320, 1);
const rbFix = rentenbesteuerungRechnen({ jahr: 2026, bruttoRenteMonat: 1800, rentenbeginn: 2020, ersteJahresrente: 18000 });
approx("fester Freibetrag aus Erstjahresrente", rbFix.rentenfreibetrag, 3600, 1);
ok("fester Freibetrag → mehr Steuer", rbFix.steuerJahr > rb.steuerJahr, rbFix.steuerJahr + " > " + rb.steuerJahr);
const rbLohn = rentenbesteuerungRechnen({ jahr: 2026, bruttoRenteMonat: 1000, rentenbeginn: 2026, arbeitslohnJahr: 24000 });
ok("Teilrente + Gehalt: Steuer auf Rente > 0", rbLohn.steuerAufRenteJahr > 0 && rbLohn.erklaerungPflichtig, rbLohn.steuerAufRenteJahr + " €");
const sf26 = steuerfreieRenteBis(2026, 2026), sf27 = steuerfreieRenteBis(2027, 2027);
ok("steuerfreie Rente 2026 plausibel (1.200–1.500 €)", sf26 > 1200 && sf26 < 1500, sf26 + " €");
ok("2027 höher als 2026 (Grundfreibetrag 12.564 €)", steuerfreieRenteBis(2026, 2027) > sf26, steuerfreieRenteBis(2026, 2027) + " / " + sf27);

console.log("── Erwerbsminderungsrente");
const { emRenteRechnen, emAbschlag, hinzuverdienstgrenze } = await import("../lib/emRente.ts");
approx("Abschlag max 10,8 %", emAbschlag(50), 0.108, 1e-9);
approx("Abschlag mit 63 = 24 Monate", emAbschlag(63), 0.072, 1e-9);
approx("kein Abschlag ab 65", emAbschlag(65), 0, 1e-9);
approx("Hinzuverdienst 2026 voll", hinzuverdienstgrenze(2026).voll, 20763.75);
approx("Hinzuverdienst 2027 voll", hinzuverdienstgrenze(2027).voll, 21682.5);
approx("Hinzuverdienst 2026 teilweise", hinzuverdienstgrenze(2026).teilMindestens, 41527.5);
const em = emRenteRechnen({ jahr: 2026, alter: 50, bisherigeEp: 30, bruttoMonat: 0, beitragsjahre: 0, art: "voll" });
approx("Zurechnung 50 → 66 J. 3 M. = 195 Monate", em.zurechnungMonate, 195, 1e-6);
approx("EP Zurechnung = 30/396 × 195", em.epZurechnung, (30 / 396) * 195, 1e-6);
approx("Brutto = EP × 0,892 × 42,52", em.brutto, (30 + (30 / 396) * 195) * 0.892 * 42.52);
const emTeil = emRenteRechnen({ jahr: 2026, alter: 50, bisherigeEp: 30, bruttoMonat: 0, beitragsjahre: 0, art: "teil" });
approx("Teil-EM = halbe volle", emTeil.brutto, em.brutto / 2);

console.log(failed ? `\n✗ ${failed} Prüfung(en) fehlgeschlagen` : "\n✓ alle Prüfungen bestanden");
process.exit(failed ? 1 : 0);
