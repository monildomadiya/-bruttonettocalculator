import { rentenarten } from "@/lib/renteneintritt";

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const kurz = (d: Date) =>
  `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

/**
 * Für jeden Rentenbeginn 2027 die Geburtstage, die ihn erreichen — Tag für Tag
 * mit derselben Funktion wie der Rechner, nicht von Hand umgerechnet.
 */
export function wer2027() {
  const leer = () => Array.from({ length: 12 }, () => [] as Date[]);
  const regel = leer(), blj = leer(), lj = leer();
  for (let d = new Date(1960, 0, 1); d < new Date(1965, 0, 1); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const a = rentenarten(d);
    const von = (k: string) => a.find((x) => x.key === k)!;
    const merke = (ziel: Date[][], b: Date | null) => {
      if (b?.getFullYear() === 2027) ziel[b.getMonth()].push(d);
    };
    merke(regel, von("regel").beginnAbschlagsfrei);
    merke(blj, von("besondersLangjaehrig").beginnAbschlagsfrei);
    merke(lj, von("langjaehrig").beginnFruehestens);
  }
  const spanne = (t: Date[]) =>
    t.length === 0 ? "—" : t.length === 1 ? kurz(t[0]) : `${kurz(t[0])} – ${kurz(t[t.length - 1])}`;
  return MONATE.map((m, i) => ({
    monat: `1. ${m} 2027`, regel: spanne(regel[i]), blj: spanne(blj[i]), lj: spanne(lj[i]),
  }));
}

/** Erster und letzter Geburtstag, der 2027 die jeweilige Grenze erreicht — für die FAQ. */
export function spanne2027(k: "regel" | "blj" | "lj"): [string, string] {
  const z = wer2027().map((x) => x[k]).filter((x) => x !== "—");
  return [z[0].split(" – ")[0], z[z.length - 1].split(" – ").pop()!];
}
