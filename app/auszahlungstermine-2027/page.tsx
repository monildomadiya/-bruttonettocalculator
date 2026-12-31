import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import CalculatorSchema from "@/components/CalculatorSchema";
import ReviewerByline from "@/components/ReviewerByline";
import { Abschnitt, FaqListe, Tabelle, Textblock, ToolHero, linkKlasse } from "@/components/ToolKit";
import { KG_AUSZAHLUNG_2027 as KG } from "@/data/kindergeldAuszahlung";
import { TERMINE_2027, kurz, lang, mitWochentag } from "@/lib/auszahlungstermine";
import { pageStand } from "@/lib/pageDates";
import { pageImageUrl } from "@/lib/pageImage";

const PATH = "/auszahlungstermine-2027";
const URL = `https://bruttonettocalculator.com${PATH}`;
const TITLE = "Auszahlungstermine 2027: Rente, Bürgergeld, Pflegegeld";
const DESCRIPTION = `Rente Januar 2027: ${kurz(TERMINE_2027[0].rente)}. Alle Auszahlungstermine 2027 für Rente und Bürgergeld (Grundsicherungsgeld), dazu Pflegegeld, Wohngeld, ALG I und BAföG.`;
const STAND = pageStand(PATH);

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "auszahlungstermine 2027", "auszahlungstermine rente 2027", "rente auszahlung 2027", "rente januar 2027", "bürgergeld auszahlungstermine 2027",
    "grundsicherungsgeld auszahlung 2027", "pflegegeld auszahlungstermine 2027", "wohngeld auszahlung 2027",
  ],
  alternates: { canonical: URL },
  openGraph: {
    images: [pageImageUrl(PATH)],
    title: TITLE,
    description: DESCRIPTION,
    url: URL, locale: "de_DE", type: "website", siteName: "BruttoNettoCalculator.com",
  },
};

const GESETZ = "https://www.gesetze-im-internet.de";
/** Leistungen ohne bundesweit festen Kalendertag. */
const LEISTUNGEN: { name: string; wann: string; norm: string; url: string; rechner: string; rechnerName: string }[] = [
  { name: "Wohngeld", wann: "monatlich im Voraus, also meist um den Monatswechsel; den Tag legt die Wohngeldstelle fest", norm: "§ 26 Abs. 2 WoGG", url: `${GESETZ}/wogg/__26.html`, rechner: "/wohngeld-rechner", rechnerName: "Wohngeld-Rechner" },
  { name: "Pflegegeld", wann: "für den laufenden Monat, je nach Kasse am letzten Werktag des Vormonats oder am ersten Werktag des Monats", norm: "§ 37 SGB XI", url: `${GESETZ}/sgb_11/__37.html`, rechner: "/pflegegeld-rechner", rechnerName: "Pflegegeld-Rechner" },
  { name: "Arbeitslosengeld (ALG I)", wann: "monatlich nachträglich, also am Monatsende für den abgelaufenen Monat", norm: "§ 337 Abs. 2 SGB III", url: `${GESETZ}/sgb_3/__337.html`, rechner: "/arbeitslosengeld-rechner", rechnerName: "Arbeitslosengeld-Rechner" },
  { name: "Grundsicherung im Alter", wann: "monatlich im Voraus durch das Sozialamt", norm: "§ 44 Abs. 4 SGB XII", url: `${GESETZ}/sgb_12/__44.html`, rechner: "/grundsicherung-rechner", rechnerName: "Grundsicherung-Rechner" },
  { name: "BAföG", wann: "monatlich im Voraus, meist zum Monatsende für den Folgemonat", norm: "§ 51 Abs. 1 BAföG", url: `${GESETZ}/baf_g/__51.html`, rechner: "/bafoeg-rechner", rechnerName: "BAföG-Rechner" },
  { name: "Unterhaltsvorschuss", wann: "monatlich im Voraus durch das Jugendamt", norm: "§ 9 Abs. 3 UVG", url: `${GESETZ}/uhvorschg/__9.html`, rechner: "/unterhaltsrechner", rechnerName: "Unterhaltsrechner" },
  { name: "Elterngeld", wann: "im Laufe des Lebensmonats, für den es gezahlt wird; der Tag hängt vom Geburtstag des Kindes ab", norm: "§ 6 BEEG", url: `${GESETZ}/beeg/__6.html`, rechner: "/elterngeld-rechner", rechnerName: "Elterngeld-Rechner" },
];

