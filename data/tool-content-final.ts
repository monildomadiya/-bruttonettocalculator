import { eur, pct, netto, RG27, STAND_2027 } from "@/data/tool-content-shared";
import type { ToolContentConfig } from "@/components/ToolContent";
import { AKTIVRENTE_FREIBETRAG_MONAT, calculateAktivrente } from "@/lib/aktivrente";

/**
 * Long-form content for the calculator pages — fourth batch.
 *
 * Same contract and rationale as `data/tool-content.ts` (see the header there).
 * These pages already carry more content than the earlier batches, so most
 * configs deliberately omit `table` — all but `/brutto-netto-gehaltstabelle`
 * already render one of their own, and a second would read as padding.
 */

/* ── /brutto-netto-gehaltstabelle ────────────────────────────────────── */

const TABELLE_STUFEN = [2000, 2500, 3000, 3500, 4000, 5000, 6000];

const gehaltstabelle: ToolContentConfig = {
  heading: "Brutto-Netto-Tabelle 2027: Nettogehalt je Bruttobetrag",
  answer: `Von 3.000 € brutto im Monat bleiben ab Januar 2027 in Steuerklasse 1 ${eur(netto(3000).nettoMonat)} netto (2026: ${eur(netto(3000, { jahr: 2026 }).nettoMonat)}). Die Nettoquote sinkt mit steigendem Bruttogehalt, weil der Einkommensteuertarif progressiv verläuft — von ${pct((netto(2000).nettoMonat / 2000) * 100, 0)} bei 2.000 € auf ${pct((netto(6000).nettoMonat / 6000) * 100, 0)} bei 6.000 € brutto. Ab den Beitragsbemessungsgrenzen flacht der Rückgang wieder ab.`,
  facts: [
    { label: "Sozialabgaben Arbeitnehmer", value: "21,15 % bis BBG" },
    { label: "Grundfreibetrag Lohnsteuer", value: RG27.grundfreibetrag },
    { label: "BBG Kranken-/Pflegeversicherung 2027", value: RG27.kvMonat + " / Monat" },
    { label: "BBG Renten-/Arbeitslosenvers. 2027", value: RG27.rvMonat + " / Monat" },
    { label: "Durchschnittlicher Zusatzbeitrag", value: "2,9 %" },
    { label: "Berechnungsgrundlage", value: "Programmablaufplan des BMF" },
  ],
  steps: [
    {
      title: "Sozialabgaben abziehen",
      text: "21,15 % Arbeitnehmeranteil, jedoch nur bis zu den Beitragsbemessungsgrenzen von 6.375 € beziehungsweise 8.850 € im Monat (2027).",
    },
    {
      title: "Zu versteuerndes Einkommen bilden",
      text: "Arbeitnehmer-Pauschbetrag, Vorsorgepauschale und die Freibeträge der [Steuerklasse](/steuerklassen) mindern die Bemessungsgrundlage.",
    },
    {
      title: "Lohnsteuer nach Tarif berechnen",
      text: "Der progressive Tarif nach § 32a EStG wird angewandt, in Steuerklasse 3 im Splittingverfahren.",
    },
    {
      title: "Zuschläge berücksichtigen",
      text: "Solidaritätszuschlag oberhalb der Freigrenze und gegebenenfalls Kirchensteuer mit 8 % oder 9 %.",
    },
  ],
  table: {
    caption: "Brutto-Netto-Tabelle 2027 nach Steuerklasse (Monatswerte)",
    head: ["Brutto", "Klasse 1", "Klasse 3", "Klasse 4", "Klasse 5", "Nettoquote (Kl. 1)"],
    rows: TABELLE_STUFEN.map((b) => {
      const k1 = netto(b, { steuerklasse: 1 }).nettoMonat;
      return [
        eur(b),
        eur(k1),
        eur(netto(b, { steuerklasse: 3 }).nettoMonat),
        eur(netto(b, { steuerklasse: 4 }).nettoMonat),
        eur(netto(b, { steuerklasse: 5 }).nettoMonat),
        pct((k1 / b) * 100, 1),
      ];
    }),
    note: STAND_2027 + ". Kinderlos über 23 Jahre, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %. Für jeden einzelnen Betrag gibt es eine Detailseite mit allen sechs Steuerklassen, Stundenlohn und der vollständigen Aufschlüsselung der Abzüge.",
  },
  sections: [
    {
      h3: "Warum die Nettoquote mit dem Gehalt sinkt",
      body: [
        "Bei 2.000 € brutto bleiben anteilig deutlich mehr Prozent übrig als bei 6.000 €. Ursache ist der **progressive Tarif**: Der Grundfreibetrag von 12.348 € wirkt bei niedrigen Einkommen relativ stark, und jeder weitere Euro wird höher besteuert als der vorherige. Der Unterschied zwischen Durchschnitts- und Grenzsteuersatz lässt sich am [Einkommensteuer-Rechner](/einkommensteuer-rechner) ablesen.",
        "Oberhalb der [Beitragsbemessungsgrenzen](/beitragsbemessungsgrenze-2027) kehrt sich der Trend teilweise um: Ab 6.375 € entfallen weitere Beiträge zur Kranken- und Pflegeversicherung, ab 8.850 € auch zur Renten- und Arbeitslosenversicherung. Die Nettoquote fällt dort langsamer, weil nur noch die Steuer wächst.",
      ],
    },
    {
      h3: "Was die Tabelle bewusst nicht abbildet",
      body: [
        "Die Werte gelten für **Steuerklasse 1 ohne Kirchensteuer** und mit dem durchschnittlichen Zusatzbeitrag von 2,9 %. In der Praxis verschieben vier Faktoren das Ergebnis: die Steuerklasse (der [Steuerklassen-Finder](/welche-steuerklasse-bin-ich) hilft bei der Zuordnung), der Kinderlosenzuschlag in der Pflegeversicherung, die Kirchensteuer und der kassenindividuelle Zusatzbeitrag — Letzteren berücksichtigt der [Rechner mit Krankenkassenauswahl](/brutto-netto-rechner-krankenkasse).",
        "Ebenfalls nicht enthalten sind Einmalzahlungen, die als sonstige Bezüge anders besteuert werden ([Bonus-Steuerrechner](/bonus-steuerrechner)), ein Dienstwagen als geldwerter Vorteil ([Firmenwagenrechner](/firmenwagenrechner)) und die [betriebliche Altersvorsorge](/bav-rechner), die das steuerpflichtige Brutto senkt.",
      ],
    },
    {
      h3: "Das eigene Gehalt einordnen",
      body: [
        "Wo ein Bruttogehalt im bundesweiten Vergleich steht, zeigt die Übersicht [Durchschnittsgehalt Deutschland](/durchschnittsgehalt-deutschland) mit Median und Perzentilen. Für die Verhandlung ist die Gegenrichtung nützlicher: Welches Brutto ergibt ein gewünschtes Netto? Das löst der [Netto-zu-Brutto-Rechner](/rechner/netto-zu-brutto).",
        "Die vollständige, individuell einstellbare Berechnung liefert der [Brutto-Netto-Rechner](/) — inklusive Bundesland, Kirchensteuer, Kinderfreibeträgen und Krankenkasse.",
      ],
    },
  ],
  source: "§ 32a EStG · § 39b EStG · SGB IV/V/VI/XI",
};

