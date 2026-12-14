"use client";

// A small menu that opens over the whole page (not inside the sidebar, which clips it).
// Closes on a click outside, on Escape, and after a link or button inside it is used.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export function Flyout({ trigger, label, triggerClassName, className, width = 300, matchWidth, children }: {
  trigger: React.ReactNode; label: string; triggerClassName?: string; className?: string; width?: number; matchWidth?: boolean; children: React.ReactNode;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);

  function toggle() {
    if (pos) return setPos(null);
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const w = Math.min(matchWidth ? Math.max(r.width, 200) : width, window.innerWidth - 16);
    setPos({ top: r.bottom + 4, left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)), width: w });
  }
  useEffect(() => {
    if (!pos) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPos(null);
    const off = () => setPos(null);
    window.addEventListener("keydown", esc);
    window.addEventListener("resize", off);
    return () => { window.removeEventListener("keydown", esc); window.removeEventListener("resize", off); };
  }, [pos]);

  return (
    <>
      <button ref={btn} type="button" onClick={toggle} aria-label={label} aria-expanded={!!pos} className={triggerClassName}>{trigger}</button>
      {pos && createPortal(
        <>
          <div className="fixed inset-0 z-[70]" onClick={() => setPos(null)} aria-hidden />
          <div role="dialog" aria-label={label}
            onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setPos(null); }}
            onSubmit={() => setTimeout(() => setPos(null), 0)}
            style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: `calc(100vh - ${pos.top + 12}px)` }}
            className={cn("os-theme fixed z-[71] overflow-y-auto rounded-xl border border-[#E3E5E9] bg-white text-[13px] text-[#0F1115] shadow-[0_12px_32px_rgba(16,24,40,0.18)]", className)}>
            {children}
          </div>
        </>,
        document.body,
      )}
    </>
  );
}
