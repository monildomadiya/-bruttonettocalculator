/**
 * Teilurlaub nach § 5 BUrlG: ein Zwölftel je vollem Monat. Bruchteile ab einem
 * halben Tag werden aufgerundet (Abs. 2), kleinere bleiben als Bruchteil stehen.
 * Eigene Datei ohne Steuer-Engine, damit der Urlaubsanspruch-Rechner klein bleibt.
 */
export function teilurlaub(jahresurlaub: number, monate: number): number {
  // Auf 1e-9 geglättet, damit 24,5 nicht als 24,4999… unter die halbe Grenze fällt.
  const roh = Math.round(((jahresurlaub * Math.min(12, Math.max(0, monate))) / 12) * 1e9) / 1e9;
  return roh - Math.floor(roh) >= 0.5 ? Math.ceil(roh) : roh;
}
