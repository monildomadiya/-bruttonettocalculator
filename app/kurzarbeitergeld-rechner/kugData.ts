/**
 * Fragen zum Kurzarbeitergeld — ein eigenes Modul, damit die Seite (FAQ-Schema)
 * und der Rechner (sichtbare FAQ) denselben Text zeigen.
 *
 * Bezugsdauer: Die Vierte Kurzarbeitergeldbezugsdauerverordnung (bis zu 24
 * Monate) tritt am 31.12.2026 außer Kraft; ab 1.1.2027 gilt wieder § 104 SGB III
 * mit zwölf Monaten. Quellen: https://www.gesetze-im-internet.de/kugbev_4/BJNR1520A0025.html
 * und BMAS, „Das ändert sich im neuen Jahr“, 21.12.2026.
 */
export const KUG_FAQS = [
  {
    q: "Wie hoch ist das Kurzarbeitergeld?",
    a: "Das Kurzarbeitergeld beträgt 60 % der Nettoentgeltdifferenz, mit mindestens einem Kind im Haushalt 67 %. Die Nettoentgeltdifferenz ist der Unterschied zwischen dem pauschalierten Netto beim vollen (Soll-)Gehalt und beim reduzierten (Ist-)Gehalt.",
  },
  {
    q: "Wie lange gibt es 2027 Kurzarbeitergeld?",
    a: "Höchstens zwölf Monate. Die verlängerte Bezugsdauer von bis zu 24 Monaten endet am 31. Dezember 2026; ab dem 1. Januar 2027 gilt wieder die gesetzliche Grenze (§ 104 SGB III). Das trifft auch Betriebe, die die 24 Monate noch nicht ausgeschöpft haben. Nach einer Unterbrechung von mindestens drei Monaten beginnt eine neue Bezugsdauer.",
  },
  {
    q: "Was ist die Nettoentgeltdifferenz?",
    a: "Sie ist die Differenz zwischen dem Netto, das Sie ohne Arbeitsausfall verdient hätten (Soll-Entgelt), und dem Netto, das Sie während der Kurzarbeit tatsächlich erhalten (Ist-Entgelt). Auf diese Differenz zahlt die Bundesagentur für Arbeit 60 bzw. 67 %.",
  },
  {
    q: "Ist Kurzarbeitergeld steuerpflichtig?",
    a: "Kurzarbeitergeld ist steuerfrei, unterliegt aber dem Progressionsvorbehalt: Es erhöht den Steuersatz auf Ihr übriges Einkommen. Ab 410 € Lohnersatzleistungen im Jahr müssen Sie eine Steuererklärung abgeben, und es kann zu einer Nachzahlung kommen.",
  },
  {
    q: "Bekomme ich während der Kurzarbeit noch Gehalt?",
    a: "Ja. Für die tatsächlich geleistete Arbeit zahlt der Arbeitgeber das reduzierte Ist-Gehalt. Zusätzlich erhalten Sie das Kurzarbeitergeld als Ausgleich für einen Teil des ausgefallenen Netto-Verdiensts.",
  },
];
