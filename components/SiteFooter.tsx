"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { MENU_CATEGORIES, type MenuCategory } from "@/lib/menu";

/** Entries of a category that are visible from sm up before "+ n weitere"; six fit without a button. */
const VISIBLE = 5;

const SERVICE_LINKS = [
  { href: "/blog", label: "Ratgeber" },
  { href: "/infografiken", label: "Infografiken" },
  { href: "/lexikon", label: "Steuer-Lexikon" },
  { href: "/faq", label: "FAQ" },
  // Die Widget-Seite ist der einzige Grund, aus dem ein fremder Seitenbetreiber
  // freiwillig auf uns verlinkt; ohne Platz hier findet sie niemand.
  { href: "/widget", label: "Rechner einbetten" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/kontakt", label: "Kontakt" },
  { href: "/impressum", label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
];

/**
 * One category. The footer is the site-wide internal-link surface (the header
 * menus render their links only while open), so every link is always in the
 * HTML and collapsing is done with CSS alone. Phones show just the heading.
 */
function FooterCategory({ category }: { category: MenuCategory }) {
  const [open, setOpen] = useState(false);
  const listId = `footer-${category.id}`;
  const visible = category.items.length <= VISIBLE + 1 ? category.items.length : VISIBLE;
  const more = category.items.length - visible;

  return (
    <div className="border-b border-black/[0.08] sm:border-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-3 min-h-[48px] sm:min-h-0 sm:mb-3 text-left font-display font-extrabold text-[15px] text-[#16181D]"
      >
        {category.label}
        <ChevronDown size={16} aria-hidden="true" className={`sm:hidden text-black/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={listId}
        className={`${open ? "block" : "hidden sm:block"} pb-3 sm:pb-0 text-sm font-medium text-black/65 [&_a]:block [&_a]:py-2.5 sm:[&_a]:py-1.5 [&_a]:leading-snug [&_a]:transition-colors [&_a:hover]:text-[#E60A1C]`}
      >
        {category.items.map((item, i) => (
          <li key={item.href} className={i >= visible && !open ? "sm:hidden" : undefined}>
            <Link href={item.href} hrefLang={item.hrefLang}>{item.footerLabel ?? item.label}</Link>
          </li>
        ))}
      </ul>
      {more > 0 && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
          className="hidden sm:inline-flex items-center gap-1 py-1.5 text-sm font-semibold text-[#C70818] hover:underline underline-offset-4"
        >
          {open ? "Weniger anzeigen" : `+ ${more} weitere`}
          <span className="sr-only"> in {category.label}</span>
        </button>
      )}
    </div>
  );
}

export default function SiteFooter() {
  const pathname = usePathname();

  // Hide footer on all admin pages
  if (pathname?.startsWith("/admin-secure") || pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="no-print pb-12 px-3 sm:px-6">
      <div className="max-w-6xl mx-auto bg-[#F4F5F7] border border-black/[0.08] rounded-3xl p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-sm">
        
        {/* Subtle red accent glow line at the top */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 sm:w-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#E60A1C]/70 to-transparent" />

        {/* Brand and newsletter */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-start md:justify-between gap-8 pb-10">
          <div className="space-y-4 max-w-md">
            <Link href="/" className="inline-block group" aria-label="BruttoNettoCalculator Startseite">
              <Image
                src="/BRUTTO-NETTO-LOGO.svg"
                alt="BruttoNetto Calculator Logo"
                width={220}
                height={52}
                className="h-8 sm:h-10 w-auto opacity-90 transition-opacity group-hover:opacity-100"
              />
            </Link>
            <p className="leading-relaxed text-black/60 text-sm font-normal">
              Der präzise Gehaltsrechner für Deutschland nach § 32a EStG. Berechnen Sie Ihr Nettogehalt in Sekundenschnelle — kostenlos, ohne Registrierung und DSGVO-konform.
            </p>
          </div>

          <div className="w-full md:w-72 flex-shrink-0">
            <p className="font-display font-extrabold text-[15px] text-[#16181D] mb-1">Newsletter</p>
            <p className="text-sm text-black/60 mb-3 font-medium">
              Amtliche Steuer-Updates direkt ins Postfach.
            </p>
            <div className="flex items-center bg-[#F1F3F5] border border-black/[0.10] rounded-full p-1 pl-4 focus-within:border-[#E60A1C] transition-all shadow-inner">
              <input
                type="email"
                placeholder="E-Mail eingeben..."
                aria-label="E-Mail-Adresse"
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

        {/* Alle Rechner nach Kategorie */}
        <nav
          aria-label="Alle Rechner"
          className="relative z-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 items-start gap-x-8 sm:gap-y-10 pb-8 sm:py-10 border-t border-black/[0.08]"
        >
          {MENU_CATEGORIES.map((c) => <FooterCategory key={c.id} category={c} />)}
        </nav>

        {/* Service & Rechtliches */}
        <nav aria-label="Service und Rechtliches" className="relative z-10 py-4 sm:py-6 sm:border-y border-black/[0.08]">
          <ul className="flex flex-wrap gap-x-6 text-sm font-semibold text-[#16181D] [&_a]:block [&_a]:py-2 [&_a]:transition-colors [&_a:hover]:text-[#E60A1C]">
            {SERVICE_LINKS.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>

        {/* Bottom Bar */}
        <div className="relative z-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-black/60 font-medium">
          <div>
            {/* Kein Datum im Footer: Jede Seite zeigt ihr eigenes „Aktualisiert am“ (lib/pageDates.ts). */}
            © {new Date().getFullYear()} BruttoNettoCalculator.com. Alle Rechte vorbehalten. · Keine Steuerberatung.
          </div>
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-500/30 text-emerald-600 text-xs font-mono font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
            <span>Werte ab Januar 2027 eingerechnet</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