/* ── /beitragsbemessungsgrenze-2026 ──────────────────────────────────── */

const bbg: ToolContentConfig = {
  heading: "Beitragsbemessungsgrenze 2026: 69.750 € und 101.400 €",
  answer:
    "Die Beitragsbemessungsgrenze ist das Einkommen, bis zu dem Sozialversicherungsbeiträge erhoben werden. 2026 liegt sie in der Kranken- und Pflegeversicherung bei 69.750 € im Jahr (5.812,50 € im Monat) und in der Renten- und Arbeitslosenversicherung bei 101.400 € im Jahr (8.450 € im Monat). Auf den übersteigenden Teil fallen keine Beiträge an.",
  facts: [
    { label: "BBG Kranken-/Pflegeversicherung", value: "69.750 € / Jahr" },
    { label: "monatlich", value: "5.812,50 €" },
    { label: "BBG Renten-/Arbeitslosenvers.", value: "101.400 € / Jahr" },
    { label: "monatlich", value: "8.450 €" },
    { label: "Arbeitnehmeranteil bis zur Grenze", value: "21,15 %" },
    { label: "Rechtsgrundlage", value: "§ 159 SGB VI, § 6 SGB V" },
  ],
  steps: [
    {
      title: "Beitragspflichtiges Entgelt begrenzen",
      text: "Das Bruttoentgelt wird für jeden Versicherungszweig auf die jeweilige Grenze gedeckelt.",
    },
    {
      title: "Beiträge auf den gedeckelten Betrag berechnen",
      text: "Kranken- und Pflegeversicherung auf höchstens 5.812,50 €, Renten- und Arbeitslosenversicherung auf höchstens 8.450 € im Monat.",
    },
    {
      title: "Höchstbeitrag ermitteln",
      text: "Oberhalb der Grenze bleibt der Beitrag konstant — jede weitere Gehaltssteigerung erhöht ihn nicht mehr.",
    },
    {
      title: "Steuer separat betrachten",
      text: "Die Lohnsteuer kennt keine Obergrenze. Sie steigt auch oberhalb der Beitragsbemessungsgrenzen weiter progressiv an.",
    },
  ],
  sections: [
    {
      h3: "Der Knick in der Nettokurve",
      body: [
        "Weil zwei unterschiedliche Grenzen gelten, hat die Nettokurve zwei Knicke. Ab **5.812,50 €** im Monat wachsen Kranken- und Pflegeversicherungsbeiträge nicht mehr mit, ab **8.450 €** auch Renten- und Arbeitslosenversicherung nicht. Von jeder Gehaltserhöhung oberhalb dieser Schwellen bleibt daher spürbar mehr netto übrig — sichtbar im [Gehaltserhöhung-Rechner](/gehaltserhoehung-rechner).",
        "Derselbe Effekt macht Einmalzahlungen oberhalb der Grenze attraktiver: Wer mit dem laufenden Gehalt bereits über der Jahresgrenze liegt, erhält [Weihnachtsgeld](/weihnachtsgeld-rechner), [Urlaubsgeld](/urlaubsgeld-rechner) oder einen [Bonus](/bonus-steuerrechner) sozialabgabenfrei.",
      ],
    },
    {
      h3: "Beitragsbemessungsgrenze ist nicht Versicherungspflichtgrenze",
      body: [
        "Die beiden werden häufig verwechselt. Die **Beitragsbemessungsgrenze** legt fest, bis zu welchem Entgelt Beiträge erhoben werden. Die **Versicherungspflichtgrenze** entscheidet dagegen darüber, ob ein Arbeitnehmer die gesetzliche Krankenversicherung überhaupt verlassen und in die private wechseln darf — sie liegt höher.",
        "Wer über beide Grenzen nachdenkt, findet den Systemvergleich unter [PKV vs. GKV](/private-krankenversicherung-vs-gesetzlich). Die Grenzen steigen jährlich mit der allgemeinen Lohnentwicklung, weshalb sie jedes Jahr neu festgesetzt werden.",
      ],
    },
    {
      h3: "Wirkung auf Rente und Lohnersatzleistungen",
      body: [
        "Was oberhalb der Grenze verdient wird, erzeugt **keine Entgeltpunkte** mehr. Das Maximum liegt deshalb bei rund 1,95 Punkten im Jahr (2027: 1,99), nachzuvollziehen im [Rentenpunkte-Rechner](/rentenpunkte-rechner). Aus demselben Grund sind auch [Arbeitslosengeld](/arbeitslosengeld-rechner), [Krankengeld](/krankengeld-rechner) und [Elterngeld](/elterngeld-rechner) nach oben begrenzt.",
        "Für die private Vorsorge ist die Rentenversicherungsgrenze doppelt relevant: Die steuer- und sozialabgabenfreien Höchstbeträge der [betrieblichen Altersvorsorge](/bav-rechner) leiten sich mit 8 % und 4 % direkt aus ihr ab: 2026 sind das 676 € und 338 € im Monat, 2027 708 € und 354 €.",
      ],
    },
  ],
  source: "§ 159 SGB VI · § 6 SGB V · Sozialversicherungs-Rechengrößenverordnung 2026",
};

