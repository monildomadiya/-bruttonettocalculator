/** Rechengrundlage der Infografiken: dieselbe Engine wie die Rechner, für Bild und Text gleich. */
import { calculateNetto, type Steuerklasse } from "../lib/taxCalculator.ts";

function rechne(brutto: number, sk: Steuerklasse, kind: boolean, extra: { jahr: 2026 | 2027; szenario?: "entwurf2027"; sv2027?: "beschlossen" }) {
  return calculateNetto({
    ...extra,
    bruttoMonat: brutto,
    verheiratet: sk === 3 || sk === 4 || sk === 5,
    kinderlosUeber23: !kind,
    kirche: false,
    steuerklasse: sk,
  });
}

/** 2026 oder Abrechnung ab Januar 2027. SK II gibt es nur mit Kind → kein Kinderlosenzuschlag in der PV. */
export function netto(brutto: number, sk: Steuerklasse, jahr: 2026 | 2027 = 2026, kind = sk === 2) {
  return rechne(brutto, sk, kind, { jahr });
}

/**
 * Lohnsteuer im Monat (SK I) nach dem Gesetzentwurf, bei Sozialabgaben von 2026.
 * Gleiche Rechnung wie reformEntlastung() in lib/vergleich2027.ts; die Datei
 * importiert über "@/…" und lässt sich ohne Next nicht direkt laden.
 */
export function lohnsteuerMitReform(brutto: number): number {
  return rechne(brutto, 1, false, { jahr: 2027, szenario: "entwurf2027", sv2027: "beschlossen" }).steuer.summeMonat;
}

/** Mehr Netto im Monat allein durch die Steuerreform 2027 (Entwurf), auf Cent gerundet. */
export function reformPlus(brutto: number): number {
  return Math.round((netto(brutto, 1).steuer.summeMonat - lohnsteuerMitReform(brutto)) * 100) / 100;
}
