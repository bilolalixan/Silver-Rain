"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Link2, MessageSquareText, RotateCcw, Send, X } from "lucide-react";
import type { Booking, BookingEvent } from "@/lib/supabase";
import { adminDb } from "@/lib/adminDb";
import { cn } from "@/lib/utils";
import { Button, formatDate, useFeedback } from "../_ui/kit";

const STATUS_TEXT: Record<Booking["status"], string> = {
  new: "Yangiga qaytarildi",
  confirmed: "Bron qilindi",
  cancelled: "Bekor qilindi",
};
const STATUS_ICON = { new: RotateCcw, confirmed: Check, cancelled: X } as const;

/** History of a booking: who changed its status, and comments from Telegram or here. */
export function BookingActivity({ b }: { b: Booking }) {
  const { toast } = useFeedback();
  const [events, setEvents] = useState<BookingEvent[] | null>(null);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    const { data } = await adminDb.from("booking_events").select("*").eq("booking_id", b.id).order("created_at", { ascending: true });
    setEvents((data as BookingEvent[] | null) ?? []);
  }, [b.id]);

  useEffect(() => {
    let live = true;
    adminDb.from("booking_events").select("*").eq("booking_id", b.id).order("created_at", { ascending: true })
      .then(({ data }) => { if (live) setEvents((data as BookingEvent[] | null) ?? []); });
    const again = () => { void load(); };
    window.addEventListener("admin:bookings-changed", again);
    return () => { live = false; window.removeEventListener("admin:bookings-changed", again); };
  }, [b.id, load]);

  async function addComment() {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    const { error } = await adminDb.from("booking_events").insert({ booking_id: b.id, kind: "comment", body, author: "Admin panel", source: "admin" });
    setSending(false);
    if (error) return toast("Izoh saqlanmadi", "error");
    setText("");
    toast("Izoh qo'shildi");
    void load();
  }

  return (
    <div className="mx-6 mt-2 rounded-[8px] border border-[#E4E4E4] p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
        <MessageSquareText className="h-3.5 w-3.5" /> Tarix va izohlar
      </p>

      {events === null ? (
        <p className="mt-3 text-sm text-neutral-400">Yuklanmoqda…</p>
      ) : events.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-400">Hozircha hech narsa yo&apos;q. Telegram guruhidagi tugmalar yoki quyidagi maydon orqali qo&apos;shiladi.</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {events.map((e) => {
            const Icon = e.kind === "status" && e.status ? STATUS_ICON[e.status] : MessageSquareText;
            return (
              <li key={e.id} className="flex gap-3">
                <span className={cn(
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                  e.status === "confirmed" ? "bg-emerald-600 text-white" : e.status === "cancelled" ? "bg-red-600 text-white" : "bg-neutral-100 text-neutral-600",
                )}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] text-neutral-900">
                    <b className="font-semibold">{e.author || "Noma'lum"}</b>
                    {e.kind === "status" && e.status ? <> · {STATUS_TEXT[e.status]}</> : null}
                  </p>
                  {e.kind === "comment" && <p className="mt-0.5 whitespace-pre-wrap break-words text-sm text-neutral-700">{e.body}</p>}
                  <p className="mt-0.5 text-[11px] text-neutral-400">
                    {formatDate(e.created_at, true)} · {e.source === "telegram" ? "Telegram" : "Admin panel"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-4 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder="Izoh yozing…"
          aria-label="Izoh"
          className="min-h-[44px] flex-1 resize-y rounded-[8px] border border-[#E4E4E4] bg-white px-3 py-2 text-sm outline-none focus:border-neutral-400"
        />
        <Button size="sm" loading={sending} disabled={!text.trim()} onClick={addComment} icon={<Send className="h-4 w-4" />}>
          Qo&apos;shish
        </Button>
      </div>
    </div>
  );
}

type HookState = { configured: boolean; connected?: boolean; lastError?: string | null };

/** Shown above the bookings until the bot's buttons are connected to this site. */
export function TelegramConnect() {
  const { toast } = useFeedback();
  const [state, setState] = useState<HookState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/admin/telegram").then((r) => (r.ok ? r.json() : null)).then((s) => { if (live) setState(s); }).catch(() => {});
    return () => { live = false; };
  }, []);

  if (!state?.configured || state.connected) return null;

  async function connect() {
    setBusy(true);
    const res = await fetch("/api/admin/telegram", { method: "POST" }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    setBusy(false);
    if (res?.ok) {
      setState({ configured: true, connected: true });
      toast("Telegram tugmalari ulandi");
    } else toast(json.error || "Ulab bo'lmadi", "error");
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#E4E4E4] bg-white p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold">Telegram tugmalari hali ulanmagan</p>
        <p className="text-[13px] text-neutral-500">
          Ulangach, guruhdagi «Забронировано», «Отменено» va «Комментарий» tugmalari shu yerdagi bronlarni yangilaydi.
          {state.lastError ? ` Oxirgi xato: ${state.lastError}` : ""}
        </p>
      </div>
      <Button loading={busy} onClick={connect} icon={<Link2 className="h-4 w-4" />}>Ulash</Button>
    </div>
  );
}