/* ── /brutto-netto-rechner-krankenkasse ──────────────────────────────── */

const krankenkasse: ToolContentConfig = {
  heading: "Zusatzbeitrag 2027: Warum die Krankenkasse das Netto verändert",
  answer:
    "Alle gesetzlichen Krankenkassen verlangen 2027 denselben allgemeinen Beitragssatz von 14,6 %. Dazu kommt der Zusatzbeitrag der einzelnen Kasse, im Durchschnitt 2,9 %. Von beidem zahlen Sie die Hälfte. Wählbare Kassen liegen zwischen 2,48 % und 4,30 %, deshalb bleibt bei gleichem Brutto je nach Kasse unterschiedlich viel Netto.",
  facts: [
    { label: "Allgemeiner Beitragssatz", value: "14,6 %" },
    { label: "Durchschnittlicher Zusatzbeitrag 2027", value: "2,9 %" },
    { label: "Arbeitnehmeranteil KV (Durchschnitt)", value: "8,75 %" },
    { label: "TK Zusatzbeitrag 2027", value: "2,69 % (unverändert)" },
    { label: "AOK-Spanne 2027", value: "2,68 % bis 3,50 %" },
    { label: "Beitragsbemessungsgrenze KV/PV 2027", value: RG27.kvMonat + " / Monat" },
  ],
  steps: [
    {
      title: "Beitragssatz der eigenen Kasse feststellen",
      text: "14,6 % allgemeiner Satz plus der individuelle Zusatzbeitrag der Kasse ergeben den Gesamtbeitragssatz.",
    },
    {
      title: "Paritätisch aufteilen",
      text: "Arbeitnehmer und Arbeitgeber tragen je die Hälfte — auch beim Zusatzbeitrag, der seit 2019 nicht mehr allein vom Arbeitnehmer getragen wird.",
    },
    {
      title: "Auf das beitragspflichtige Entgelt anwenden",
      text: "Berechnet wird auf das Bruttoentgelt, 2027 höchstens jedoch auf 6.375 € im Monat.",
    },
    {
      title: "Pflegeversicherung ergänzen",
      text: "3,6 % paritätisch, zuzüglich 0,9 Prozentpunkte (2026: 0,6) für Kinderlose ab 23 Jahren, die der Arbeitnehmer allein trägt.",
    },
  ],
  sections: [
    {
      h3: "Warum ein Standardrechner ein anderes Netto zeigt als die Abrechnung",
      body: [
        "Die meisten Brutto-Netto-Rechner rechnen mit dem **amtlichen Durchschnitts-Zusatzbeitrag** von 2,9 %. Die eigene Kasse kann darüber oder darunter liegen: 2027 reicht die Spanne von 2,48 % bis 4,30 %. Alle Sätze stehen in der [Übersicht der Zusatzbeiträge 2027](/zusatzbeitrag-2027). Genau diese Differenz erklärt die wenigen Euro Abweichung zwischen Rechner und Gehaltsabrechnung, die viele irritiert.",
        "Rechnerisch ist der Effekt überschaubar, aber nicht null: Ein halber Prozentpunkt kostet bei 4.000 € brutto 10 € Beitrag im Monat, nach Steuern rund 7 € netto, also gut 80 € im Jahr. Der Rechner auf dieser Seite lässt den Zusatzbeitrag deshalb direkt auswählen.",
      ],
    },
    {
      h3: "Lohnt sich ein Kassenwechsel?",
      body: [
        "Der Beitragssatz ist der einzige Preisunterschied — die **Regelleistungen sind gesetzlich identisch**. Unterschiede gibt es nur bei Satzungs- und Zusatzleistungen wie Bonusprogrammen, Osteopathie-Zuschüssen oder professioneller Zahnreinigung. Wer allein auf den Beitrag schaut, sollte den Wechsel rechnen; wer bestimmte Zusatzleistungen nutzt, sollte gegenrechnen.",
        "Nach zwölf Monaten Mitgliedschaft können Sie jederzeit wechseln, wirksam wird das nach zwei vollen Monaten. Erhöht die Kasse zum 1. Januar 2027, geht es bis zum 31. Januar auch ohne die zwölf Monate. Oberhalb der Versicherungspflichtgrenze steht zusätzlich der Wechsel in die private Krankenversicherung offen — der Systemvergleich steht unter [PKV vs. GKV](/private-krankenversicherung-vs-gesetzlich).",
      ],
    },
    {
      h3: "Wo der Beitrag gedeckelt ist",
      body: [
        "Oberhalb von 6.375 € im Monat (2026: 5.812,50 €) steigt der Krankenversicherungsbeitrag nicht weiter — das ist die [Beitragsbemessungsgrenze](/beitragsbemessungsgrenze-2027) für Kranken- und Pflegeversicherung. Der Zusatzbeitrag wirkt sich damit nur unterhalb dieser Schwelle in voller Höhe aus.",
        "Für die vollständige Abrechnung mit allen Stellschrauben ist der [Brutto-Netto-Rechner](/) zuständig; wer wissen will, was die Stelle den Arbeitgeber kostet, nutzt den [Arbeitgeber-Rechner](/arbeitgeber-brutto-netto-rechner), in den derselbe Zusatzbeitrag zur Hälfte einfließt.",
      ],
    },
  ],
  source: "§ 241 SGB V · § 242 SGB V · § 242a SGB V · § 55 SGB XI",
};

