"use client";

import { AT_JAHR, AT_VORJAHR, type JahrAT } from "@/lib/oesterreich";

/** Umschalter für das Rechenjahr der Österreich-Rechner; das gezeigte Jahr steht zuerst. */
export default function JahrWahl({ jahr, onChange }: { jahr: JahrAT; onChange: (j: JahrAT) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Kalenderjahr">
      {[AT_JAHR, AT_VORJAHR].map((j) => (
        <button
          key={j}
          type="button"
          role="radio"
          aria-checked={jahr === j}
          onClick={() => onChange(j)}
          className={`rounded-xl px-3 py-2.5 text-sm font-bold border transition-colors ${
            jahr === j ? "bg-[#E60A1C] text-white border-[#E60A1C]" : "bg-white text-[#16181D] border-black/[0.14] hover:border-black/30"
          }`}
        >
          {j}
        </button>
      ))}
    </div>
  );
}