export default function Page() {
  const [jan, feb] = TERMINE_2027;
  const dez = TERMINE_2027[11];
  /** Ohne Jahreszahl, damit die Tabelle aufs Handy passt; nur Dezember 2026 trägt sein Jahr. */
  const ohneJahr = (t: number) => mitWochentag(t).replace("2027", "");
  const kgSpanne = (i: number) => `${KG[0].tage[i]}.–${KG[9].tage[i]}.`;

  const faqs = [
    {
      q: "Wann wird die Rente im Januar 2027 ausgezahlt?",
      a: `Am Freitag, ${lang(jan.rente)}, wenn Ihre Rente im April 2004 oder später begonnen hat. Bei einem Rentenbeginn bis März 2004 wird im Voraus gezahlt, die Januarrente kam dann schon am ${lang(jan.imVoraus)}. Das Geld ist spätestens im Lauf dieses Tages auf dem Konto.`,
    },
    {
      q: "Warum gibt es zwei Rententermine im Monat?",
      a: "Wer bis März 2004 in Rente ging, bekommt das Geld am letzten Bankarbeitstag des Vormonats (§ 272a SGB VI). Seit April 2004 gilt für neue Renten der letzte Bankarbeitstag des laufenden Monats (§ 118 SGB VI). Folgt eine Witwenrente direkt auf eine ältere Rente, kann der frühere Termin weiter gelten.",
    },
    {
      q: "Wann kommt die Rente im Dezember 2027?",
      a: `Am ${lang(dez.rente)}. Der 31. Dezember zählt nicht als Zahltag, deshalb kommt die Rente am Jahresende immer etwas früher. Dasselbe galt 2026: Auszahlung am 30. Dezember.`,
    },
    {
      q: "Wann wird das Bürgergeld im Januar und Februar 2027 ausgezahlt?",
      a: `Das Geld kommt im Voraus: für Januar um den ${lang(jan.imVoraus)}, für Februar um den ${lang(feb.imVoraus)}. Seit 1. Juli 2026 heißt die Leistung Grundsicherungsgeld. Das Gesetz schreibt nur die Zahlung im Voraus vor, einen festen Tag veröffentlicht die Bundesagentur nicht.`,
    },
    {
      q: "Wann zahlt die AOK, TK oder Barmer das Pflegegeld aus?",
      a: "Einen einheitlichen Termin gibt es nicht. Üblich ist die Zahlung für den laufenden Monat um den Monatswechsel, je nach Pflegekasse am letzten Werktag des Vormonats oder am ersten Werktag des Monats. Den genauen Tag nennt Ihre Pflegekasse.",
    },
    {
      q: "Wann wird das Wohngeld 2027 ausgezahlt?",
      a: "Monatlich im Voraus, in der Regel um den Monatswechsel. Zuständig ist die Wohngeldstelle Ihrer Stadt oder Ihres Kreises, deshalb unterscheiden sich die Tage. Nach einem neuen Antrag kommt die erste Zahlung erst mit dem Bescheid, dann rückwirkend ab dem Antragsmonat.",
    },
    {
      q: "Was passiert, wenn der Termin auf ein Wochenende oder einen Feiertag fällt?",
      a: "Rente und Grundsicherungsgeld werden dann vorgezogen, denn es zählt der letzte Bankarbeitstag. Im Januar 2027 ist der 31. ein Sonntag, deshalb kommt die Rente schon am Freitag davor. In der Tabelle ist das berücksichtigt.",
    },
  ];

  return (
    <>
      <CalculatorSchema
        name="Auszahlungstermine 2027 für Rente und Sozialleistungen"
        url={URL}
        breadcrumbLabel="Auszahlungstermine 2027"
        description={DESCRIPTION}
        dateModified={STAND.iso}
        faqs={faqs}
      />
      <ToolHero badge={<><CalendarDays size={15} /> Januar bis Dezember</>} titel="Auszahlungstermine 2027" akzent="für Rente, Bürgergeld und Pflegegeld">
        Die Rente für Januar kommt am {lang(jan.rente)}, das Grundsicherungsgeld für Februar um denselben Tag. Hier stehen alle
        Monate und die Regeln für Pflegegeld, Wohngeld, Arbeitslosengeld und BAföG.
      </ToolHero>
      <div className="max-w-6xl mx-auto px-5 pt-4 pb-2 flex justify-center">
        <ReviewerByline updatedDisplay={STAND.display} />
      </div>

      <Abschnitt
        id="rente"
        titel="Rente: Auszahlungstermine 2027"
        intro="Entscheidend ist, wann Ihre Rente begonnen hat. Die Termine gelten für Altersrente, Erwerbsminderungsrente und Witwenrente der gesetzlichen Rentenversicherung."
      >
        <Tabelle
          minBreite={320}
          kopf={["Rente für", "Beginn ab 4/2004", "Beginn bis 3/2004"]}
          zeilen={TERMINE_2027.map((m) => [m.name, ohneJahr(m.rente), ohneJahr(m.imVoraus)])}
        />
        <p className="mt-3 text-xs sm:text-sm text-black/55">
          Berechnet nach{" "}
          <a href={`${GESETZ}/sgb_6/__118.html`} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">§ 118 Abs. 1</a> und{" "}
          <a href={`${GESETZ}/sgb_6/__272a.html`} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">§ 272a SGB VI</a>{" "}
          (letzter Bankarbeitstag). Ab Juli 2027 steigt die Rente voraussichtlich, siehe{" "}
          <Link href="/rentenerhoehung-2027" className="underline hover:text-[#E60A1C]">Rentenerhöhung 2027</Link>.
        </p>
      </Abschnitt>

      <Abschnitt
        id="buergergeld"
        titel="Bürgergeld (Grundsicherungsgeld) und Kindergeld 2027"
        intro="Grundsicherungsgeld gibt es im Voraus, üblich ist der letzte Bankarbeitstag des Vormonats. Diese Tage sind eine Orientierung, das Jobcenter kann abweichen. Beim Kindergeld stehen der erste und der letzte Termin des Monats, Ihren Tag bestimmt die Endziffer."
      >
        <Tabelle
          minBreite={320}
          kopf={["Monat", "Bürgergeld um", "Kindergeld"]}
          zeilen={TERMINE_2027.map((m, i) => [m.name, ohneJahr(m.imVoraus), kgSpanne(i)])}
        />
        <p className="mt-3 text-sm sm:text-base text-black/70">
          Den genauen Kindergeld-Tag zeigt die{" "}
          <Link href="/kindergeld-auszahlungstermine-2027" className={linkKlasse}>Tabelle nach Endziffer</Link>. Wie hoch Ihr Anspruch
          ist, rechnet der <Link href="/buergergeld-rechner" className={linkKlasse}>Bürgergeld-Rechner</Link> aus. Rechtsgrundlage:{" "}
          <a href={`${GESETZ}/sgb_2/__42.html`} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">§ 42 Abs. 1 SGB II</a>.
        </p>
      </Abschnitt>

      <Abschnitt
        id="weitere"
        titel="Pflegegeld, Wohngeld, ALG I und BAföG: Wann kommt das Geld?"
        intro="Für diese Leistungen gibt es keinen bundesweiten Kalender. Das Gesetz regelt nur, ob im Voraus oder nachträglich gezahlt wird."
      >
        <div className="bg-[#FFFFFF] border border-black/[0.10] rounded-3xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="bg-[#F1F3F5] border-b border-black/[0.10] text-xs font-mono uppercase tracking-wider text-black/70">
                {["Leistung", "Auszahlung", "Gesetz", "Höhe berechnen"].map((k) => <th key={k} scope="col" className="py-3.5 px-5">{k}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10 text-sm sm:text-base">
              {LEISTUNGEN.map((l) => (
                <tr key={l.name}>
                  <th scope="row" className="py-3 px-5 font-semibold align-top">{l.name}</th>
                  <td className="py-3 px-5 align-top">{l.wann}</td>
                  <td className="py-3 px-5 align-top whitespace-nowrap">
                    <a href={l.url} className="underline hover:text-[#E60A1C]" rel="noopener" target="_blank">{l.norm}</a>
                  </td>
                  <td className="py-3 px-5 align-top"><Link href={l.rechner} className={linkKlasse}>{l.rechnerName}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Abschnitt>

      <Textblock titel="Geld ist nicht da: Was tun?">
        <p>
          Prüfen Sie zuerst, ob sich Ihre Bankverbindung geändert hat oder ein Bescheid ausgelaufen ist. Wohngeld, BAföG und
          Grundsicherungsgeld werden nur für einen begrenzten Zeitraum bewilligt; ohne Folgeantrag endet die Zahlung.
        </p>
        <p>
          Bei der Rente hilft der Renten Service der Deutschen Post, beim Grundsicherungsgeld das Jobcenter, beim Pflegegeld
          die Pflegekasse. Was von der Bruttorente nach Kranken- und Pflegeversicherung übrig bleibt, zeigt der{" "}
          <Link href="/rente-brutto-netto-rechner" className={linkKlasse}>Rente-Brutto-Netto-Rechner</Link>.
        </p>
      </Textblock>

      <FaqListe titel="Häufige Fragen zu den Auszahlungsterminen" faqs={faqs} />
    </>
  );
}
