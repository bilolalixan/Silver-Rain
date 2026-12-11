"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck, Check, Clock, Download, MapPin, MessageCircle, Phone, RefreshCw, RotateCcw, Send, Sparkles, X,
} from "lucide-react";
import type { Booking } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import {
  Avatar, Button, Drawer, EmptyState, PageHeader, Panel, SearchBox, Segmented, Skeleton,
  StatusPill, formatDate, matches, timeAgo, useFeedback,
} from "../_ui/kit";
import { useCrud } from "../_ui/useCrud";
import { BookingActivity, TelegramConnect } from "./activity";
import { adminDb } from "@/lib/adminDb";
import { Breakdown, MonthlyChart, StatTiles, dayKey, isGift, lastMonths, monthKey, monthLabel } from "./stats";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"];
type Kind = "all" | "booking" | "gift";

const selectCls = "h-10 rounded-[8px] border border-[#E4E4E4] bg-white px-3 pr-8 text-sm text-neutral-900 outline-none focus:border-neutral-400";

/** Download the rows on screen as a CSV file that opens in Excel. */
function exportCsv(rows: Booking[]) {
  const head = ["Sana", "Ism", "Telefon", "Xizmat", "Filial", "Kelish sanasi", "Vaqt", "Holat", "Izoh"];
  const status = { new: "Yangi", confirmed: "Tasdiqlangan", cancelled: "Bekor qilingan" } as Record<string, string>;
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = rows.map((b) => [
    new Date(b.created_at).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" }), b.name, b.phone, b.service, b.branch,
    b.date, b.time, status[b.status] ?? b.status, b.message,
  ].map(esc).join(";"));
  const blob = new Blob(["\ufeff" + [head.map(esc).join(";"), ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `bronlar-${dayKey(Date.now())}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

type Filter = "all" | Booking["status"];

function phoneDigits(phone: string) {
  return phone.replace(/\D/g, "");
}

function BookingDetail({ b, onStatus, busy }: { b: Booking; onStatus: (s: Booking["status"]) => void; busy: boolean }) {
  const digits = phoneDigits(b.phone);
  const facts = [
    { icon: Sparkles, label: "Xizmat", value: b.service },
    { icon: MapPin, label: "Filial", value: b.branch },
    { icon: CalendarCheck, label: "Kelish sanasi", value: b.date },
    { icon: Clock, label: "Vaqt", value: b.time },
  ];
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col items-center px-6 pt-8 pb-6 text-center">
        <Avatar name={b.name} size={76} />
        <h2 className="mt-4 text-xl font-semibold">{b.name}</h2>
        <a href={`tel:${b.phone}`} className="mt-1 text-sm text-neutral-500 hover:text-neutral-900">{b.phone}</a>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <a href={`tel:${b.phone}`} className="inline-flex h-10 items-center gap-2 rounded-[8px] bg-neutral-900 px-5 text-sm font-medium text-white hover:bg-neutral-800">
            <Phone className="h-4 w-4" /> Qo&apos;ng&apos;iroq
          </a>
          {digits.length >= 9 && (
            <>
              <a href={`https://t.me/+${digits}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#E4E4E4] bg-white px-4 text-sm font-medium hover:bg-neutral-50">
                <Send className="h-4 w-4" /> Telegram
              </a>
              <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[#E4E4E4] bg-white px-4 text-sm font-medium hover:bg-neutral-50">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </>
          )}
        </div>
      </div>

      <div className="mx-6 mb-4 rounded-[8px] border border-[#E4E4E4] p-1.5">
        <p className="px-2 pb-1.5 pt-1 text-[11px] font-medium text-neutral-400">Bron holati</p>
        <div className="grid grid-cols-3 gap-1">
          {([
            { s: "new", label: "Yangi", icon: RotateCcw, on: "bg-neutral-900 text-white" },
            { s: "confirmed", label: "Tasdiqlash", icon: Check, on: "bg-emerald-600 text-white" },
            { s: "cancelled", label: "Bekor", icon: X, on: "bg-red-600 text-white" },
          ] as const).map((o) => (
            <button
              key={o.s}
              type="button"
              disabled={busy}
              onClick={() => b.status !== o.s && onStatus(o.s)}
              aria-pressed={b.status === o.s}
              className={cn(
                "flex h-10 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-medium transition-colors disabled:opacity-60",
                b.status === o.s ? o.on : "text-neutral-600 hover:bg-neutral-100",
              )}
            >
              <o.icon className="h-4 w-4" />
              {b.status === o.s && o.s === "confirmed" ? "Tasdiqlangan" : b.status === o.s && o.s === "cancelled" ? "Bekor qilingan" : o.label}
            </button>
          ))}
        </div>
        {b.status !== "new" && b.status_by && (
          <p className="px-2 pb-1 pt-2 text-[12px] text-neutral-500">
            {b.status === "confirmed" ? "Bron qildi" : "Bekor qildi"}: <b className="font-medium text-neutral-800">{b.status_by}</b>
            {b.status_at ? ` · ${formatDate(b.status_at, true)}` : ""}
          </p>
        )}
      </div>

      <div className="mx-6 grid grid-cols-2 gap-2">
        {facts.map((f) => (
          <div key={f.label} className="rounded-[8px] bg-neutral-50 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400"><f.icon className="h-3.5 w-3.5" />{f.label}</p>
            <p className="mt-1 text-sm font-medium text-neutral-900">{f.value || "—"}</p>
          </div>
        ))}
      </div>

      <div className="mx-6 mt-2 rounded-[8px] bg-neutral-50 p-4">
        <p className="text-[11px] font-medium text-neutral-400">Mijoz izohi</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">{b.message || "Izoh qoldirilmagan"}</p>
      </div>

      <BookingActivity b={b} />

      <p className="mx-6 mt-3 text-xs text-neutral-400">Saytdan yuborilgan: {formatDate(b.created_at, true)}</p>

      <div className="h-6" />
    </div>
  );
}

export default function BookingsPage() {
  const { items, loading, reload, patch } = useCrud<Booking>("bookings", { column: "created_at", ascending: false });
  const { toast } = useFeedback();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("all"); // all | today | 7 | 30 | YYYY-MM
  const [branch, setBranch] = useState("all");
  const [kind, setKind] = useState<Kind>("all");
  // "Today" for the period filters; refreshed whenever the list is reloaded.
  const [now, setNow] = useState(() => Date.now());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Deep links from the dashboard: ?id=<booking> or ?status=new (read once after mount; the URL is not available during prerender)
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const status = params.get("status");
    if (status === "new" || status === "confirmed" || status === "cancelled") setFilter(status);
    if (id) {
      setSelectedId(id);
      if (window.innerWidth < 1024) setMobileOpen(true);
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Every filter except status: the status tabs then count within it.
  const scoped = useMemo(() => {
    const today = dayKey(now);
    const since = (d: number) => now - d * 86400_000;
    return items.filter((b) => {
      if (period === "today" && dayKey(b.created_at) !== today) return false;
      if ((period === "7" || period === "30") && new Date(b.created_at).getTime() < since(Number(period))) return false;
      if (/^\d{4}-\d{2}$/.test(period) && monthKey(b.created_at) !== period) return false;
      if (branch !== "all" && b.branch !== branch) return false;
      if (kind !== "all" && isGift(b) !== (kind === "gift")) return false;
      return matches(query, b.name, b.phone, b.service, b.branch, b.message);
    });
  }, [items, period, branch, kind, query, now]);

  const counts = useMemo(() => ({
    all: scoped.length,
    new: scoped.filter((b) => b.status === "new").length,
    confirmed: scoped.filter((b) => b.status === "confirmed").length,
    cancelled: scoped.filter((b) => b.status === "cancelled").length,
  }), [scoped]);

  const visible = scoped.filter((b) => filter === "all" || b.status === filter);

  const byBranch = BRANCHES.map((k) => ({ key: k, count: scoped.filter((b) => b.branch === k).length }));
  const byService = useMemo(() => {
    const m = new Map<string, number>();
    for (const b of scoped) {
      const k = (b.service || "Ko'rsatilmagan").replace(/^🎁\s*/, "");
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m.entries()].map(([key, count]) => ({ key, count })).sort((a, b) => b.count - a.count).slice(0, 6);
  }, [scoped]);

  const filtered = period !== "all" || branch !== "all" || kind !== "all" || filter !== "all" || !!query;
  const clear = () => { setPeriod("all"); setBranch("all"); setKind("all"); setFilter("all"); setQuery(""); };
  const months = lastMonths(12, now).reverse();
  const chartMonth = /^\d{4}-\d{2}$/.test(period) ? period : null;

  const selected = items.find((b) => b.id === selectedId) ?? (loading ? null : visible[0]) ?? null;

  async function setStatus(b: Booking, status: Booking["status"]) {
    setBusy(true);
    const label = status === "confirmed" ? "Bron tasdiqlandi" : status === "cancelled" ? "Bron bekor qilindi" : "Bron yangiga qaytarildi";
    await patch(b.id, { status, status_by: "Admin panel", status_at: new Date().toISOString() }, label);
    await adminDb.from("booking_events").insert({ booking_id: b.id, kind: "status", status, author: "Admin panel", source: "admin" });
    setBusy(false);
    window.dispatchEvent(new Event("admin:bookings-changed"));
  }

  function open(b: Booking) {
    setSelectedId(b.id);
    if (window.innerWidth < 1024) setMobileOpen(true);
  }

  return (
    <div>
      <PageHeader
        title="Bronlar"
        subtitle="Saytdan kelgan barcha yozilishlar va sertifikat so'rovlari. Mijozni tanlang — o'ngda to'liq ma'lumot va tugmalar chiqadi."
        actions={<>
          <Button variant="secondary" icon={<Download className="h-4 w-4" />} disabled={!visible.length} onClick={() => exportCsv(visible)}>
            Excel&apos;ga yuklash
          </Button>
          <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} onClick={async () => { await reload(); setNow(Date.now()); toast("Yangilandi"); }}>
            Yangilash
          </Button>
        </>}
      />

      <TelegramConnect />

      {!loading && (
        <div className="mb-6 space-y-4">
          <StatTiles items={scoped} all={items} now={now} />
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)]">
            <MonthlyChart all={items} now={now} month={chartMonth} onMonth={(m) => setPeriod(m ?? "all")} />
            <Breakdown title="Filiallar bo'yicha" subtitle="Bosing — shu filial filtrlanadi" rows={byBranch}
              active={branch} onPick={(k) => setBranch(branch === k ? "all" : k)} />
            <Breakdown title="Ko'p so'ralgan" subtitle="Tanlangan davrdagi top xizmatlar" rows={byService} />
          </div>
        </div>
      )}

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <select aria-label="Davr" value={period} onChange={(e) => setPeriod(e.target.value)} className={selectCls}>
          <option value="all">Butun davr</option>
          <option value="today">Bugun</option>
          <option value="7">Oxirgi 7 kun</option>
          <option value="30">Oxirgi 30 kun</option>
          <optgroup label="Oy bo'yicha">
            {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </optgroup>
        </select>
        <select aria-label="Filial" value={branch} onChange={(e) => setBranch(e.target.value)} className={selectCls}>
          <option value="all">Barcha filiallar</option>
          {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
        <select aria-label="Turi" value={kind} onChange={(e) => setKind(e.target.value as Kind)} className={selectCls}>
          <option value="all">Bron va sertifikat</option>
          <option value="booking">Faqat bronlar</option>
          <option value="gift">Faqat sertifikatlar</option>
        </select>
        {filtered && (
          <button type="button" onClick={clear} className="inline-flex h-10 items-center gap-1.5 rounded-[8px] px-3 text-sm text-neutral-500 hover:bg-black/[0.04] hover:text-neutral-900">
            <X className="h-4 w-4" /> Filtrni tozalash
          </button>
        )}
        <span className="ml-auto text-sm text-neutral-500 tabular-nums">{visible.length} ta topildi</span>
      </div>

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Hammasi", count: counts.all },
            { value: "new", label: "Yangi", count: counts.new },
            { value: "confirmed", label: "Tasdiqlangan", count: counts.confirmed },
            { value: "cancelled", label: "Bekor", count: counts.cancelled },
          ]}
        />
        <SearchBox value={query} onChange={setQuery} placeholder="Ism, telefon yoki xizmat bo'yicha" className="md:w-80" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Panel className="overflow-hidden">
          {loading ? (
            <div className="space-y-2 p-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : visible.length === 0 ? (
            <EmptyState icon={<CalendarCheck className="h-6 w-6" />} title="Bronlar topilmadi" text={query ? "Qidiruv so'zini o'zgartirib ko'ring." : "Bu bo'limda hozircha bron yo'q."} />
          ) : (
            <ul className="divide-y divide-[#E4E4E4]">
              {visible.map((b) => {
                const active = selected?.id === b.id;
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => open(b)}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors",
                        active ? "bg-neutral-50 lg:shadow-[inset_3px_0_0_#171717]" : "hover:bg-neutral-50/70",
                      )}
                    >
                      <div className="relative">
                        <Avatar name={b.name} size={42} />
                        {b.status === "new" && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#111111] ring-2 ring-white" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className={cn("truncate text-sm", b.status === "new" ? "font-semibold" : "font-medium")}>{b.name}</p>
                          <span className="hidden text-xs text-neutral-400 sm:inline">{b.phone}</span>
                        </div>
                        <p className="truncate text-xs text-neutral-500">
                          {b.service || "Xizmat ko'rsatilmagan"}
                          {b.date ? ` · ${b.date}${b.time ? ` ${b.time}` : ""}` : ""}
                          {b.branch ? ` · ${b.branch}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <StatusPill status={b.status} />
                        <span className="text-[11px] text-neutral-400">{timeAgo(b.created_at)}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel className="sticky top-8 hidden h-[calc(100vh-4rem)] overflow-y-auto lg:block">
          {selected ? (
            <BookingDetail key={selected.id} b={selected} busy={busy} onStatus={(s) => setStatus(selected, s)} />
          ) : (
            <EmptyState icon={<CalendarCheck className="h-6 w-6" />} title="Bron tanlanmagan" text="Chapdagi ro'yxatdan bronni tanlang." />
          )}
        </Panel>
      </div>

      <Drawer open={mobileOpen && !!selected} onClose={() => setMobileOpen(false)} title="Bron tafsilotlari">
        {selected && (
          <div className="-mx-6 -my-6">
            <BookingDetail b={selected} busy={busy} onStatus={(s) => setStatus(selected, s)} />
          </div>
        )}
      </Drawer>
    </div>
  );
}
