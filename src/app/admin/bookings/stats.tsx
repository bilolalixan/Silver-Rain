"use client";

import { useState } from "react";
import type { Booking } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Panel, PanelHeader } from "../_ui/kit";

/* ─── Shared helpers for the bookings page ─────────────────── */

const TZ = "Asia/Tashkent";
export const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
const SHORT = ["Yan", "Fev", "Mar", "Apr", "May", "Iyun", "Iyul", "Avg", "Sen", "Okt", "Noy", "Dek"];

/** "2026-12-08" for a timestamp, in Tashkent time. */
export const dayKey = (t: string | number | Date) => new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });
/** "2026-12" for a timestamp, in Tashkent time. */
export const monthKey = (t: string | number | Date) => dayKey(t).slice(0, 7);
export const monthLabel = (key: string, short = false) => {
  const [y, m] = key.split("-").map(Number);
  return `${(short ? SHORT : MONTHS)[m - 1]}${short ? "" : ` ${y}`}`;
};
/** The last `n` month keys, oldest first, ending with the current month. */
export function lastMonths(n: number, now: number): string[] {
  const [y, m] = monthKey(now).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 - (n - 1 - i), 1));
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}
export const isGift = (b: Booking) => (b.service ?? "").startsWith("🎁");

/* ─── Headline numbers ─────────────────────────────────────── */

export function StatTiles({ items, all, now }: { items: Booking[]; all: Booking[]; now: number }) {
  const thisMonth = monthKey(now);
  const prevMonth = lastMonths(2, now)[0];
  const inThis = all.filter((b) => monthKey(b.created_at) === thisMonth).length;
  const inPrev = all.filter((b) => monthKey(b.created_at) === prevMonth).length;
  const delta = inPrev ? Math.round(((inThis - inPrev) / inPrev) * 100) : null;
  const confirmed = items.filter((b) => b.status === "confirmed").length;
  const decided = items.filter((b) => b.status !== "new").length;
  const tiles = [
    { label: "Tanlangan davrda", value: items.length, hint: "bron va sertifikat" },
    {
      label: `${MONTHS[Number(thisMonth.slice(5)) - 1]} oyida`, value: inThis,
      hint: delta === null ? `${monthLabel(prevMonth)}: ${inPrev}` : `${delta >= 0 ? "+" : ""}${delta}% o'tgan oyga nisbatan`,
    },
    { label: "Javob kutmoqda", value: items.filter((b) => b.status === "new").length, hint: "yangi bronlar", dark: true },
    { label: "Tasdiqlangan", value: confirmed, hint: decided ? `ko'rib chiqilganlarning ${Math.round((confirmed / decided) * 100)}%` : "hali yo'q" },
    { label: "Sertifikatlar", value: items.filter(isGift).length, hint: "sovg'a sertifikati so'rovlari" },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
      {tiles.map((t, i) => (
        <div key={t.label} className={cn("rounded-[8px] p-4 lg:p-5", i === tiles.length - 1 && "col-span-2 lg:col-span-1", t.dark ? "bg-[#111111] text-white" : "border border-[#E4E4E4] bg-white")}>
          <p className={cn("text-[13px]", t.dark ? "text-white/70" : "text-neutral-500")}>{t.label}</p>
          <p className="mt-3 text-[30px] font-semibold leading-none tracking-tight tabular-nums">{t.value}</p>
          <p className={cn("mt-2 text-xs", t.dark ? "text-white/50" : "text-neutral-400")}>{t.hint}</p>
        </div>
      ))}
    </div>
  );
}

/* ─── Bookings per month ───────────────────────────────────── */

