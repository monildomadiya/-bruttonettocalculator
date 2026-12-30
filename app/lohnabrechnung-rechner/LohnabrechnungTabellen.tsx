import Link from "next/link";
import { ArrowRightLeft, BookOpen, Table2 } from "lucide-react";
import Section from "@/components/ui/Section";
import { Tabelle, linkKlasse } from "@/components/ToolKit";
import { eur, eur2, netto, pct } from "@/data/tool-content-shared";
import { MINDESTLOHN, MINIJOB_GRENZE, NETTO_2027 } from "@/lib/config2027";
import { PV_KINDERLOSENZUSCHLAG_2027, SV_2026 } from "@/lib/sozialabgaben2027";
import { BBG_2026, SV_RECHENGROESSEN_2027_ENTWURF as SV27, type Steuerklasse } from "@/lib/taxCalculator";
import { ABKUERZUNGEN, SCHLUESSEL } from "./lohnabrechnungData";

const GEHAELTER = [2000, 2500, 3000, 3500, 4000, 5000, 6000, 7000];
const NAMEN: Record<Steuerklasse, string> = { 1: "I", 2: "II (ein Kind)", 3: "III", 4: "IV", 5: "V", 6: "VI" };

export default function LohnabrechnungTabellen() {
  return (
    <>
      <Section
        id="abzuege-tabelle"
        variant="muted"
        eyebrow="Tabelle"
        eyebrowIcon={Table2}
        title="Abzüge nach Bruttogehalt 2027"
        intro="Jede Zeile der Abrechnung im Monat: Steuerklasse I, kinderlos, ohne Kirchensteuer, durchschnittlicher Zusatzbeitrag 2,9 %."
      >
        <Tabelle
          kopf={["Brutto", "Netto", "Lohnsteuer + Soli", "Kranken", "Pflege", "Rente", "Arbeitslosen"]}
          minBreite={820}
          zeilen={GEHAELTER.map((b) => {
            const r = netto(b);
            return [
              eur(b), eur2(r.nettoMonat), eur2(r.steuer.summeMonat),
              eur2(r.sv.kranken / 12), eur2(r.sv.pflege / 12), eur2(r.sv.rente / 12), eur2(r.sv.arbeitslosen / 12),
            ];
          })}
        />
        <p className="text-xs text-black/50 mt-3">{NETTO_2027.fussnote}</p>

        <h3 className="font-bold text-[#16181D] text-lg sm:text-xl mt-8 mb-3">3.800 € brutto in jeder Steuerklasse</h3>
        <Tabelle
          kopf={["Steuerklasse", "Netto", "Lohnsteuer + Soli", "Sozialabgaben"]}
          minBreite={520}
          zeilen={([1, 2, 3, 4, 5, 6] as Steuerklasse[]).map((sk) => {
            const r = netto(3800, { steuerklasse: sk });
            return [NAMEN[sk], eur2(r.nettoMonat), eur2(r.steuer.summeMonat), eur2(r.sv.summeMonat)];
          })}
        />
        <p className="text-sm text-black/60 mt-3">
          Die Sozialabgaben sind in allen Klassen gleich, nur in Klasse II entfällt mit Kind der Pflegezuschlag für
          Kinderlose. Welche Klasse zu Ihnen passt, steht unter{" "}
          <Link href="/steuerklassen" className={linkKlasse}>Steuerklassen</Link>.
        </p>
      </Section>

      <Section
        id="januar-2027"
        variant="muted"
        eyebrow="Ab Januar"
        eyebrowIcon={ArrowRightLeft}
        title="Was sich auf der Lohnabrechnung im Januar 2027 ändert"
        intro="Diese Werte rechnet Ihr Arbeitgeber ab Januar anders. Bei gleichem Brutto kann das Netto deshalb etwas niedriger ausfallen."
      >
        <Tabelle
          kopf={["Position", "ab Januar 2027", "Dezember 2026"]}
          minBreite={520}
          zeilen={[
            ["Beitragsgrenze Kranken/Pflege", eur2(SV27.kvPvBbgMonat), eur2(BBG_2026.kvPvJahr / 12)],
            ["Beitragsgrenze Rente/Arbeitslosen", eur2(SV27.rvAlvBbgMonat), eur2(BBG_2026.rvAlvJahr / 12)],
            ["Pflegezuschlag Kinderlose ab 23", pct(PV_KINDERLOSENZUSCHLAG_2027 * 100), pct(SV_2026.pvKinderlosenzuschlag * 100)],
            ["Mindestlohn je Stunde", eur2(MINDESTLOHN[2027]), eur2(MINDESTLOHN[2026])],
            ["Minijob-Grenze im Monat", eur(MINIJOB_GRENZE[2027]), eur(MINIJOB_GRENZE[2026])],
          ]}
        />
        <p className="text-sm text-black/60 mt-3">
          Dazu kommt der Zusatzbeitrag Ihrer Krankenkasse, falls sie ihn zum Jahreswechsel ändert:{" "}
          <Link href="/zusatzbeitrag-2027" className={linkKlasse}>Zusatzbeitrag 2027 je Kasse</Link>. Die Lohnsteuer bleibt
          vorerst bei den Regeln 2026.
        </p>
      </Section>

      <Section
        id="abkuerzungen"
        variant="muted"
        eyebrow="Abkürzungen"
        eyebrowIcon={BookOpen}
        title="Abkürzungen und Schlüssel auf der Lohnabrechnung"
      >
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ABKUERZUNGEN.map(([k, v]) => (
            <div key={k} className="bg-[#FFFFFF] border border-black/[0.10] rounded-2xl p-4">
              <dt className="font-bold text-[#16181D] font-mono">{k}</dt>
              <dd className="text-sm text-black/70 leading-relaxed mt-1">{v}</dd>
            </div>
          ))}
        </dl>
        <h3 className="font-bold text-[#16181D] text-lg sm:text-xl mt-8 mb-3">Häufige Personengruppen und Beitragsgruppen</h3>
        <Tabelle kopf={["Personengruppe", "Beitragsgruppe", "Wer"]} minBreite={560} zeilen={SCHLUESSEL} />
      </Section>
    </>
  );
}
