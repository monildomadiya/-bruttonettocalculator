"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { MENU_CATEGORIES, menuCategoryFor, searchMenu } from "@/lib/menu";
import { DIRECT_LINKS, MenuNoResults, MenuSearchField, MenuToolLink, useDismiss } from "./menuShared";

/**
 * Phone menu: search, then one collapsible row per category. The links are only
 * rendered while the menu is open; for crawlers every tool is in the footer.
 */
export default function MobileMenu() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, containerRef, buttonRef);
  useEffect(() => { setOpen(false); }, [pathname]);

  const toggle = () => {
    if (!open) {
      setQuery("");
      // The home page belongs to a category too, but there the overview is more useful.
      setExpanded(pathname === "/" ? undefined : menuCategoryFor(pathname));
    }
    setOpen(!open);
  };

  const searching = query.trim().length > 0;
  const hits = searching ? searchMenu(query) : [];

  return (
    <div className="md:hidden" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        id="mobile-menu-btn"
        aria-label={open ? "Menü schließen" : "Menü öffnen"}
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={toggle}
        className="w-11 h-11 flex items-center justify-center rounded-full bg-black/[0.05] border border-black/[0.10] text-[#16181D] shadow-sm hover:bg-black/[0.08] active:scale-95 transition-all"
      >
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>

      {open && (
        // Positioned against the header, so it uses the full width of the phone.
        <div
          id="mobile-menu-panel"
          className="mega-menu-panel absolute inset-x-0 top-full mt-2 max-h-[calc(100dvh-100px)] flex flex-col overflow-hidden rounded-[20px] bg-white border border-black/[0.16]"
        >
          <div className="p-3 border-b border-black/[0.08]">
            <MenuSearchField
              value={query}
              onChange={setQuery}
              onEnter={() => {
                if (!hits[0]) return;
                router.push(hits[0].item.href);
                close();
              }}
            />
          </div>

          <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-2">
            {searching ? (
              hits.length === 0 ? (
                <MenuNoResults query={query} />
              ) : (
                <ul>
                  {hits.map(({ item, category }) => (
                    <li key={item.href}>
                      <MenuToolLink item={item} note={category} current={item.href === pathname} onNavigate={close} />
                    </li>
                  ))}
                </ul>
              )
            ) : (
              <>
                <ul>
                  {MENU_CATEGORIES.map((c) => {
                    const Icon = c.icon;
                    const on = expanded === c.id;
                    return (
                      <li key={c.id}>
                        <button
                          type="button"
                          aria-expanded={on}
                          aria-controls={`mobile-menu-${c.id}`}
                          onClick={(e) => {
                            const row = e.currentTarget.closest("li");
                            setExpanded(on ? undefined : c.id);
                            if (on || !row) return;
                            // Bring the opened list into view; if it does not fit, start at its heading.
                            requestAnimationFrame(() => {
                              const fits = row.offsetHeight <= (scrollRef.current?.clientHeight ?? 0);
                              row.scrollIntoView({ block: fits ? "nearest" : "start" });
                            });
                          }}
                          className={`w-full flex items-center gap-3 min-h-[46px] px-3 rounded-xl text-left text-[15px] font-semibold text-[#16181D] transition-colors ${on ? "bg-black/[0.045]" : ""}`}
                        >
                          <Icon size={18} aria-hidden="true" className="text-[#E60A1C] flex-shrink-0" />
                          <span className="flex-1 leading-tight">{c.label}</span>
                          <span className="text-xs font-medium text-black/60 tabular-nums">{c.items.length}</span>
                          <ChevronDown size={16} aria-hidden="true" className={`text-black/45 transition-transform ${on ? "rotate-180" : ""}`} />
                        </button>
                        {on && (
                          <ul id={`mobile-menu-${c.id}`} className="pl-4 py-1">
                            {c.items.map((item) => (
                              <li key={item.href}>
                                <MenuToolLink item={item} current={item.href === pathname} onNavigate={close} />
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>

                <div className="grid grid-cols-2 gap-1.5 mt-2 pt-3 px-1 border-t border-black/[0.08]">
                  {DIRECT_LINKS.map((n) => {
                    const Icon = n.icon;
                    return (
                      <Link
                        key={n.href}
                        href={n.href}
                        onClick={close}
                        className="flex items-center gap-2.5 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#16181D] bg-black/[0.035] active:bg-black/[0.07]"
                      >
                        <Icon size={16} aria-hidden="true" className="text-[#E60A1C]" />
                        {n.label}
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {!searching && (
            <div className="p-3 border-t border-black/[0.08]">
              <Link
                href="/rechner/brutto-zu-netto"
                onClick={close}
                className="flex items-center justify-between min-h-[46px] px-4 rounded-xl text-sm font-semibold text-white bg-[#E60A1C] active:bg-[#B5081A]"
              >
                Jetzt berechnen
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