/* ── /durchschnittsgehalt-deutschland ────────────────────────────────── */

const MEDIAN_JAHR = 54066;

const durchschnittsgehalt: ToolContentConfig = {
  heading: "Durchschnittsgehalt Deutschland: Median statt Mittelwert",
  answer:
    "Das mittlere Bruttojahresgehalt in Deutschland liegt bei 54.066 € (Median, Destatis 2025). Der Median ist aussagekräftiger als der arithmetische Durchschnitt, weil er die Beschäftigten exakt in zwei Hälften teilt und nicht von wenigen sehr hohen Einkommen nach oben verzerrt wird — der Durchschnitt liegt deshalb systematisch über dem Median.",
  facts: [
    { label: "Median Bruttojahresgehalt", value: "54.066 €" },
    { label: "Median monatlich", value: eur(MEDIAN_JAHR / 12) },
    { label: "Netto daraus 2027 (Klasse 1)", value: eur(netto(MEDIAN_JAHR / 12).nettoMonat) + " / Monat" },
    { label: "Quelle", value: "Destatis, Verdiensterhebung" },
    { label: "Median teilt", value: "50 % darüber, 50 % darunter" },
    { label: "Durchschnittsentgelt RV 2027", value: "53.452 €" },
  ],
  steps: [
    {
      title: "Median statt Mittelwert heranziehen",
      text: "Der Median teilt die Beschäftigten in zwei gleich große Hälften und ist gegen Ausreißer nach oben unempfindlich.",
    },
    {
      title: "Eigenes Bruttojahresgehalt bilden",
      text: "Zwölf Monatsgehälter plus Sonderzahlungen wie Weihnachts- und Urlaubsgeld ergeben die Vergleichsgröße.",
    },
    {
      title: "Im Perzentil einordnen",
      text: "Aus der Verdienstverteilung lässt sich ablesen, welcher Anteil der Beschäftigten mehr oder weniger verdient.",
    },
    {
      title: "Netto gegenrechnen",
      text: "Für die Lebenswirklichkeit zählt das Netto — und das hängt zusätzlich von Steuerklasse, Kirchensteuer und Krankenkasse ab.",
    },
  ],
  sections: [
    {
      h3: "Warum der Durchschnitt fast immer zu hoch wirkt",
      body: [
        "Der arithmetische Durchschnitt wird von wenigen sehr hohen Einkommen nach oben gezogen; der **Median** nicht. Deshalb liegt der Durchschnitt regelmäßig über dem Median, und wer sich am Durchschnitt misst, kommt zu einem verzerrten Bild. Für die Frage „verdiene ich mehr oder weniger als die Hälfte der Beschäftigten?\" ist ausschließlich der Median die richtige Größe.",
        "Eine dritte Größe stiftet zusätzlich Verwirrung: das **Durchschnittsentgelt der Rentenversicherung** von 53.452 € für 2027 (2026: 51.944 €). Es ist eine reine Rechengröße für die Entgeltpunkte und keine Gehaltsstatistik, nachzulesen im [Rentenpunkte-Rechner](/rentenpunkte-rechner).",
      ],
    },
    {
      h3: "Was einen Gehaltsvergleich sonst noch verzerrt",
      body: [
        "Bundesweite Zahlen mischen sehr unterschiedliche Arbeitsmärkte. Relevant für die eigene Einordnung sind Branche, Region, Berufserfahrung, Qualifikation, Betriebsgröße und Tarifbindung — im öffentlichen Dienst etwa der [TVöD](/tvoed-rechner) mit festen Entgeltgruppen. Auch die Arbeitszeit zählt: Teilzeitgehälter senken den Vergleichswert, ohne dass der Stundenlohn niedriger wäre ([Stundenlohn-Rechner](/stundenlohn-rechner)).",
        "Für den Vergleich sollte immer das **Bruttojahresgehalt** herangezogen werden, weil Sonderzahlungen sonst unter den Tisch fallen — der [Jahresgehalt-Rechner](/jahresgehalt-rechner) rechnet das zusammen.",
      ],
    },
    {
      h3: "Vom Vergleichswert zur Verhandlung",
      body: [
        "Ein belastbarer Vergleichswert ist das Fundament jeder Gehaltsverhandlung. Was von einer Erhöhung tatsächlich ankommt, zeigt der [Gehaltserhöhung-Rechner](/gehaltserhoehung-rechner) — durch Steuerprogression und Sozialabgaben sind es meist 45 bis 60 Prozent.",
        "Für die Zielformulierung ist die Rückwärtsrechnung praktischer: Welches Brutto ergibt ein bestimmtes Netto? Das löst der [Netto-zu-Brutto-Rechner](/rechner/netto-zu-brutto). Die vollständige Nettoübersicht je Bruttostufe steht in der [Brutto-Netto-Tabelle](/brutto-netto-gehaltstabelle).",
      ],
    },
  ],
  source: "Statistisches Bundesamt (Destatis), Verdiensterhebung",
};

