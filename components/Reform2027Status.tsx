import { CheckCircle2, Clock, Gavel, ShieldCheck } from "lucide-react";
import Section from "@/components/ui/Section";
import { LEGISLATION_STATUS, LOHNSTEUER_AB_JANUAR_2027, PFLEGE_2027_STATUS } from "@/lib/config2027";

/**
 * Gesetzgebungs-Status der Steuerreform 2027.
 *
 * Bewusst als eigenständige Komponente: Der Reformstand ist die einzige
 * Information auf der 2027-Seite, die sich laufend ändert. Wird eine Stufe
 * erreicht, wird hier `status` umgestellt, `LEGISLATION_STATUS` in
 * lib/config2027.ts angepasst und das Seitendatum in lib/pageDates.ts angehoben.
 *
 * Quellenlage: Das Bundeskabinett hat den Regierungsentwurf eines
 * Einkommensteuerreformgesetzes 2027 (EStRefG 2027) am 02.09.2026 beschlossen.
 * Er übernimmt die Tarifeckwerte nach § 32a EStG für 2027 und 2028 aus dem
 * Referentenentwurf vom 18.08.2026 unverändert — die Zahlen auf dieser Seite
 * sind damit Regierungsentwurf, keine Modellierung. Bindend werden sie erst
 * mit der Verkündung im Bundesgesetzblatt.
 */

// Das Seitendatum (sichtbar, dateModified, lastmod) steht in lib/pageDates.ts —
// ein Datum pro Seite. Der Verfahrensstand selbst in lib/config2027.ts.

type Status = "erledigt" | "offen";

interface Schritt {
  titel: string;
  status: Status;
  datum: string;
  detail: string;
}

