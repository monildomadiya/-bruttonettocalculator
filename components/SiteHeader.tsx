"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import MegaMenu from "./MegaMenu";
import MobileMenu from "./MobileMenu";
import { DIRECT_LINKS, useDismiss } from "./menuShared";

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useDismiss(menuOpen, closeMenu, navRef, buttonRef);

  // Hide header on all admin pages
  const isAdmin = pathname?.startsWith("/admin-secure") || pathname?.startsWith("/admin");

  // Track scroll for glass intensity change
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the dropdown whenever the route changes
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  if (isAdmin) {
    return null;
  }

  return (
    <div className="sticky top-0 z-40 w-full px-3 sm:px-4 md:px-6 pt-3 sm:pt-4 pointer-events-none">
      <header
        // Only transform animates. `transition-all` used to tween the
        // backdrop-filter (blur 20 → 28 px, saturate 1.7 → 2) for 500 ms right as
        // the visitor starts scrolling — re-rendering a full-width blur on every
        // frame, the most expensive thing a phone GPU can be asked to animate.
        // The blur is now constant; the scrolled state still reads through the
        // border, the lighter tint and the slight scale.
        className="pointer-events-auto relative max-w-6xl mx-auto transition-transform duration-300 ease-out"
        style={{
          borderRadius: "15px",
          background: scrolled
            ? "linear-gradient(135deg, rgba(255,255,255,0.72) 0%, rgba(241,243,245,0.68) 50%, rgba(255,255,255,0.72) 100%)"
            : "linear-gradient(135deg, rgba(255,255,255,0.80) 0%, rgba(245,246,248,0.76) 50%, rgba(255,255,255,0.80) 100%)",
          backdropFilter: "blur(20px) saturate(1.7)",
          WebkitBackdropFilter: "blur(20px) saturate(1.7)",
          border: scrolled ? "1px solid rgba(16,24,40,0.14)" : "1px solid rgba(16,24,40,0.08)",
          transform: scrolled ? "scale(0.985)" : "scale(1)",
        }}
      >

        <div className="px-4 sm:px-5 md:px-6 h-[64px] sm:h-[68px] md:h-[72px] flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center group flex-shrink-0" aria-label="BruttoNettoCalculator Startseite">
            <Image
              src="/BRUTTO-NETTO-LOGO.svg"
              alt="BruttoNetto Calculator Logo"
              width={280}
              height={65}
              className="h-[34px] sm:h-[40px] md:h-[46px] w-auto transition-transform duration-300 group-hover:scale-[1.03]"
              priority
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5" aria-label="Hauptnavigation" ref={navRef}>
            {/* Rechner mega-menu. The panel is positioned against the whole
                header (below), not this button: centred on the button it ran
                off the left edge at ~1024 px once the nav row got longer. */}
            <div>
              <button
                ref={buttonRef}
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                aria-controls="rechner-menue"
                className="group flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm lg:text-base font-semibold transition-all duration-300 whitespace-nowrap"
                style={{
                  color: menuOpen ? "#16181D" : "rgba(0,0,0,0.78)",
                  background: menuOpen
                    ? "rgba(255,255,255,0.65)"
                    : "transparent",
                  backdropFilter: menuOpen ? "blur(12px)" : "none",
                }}
              >
                <span className="transition-colors duration-200 group-hover:text-[#16181D]">Rechner</span>
                <ChevronDown size={15} className={`text-[#E60A1C] transition-transform duration-300 ${menuOpen ? "rotate-180" : ""}`} />
              </button>

              {menuOpen && <MegaMenu id="rechner-menue" onClose={closeMenu} />}
            </div>

            {DIRECT_LINKS.map((n) => {
              const Icon = n.icon;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`group ${n.wideOnly ? "hidden lg:flex" : "flex"} items-center gap-2 px-4 py-2 rounded-2xl text-sm lg:text-base font-semibold transition-all duration-300 whitespace-nowrap`}
                  style={{
                    color: "rgba(0,0,0,0.78)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#16181D";
                    e.currentTarget.style.background = "rgba(255,255,255,0.6)";
                    e.currentTarget.style.backdropFilter = "blur(12px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "rgba(0,0,0,0.78)";
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.backdropFilter = "none";
                  }}
                >
                  <Icon size={16} className="text-[#E60A1C] flex-shrink-0 transition-transform duration-300 group-hover:scale-110" />
                  <span>{n.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Mobile bar */}
          <div className="md:hidden flex items-center gap-2">
            <MobileMenu />
          </div>
        </div>
      </header>
    </div>
  );
}