/* ── /arbeitslosengeld-rechner ───────────────────────────────────────── */

const arbeitslosengeld: ToolContentConfig = {
  heading: "Arbeitslosengeld I 2027: 60 % oder 67 % vom Nettoentgelt",
  answer:
    "Das Arbeitslosengeld I beträgt 60 % des pauschalierten Nettoentgelts der letzten zwölf Monate, mit mindestens einem Kind 67 %. Die Bezugsdauer richtet sich nach Alter und Versicherungszeit und liegt zwischen 6 und 24 Monaten. Es ist eine Versicherungsleistung und damit unabhängig von Vermögen oder Bedürftigkeit.",
  facts: [
    { label: "Leistungssatz ohne Kind", value: "60 %" },
    { label: "Leistungssatz mit Kind", value: "67 %" },
    { label: "Bemessungszeitraum", value: "letzte 12 Monate" },
    { label: "Bezugsdauer", value: "6 bis 24 Monate" },
    { label: "24 Monate ab", value: "58 Jahren" },
    { label: "Steuerpflicht", value: "steuerfrei, Progressionsvorbehalt" },
  ],
  steps: [
    {
      title: "Bemessungsentgelt bestimmen",
      text: "Das beitragspflichtige Bruttoentgelt der letzten zwölf Monate, geteilt durch 365 Tage, ergibt das tägliche Bemessungsentgelt — begrenzt durch die Beitragsbemessungsgrenze von 8.850 € im Monat (2027).",
    },
    {
      title: "Pauschaliertes Netto ermitteln",
      text: "Davon werden pauschal Sozialabgaben und die Lohnsteuer nach der eingetragenen Steuerklasse abgezogen. Es zählt also nicht das tatsächliche, sondern ein pauschaliertes Netto.",
    },
    {
      title: "Leistungssatz anwenden",
      text: "60 % des pauschalierten Nettoentgelts, oder 67 % bei mindestens einem Kind im Sinne des Kindergeldrechts.",
    },
    {
      title: "Bezugsdauer bestimmen",
      text: "Sie hängt von Alter und Versicherungsjahren ab: ab zwölf Versicherungsmonaten sechs Monate, mit 58 Jahren und langer Versicherungszeit bis zu 24 Monate.",
    },
  ],
  sections: [
    {
      h3: "Die Steuerklasse wirkt direkt auf die Leistungshöhe",
      body: [
        "Weil das **pauschalierte Netto** die Bemessungsgrundlage ist, entscheidet die eingetragene [Steuerklasse](/steuerklassen) unmittelbar über die Höhe des Arbeitslosengeldes. Wer in Klasse 5 abgerechnet wird, erhält bei gleichem Bruttogehalt deutlich weniger als in Klasse 3.",
        "Ein Wechsel muss rechtzeitig erfolgen, weil er erst ab dem Folgemonat wirkt und die Agentur für Arbeit auf die zu Jahresbeginn eingetragene Klasse abstellt. Die Varianten vergleicht der [Steuerklassenwechsel-Rechner](/steuerklassenwechsel-rechner). Derselbe Hebel wirkt beim [Elterngeld](/elterngeld-rechner), [Krankengeld](/krankengeld-rechner) und [Kurzarbeitergeld](/kurzarbeitergeld-rechner).",
      ],
    },
    {
      h3: "Sperrzeit, Abfindung und Ruhen des Anspruchs",
      body: [
        "Eine **Sperrzeit** von bis zu zwölf Wochen droht bei Eigenkündigung oder einem Aufhebungsvertrag ohne wichtigen Grund — sie verkürzt zugleich die Gesamtbezugsdauer. Eine [Abfindung](/abfindungsrechner) mindert das Arbeitslosengeld dagegen grundsätzlich nicht, weil sie sozialversicherungsfrei ist; wird jedoch die ordentliche Kündigungsfrist nicht eingehalten, kann der Anspruch nach § 158 SGB III ruhen.",
        "Ein Nebenverdienst bis 165 € im Monat bleibt anrechnungsfrei; darüber wird angerechnet. Die Grenzen eines [Minijobs](/minijob-rechner) passen dazu nur teilweise und sollten vorher geprüft werden.",
      ],
    },
    {
      h3: "Progressionsvorbehalt und was danach kommt",
      body: [
        "Arbeitslosengeld ist **steuerfrei**, erhöht aber über den Progressionsvorbehalt den Steuersatz auf das übrige Jahreseinkommen. Ab 410 € Lohnersatzleistungen im Jahr besteht Pflicht zur Steuererklärung, und eine Nachzahlung ist häufig — besonders, wenn im selben Jahr noch Arbeitslohn bezogen wurde. Die Mehrsteuer rechnet der [Grenzsteuersatz-Rechner](/grenzsteuersatz-rechner) mit dem Progressionsvorbehalt nach § 32b EStG.",
        "Läuft der Anspruch aus, folgt das bedarfsabhängige [Grundsicherungsgeld (früher Bürgergeld)](/buergergeld-rechner), bei dem zusätzlich Vermögen geprüft wird ([Schonvermögen-Rechner](/schonvermoegen-rechner)). Während des Bezugs von Arbeitslosengeld I werden weiterhin Rentenbeiträge gezahlt, allerdings auf reduzierter Grundlage — die Wirkung zeigt der [Rentenpunkte-Rechner](/rentenpunkte-rechner).",
      ],
    },
  ],
  source: "§§ 149 ff. SGB III · § 158 SGB III · § 32b EStG",
};

