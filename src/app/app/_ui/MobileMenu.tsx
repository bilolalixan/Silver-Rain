"use client";

// Phone menu of Silver Rain OS: a drawer that slides in from the left over the page.
// It closes on any navigation, on a tap outside, on Escape and on its own close button,
// and locks the page scroll while open.
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileMenu({ unread = 0, children }: { unread?: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const search = useSearchParams();
  const key = `${pathname}?${search?.toString() ?? ""}`;

  // Close after a link in the menu took us somewhere.
  useEffect(() => { setOpen(false); }, [key]);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", esc);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div className="md:hidden">
      <button type="button" onClick={() => setOpen(true)} aria-label="Menyu" aria-expanded={open}
        className="relative grid size-8 place-items-center rounded-md border border-[#E3E5E9] text-[#3B4049] active:bg-[#F1F2F4]">
        <Menu className="size-4" />
        {unread > 0 && <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#E5484D] px-1 text-[10px] font-semibold leading-none text-white">{unread > 9 ? "9+" : unread}</span>}
      </button>
      <div onClick={() => setOpen(false)} aria-hidden
        className={cn("fixed inset-0 z-[60] bg-[#0F1115]/30 transition-opacity", open ? "opacity-100" : "pointer-events-none opacity-0")} />
      <nav aria-label="Menyu" aria-hidden={!open}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
        className={cn("fixed inset-y-0 left-0 z-[61] flex w-[84vw] max-w-[300px] flex-col bg-[#F8F8FA] shadow-[12px_0_40px_rgba(16,24,40,0.18)] transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex justify-end px-2 pt-2">
          <button type="button" onClick={() => setOpen(false)} aria-label="Yopish" className="grid size-8 place-items-center rounded-md text-[#5B616B] active:bg-[#EEEFF2]">
            <X className="size-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[max(12px,env(safe-area-inset-bottom))]">{children}</div>
      </nav>
    </div>
  );
}