const gesetzgebung: Schritt[] = [
  {
    titel: "Koalitionsbeschluss",
    status: "erledigt",
    datum: "1. Juli 2026",
    detail:
      "Der Koalitionsausschuss einigt sich auf ein Reformpaket mit 34 Maßnahmen, darunter die Anhebung von Grundfreibetrag, Kinderfreibetrag, Kindergeld und Arbeitnehmer-Pauschbetrag zum 1.1.2027.",
  },
  {
    titel: "Referentenentwurf (BMF)",
    status: "erledigt",
    datum: "18. August 2026",
    detail:
      "Das Bundesfinanzministerium legt den Referentenentwurf eines Einkommensteuerreformgesetzes 2027 vor (Bearbeitungsstand 18.08.2026). Er fasst § 32a Absatz 1 EStG für 2027 und 2028 vollständig neu — damit stehen erstmals konkrete Tarifeckwerte im Raum. Dieser Rechner verwendet seitdem genau diese Zahlen.",
  },
  {
    titel: "Verbändeanhörung",
    status: "erledigt",
    datum: "bis 21. August 2026",
    detail:
      "Verbände und Fachkreise konnten zum Entwurf Stellung nehmen. Aus dieser Runde stammen die ersten Änderungsvorschläge, insbesondere zur Gegenfinanzierung.",
  },
  {
    titel: "Kabinettsbeschluss",
    status: "erledigt",
    datum: "2. September 2026",
    detail:
      "Das Bundeskabinett hat den Regierungsentwurf des Einkommensteuerreformgesetzes 2027 beschlossen. Die Tarifeckwerte des Referentenentwurfs bleiben darin unverändert — Grundfreibetrag, Kindergeld, Kinderfreibetrag und Arbeitnehmer-Pauschbetrag stehen damit so im Regierungsentwurf, wie dieser Rechner sie verwendet. Neu beschlossen wurde die Gegenfinanzierung. Der Entwurf geht nun ins parlamentarische Verfahren.",
  },
  {
    titel: "Zuleitung an den Bundesrat",
    status: "erledigt",
    datum: "4. September 2026",
    detail:
      "Die Bundesregierung hat den Entwurf dem Bundesrat als „besonders eilbedürftig“ zugeleitet. Damit kann er parallel zur Stellungnahme der Länder in den Bundestag gehen; die Stellungnahme des Bundesrates wird nachgereicht.",
  },
  {
    titel: "Einbringung in den Bundestag",
    status: "erledigt",
    datum: "28. September 2026",
    detail:
      "Der Gesetzentwurf liegt dem Bundestag als Drucksache 21/8235 vor. Beim Abgleich mit dieser Fassung zeigte sich eine Detailänderung gegenüber dem Referentenentwurf: Die Abzugsbeträge der 45-%- und der 47-%-Zone wurden um wenige Cent angepasst (2027: 18.741,70 € und 24.341,68 €). Das betrifft nur zu versteuernde Einkommen ab 250.000 € — dieser Rechner verwendet seit dem 30. September 2026 die Werte der Drucksache.",
  },
  {
    titel: "Bundestag, 1. Lesung",
    status: "erledigt",
    datum: "8. Oktober 2026",
    detail:
      "Der Bundestag hat den Gesetzentwurf in erster Lesung beraten, gemeinsam mit dem Entwurf eines Jahressteuergesetzes 2026 (Drucksache 21/8283), und ihn an die Ausschüsse überwiesen. Die Federführung hat der Finanzausschuss. An den Zahlen ändert die erste Lesung nichts — dieser Rechner verwendet weiter die Werte der Drucksache 21/8235.",
  },
  {
    titel: "Lohnsteuer-Programmablaufplan 2027 (Entwurf)",
    status: "erledigt",
    datum: "8. Oktober 2026",
    detail:
      "Das Bundesfinanzministerium hat die Entwürfe der Programmablaufpläne zur Lohnsteuer 2027 veröffentlicht (IV C 5 - S 2361/00025/017/004). Sie setzen den Tarif des Regierungsentwurfs, die Beitragsbemessungsgrenzen 2027, einen um 0,3 Punkte höheren Pflegezuschlag für Kinderlose und einen durchschnittlichen Zusatzbeitrag von 2,9 % um. Rechtlich verbindlich sind sie noch nicht.",
  },
  {
    titel: "Stellungnahme des Bundesrats",
    status: "erledigt",
    datum: "16. Oktober 2026",
    detail:
      "Der Bundesrat hat seine Stellungnahme zum Regierungsentwurf beschlossen (BR-Drs. 507/26). Änderungswünsche betreffen unter anderem die steuerfreien Sonn- und Feiertagszuschläge und die Gewerbesteuer; Grundfreibetrag, Tarif, Arbeitnehmer-Pauschbetrag und Kindergeld stellt er nicht in Frage. Die Werte in diesem Rechner bleiben deshalb unverändert.",
  },
  {
    titel: "Anhörung im Finanzausschuss",
    status: "erledigt",
    datum: "4. November 2026",
    detail:
      "Der federführende Finanzausschuss hat Sachverständige zum Gesetzentwurf angehört. Mehrere Sachverständige kritisierten den Entwurf, unter anderem den aus ihrer Sicht zu niedrig angesetzten Grundfreibetrag. Der Ausschuss berät jetzt die endgültige Fassung — hier können sich Beträge noch ändern, etwa beim Tarif oder bei der Gegenfinanzierung.",
  },
  {
    titel: "Übergangsregelung: Lohnsteuer ab Januar 2027 wie 2026",
    status: "erledigt",
    datum: LOHNSTEUER_AB_JANUAR_2027.datum,
    detail: `${LOHNSTEUER_AB_JANUAR_2027.satz}. Auf der Abrechnung für Januar 2027 steht also noch keine Entlastung durch die Reform.`,
  },
  {
    titel: "Bundestag (2./3. Lesung)",
    status: "offen",
    datum: "für 2026 nicht mehr angesetzt",
    detail: "Auf der Tagesordnung der letzten Sitzungen des Jahres (16. bis 18. Dezember 2026) steht das Gesetz nicht, ein neuer Termin ist nicht bekannt. Ein späterer Beschluss kann rückwirkend zum 1. Januar 2027 gelten. Abgestimmt wird über die im Finanzausschuss beratene Fassung. Erst dann steht fest, mit welchen Beträgen das Gesetz den Bundestag verlässt.",
  },
  {
    titel: "Bundesrat",
    status: "offen",
    datum: "ausstehend",
    detail: "Zustimmung der Länderkammer; bei Steuergesetzen mit Länderanteil zwingend erforderlich.",
  },
  {
    titel: "Verkündung im Bundesgesetzblatt",
    status: "offen",
    datum: "ausstehend",
    detail:
      "Erst mit der Verkündung stehen die Werte endgültig fest. Dieser Rechner wird dann auf die amtlichen Formeln umgestellt.",
  },
];