/* ── /mindestlohn ────────────────────────────────────────────────────── */

const MINDESTLOHN_2026 = 13.9;
const MINDESTLOHN_2027 = 14.6;
/** Monatsbrutto bei 40 Wochenstunden (173,33 Stunden im Monat). */
const ML_26 = (MINDESTLOHN_2026 * 40 * 52) / 12;
const ML_27 = (MINDESTLOHN_2027 * 40 * 52) / 12;

const mindestlohn: ToolContentConfig = {
  heading: "Mindestlohn 2027: 14,60 € pro Stunde, brutto und netto",
  answer: `Der gesetzliche Mindestlohn steigt zum 1. Januar 2027 von 13,90 € auf 14,60 € brutto pro Stunde. Bei einer 40-Stunden-Woche sind das ${eur(ML_27)} brutto im Monat. In Steuerklasse 1 bleiben davon ${eur(netto(ML_27).nettoMonat)} netto, ${eur(netto(ML_27).nettoMonat - netto(ML_26, { jahr: 2026 }).nettoMonat)} mehr als 2026.`,
  facts: [
    { label: "Mindestlohn ab 1.1.2027", value: "14,60 € / Stunde" },
    { label: "Mindestlohn 2026", value: "13,90 € / Stunde" },
    { label: "Vollzeit 40 Std. 2027", value: eur(ML_27) + " brutto" },
    { label: "Netto daraus 2027 (Klasse 1)", value: eur(netto(ML_27).nettoMonat) },
    { label: "Netto 2026 (Klasse 1)", value: eur(netto(ML_26, { jahr: 2026 }).nettoMonat) },
    { label: "Minijob-Grenze 2027", value: "633 € / Monat" },
  ],
  steps: [
    {
      title: "Wochenstunden festlegen",
      text: "Die vereinbarte Arbeitszeit bestimmt das Monatsbrutto — bei 40 Stunden entspricht das im Schnitt 173,33 Monatsstunden.",
    },
    {
      title: "Mit dem Stundensatz multiplizieren",
      text: "14,60 € ab Januar 2027, 13,90 € für 2026. Zuschläge für Nacht-, Sonn- und Feiertagsarbeit kommen gegebenenfalls hinzu.",
    },
    {
      title: "Netto berechnen",
      text: "Vom Bruttolohn gehen 21,15 % Sozialabgaben ab; Lohnsteuer fällt erst oberhalb des Grundfreibetrags an.",
    },
    {
      title: "Schwellen prüfen",
      text: "Bis 633 € im Monat (2027) liegt ein [Minijob](/minijob-rechner) vor, zwischen 633,01 € und 2.000 € der [Übergangsbereich](/midijob-rechner) mit reduzierten Beiträgen.",
    },
  ],
  table: {
    caption: "Mindestlohn 2027 und 2026 nach Wochenstunden: brutto und netto",
    head: ["Wochenstunden", "Brutto 2027", "Netto 2027", "Brutto 2026", "Netto 2026", "Plus netto"],
    rows: [15, 20, 25, 30, 35, 40].map((h) => {
      const std = (h * 52) / 12;
      const b26 = std * MINDESTLOHN_2026;
      const b27 = std * MINDESTLOHN_2027;
      const n26 = netto(b26, { jahr: 2026 }).nettoMonat;
      const n27 = netto(b27).nettoMonat;
      return [h + " Std.", eur(b27), eur(n27), eur(b26), eur(n26), "+" + eur(n27 - n26)];
    }),
    note: "Monatsstunden gerechnet mit 52 Wochen / 12 Monaten. Netto in Steuerklasse 1, kinderlos, ohne Kirchensteuer; bis 2.000 € brutto mit den reduzierten Beiträgen im Übergangsbereich (Midijob). Rund 10 Wochenstunden sind ein Minijob.",
  },
  sections: [
    {
      h3: "Der Mindestlohn steuert auch die Minijob-Grenze",
      body: [
        "Seit 2022 ist die [Minijob-Grenze](/minijob-rechner) dynamisch an den Mindestlohn gekoppelt: Sie entspricht dem Verdienst aus zehn Wochenstunden zum jeweiligen Mindestlohn. Aus 14,60 € folgen deshalb 633 € im Monat (2026: 603 € bei 13,90 €).",
        "Diese Kopplung hat einen praktischen Vorteil: Wer einen Minijob bis zur Grenze ausübt, muss die Arbeitszeit nach einer Mindestlohnerhöhung nicht mehr reduzieren, um im Minijob zu bleiben. Direkt oberhalb beginnt der [Übergangsbereich](/midijob-rechner) mit gleitend steigenden Beiträgen.",
      ],
    },
    {
      h3: "Wer vom Mindestlohn ausgenommen ist",
      body: [
        "Der gesetzliche Mindestlohn gilt nicht für Auszubildende (für sie gilt die Mindestausbildungsvergütung), für Jugendliche unter 18 ohne abgeschlossene Berufsausbildung, für Pflichtpraktika im Rahmen von Schule oder Studium, für freiwillige Praktika bis drei Monate und für Langzeitarbeitslose in den ersten sechs Monaten einer neuen Beschäftigung.",
        "In einzelnen Branchen gelten höhere **Branchenmindestlöhne** aufgrund allgemeinverbindlicher Tarifverträge — etwa im Bauhauptgewerbe, in der Pflege und im Gebäudereinigerhandwerk. Sie gehen dem gesetzlichen Mindestlohn vor. Im öffentlichen Dienst richtet sich die Vergütung nach dem [TVöD](/tvoed-rechner).",
      ],
    },
    {
      h3: "Was netto vom Mindestlohn bleibt",
      body: [
        `Bei Vollzeit mit 40 Wochenstunden ergeben sich 2027 ${eur(ML_27)} brutto und in Steuerklasse 1 ${eur(netto(ML_27).nettoMonat)} netto. In Steuerklasse 4 ist es derselbe Betrag, in Steuerklasse 3 sind es ${eur(netto(ML_27, { steuerklasse: 3 }).nettoMonat)}, in Steuerklasse 5 nur ${eur(netto(ML_27, { steuerklasse: 5 }).nettoMonat)} — die vollständige Aufschlüsselung liefert der [Brutto-Netto-Rechner](/), die Übersicht je Bruttostufe die [Brutto-Netto-Tabelle](/brutto-netto-gehaltstabelle).`,
        "Wer in Teilzeit arbeitet, findet die anteilige Rechnung im [Teilzeitrechner](/teilzeitrechner). Reicht das Einkommen nicht aus, kommen aufstockendes [Grundsicherungsgeld](/buergergeld-rechner) oder [Wohngeld](/wohngeld-rechner) in Betracht.",
      ],
    },
  ],
  source: "§ 1 MiLoG · Mindestlohnanpassungsverordnung · § 8 SGB IV",
};

