import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Don't advertise the framework in every response header.
  poweredByHeader: false,
  // No image optimizer: the only next/image uses are SVG logos, and the
  // optimizer endpoint carries several RCE/DoS advisories (see middleware.ts).
  images: { unoptimized: true },
  outputFileTracingRoot: __dirname,
  webpack: (config) => {
    // Normalize the snapshot paths so that the bracket in [Light Mode]
    // doesn't trip up webpack's module resolution / casing on Windows.
    config.snapshot = {
      ...(config.snapshot || {}),
      managedPaths: [/^(.+?[\\/]node_modules[\\/])/],
    };
    return config;
  },
  async redirects() {
    return [
      // ── Abgelöste Ratgeber-Beiträge ──────────────────────────────────────
      // Der Ratgeber wurde neu aufgebaut: Die alten, dünnen Datenbank-Beiträge
      // sind entfernt und durch recherchierte Artikel unter content/blog/
      // ersetzt. Jede alte URL wird per 301 auf den thematisch nächsten neuen
      // Beitrag bzw. die passende Rechner-Seite geleitet — löschen ohne
      // Weiterleitung würde indexierte URLs zu 404 machen und die dort
      // aufgelaufenen Signale verschenken.
      //
      // `/minijob-grenze-2026` fehlt hier bewusst: Der Slug bleibt bestehen und
      // trägt jetzt den neu geschriebenen Beitrag — die URL bleibt gültig.
      {
        // Legacy-URL ohne /blog/-Segment. Zeigte auf einen Beitrag, den es
        // nicht mehr gibt; führt jetzt direkt auf die Reform-Seite 2027.
        source: "/brutto-netto-rechner-2026-mindestlohn-2027",
        destination: "/brutto-netto-rechner-2027",
        permanent: true,
      },
      {
        source: "/blog/brutto-netto-rechner-2026-mindestlohn-2027",
        destination: "/brutto-netto-rechner-2027",
        statusCode: 301,
      },
      {
        source: "/blog/teilzeit-und-steuerklasse-was-bleibt-vom-brutto",
        destination: "/blog/steuerklasse-3-5-oder-4-4",
        statusCode: 301,
      },
      {
        source: "/blog/mindestlohn-deutschland-2023-5-fakten-die-sie-kennen-muessen",
        destination: "/mindestlohn",
        statusCode: 301,
      },
      {
        source: "/blog/entgelttransparenzgesetz-2026-gehaltsauskunft",
        destination: "/gehaltsrechner",
        statusCode: 301,
      },
      {
        source: "/blog/lohnrechner-mit-firmenwagen-geldwerter-vorteil-2026",
        destination: "/blog/geldwerter-vorteil-firmenwagen",
        statusCode: 301,
      },
      {
        source: "/blog/steuererklaerung-2025-frist-31-juli-2026",
        destination: "/blog/werbungskosten-2026",
        statusCode: 301,
      },
      // Von der Search Console am 9.12.2026 als 404 gemeldet: alte Slugs aus
      // der Datenbank-Zeit, die beim Neuaufbau ohne Weiterleitung wegfielen.
      {
        source: "/blog/gehaltserhoehung-verhandeln-wie-viel-brutto-fuer-200-euro-netto",
        destination: "/blog/gehaltserhoehung-netto",
        statusCode: 301,
      },
      {
        source: "/blog/steuerklassenwechsel-ehepaare-2026-lohnsteuer",
        destination: "/blog/steuerklasse-3-5-oder-4-4",
        statusCode: 301,
      },
      {
        source: "/blog/steuern-grundfreibetrag-2026-2027-uebersicht",
        destination: "/steuerfreibetrag-2026",
        statusCode: 301,
      },
      // /embed allein ist keine Seite (nur /embed/brutto-netto für das iframe);
      // die Einbau-Anleitung liegt unter /widget.
      { source: "/embed", destination: "/widget", statusCode: 301 },
      // Salary hub moved to the keyword-aligned top-level route.
      {
        source: "/rechner/gehaltstabelle",
        destination: "/brutto-netto-gehaltstabelle",
        permanent: true,
      },
      {
        source: "/rechner",
        destination: "/",
        permanent: true,
      },
      // NOTE: /gehaltsrechner is now a dedicated ranking page — no longer redirected.
      {
        // Primary legacy URL called out in the SEO brief — force 301 (not 308).
        source: "/brutto-netto-rechner",
        destination: "/",
        statusCode: 301,
      },
      {
        source: "/netto-rechner",
        destination: "/",
        permanent: true,
      },
      // "lohnrechner" (40.5K/mo) is funneled to the dedicated Lohnsteuerrechner page.
      {
        source: "/lohnrechner",
        destination: "/lohnsteuerrechner",
        permanent: true,
      },
      {
        source: "/steuerklassen-vergleich",
        destination: "/steuerklassen",
        permanent: true,
      },
      {
        source: "/mindestlohn-rechner",
        destination: "/mindestlohn",
        permanent: true,
      },
      // ── Legacy short-URL routes from the pre-redesign build ──────────────
      // These paths do NOT exist in this app/ tree; they were served by the
      // old deployment. Mapped here so that once this build is live, any
      // still-indexed legacy URL or inbound link 301s to its current page
      // instead of 404ing. Every destination is a real, current route.
      // Explicit statusCode 301 (not Next's default 308) per the SEO brief.
      { source: "/netto-brutto",      destination: "/rechner/netto-zu-brutto",          statusCode: 301 },
      { source: "/stundenlohn",       destination: "/stundenlohn-rechner",              statusCode: 301 },
      { source: "/arbeitgeber",       destination: "/arbeitgeber-brutto-netto-rechner", statusCode: 301 },
      { source: "/minijob",           destination: "/minijob-rechner",                  statusCode: 301 },
      { source: "/firmenwagen",       destination: "/firmenwagenrechner",               statusCode: 301 },
      { source: "/pendlerpauschale",  destination: "/pendlerpauschale-rechner",         statusCode: 301 },
      { source: "/abfindung",         destination: "/abfindungsrechner",                statusCode: 301 },
      { source: "/kurzarbeitergeld",  destination: "/kurzarbeitergeld-rechner",         statusCode: 301 },
      { source: "/arbeitslosengeld",  destination: "/arbeitslosengeld-rechner",         statusCode: 301 },
      { source: "/krankengeld",       destination: "/krankengeld-rechner",              statusCode: 301 },
      { source: "/weihnachtsgeld",    destination: "/weihnachtsgeld-rechner",           statusCode: 301 },
      { source: "/elterngeld",        destination: "/elterngeld-rechner",               statusCode: 301 },
      { source: "/rente",             destination: "/rentenrechner",                    statusCode: 301 },
      // These three used to point at the closest fallback page; dedicated
      // calculators exist now, so the legacy URL passes its signals there.
      { source: "/rentenpunkte",      destination: "/rentenpunkte-rechner",             statusCode: 301 },
      { source: "/urlaubsgeld",       destination: "/urlaubsgeld-rechner",              statusCode: 301 },
      // Off-topic tools removed 2026-10-26: 0–1 clicks in 90 days (GSC) and
      // outside the salary topic. Closest remaining page where one exists.
      // Schenkungssteuer-Rechner 2026-12-18 neu gebaut (Semrush 3.600/Monat, KD 7) — alte Kurz-URL zeigt jetzt dorthin.
      // Erbschaftssteuer-Rechner ebenfalls 2026-12-18 neu gebaut (Redirect auf / entfernt).
      { source: "/erbschaftsteuer-rechner",   destination: "/erbschaftssteuer-rechner",          statusCode: 301 },
      { source: "/schenkungssteuer",          destination: "/schenkungssteuer-rechner",          statusCode: 301 },
      { source: "/mehrwertsteuer-rechner",    destination: "/",                                  statusCode: 301 },
      { source: "/immobilienkredit-rechner",  destination: "/",                                  statusCode: 301 },
      { source: "/abgeltungssteuer-rechner",  destination: "/einkommensteuer-rechner",           statusCode: 301 },
      { source: "/mieteinnahmen-versteuern",  destination: "/blog/mieteinnahmen-versteuern-afa", statusCode: 301 },
      {
        source: "/pfandungstabelle",
        destination: "/pfaendungstabelle",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Das einbettbare Widget MUSS von fremden Domains geframt werden dürfen
        // — sonst zeigt jede Einbettung nur eine leere Box. Deshalb ist /embed
        // aus der globalen Regel unten ausgenommen (negativer Lookahead) und
        // bekommt hier eine eigene, bewusst permissive Frame-Policy.
        //
        // Ausdrücklich KEIN X-Frame-Options hier: Der Header kennt kein
        // "erlaube allen" und würde in älteren Browsern trotzdem blocken.
        // `frame-ancestors *` ist die moderne, korrekte Entsprechung. Die Seite
        // enthält keine Formulare mit Nutzerdaten, keine Session und keine
        // Aktionen — Clickjacking hat hier nichts zu holen.
        source: "/embed/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "frame-ancestors *" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Einbettungen sollen von Caches bedient werden, nicht von uns.
          { key: "Cache-Control", value: "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800" },
        ],
      },
      {
        // Apply baseline security headers to every route except the widget.
        source: "/((?!embed/).*)",
        headers: [
          {
            // HSTS: force HTTPS for a year, including subdomains. No `preload`
            // — that requires an explicit submission to the preload list and
            // is intentionally left off until the owner opts in.
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Deliberately NO Content-Security-Policy or Permissions-Policy here:
          // a strict CSP would break AdSense/Analytics, and restricting
          // `browsing-topics` would opt the site out of the Topics API that
          // AdSense uses for ad relevance. Locking only unused powerful features.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
