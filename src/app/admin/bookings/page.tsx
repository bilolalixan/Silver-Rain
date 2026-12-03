"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarCheck, Check, Clock, MapPin, MessageCircle, Phone, RefreshCw, RotateCcw, Send, Sparkles, X,
} from "lucide-react";
import type { Booking } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import {
  Avatar, Button, Drawer, EmptyState, PageHeader, Panel, SearchBox, Segmented, Skeleton,
  StatusPill, formatDate, matches, timeAgo, useFeedback,
} from "../_ui/kit";
import { useCrud } from "../_ui/useCrud";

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
          <a href={`tel:${b.phone}`} className="inline-flex h-10 items-center gap-2 rounded-full bg-neutral-900 px-5 text-sm font-medium text-white hover:bg-neutral-800">
            <Phone className="h-4 w-4" /> Qo&apos;ng&apos;iroq
          </a>
          {digits.length >= 9 && (
            <>
              <a href={`https://t.me/+${digits}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 text-sm font-medium hover:bg-neutral-50">
                <Send className="h-4 w-4" /> Telegram
              </a>
              <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-black/[0.08] bg-white px-4 text-sm font-medium hover:bg-neutral-50">
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
            </>
          )}
        </div>
      </div>

      <div className="mx-6 mb-4 rounded-2xl border border-black/[0.06] p-1.5">
        <p className="px-2 pb-1.5 pt-1 text-[11px] font-medium uppercase tracking-wide text-neutral-400">Bron holati</p>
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
                "flex h-10 items-center justify-center gap-1.5 rounded-xl text-[13px] font-medium transition-colors disabled:opacity-60",
                b.status === o.s ? o.on : "text-neutral-600 hover:bg-neutral-100",
              )}
            >
              <o.icon className="h-4 w-4" />
              {b.status === o.s && o.s === "confirmed" ? "Tasdiqlangan" : b.status === o.s && o.s === "cancelled" ? "Bekor qilingan" : o.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mx-6 grid grid-cols-2 gap-2">
        {facts.map((f) => (
          <div key={f.label} className="rounded-2xl bg-neutral-50 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-neutral-400"><f.icon className="h-3.5 w-3.5" />{f.label}</p>
            <p className="mt-1 text-sm font-medium text-neutral-900">{f.value || "—"}</p>
          </div>
        ))}
      </div>

      <div className="mx-6 mt-2 rounded-2xl bg-neutral-50 p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-400">Mijoz izohi</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-neutral-700">{b.message || "Izoh qoldirilmagan"}</p>
      </div>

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

  const counts = useMemo(() => ({
    all: items.length,
    new: items.filter((b) => b.status === "new").length,
    confirmed: items.filter((b) => b.status === "confirmed").length,
    cancelled: items.filter((b) => b.status === "cancelled").length,
  }), [items]);

  const visible = items.filter((b) =>
    (filter === "all" || b.status === filter) && matches(query, b.name, b.phone, b.service, b.branch, b.message));

  const selected = items.find((b) => b.id === selectedId) ?? (loading ? null : visible[0]) ?? null;

  async function setStatus(b: Booking, status: Booking["status"]) {
    setBusy(true);
    const label = status === "confirmed" ? "Bron tasdiqlandi" : status === "cancelled" ? "Bron bekor qilindi" : "Bron yangiga qaytarildi";
    await patch(b.id, { status }, label);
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
        subtitle="Saytdan kelgan barcha yozilishlar. Mijozni tanlang — o'ngda to'liq ma'lumot va tugmalar chiqadi."
        actions={
          <Button variant="secondary" icon={<RefreshCw className="h-4 w-4" />} onClick={async () => { await reload(); toast("Yangilandi"); }}>
            Yangilash
          </Button>
        }
      />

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

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Panel className="overflow-hidden">
          {loading ? (
            <div className="space-y-2 p-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-16" />)}</div>
          ) : visible.length === 0 ? (
            <EmptyState icon={<CalendarCheck className="h-6 w-6" />} title="Bronlar topilmadi" text={query ? "Qidiruv so'zini o'zgartirib ko'ring." : "Bu bo'limda hozircha bron yo'q."} />
          ) : (
            <ul className="divide-y divide-black/[0.04]">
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
                        {b.status === "new" && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#430000] ring-2 ring-white" />}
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