export function MonthlyChart({ all, month, onMonth, now }: {
  all: Booking[]; month: string | null; onMonth: (m: string | null) => void; now: number;
}) {
  const months = lastMonths(12, now);
  const [hover, setHover] = useState<string | null>(null);
  const rows = months.map((m) => {
    const list = all.filter((b) => monthKey(b.created_at) === m);
    return {
      m,
      total: list.length,
      confirmed: list.filter((b) => b.status === "confirmed").length,
      cancelled: list.filter((b) => b.status === "cancelled").length,
      gifts: list.filter(isGift).length,
    };
  });
  const max = Math.max(1, ...rows.map((r) => r.total));
  const step = max <= 5 ? 1 : max <= 20 ? 5 : max <= 50 ? 10 : max <= 200 ? 50 : 100;
  const top = Math.ceil(max / step) * step;
  const grid = Array.from({ length: top / step + 1 }, (_, i) => i * step).filter((_, i, a) => a.length <= 6 || i % 2 === 0 || i === a.length - 1);
  const yearTotal = rows.reduce((a, r) => a + r.total, 0);
  const shown = hover ?? month;
  const tip = rows.find((r) => r.m === shown);

  return (
    <Panel>
      <PanelHeader
        title="Oylar bo'yicha bronlar"
        subtitle={`Oxirgi 12 oyda ${yearTotal} ta. Ustunni bossangiz, ro'yxat shu oy bo'yicha filtrlanadi.`}
        action={month ? (
          <button type="button" onClick={() => onMonth(null)} className="h-8 rounded-[8px] border border-[#E4E4E4] px-3 text-[13px] font-medium hover:bg-neutral-50">
            Barcha oylar
          </button>
        ) : null}
      />
      <div className="px-5 pb-5">
        <div className="flex min-h-[44px] flex-wrap items-baseline gap-x-4 gap-y-1 pb-3 text-[13px]">
          {tip ? (
            <>
              <span className="font-semibold text-neutral-900">{monthLabel(tip.m)}</span>
              <span className="tabular-nums text-neutral-900">{tip.total} ta bron</span>
              <span className="tabular-nums text-neutral-500">{tip.confirmed} tasdiqlangan</span>
              <span className="tabular-nums text-neutral-500">{tip.cancelled} bekor</span>
              <span className="tabular-nums text-neutral-500">{tip.gifts} sertifikat</span>
            </>
          ) : (
            <span className="text-neutral-400">Oy ustiga olib boring</span>
          )}
        </div>
        <div className="relative h-[180px] xl:h-[240px]">
          {grid.map((g) => (
            <div key={g} className="absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${(g / top) * 100}%` }}>
              <span className="w-6 -translate-y-1/2 text-right text-[11px] tabular-nums text-neutral-400">{g}</span>
              <span className={cn("h-px flex-1", g === 0 ? "bg-neutral-300" : "bg-[#EDEDED]")} />
            </div>
          ))}
          <div className="absolute inset-y-0 left-8 right-0 flex items-end gap-1.5 sm:gap-2.5">
            {rows.map((r) => {
              const on = month === r.m;
              const faded = month && !on;
              return (
                <button
                  key={r.m}
                  type="button"
                  aria-label={`${monthLabel(r.m)}: ${r.total} ta bron`}
                  aria-pressed={on}
                  onClick={() => onMonth(on ? null : r.m)}
                  onMouseEnter={() => setHover(r.m)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(r.m)}
                  onBlur={() => setHover(null)}
                  className="group relative flex h-full flex-1 items-end justify-center"
                >
                  <span
                    className={cn(
                      "w-full max-w-[36px] rounded-t-[4px] transition-colors",
                      faded ? "bg-[#D9D9D9]" : "bg-[#111111]",
                      hover === r.m && !on && "opacity-80",
                    )}
                    style={{ height: `${(r.total / top) * 100}%`, minHeight: r.total ? 3 : 0 }}
                  />
                  {(on || hover === r.m) && r.total > 0 && (
                    <span className="absolute text-[11px] font-semibold tabular-nums text-neutral-900" style={{ bottom: `calc(${(r.total / top) * 100}% + 4px)` }}>
                      {r.total}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="ml-8 mt-2 flex gap-1.5 sm:gap-2.5">
          {rows.map((r) => (
            <span key={r.m} className={cn("flex-1 text-center text-[11px]", month === r.m ? "font-semibold text-neutral-900" : "text-neutral-400")}>
              {monthLabel(r.m, true)}
            </span>
          ))}
        </div>
      </div>
    </Panel>
  );
}

/* ─── Share by branch / most asked services ─────────────────── */

export function Breakdown({ title, subtitle, rows, active, onPick }: {
  title: string; subtitle: string; rows: { key: string; count: number }[]; active?: string; onPick?: (k: string) => void;
}) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <Panel>
      <PanelHeader title={title} subtitle={subtitle} />
      <div className="px-5 pb-4">
        {rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-neutral-400">Ma&apos;lumot yo&apos;q</p>
        ) : rows.map((r) => {
          const on = active === r.key;
          const Tag = onPick ? "button" : "div";
          return (
            <Tag
              key={r.key}
              {...(onPick ? { type: "button" as const, onClick: () => onPick(r.key), "aria-pressed": on } : {})}
              className={cn("block w-full border-t border-[#EDEDED] py-2.5 text-left first:border-t-0", onPick && "hover:bg-neutral-50")}
            >
              <span className="flex items-baseline justify-between gap-3 text-[13px]">
                <span className={cn("truncate", on ? "font-semibold text-neutral-900" : "text-neutral-700")}>{r.key}</span>
                <span className="tabular-nums font-medium text-neutral-900">{r.count}</span>
              </span>
              <span className="mt-1.5 block h-1.5 rounded-[4px] bg-[#EDEDED]">
                <span className="block h-full rounded-[4px] bg-[#111111]" style={{ width: `${(r.count / max) * 100}%` }} />
              </span>
            </Tag>
          );
        })}
      </div>
    </Panel>
  );
}
