"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { usePathname, useRouter } from "next/navigation";
import { MENU_CATEGORIES, MENU_TOOL_COUNT, menuCategoryFor, searchMenu } from "@/lib/menu";
import { MenuNoResults, MenuSearchField, MenuToolLink } from "./menuShared";

/**
 * Desktop panel behind "Rechner": search on top, categories on the left, the
 * tools of one category on the right. The panel never grows past the viewport;
 * the header is sticky, so anything below the fold could not be scrolled to.
 */
export default function MegaMenu({ id, onClose }: { id: string; onClose: () => void }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [active, setActive] = useState(() => menuCategoryFor(pathname) ?? MENU_CATEGORIES[0].id);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Start in the search field, but not on touch, where that opens the keyboard.
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) inputRef.current?.focus({ preventScroll: true });
    return () => clearTimeout(hoverTimer.current);
  }, []);

  useEffect(() => { listRef.current?.scrollTo({ top: 0 }); }, [active, query]);

  const searching = query.trim().length > 0;
  const hits = searching ? searchMenu(query) : [];
  const category = MENU_CATEGORIES.find((c) => c.id === active) ?? MENU_CATEGORIES[0];

  const select = (catId: string) => {
    clearTimeout(hoverTimer.current);
    setQuery("");
    setActive(catId);
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const n = MENU_CATEGORIES.length;
    const next = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    select(MENU_CATEGORIES[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <div
      id={id}
      className="mega-menu-panel absolute left-1/2 -translate-x-1/2 top-full mt-3 w-full max-w-[980px] h-[min(620px,calc(100dvh-116px))] flex flex-col overflow-hidden rounded-[20px] bg-white border border-black/[0.16]"
    >
      <div className="flex items-center gap-4 p-3 border-b border-black/[0.08]">
        <div className="flex-1">
          <MenuSearchField
            value={query}
            onChange={setQuery}
            inputRef={inputRef}
            onEnter={() => {
              if (!hits[0]) return;
              router.push(hits[0].item.href);
              onClose();
            }}
          />
        </div>
        <p className="hidden lg:block pr-3 text-sm text-black/60 whitespace-nowrap">{MENU_TOOL_COUNT} Rechner und Tabellen</p>
      </div>

      <div className="flex flex-1 min-h-0">
        <div
          role="tablist"
          aria-orientation="vertical"
          aria-label="Kategorien"
          className="w-[228px] lg:w-[268px] flex-shrink-0 overflow-y-auto overscroll-contain p-2 border-r border-black/[0.08] bg-[#F7F8FA]"
        >
          {MENU_CATEGORIES.map((c, i) => {
            const Icon = c.icon;
            const on = !searching && c.id === category.id;
            return (
              <button
                key={c.id}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`${id}-tab-${c.id}`}
                aria-selected={on}
                aria-controls={`${id}-liste`}
                tabIndex={c.id === category.id ? 0 : -1}
                onClick={() => select(c.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                // A short delay, so moving diagonally to the list does not switch category.
                onMouseEnter={() => {
                  if (searching) return;
                  clearTimeout(hoverTimer.current);
                  hoverTimer.current = setTimeout(() => setActive(c.id), 120);
                }}
                onMouseLeave={() => clearTimeout(hoverTimer.current)}
                className={`w-full flex items-center gap-2.5 px-3 py-[9px] rounded-xl text-left text-sm font-semibold transition-colors ${
                  on ? "bg-white text-[#16181D]" : "text-black/70 hover:bg-black/[0.045] hover:text-[#16181D]"
                }`}
              >
                <Icon size={16} aria-hidden="true" className={`flex-shrink-0 ${on ? "text-[#E60A1C]" : "text-black/45"}`} />
                <span className="flex-1 leading-tight">{c.label}</span>
                <span className="text-xs font-medium text-black/60 tabular-nums">{c.items.length}</span>
              </button>
            );
          })}
        </div>

        <div
          ref={listRef}
          id={`${id}-liste`}
          role="tabpanel"
          aria-labelledby={searching ? undefined : `${id}-tab-${category.id}`}
          aria-label={searching ? "Suchergebnisse" : undefined}
          className="flex-1 min-w-0 overflow-y-auto overscroll-contain p-3"
        >
          {searching && hits.length === 0 ? (
            <MenuNoResults query={query} />
          ) : (
            <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5">
              {searching
                ? hits.map(({ item, category: cat }) => (
                    <li key={item.href}>
                      <MenuToolLink item={item} note={cat} current={item.href === pathname} onNavigate={onClose} />
                    </li>
                  ))
                : category.items.map((item) => (
                    <li key={item.href}>
                      <MenuToolLink item={item} current={item.href === pathname} onNavigate={onClose} />
                    </li>
                  ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
