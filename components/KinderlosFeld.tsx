"use client";

/**
 * Kinderlosenzuschlag der Pflegeversicherung (§ 55 Abs. 3 SGB XI): 0,9 Punkte ab
 * 2027, 2026 waren es 0,6. Bei 3.500 € sind das 31,50 € im Monat — die kleinen
 * Rechner fragen deshalb danach, statt still „mit Kind“ anzunehmen.
 *
 * In Steuerklasse II gibt es immer ein Kind; das Feld entfällt dort. Der Aufrufer
 * rechnet mit `kinderlos && steuerklasse !== 2`.
 */
export default function KinderlosFeld({
  checked,
  onChange,
  steuerklasse,
  label = "Kinderlos, ab 23 Jahren",
}: {
  checked: boolean;
  onChange: (kinderlos: boolean) => void;
  steuerklasse: number;
  label?: string;
}) {
  if (steuerklasse === 2) return null;
  return (
    <label className="flex items-center gap-2 text-sm font-semibold text-black/70 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="accent-[#E60A1C] w-4 h-4"
      />
      {label}
    </label>
  );
}
