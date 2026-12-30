import Link from "next/link";
import { Abschnitt, Tabelle, linkKlasse } from "@/components/ToolKit";
import { wer2027 } from "./rente2027";

export default function Rente2027Tabelle() {
  return (
    <Abschnitt
      id="rente-2027"
      titel="Wer kann 2027 in Rente gehen? Tabelle nach Geburtsdatum"
      intro="Links der Monat, zu dessen Erstem die Rente 2027 beginnt. Rechts, wer dann frühestens in Rente gehen kann. Ein Strich heißt: In diesem Monat erreicht kein Geburtstag die Grenze, weil sie zum nächsten Jahrgang steigt."
    >
      <Tabelle
        kopf={["Rentenbeginn", "Regelaltersrente", "45 Jahre, ohne Abschlag", "ab 63, mit Abschlag"]}
        minBreite={760}
        zeilen={wer2027().map((z) => [z.monat, z.regel, z.blj, z.lj])}
      />
      <p className="mt-3 text-sm text-black/60">
        „Ab 63“ setzt 35 Versicherungsjahre voraus und kostet Jahrgang 1964 dauerhaft 14,4 % der Rente; in Euro zeigt das der{" "}
        <Link href="/rentenabschlag-rechner" className={linkKlasse}>Rentenabschlag-Rechner</Link>. Wer sein Datum hier nicht
        findet, rechnet den eigenen Termin oben aus.
      </p>
    </Abschnitt>
  );
}
