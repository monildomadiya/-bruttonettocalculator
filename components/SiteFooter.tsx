"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";

export default function SiteFooter() {
  const pathname = usePathname();

  // Hide footer on all admin pages
  if (pathname?.startsWith("/admin-secure") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print pb-12 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-8 sm:p-12 md:p-16 relative overflow-hidden shadow-sm">
        
        {/* Subtle red accent glow line at the top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 sm:w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#E60A1C]/70 to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-24 bg-[#E60A1C]/10 blur-3xl pointer-events-none" />

        {/* Footer grid */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-x-8 gap-y-10 sm:gap-x-10 sm:gap-y-12 pb-12 border-b border-black/[0.08]">

          {/* Brand Info (full width until lg, then 4/12) */}
          <div className="sm:col-span-2 md:col-span-4 lg:col-span-4 space-y-5">
            <Link href="/" className="inline-block group" aria-label="BruttoNettoCalculator Startseite">
              <Image
                src="/BRUTTO-NETTO-LOGO.svg"
                alt="BruttoNetto Calculator Logo"
                width={220}
                height={52}
                className="h-8 sm:h-10 w-auto opacity-90 transition-opacity group-hover:opacity-100"
              />
            </Link>
            <p className="leading-relaxed text-black/60 text-sm font-normal max-w-sm">
              Der präzise Gehaltsrechner für Deutschland nach § 32a EStG. Berechnen Sie Ihr Nettogehalt in Sekundenschnelle — kostenlos, ohne Registrierung und DSGVO-konform.
            </p>
            <div className="pt-1 flex items-center gap-3 text-xs font-mono text-black/40">
              <span className="inline-block w-2 h-2 rounded-full bg-[#E60A1C]" />
              {/* Kein Datum im Footer: Jede Seite zeigt ihr eigenes „Aktualisiert am“ (lib/pageDates.ts). */}
              <span>Steuer- und Sozialversicherungswerte 2026/2027 · § 32a EStG</span>
            </div>
          </div>

          {/* Rechner (core, high-traffic) */}
          <div className="md:col-span-2 lg:col-span-2">
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-widest text-[#16181D] mb-6">
              RECHNER
            </p>
            <ul className="space-y-3.5 text-sm sm:text-base text-black/60 font-medium">
              <li><Link href="/"                          className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto Netto Rechner</Link></li>
              <li><Link href="/gehaltsrechner"             className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Gehaltsrechner</Link></li>
              <li><Link href="/arbeitgeber-brutto-netto-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Arbeitgeber-Rechner</Link></li>
              <li><Link href="/lohnsteuerrechner"          className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Lohnsteuerrechner</Link></li>
              <li><Link href="/einkommensteuer-rechner"    className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Einkommensteuer-Rechner</Link></li>
              <li><Link href="/schenkungssteuer-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Schenkungssteuer-Rechner</Link></li>
              <li><Link href="/erbschaftssteuer-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Erbschaftssteuer-Rechner</Link></li>
              <li><Link href="/einkommensteuer-rechner-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Einkommensteuer-Rechner 2027</Link></li>
              <li><Link href="/steuerrueckerstattung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuerrückerstattung-Rechner</Link></li>
              <li><Link href="/bav-rechner"               className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">bAV-Rechner (Entgeltumwandlung)</Link></li>
              <li><Link href="/beitragsbemessungsgrenze-2026" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Beitragsbemessungsgrenze 2026</Link></li>
              <li><Link href="/beitragsbemessungsgrenze-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Beitragsbemessungsgrenze 2027</Link></li>
              <li><Link href="/sozialabgaben-rechner-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Sozialabgaben-Rechner 2027</Link></li>
              <li><Link href="/brutto-netto-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto-Netto-Rechner Österreich</Link></li>
              <li><Link href="/netto-brutto-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Netto-Brutto-Rechner Österreich</Link></li>
              <li><Link href="/kinderbetreuungsgeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kinderbetreuungsgeld-Rechner (AT)</Link></li>
              <li><Link href="/schenkungssteuer-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Schenkungssteuer Österreich</Link></li>
              <li><Link href="/erbschaftssteuer-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Erbschaftssteuer Österreich</Link></li>
              <li><Link href="/pendlerpauschale-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Pendlerpauschale Österreich</Link></li>
              <li><Link href="/familienbeihilfe-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Familienbeihilfe Österreich</Link></li>
              <li><Link href="/brutto-netto-rechner-oesterreich-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto-Netto-Rechner Österreich 2027</Link></li>
              <li><Link href="/pension-brutto-netto-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Pensionsrechner Österreich</Link></li>
              <li><Link href="/witwenpension-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Witwenpension Österreich</Link></li>
              <li><Link href="/uebergangsgeld-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Übergangsgeld Österreich</Link></li>
              <li><Link href="/lohnsteuer-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Lohnsteuer Österreich</Link></li>
              <li><Link href="/teilzeit-rechner-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Teilzeit-Rechner Österreich</Link></li>
              <li><Link href="/lehrer-gehalt-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Lehrer-Gehalt Österreich</Link></li>
              <li><Link href="/mindestlohn-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Mindestlohn Österreich</Link></li>
              <li><Link href="/durchschnittsgehalt-oesterreich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Durchschnittsgehalt Österreich</Link></li>
              <li><Link href="/brutto-netto-rechner-schweiz" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto Netto Rechner Schweiz</Link></li>
              <li><Link href="/bvg-abzug-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">BVG-Abzug-Rechner</Link></li>
              <li><Link href="/ahv-abzug-schweiz" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">AHV-Abzug Schweiz</Link></li>
              <li><Link href="/13-monatslohn-rechner-schweiz" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">13. Monatslohn Rechner Schweiz</Link></li>
              <li><Link href="/tvoed-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">TVöD-Rechner 2026</Link></li>
              <li><Link href="/jahressonderzahlung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Jahressonderzahlung-Rechner</Link></li>
              <li><Link href="/tv-l-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">TV-L-Rechner 2026</Link></li>
              <li><Link href="/steuerklassenwechsel-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuerklassenwechsel</Link></li>
              <li><Link href="/gehaltserhoehung-rechner"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Gehaltserhöhung-Rechner</Link></li>
              <li><Link href="/rechner/netto-zu-brutto"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Netto zu Brutto</Link></li>
              <li><Link href="/mindestlohn"                className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Mindestlohn Rechner</Link></li>
              <li><Link href="/steuerklassen"             className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuerklassen</Link></li>
              <li><Link href="/jahresgehalt-rechner"      className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Jahresgehalt-Rechner</Link></li>
              <li><Link href="/rechner/brutto-zu-netto"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto zu Netto</Link></li>
              <li><Link href="/brutto-netto-gehaltstabelle" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto-Netto-Tabelle</Link></li>
              <li><Link href="/brutto-netto-rechner-2026" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brutto Netto Rechner 2026</Link></li>
              <li><Link href="/brutto-netto-rechner-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuerreform-Rechner 2027</Link></li>
              <li><Link href="/pfaendungstabelle"         className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Pfändungstabelle 2026</Link></li>
              <li><Link href="/welche-steuerklasse-bin-ich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Welche Steuerklasse bin ich?</Link></li>
              <li><Link href="/brutto-netto-rechner-krankenkasse" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rechner mit Krankenkasse</Link></li>
              <li><Link href="/zusatzbeitrag-2027" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Zusatzbeitrag 2027</Link></li>
              <li><Link href="/brutto-netto-rechner-beamte" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Beamten-Rechner</Link></li>
              <li><Link href="/steuerfreibetrag-2026" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuerfreibetrag 2026</Link></li>
              <li><Link href="/durchschnittsgehalt-deutschland" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Durchschnittsgehalt Deutschland</Link></li>
              <li><Link href="/brutto-netto" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Gehalt nach Branche</Link></li>
              <li><Link href="/brutto-netto-rechner-vergleich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rechner im Vergleich</Link></li>
            </ul>
          </div>

          {/* Tools & Wissen (secondary calculators + knowledge resources) */}
          <div className="md:col-span-2 lg:col-span-2">
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-widest text-[#16181D] mb-6">
              TOOLS & WISSEN
            </p>
            <ul className="space-y-3.5 text-sm sm:text-base text-black/60 font-medium">
              <li><Link href="/firmenwagenrechner"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Firmenwagenrechner</Link></li>
              <li><Link href="/dienstrad-rechner"         className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Dienstrad-Rechner (Jobrad)</Link></li>
              <li><Link href="/weihnachtsgeld-rechner"    className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Weihnachtsgeld-Rechner</Link></li>
              <li><Link href="/brutto-netto-rechner/bayern" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rechner Bayern</Link></li>
              <li><Link href="/brutto-netto-rechner/nordrhein-westfalen" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rechner NRW</Link></li>
              <li><Link href="/krankengeld-rechner"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Krankengeld-Rechner</Link></li>
              <li><Link href="/lohnfortzahlung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Lohnfortzahlung-Rechner</Link></li>
              <li><Link href="/uebergangsgeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Übergangsgeld-Rechner</Link></li>
              <li><Link href="/uebergangsgebuehrnisse-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Übergangsgebührnisse-Rechner</Link></li>
              <li><Link href="/uebergangsgeld-beamte-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Übergangsgeld Beamte</Link></li>
              <li><Link href="/kinderkrankengeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kinderkrankengeld-Rechner</Link></li>
              <li><Link href="/pflegegeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Pflegegeld-Rechner</Link></li>
              <li><Link href="/private-krankenversicherung-vs-gesetzlich" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">PKV vs GKV Vergleich</Link></li>
              <li><Link href="/pendlerpauschale-rechner"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Pendlerpauschale-Rechner</Link></li>
              <li><Link href="/verpflegungsmehraufwand-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Verpflegungsmehraufwand</Link></li>
              <li><Link href="/rentenrechner"              className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rentenrechner</Link></li>
              <li><Link href="/buergergeld-rechner"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Bürgergeld-Rechner</Link></li>
              <li><Link href="/wohngeld-rechner"           className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Wohngeld-Rechner</Link></li>
              <li><Link href="/witwenrente-rechner"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Witwenrente-Rechner</Link></li>
              <li><Link href="/bafoeg-rechner"             className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">BAföG-Rechner</Link></li>
              <li><Link href="/teilzeitrechner"            className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Teilzeitrechner</Link></li>
              <li><Link href="/minijob-rechner"           className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Minijob-Rechner</Link></li>
              <li><Link href="/midijob-rechner"           className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Midijob-Rechner</Link></li>
              <li><Link href="/werkstudent-rechner"       className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Werkstudent-Rechner</Link></li>
              <li><Link href="/ausbildung-brutto-netto-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Azubi-Rechner</Link></li>
              <li><Link href="/elterngeld-rechner"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Elterngeld-Rechner</Link></li>
              <li><Link href="/kindergeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kindergeld-Rechner</Link></li>
              <li><Link href="/kinderzuschlag-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kinderzuschlag-Rechner</Link></li>
              <li><Link href="/elternunterhalt-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Elternunterhalt-Rechner</Link></li>
              <li><Link href="/mutterschutz-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Mutterschutz-Rechner</Link></li>
              <li><Link href="/unterhaltsrechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Unterhaltsrechner</Link></li>
              <li><Link href="/arbeitslosengeld-rechner"  className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Arbeitslosengeld-Rechner</Link></li>
              <li><Link href="/kurzarbeitergeld-rechner"  className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kurzarbeitergeld-Rechner</Link></li>
              <li><Link href="/abfindungsrechner"         className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Abfindungsrechner</Link></li>
              <li><Link href="/kuendigungsfrist-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kündigungsfrist-Rechner</Link></li>
              <li><Link href="/bonus-steuerrechner"       className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Bonus-Steuerrechner</Link></li>
              <li><Link href="/stundenlohn-rechner"       className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Stundenlohn-Rechner</Link></li>
              <li><Link href="/ueberstunden-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Überstunden-Rechner</Link></li>
              <li><Link href="/zuschlaege-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Zuschläge-Rechner</Link></li>
              <li><Link href="/urlaubsgeld-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Urlaubsgeld-Rechner</Link></li>
              <li><Link href="/urlaubsanspruch-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Urlaubsanspruch-Rechner</Link></li>
              <li><Link href="/urlaubsabgeltung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Urlaubsabgeltung-Rechner</Link></li>
              <li><Link href="/brueckentage-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Brückentage-Rechner 2027</Link></li>
              <li><Link href="/riester-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Riester-Rechner</Link></li>
              <li><Link href="/altersvorsorgedepot-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Altersvorsorgedepot-Rechner</Link></li>
              <li><Link href="/renteneintrittsalter-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Renteneintrittsalter-Rechner</Link></li>
              <li><Link href="/rentenabschlag-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rentenabschlag-Rechner</Link></li>
              <li><Link href="/teilrente-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Teilrente-Rechner</Link></li>
              <li><Link href="/rentenpunkte-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rentenpunkte-Rechner</Link></li>
              <li><Link href="/muetterrente-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Mütterrente-Rechner 2027</Link></li>
              <li><Link href="/altersteilzeit-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Altersteilzeit-Rechner</Link></li>
              <li><Link href="/rentenbesteuerung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rentenbesteuerung-Rechner</Link></li>
              <li><Link href="/erwerbsminderungsrente-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Erwerbsminderungsrente-Rechner</Link></li>
              <li><Link href="/grenzsteuersatz-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Grenzsteuersatz-Rechner</Link></li>
              <li><Link href="/grundsicherung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Grundsicherung-Rechner</Link></li>
              <li><Link href="/schonvermoegen-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Schonvermögen-Rechner</Link></li>
              <li><Link href="/bafoeg-rueckzahlung-rechner" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">BAföG-Rückzahlung</Link></li>
              <li><Link href="/lexikon"                   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Steuer-Lexikon</Link></li>
            </ul>
          </div>

          {/* Rechtliches */}
          <div className="md:col-span-2 lg:col-span-2">
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-widest text-[#16181D] mb-6">
              RECHTLICHES
            </p>
            <ul className="space-y-3.5 text-sm sm:text-base text-black/60 font-medium">
              <li><Link href="/impressum"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Impressum</Link></li>
              <li><Link href="/datenschutz" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Datenschutz</Link></li>
              <li><Link href="/kontakt"     className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kontakt</Link></li>
              <li><Link href="/ueber-uns"   className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Über uns</Link></li>
              <li><Link href="/blog"        className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Ratgeber</Link></li>
              <li><Link href="/infografiken" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Infografiken</Link></li>
              {/* Die Widget-Seite ist der einzige Grund, aus dem ein fremder
                  Seitenbetreiber freiwillig auf uns verlinkt — sie braucht
                  einen Platz in der site-weiten Navigation, sonst findet sie
                  niemand. Der Footer ist hier die belastbare Fläche: Die
                  Desktop-Menüs bauen ihre Links per JavaScript auf. */}
              <li><Link href="/widget"      className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Rechner einbetten</Link></li>
              <li><Link href="/faq"         className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">FAQ</Link></li>
              <li><Link href="/en/tax-calculator-germany" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Tax Calculator (EN)</Link></li>
              <li><Link href="/pl/kalkulator-brutto-netto-niemcy" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Kalkulator (PL)</Link></li>
              <li><Link href="/ro/calculator-salariu-germania" hrefLang="ro" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Calculator salariu (RO)</Link></li>
              <li><Link href="/tr/almanya-maas-hesaplama" hrefLang="tr" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Maaş hesaplama (TR)</Link></li>
              <li><Link href="/uk/kalkuliator-zarplaty-nimechchyna" hrefLang="uk" className="hover:text-[#16181D] hover:translate-x-1 inline-block transition-all duration-200">Калькулятор зарплати (UA)</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="md:col-span-2 lg:col-span-2">
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-widest text-[#16181D] mb-3">
              NEWSLETTER
            </p>
            <p className="text-xs text-black/60 mb-3 font-medium">
              Amtliche Steuer-Updates direkt ins Postfach.
            </p>
            <div className="flex items-center bg-[#F1F3F5] border border-black/[0.10] rounded-full p-1 pl-4 focus-within:border-[#E60A1C] transition-all shadow-inner">
              <input
                type="email"
                placeholder="E-Mail eingeben..."
                className="bg-transparent text-xs sm:text-sm text-[#16181D] placeholder:text-black/40 outline-none w-full pr-2 font-medium"
                readOnly
              />
              <button
                type="button"
                title="Anmelden"
                aria-label="Für Newsletter anmelden"
                className="w-9 h-9 rounded-full bg-[#E60A1C] hover:bg-[#FF2436] flex items-center justify-center text-white flex-shrink-0 transition-all"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="relative z-10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-black/50 font-medium">
          <div>
            © {new Date().getFullYear()} BruttoNettoCalculator.com. Alle Rechte vorbehalten. · Keine Steuerberatung.
          </div>
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-500/30 text-emerald-600 text-xs font-mono font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
            <span>Amtliche Steuerwerte 2026 aktiv</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
