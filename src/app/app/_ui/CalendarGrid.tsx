"use client";

// Calendar grid of Silver Rain OS: 24 hours in 30-minute rows, one column per room (day view)
// or per day (week view). Press and drag on an empty place to start a new booking there.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export type GridColumn = { key: string; label: string; sub?: string; date: string; roomId?: string; branchId?: string; dot?: string };
export type GridBlock = {
  id: string; col: string; start: number; end: number; // minutes from 00:00 of the column's day
  time: string; name: string; phone: string; lines: string[]; tone: string; isNew: boolean; off: boolean; href: string; room?: string;
};

const SLOT = 30;       // minutes per row
const ROW = 22;        // px per row
const HOURS = 24;
const PX = ROW / SLOT; // px per minute

export function CalendarGrid({ columns, blocks, createBase, today, nowMin, colWidth = 150 }: {
  columns: GridColumn[]; blocks: GridBlock[]; createBase: string | null; today: string; nowMin: number; colWidth?: number;
}) {
  const router = useRouter();
  const scroller = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<{ col: string; a: number; b: number } | null>(null);
  // On a phone a finger scrolls the grid; only a short, still tap opens a new booking there.
  const tap = useRef<{ x: number; y: number; slot: number; col: string } | null>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const [only, setOnly] = useState<string | null>(null);
  const pick = narrow && only && columns.some((c) => c.key === only) ? only : null;
  const shown = pick ? columns.filter((c) => c.key === pick) : columns;
  const width = pick ? 0 : narrow ? Math.min(colWidth, 124) : colWidth;

  // Open the day at 10:00, or one hour before now when "now" is on screen.
  useEffect(() => {
    const showsToday = columns.some((c) => c.date === today);
    const target = Math.max(0, showsToday ? Math.min(nowMin - 60, 20 * 60) : 10 * 60) * PX;
    scroller.current?.scrollTo({ top: target });
  }, [columns, today, nowMin]);

  const slotAt = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(HOURS * 60 - SLOT, Math.max(0, Math.floor((e.clientY - r.top) / ROW) * SLOT));
  };
  const finish = (col: GridColumn) => {
    if (!drag) return;
    open(col, drag.a, drag.b);
  };
  function open(col: GridColumn, a: number, b: number) {
    if (!createBase) return;
    const from = Math.min(a, b);
    const to = Math.max(a, b) + SLOT;
    const minutes = to - from === SLOT ? 60 : to - from; // a single click books an hour
    const t = `${String(Math.floor(from / 60)).padStart(2, "0")}:${String(from % 60).padStart(2, "0")}`;
    const q = new URLSearchParams({ yangi: "1", d: col.date, t, min: String(minutes) });
    if (col.roomId) q.set("room", col.roomId);
    if (col.branchId) q.set("br", col.branchId);
    setDrag(null);
    router.push(`${createBase}&${q}`);
  }

  return (
    <>
    {narrow && columns.length > 1 && (
      <div className="-mx-4 mb-2 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] after:block after:w-1 after:shrink-0 after:content-['']">
        <button type="button" onClick={() => setOnly(null)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-[13px]", !pick ? "bg-[#2E7CF6] text-white" : "bg-[#EBECF0] text-[#3B4049]")}>Hammasi</button>
        {columns.map((c) => (
          <button key={c.key} type="button" onClick={() => setOnly(c.key)} className={cn("shrink-0 rounded-full px-3.5 py-1.5 text-[13px]", pick === c.key ? "bg-[#2E7CF6] text-white" : "bg-[#EBECF0] text-[#3B4049]")}>{c.label}</button>
        ))}
      </div>
    )}
    <div ref={scroller} className="relative h-[calc(100dvh-170px)] min-h-[380px] overflow-auto overscroll-contain rounded-lg border border-[#ECEEF1] select-none md:h-[calc(100vh-150px)] md:min-h-[420px]">
      <div className="flex w-full min-w-max">
        {/* hours */}
        <div className="sticky left-0 z-20 w-12 shrink-0 border-r border-[#ECEEF1] bg-white">
          <div className="sticky top-0 z-10 h-12 border-b border-[#ECEEF1] bg-white" />
          {Array.from({ length: HOURS * 2 }, (_, i) => (
            <div key={i} style={{ height: ROW }} className="pr-1.5 text-right leading-none">
              {i % 2 === 0
                ? <span className="relative -top-1.5 text-[11px] font-medium tabular-nums text-[#3B4049]">{String(i / 2).padStart(2, "0")}<sup className="text-[8px] text-[#8A8F98]">00</sup></span>
                : <span className="relative -top-1.5 text-[9px] text-[#A3A8B0]">30</span>}
            </div>
          ))}
        </div>

        {shown.map((col) => {
          const items = blocks.filter((b) => b.col === col.key);
          return (
            <div key={col.key} style={{ minWidth: width }} className="flex-1 border-r border-[#F1F2F4] last:border-r-0">
              <div className="sticky top-0 z-10 flex h-12 flex-col justify-center border-b border-[#ECEEF1] bg-white px-2">
                <div className="flex items-center gap-1.5 truncate text-[12px] font-medium text-[#0F1115]">
                  {col.dot && <span className={cn("size-2 shrink-0 rounded-full", col.dot)} />}{col.label}
                </div>
                {col.sub && <div className="truncate text-[11px] text-[#8A8F98]">{col.sub}</div>}
              </div>
              <div
                className={cn("relative", createBase && "cursor-cell")}
                style={{ height: HOURS * 60 * PX }}
                onPointerDown={(e) => {
                  if (!createBase || e.button !== 0) return;
                  if (e.pointerType !== "mouse") { tap.current = { x: e.clientX, y: e.clientY, slot: slotAt(e), col: col.key }; return; }
                  e.currentTarget.setPointerCapture(e.pointerId); const s = slotAt(e); setDrag({ col: col.key, a: s, b: s });
                }}
                onPointerMove={(e) => {
                  if (tap.current && (Math.abs(e.clientX - tap.current.x) > 8 || Math.abs(e.clientY - tap.current.y) > 8)) tap.current = null;
                  if (drag?.col === col.key) setDrag({ ...drag, b: slotAt(e) });
                }}
                onPointerUp={() => {
                  const t = tap.current; tap.current = null;
                  if (t && t.col === col.key) { setDrag({ col: col.key, a: t.slot, b: t.slot }); open(col, t.slot, t.slot); return; }
                  if (drag?.col === col.key) finish(col);
                }}
                onPointerCancel={() => { tap.current = null; setDrag(null); }}
              >
                {Array.from({ length: HOURS * 2 }, (_, i) => (
                  <div key={i} className={cn("absolute inset-x-0 border-t", i % 2 === 0 ? "border-[#ECEEF1]" : "border-dashed border-[#F3F4F6]")} style={{ top: i * ROW }} />
                ))}
                {col.date === today && (
                  <div className="pointer-events-none absolute inset-x-0 z-[5] border-t-2 border-[#E5484D]" style={{ top: nowMin * PX }} />
                )}
                {drag?.col === col.key && (
                  <div className="pointer-events-none absolute inset-x-1 z-[6] rounded-md border border-[#2E7CF6] bg-[#2E7CF6]/15"
                    style={{ top: Math.min(drag.a, drag.b) * PX, height: (Math.abs(drag.b - drag.a) + SLOT) * PX }} />
                )}
                {items.map((b) => (
                  <a key={b.id} href={b.href} onPointerDown={(e) => e.stopPropagation()}
                    className={cn("absolute inset-x-1 z-[7] overflow-hidden rounded-md border text-[11px] leading-tight shadow-[0_1px_2px_rgba(16,24,40,0.06)] hover:z-[8] hover:shadow-md", b.tone, b.off && "opacity-50")}
                    style={{ top: b.start * PX + 1, height: Math.max(ROW - 2, (b.end - b.start) * PX - 2) }}>
                    <div className="flex items-center justify-between bg-black/10 px-1.5 py-px text-[10px] font-semibold tabular-nums">
                      <span className={cn(b.off && "line-through")}>{b.time}</span>
                      {b.room && <span className="truncate pl-1 font-normal">{b.room}</span>}
                    </div>
                    <div className="px-1.5 py-0.5">
                      <div className="flex items-center gap-1 truncate font-semibold">
                        {b.isNew && <span className="rounded bg-[#2E7CF6] px-1 text-[9px] font-medium text-white">yangi</span>}
                        <span className="truncate">{b.name}</span>
                      </div>
                      <div className="truncate tabular-nums opacity-80">{b.phone}</div>
                      {b.lines.map((l, i) => <div key={i} className="truncate font-medium">{l}</div>)}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
}