/* ── /aktivrente-rechner ─────────────────────────────────────────────── */

const AR_BASIS = { renteMonat: 1500, rentenbeginn: 2026, jahr: 2027 as const, kinderlos: false };
const AR_STUFEN = [500, 1000, 1500, 2000, 2500, 3000];
const AR_2000 = calculateAktivrente({ ...AR_BASIS, jahr: 2026, lohnMonat: 2000 });
const AR_2000_27 = calculateAktivrente({ ...AR_BASIS, lohnMonat: 2000 });

const aktivrente: ToolContentConfig = {
  heading: "Aktivrente: 2.000 € steuerfrei neben der Rente",
  answer: `Wer die Regelaltersgrenze erreicht hat und als Arbeitnehmer weiterarbeitet, verdient bis zu ${eur(AKTIVRENTE_FREIBETRAG_MONAT)} im Monat steuerfrei (§ 3 Nr. 21 EStG, seit 1. Januar 2026). Bei 1.500 € Bruttorente und ${eur(2000)} Monatslohn spart das 2026 ${eur(AR_2000.ersparnisJahr)} Steuern im Jahr und 2027 mit dem geplanten Tarif ${eur(AR_2000_27.ersparnisJahr)}. Von Sozialabgaben befreit die Aktivrente nicht: Kranken- und Pflegebeiträge fallen auf den gesamten Lohn weiter an, Arbeitnehmerbeiträge zur Renten- und Arbeitslosenversicherung entfallen bei Vollrente ohnehin.`,
  facts: [
    { label: "Steuerfrei pro Monat", value: eur(AKTIVRENTE_FREIBETRAG_MONAT) },
    { label: "Rechtsgrundlage", value: "§ 3 Nr. 21 EStG" },
    { label: "Gilt seit", value: "1. Januar 2026" },
    { label: "Krankenversicherung", value: "14,0 % ermäßigt (§ 243 SGB V)" },
    { label: "Renten-/Arbeitslosenversicherung", value: "kein Arbeitnehmerbeitrag" },
    { label: "Ausgeschlossen", value: "Selbständige, Beamte, Minijobs" },
  ],
  steps: [
    {
      title: "Regelaltersgrenze prüfen",
      text: "Der Freibetrag greift erst ab dem Monat, in dem Sie die Regelaltersgrenze erreichen — nicht schon bei einer vorgezogenen Altersrente. Das Datum liefert der [Renteneintrittsalter-Rechner](/renteneintrittsalter-rechner).",
    },
    {
      title: "Lohn aufteilen",
      text: "Bis 2.000 € Monatslohn bleiben steuerfrei, der Rest wird normal versteuert. Der Freibetrag ist monatsbezogen: Ein nicht genutzter Rest verfällt und lässt sich nicht in andere Monate verschieben.",
    },
    {
      title: "Rente dazurechnen",
      text: "Die gesetzliche Rente bleibt steuerpflichtig, mit dem Besteuerungsanteil Ihres Rentenbeginns. Was von ihr netto bleibt, rechnet der [Rente-Brutto-Netto-Rechner](/rente-brutto-netto-rechner).",
    },
    {
      title: "Beiträge abziehen",
      text: "Kranken- und Pflegeversicherung fallen auf Lohn und Rente an, zusammen nur bis zur Beitragsbemessungsgrenze — die Rente zählt dabei zuerst (§ 238 SGB V).",
    },
  ],
  table: {
    caption: "Aktivrente 2027 und 2026: Steuerersparnis nach Monatslohn (bei 1.500 € Bruttorente, Rentenbeginn 2026)",
    head: ["Lohn / Monat", "davon steuerfrei", "Steuer 2027 ohne", "Steuer 2027 mit", "Ersparnis 2027", "Ersparnis 2026"],
    rows: AR_STUFEN.map((lohnMonat) => {
      const r = calculateAktivrente({ ...AR_BASIS, lohnMonat });
      return [
        eur(lohnMonat),
        eur(r.freibetragGenutztMonat),
        eur(r.ohne.steuerJahr),
        eur(r.mit.steuerJahr),
        eur(r.ersparnisJahr),
        eur(calculateAktivrente({ ...AR_BASIS, jahr: 2026, lohnMonat }).ersparnisJahr),
      ];
    }),
    note: "Einzelveranlagung, mit Kindern, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %. 2027 mit dem Tarif aus dem Entwurf der Steuerreform. Gerechnet mit dem ermäßigten Krankenversicherungssatz, weil bei Vollrente kein Krankengeldanspruch besteht.",
  },
  sections: [
    {
      h3: "Warum die Ersparnis größer ist als der Freibetrag",
      body: [
        `2.000 € im Monat ergeben bis zu **24.000 € steuerfreien Jahreslohn** — und zwar an der Spitze des Einkommens. Rente und Lohn addieren sich im progressiven Tarif nach § 32a EStG; fällt der Lohn als steuerpflichtiges Einkommen weg, entfällt der am höchsten besteuerte Teil. Deshalb liegt die Ersparnis im Beispiel 2026 bei ${eur(AR_2000.ersparnisJahr)} und nicht bei einem festen Prozentsatz. Den Effekt zeigt auch der [Einkommensteuer-Rechner](/einkommensteuer-rechner).`,
        "Wer wenig verdient, profitiert dagegen kaum: Liegt das Gesamteinkommen schon unter dem Grundfreibetrag, war ohnehin keine Steuer fällig. Die Aktivrente ist damit vor allem für Rentner mit ordentlicher Rente **und** nennenswertem Lohn interessant.",
      ],
    },
    {
      h3: "Was die Aktivrente nicht leistet",
      body: [
        "Sie ist **kein Beitragsfreibetrag**. Auf den gesamten Lohn zahlen Sie weiter Kranken- und Pflegeversicherung, bei Kinderlosigkeit mit Zuschlag. Nur Renten- und Arbeitslosenversicherung entfallen auf der Arbeitnehmerseite, wenn Sie eine Vollrente nach der Regelaltersgrenze beziehen — der Arbeitgeber zahlt seinen Rentenbeitrag weiter, was Ihre Rente geringfügig erhöht.",
        "Zwei weitere Haken: Die Beiträge auf den steuerfreien Teil des Lohns sind **nicht als Sonderausgaben abziehbar** (§ 10 Abs. 2 EStG), und für das [Wohngeld](/wohngeld-rechner) zählt der steuerfreie Lohn als Einkommen. Im Lohnsteuerabzug gilt der Freibetrag außerdem nur in einem Dienstverhältnis; bei einem zweiten Job in [Steuerklasse VI](/steuerklassen) müssen Sie dem Arbeitgeber schriftlich bestätigen, dass Sie ihn nicht schon anderswo nutzen.",
      ],
    },
    {
      h3: "Weiterarbeiten oder Rentenbeginn aufschieben?",
      body: [
        "Beides ist kombinierbar, wirkt aber unterschiedlich. Wer die Rente sofort nimmt und dazu arbeitet, nutzt den Freibetrag und hat volles Einkommen. Wer den Rentenbeginn **aufschiebt**, bleibt rentenversicherungspflichtig, sammelt weiter [Rentenpunkte](/rentenpunkte-rechner) und erhält pro Monat Aufschub 0,5 % Zuschlag — dafür fehlt die Rente in der Zwischenzeit.",
        "Welche Variante netto mehr bringt, hängt von Rentenhöhe, Lohn und Lebenserwartung ab. Der Rechner oben zeigt die Steuerseite für beide Fälle: Für den Aufschub tragen Sie als Rente einfach 0 € ein. Den Ratgeber mit allen Fallstricken gibt es unter [Aktivrente: 2.000 € steuerfrei](/blog/aktivrente).",
      ],
    },
  ],
  source: "§ 3 Nr. 21 EStG · § 243 SGB V · § 238 SGB V · BMF, Fragen und Antworten zur Aktivrente",
};

/* ── exports ─────────────────────────────────────────────────────────── */

export const TOOL_CONTENT_FINAL: Record<string, ToolContentConfig> = {
  "/aktivrente-rechner": aktivrente,
  "/brutto-netto-gehaltstabelle": gehaltstabelle,
  "/beitragsbemessungsgrenze-2026": bbg,
  "/brutto-netto-rechner-krankenkasse": krankenkasse,
  "/durchschnittsgehalt-deutschland": durchschnittsgehalt,
  "/arbeitslosengeld-rechner": arbeitslosengeld,
  "/mindestlohn": mindestlohn,
};