/** Werte, die für 2027 bereits verbindlich feststehen — im Gegensatz zur Steuerreform. */
const bereitsBeschlossen = [
  {
    titel: "Mindestlohn 14,60 € / Stunde",
    status: "erledigt" as Status,
    datum: "ab 1. Januar 2027",
    detail:
      "Die zweistufige Erhöhung ist per Verordnung bereits beschlossen: 13,90 € (2026) → 14,60 € (2027). Dieser Wert ist geltendes Recht, keine Prognose.",
  },
  {
    titel: "SV-Rechengrößen 2027",
    status: "erledigt" as Status,
    datum: "Bundesrat am 20. November 2026",
    detail:
      "Die Sozialversicherungsrechengrößen-Verordnung 2027 ist beschlossen, mit denselben Werten wie im Referentenentwurf vom 21. September: Beitragsbemessungsgrenze Renten- und Arbeitslosenversicherung 8.850 € im Monat (106.200 € im Jahr), Kranken- und Pflegeversicherung 6.375 € im Monat (76.500 € im Jahr), Versicherungspflichtgrenze 7.012,50 € im Monat. Grundlage ist die Lohnentwicklung 2025 von 4,38 %; bei der Krankenversicherung kommen 300 € monatlich obendrauf. Der Bundesrat hat der Verordnung am 20. November 2026 zugestimmt (BR-Drs. 576/26), die Grenzen gelten damit ab 1. Januar 2027. Der Rechner verwendet sie für 2027 bereits — wie der Lohnsteuer-Programmablaufplan 2027 im Entwurf des BMF; unter „Sozialabgaben 2027“ lässt sich zum Vergleich der Stand 2026 wählen.",
  },
  {
    titel: "Zusatzbeitrag 2027",
    status: "erledigt" as Status,
    datum: "BMG-Festlegung am 30. Oktober 2026",
    detail:
      "Das Bundesgesundheitsministerium hat den durchschnittlichen Zusatzbeitrag 2027 auf unveränderte 2,9 % festgelegt (§ 242a SGB V), auf Grundlage des GKV-Schätzerkreises vom 14. Oktober 2026. Der Wert ist ein Rechenwert: die einzelnen Kassen legen ihre eigenen Sätze im Dezember fest und können darüber liegen. Der Rechner verwendet 2,9 %.",
  },
  {
    titel: "Pflegeversicherung: Zuschlag für Kinderlose",
    status: "offen" as Status,
    datum: "Bundestag am 11. Dezember 2026",
    detail:
      `${PFLEGE_2027_STATUS.satz}. Der Zuschlag für Kinderlose ab 23 steigt damit zum 1. Januar 2027 von 0,6 auf 0,9 Prozentpunkte; der Grundbeitrag bleibt bei 3,6 %. Der Rechner verwendet für 2027 bereits 0,9 Punkte, wie der Lohnsteuer-Programmablaufplan 2027 im Entwurf.`,
  },
];

