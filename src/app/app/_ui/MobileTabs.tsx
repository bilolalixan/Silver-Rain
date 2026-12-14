"use client";

// Phone navigation of Silver Rain OS, like a native app: a tab bar at the bottom with the
// main sections and a "Ko'proq" tab that opens a sheet with everything else.
// The sheet closes on any navigation, a tap outside, Escape or a downward swipe.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LayoutGrid, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";

export type Tab = { href: string; label: string; icon: IconName };

export function MobileTabs({ tabs, moreActive, fab, children }: { tabs: Tab[]; moreActive: string[]; fab?: string | null; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const search = useSearchParams();
  const key = `${pathname}?${search?.toString() ?? ""}`;
  const startY = useRef<number | null>(null);
  const [dy, setDy] = useState(0);

  useEffect(() => { setOpen(false); }, [key]);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
  }, [open]);

  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/"));
  const onMore = moreActive.some(isActive);

  return (
    <div className="md:hidden">
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-center gap-3 px-4 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <nav aria-label="Asosiy bo'limlar"
          className="pointer-events-auto flex h-[60px] items-center gap-1 rounded-full bg-[#15171C] px-2 shadow-[0_10px_30px_rgba(16,24,40,0.28)]">
          {tabs.map((t) => {
            const a = isActive(t.href) && !open;
            return (
              <Link key={t.href} href={t.href} aria-label={t.label} aria-current={a ? "page" : undefined}
                className={cn("grid size-[46px] place-items-center rounded-full transition-colors", a ? "bg-white text-[#15171C]" : "text-[#9AA0AA] active:bg-white/10")}>
                <Icon name={t.icon} className="size-[22px]" />
              </Link>
            );
          })}
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Ko'proq"
            className={cn("grid size-[46px] place-items-center rounded-full transition-colors", open || onMore ? "bg-white text-[#15171C]" : "text-[#9AA0AA] active:bg-white/10")}>
            <LayoutGrid className="size-[22px]" />
          </button>
        </nav>
        {fab && (
          <Link href={fab} aria-label="Yangi bron"
            className="pointer-events-auto grid size-[60px] shrink-0 place-items-center rounded-full bg-[#2E7CF6] text-white shadow-[0_10px_28px_rgba(46,124,246,0.45)] active:scale-95">
            <Plus className="size-7" strokeWidth={1.75} />
          </Link>
        )}
      </div>

      <div onClick={() => setOpen(false)} aria-hidden
        className={cn("fixed inset-0 z-[60] bg-[#0F1115]/35 transition-opacity", open ? "opacity-100" : "pointer-events-none opacity-0")} />
      <div role="dialog" aria-label="Ko'proq" aria-hidden={!open}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
        onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
        onTouchMove={(e) => { if (startY.current !== null) setDy(Math.max(0, e.touches[0].clientY - startY.current)); }}
        onTouchEnd={() => { if (dy > 90) setOpen(false); setDy(0); startY.current = null; }}
        style={open && dy ? { transform: `translateY(${dy}px)` } : undefined}
        className={cn("fixed inset-x-0 bottom-0 z-[61] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-[#F8F8FA] px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-2 shadow-[0_-12px_40px_rgba(16,24,40,0.18)]",
          !dy && "transition-transform duration-200", open ? "translate-y-0" : "translate-y-full")}>
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D5D8DE]" />
        {children}
      </div>
    </div>
  );
}

/** One tile in the "Ko'proq" sheet. */
export function MoreTile({ href, label, icon }: Tab) {
  const pathname = usePathname();
  const a = href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/");
  return (
    <Link href={href} className={cn("flex flex-col items-center gap-1.5 rounded-xl border px-1 py-3 text-center text-[12px] active:bg-[#EEEFF2]",
      a ? "border-[#BBD3FB] bg-[#EAF2FE] text-[#2E7CF6]" : "border-[#E9EAEE] bg-white text-[#2B2F36]")}>
      <Icon name={icon} className="size-5" />
      <span className="max-w-full truncate">{label}</span>
    </Link>
  );
}
