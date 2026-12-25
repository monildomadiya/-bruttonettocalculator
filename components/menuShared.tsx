"use client";

import { useEffect, type RefObject } from "react";
import Link from "next/link";
import { BookOpen, HelpCircle, Images, Newspaper, Search } from "lucide-react";
import type { MenuLink } from "@/lib/menu";

/** Links outside the calculator menu, shared by the desktop row and the mobile menu. */
export const DIRECT_LINKS = [
  { href: "/blog", label: "Blog", icon: Newspaper, wideOnly: false },
  // Only from lg up in the desktop row: at md it is already full.
  { href: "/infografiken", label: "Infografiken", icon: Images, wideOnly: true },
  { href: "/lexikon", label: "Lexikon", icon: BookOpen, wideOnly: false },
  { href: "/faq", label: "FAQ", icon: HelpCircle, wideOnly: false },
];

/** Closes an open menu on Escape (focus returns to its button), outside click and focus leaving it. */
export function useDismiss(
  open: boolean,
  close: () => void,
  container: RefObject<HTMLElement | null>,
  trigger: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (!open) return;
    const outside = (t: EventTarget | null) => t instanceof Node && !container.current?.contains(t);
    const onPointer = (e: PointerEvent) => { if (outside(e.target)) close(); };
    const onFocus = (e: FocusEvent) => { if (outside(e.target)) close(); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, container, trigger]);
}

export function MenuSearchField({
  value, onChange, onEnter, inputRef,
}: {
  value: string;
  onChange: (v: string) => void;
  onEnter: () => void;
  inputRef?: RefObject<HTMLInputElement | null>;
}) {
  return (
    <label className="flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-black/[0.04] border border-black/[0.08] focus-within:border-[#E60A1C] focus-within:bg-white transition-colors">
      <Search size={17} className="text-black/45 flex-shrink-0" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") onEnter(); }}
        placeholder="Rechner suchen, z. B. Elterngeld"
        aria-label="Rechner suchen"
        autoComplete="off"
        spellCheck={false}
        // 16 px: smaller text makes iOS zoom into the field
        className="w-full min-w-0 bg-transparent text-base text-[#16181D] placeholder:text-black/60 outline-none focus-visible:outline-none"
      />
    </label>
  );
}

export function MenuToolLink({
  item, note, current, onNavigate,
}: {
  item: MenuLink;
  note?: string;
  current: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    // No icon at md: both columns are narrow there, and long German words need the room.
    <Link
      href={item.href}
      hrefLang={item.hrefLang}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={`group flex items-start gap-3 min-h-[44px] px-3 py-2 rounded-xl transition-colors ${
        current ? "bg-[#E60A1C]/[0.07]" : "hover:bg-black/[0.045]"
      }`}
    >
      <Icon size={16} aria-hidden="true" className={`md:hidden lg:block mt-0.5 flex-shrink-0 transition-colors ${current ? "text-[#E60A1C]" : "text-black/45 group-hover:text-[#E60A1C]"}`} />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#16181D] leading-snug">{item.label}</span>
        {(note || item.description) && (
          <span className="block text-xs text-black/60 leading-snug mt-0.5">{note ?? item.description}</span>
        )}
      </span>
    </Link>
  );
}

export function MenuNoResults({ query }: { query: string }) {
  return (
    <p className="px-3 py-6 text-sm text-black/65">
      Kein Rechner für „{query.trim()}“ gefunden. Versuchen Sie einen kürzeren Begriff, zum Beispiel „Rente“ oder „Kind“.
    </p>
  );
}