function Zeile({ schritt }: { schritt: Schritt }) {
  const erledigt = schritt.status === "erledigt";
  return (
    <li className="flex gap-4">
      <div className="flex flex-col items-center flex-shrink-0">
        {erledigt ? (
          <CheckCircle2 size={22} className="text-emerald-600" aria-hidden="true" />
        ) : (
          <Clock size={22} className="text-black/30" aria-hidden="true" />
        )}
        <span className="w-px flex-1 bg-black/10 mt-1 last:hidden" />
      </div>
      <div className="pb-6">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 className={`font-bold text-base ${erledigt ? "text-[#16181D]" : "text-black/55"}`}>
            {schritt.titel}
          </h3>
          <span
            className={`text-xs font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
              erledigt
                ? "bg-emerald-600/10 text-emerald-700 border border-emerald-600/25"
                : "bg-black/[0.05] text-black/45 border border-black/10"
            }`}
          >
            {schritt.datum}
          </span>
        </div>
        <p className="text-sm text-black/65 leading-relaxed mt-1.5">{schritt.detail}</p>
      </div>
    </li>
  );
}

export default function Reform2027Status() {
  const erledigteSchritte = gesetzgebung.filter((s) => s.status === "erledigt").length;

  return (
    <Section
      variant="card"
      eyebrow="Gesetzgebung"
      eyebrowIcon={Gavel}
      title="Gesetzgebungs-Status der Steuerreform 2027"
      titleId="reform-status-heading"
    >
      <p className="text-sm sm:text-base text-black/70 leading-relaxed mb-6 sm:mb-8">
        Viele Rechner zeigen für 2027 einfach die 2026-Zahlen. Wir legen stattdessen offen, wie weit
        die Reform tatsächlich ist — <strong className="text-[#16181D]">{erledigteSchritte} von {gesetzgebung.length} Schritten</strong>{" "}
        des Gesetzgebungsverfahrens sind abgeschlossen. Seit dem Kabinettsbeschluss vom 2. September
        2026 rechnet diese Seite mit den Zahlen des Regierungsentwurfs statt mit Schätzungen.
        Verbindlich werden sie aber erst mit der Verkündung — bis dahin bleibt „Ohne Reform“ als
        Untergrenze im Rechner stehen.
      </p>

      <ol className="mb-10">
        {gesetzgebung.map((s) => (
          <Zeile key={s.titel} schritt={s} />
        ))}
      </ol>

      <div className="flex flex-wrap items-center gap-3 mb-2 pt-2 border-t border-black/[0.08]">
        <ShieldCheck size={22} className="text-emerald-600" aria-hidden="true" />
        <h2 id="bereits-fest" className="text-xl sm:text-2xl font-extrabold text-[#16181D] mt-6">
          Was für 2027 bereits feststeht
        </h2>
      </div>
      <p className="text-sm sm:text-base text-black/70 leading-relaxed mb-6">
        Nicht alles an 2027 ist unsicher. Diese Werte sind unabhängig von der Steuerreform bereits
        geregelt beziehungsweise folgen einem eigenen, früheren Zeitplan:
      </p>
      <ol>
        {bereitsBeschlossen.map((s) => (
          <Zeile key={s.titel} schritt={s} />
        ))}
      </ol>

      <p className="text-xs text-black/50 leading-relaxed border-t border-black/[0.08] pt-5">
        Verfahrensstand: {LEGISLATION_STATUS.short}. Quellen: Gesetzentwurf der Bundesregierung, Entwurf eines Einkommensteuerreformgesetzes
        2027, BT-Drucksache 21/8235 vom 28.9.2026 (Artikel 1 für den Veranlagungszeitraum 2027, Artikel 2 für 2028); zugrunde
        liegender Referentenentwurf des Bundesministeriums der Finanzen, Bearbeitungsstand
        18.08.2026; Beschluss des Koalitionsausschusses vom 1.7.2026;
        Mindestlohnanpassungsverordnung; Deutscher Bundestag, Textarchiv zur ersten Lesung am 8.10.2026. Diese Seite wird bei jedem Verfahrensschritt aktualisiert.
      </p>
    </Section>
  );
}
