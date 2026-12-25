/**
 * Nachweis der Prüfung gegen den amtlichen Programmablaufplan (PAP) des BMF.
 * Die Zahl der Fälle kontrolliert `npm run test:pap` — hier nur ändern, wenn der
 * Test mit den neuen Werten durchgelaufen ist.
 */
export const PAP_PRUEFUNG = {
  jahr: 2026,
  faelle: 15000,
  /** Tag des letzten vollständigen Testlaufs. */
  iso: "2026-12-25",
  display: "25.12.2026",
  quelle: "https://www.bmf-steuerrechner.de/interface/pseudocodes.xhtml",
} as const;
