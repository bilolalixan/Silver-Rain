import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import { can, currentBranchId, getMe, osDb, type OsMe } from "@/lib/os/session";
import { clientStats, EMPTY_STATS, phoneDigits } from "@/lib/os/clients";
import { cn } from "@/lib/utils";
import {
  Badge, BRANCH_BG, btnCls, DataTable, dayTime, Field, hhmm, initials, inputCls, Notice, som, StatusGroup, SubmitButton, Td,
  todayTashkent, type Tone,
} from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { CalendarGrid, type GridBlock, type GridColumn } from "../../_ui/CalendarGrid";
import {
  dayLabel, durationLabel, monthGrid, MONTHS_TITLE, mondayOf, shiftDay, shiftMonth, shortDay, tashkentDay, tashkentMinutes,
  WD_SHORT, weekdayIndex,
} from "../../_ui/dates";
import { takePayment } from "../kassa/actions";
import { updateClient } from "../mijozlar/actions";
import { seedZones } from "../sozlamalar/actions";
import { addBookingItem, removeBookingItem, setBookingState, setClientConfirmed, returnSession, updateBooking, takeSession } from "./actions";
import { NewBookingForm, type NbClient, type NbPackage, type NbPolicy } from "../../_ui/NewBookingForm";
import { AgendaCard, dayShort, overlaps } from "../../_ui/MobileBits";

export const metadata = { title: "Bronlar" };

type View = "day" | "week" | "list";
const STATE: Record<string, { label: string; tone: Tone; block: string }> = {
  requested: { label: "So'rov", tone: "pink", block: "border-[#F3B8C1] bg-[#FDECEF] text-[#8F1D2B]" },
  confirmed: { label: "Tasdiqlangan", tone: "blue", block: "border-[#B8D0FA] bg-[#EAF2FE] text-[#1B4A9C]" },
  arrived: { label: "Keldi", tone: "amber", block: "border-[#F5CF8A] bg-[#FFF3DF] text-[#7A4A00]" },
  in_progress: { label: "Jarayonda", tone: "violet", block: "border-[#CFC2FB] bg-[#F1EEFE] text-[#4B2FB8]" },
  completed: { label: "Yakunlandi", tone: "green", block: "border-[#B5E4C6] bg-[#E9F8EF] text-[#156B37]" },
  no_show: { label: "Kelmadi", tone: "gray", block: "border-[#DADDE3] bg-[#F2F3F5] text-[#4B5563]" },
  cancelled: { label: "Bekor", tone: "gray", block: "border-[#DADDE3] bg-[#F2F3F5] text-[#4B5563]" },
};
const STEPS = ["requested", "confirmed", "arrived", "in_progress", "completed"];
// The next steps a desk may take from each state.
const NEXT: Record<string, string[]> = {
  requested: ["confirmed"],
  confirmed: ["arrived", "no_show"],
  arrived: ["in_progress", "completed"],
  in_progress: ["completed"],
};
const SOURCES: Record<string, string> = { call: "Qo'ng'iroq", instagram: "Instagram", telegram: "Telegram", walk_in: "O'zi keldi", site: "Sayt", other: "Boshqa" };
const METHOD: Record<string, string> = { cash: "Naqd", card: "Terminal", click: "Click", payme: "Payme", transfer: "O'tkazma", certificate: "Sertifikat", deposit: "Depozit" };
const LIST_GROUPS: { title: string; icon: IconName; tone: Tone; states: string[]; open: boolean }[] = [
  { title: "So'rovlar", icon: "inbox", tone: "pink", states: ["requested"], open: true },
  { title: "Tasdiqlangan", icon: "calendarCheck", tone: "blue", states: ["confirmed"], open: true },
  { title: "Keldi / jarayonda", icon: "loader", tone: "amber", states: ["arrived", "in_progress"], open: true },
  { title: "Yakunlangan", icon: "check", tone: "green", states: ["completed"], open: true },
  { title: "Bekor / kelmadi", icon: "x", tone: "gray", states: ["cancelled", "no_show"], open: false },
];

type Booking = {
  id: string; name: string; phone: string; service: string | null; starts_at: string | null; ends_at: string | null; state: string;
  guests: number; total: number; paid: number; branch_id: string | null; client_id: string | null; source: string | null;
  message: string | null; created_by: string | null; created_at: string;
  booking_resources: { room_id: string | null; staff_id: string | null; active: boolean }[];
};
type Room = { id: string; name: string; branch_id: string; kind: string };
type ProductGroup = { name: string; items: { id: string; name: string; price: number; duration_min: number | null }[] };

/** Products a booking can hold: only packages and gift certificates (bar and cosmetics are sold in the warehouse). */
async function loadProducts(db: NonNullable<Awaited<ReturnType<typeof osDb>>>): Promise<{ ready: boolean; groups: ProductGroup[] }> {
  const { data, error } = await db.from("products")
    .select("id, name, price, duration_min, product_categories(name, order_index, kind)").eq("active", true).order("name");
  if (error) return { ready: false, groups: [] };
  const map = new Map<string, ProductGroup & { order: number }>();
  for (const p of (data ?? []) as unknown as { id: string; name: string; price: number; duration_min: number | null; product_categories: { name: string; order_index: number; kind: string } | null }[]) {
    if (p.product_categories?.kind !== "package") continue;
    const c = p.product_categories?.name ?? "Boshqa";
    const g = map.get(c) ?? { name: c, items: [], order: p.product_categories?.order_index ?? 99 };
    g.items.push({ id: p.id, name: p.name, price: Number(p.price), duration_min: p.duration_min });
    map.set(c, g);
  }
  return { ready: true, groups: [...map.values()].sort((a, b) => a.order - b.order) };
}

const B_COLS = "id, name, phone, service, starts_at, ends_at, state, guests, total, paid, branch_id, client_id, source, message, created_by, created_at, booking_resources(room_id, staff_id, active)";

function MiniMonth({ day, view, today }: { day: string; view: View; today: string }) {
  const weeks = monthGrid(day);
  const month = day.slice(0, 7);
  const weekStart = mondayOf(day);
  const href = (d: string) => `/app/bronlar?d=${d}&v=${view}`;
  return (
    <div className="select-none">
      <div className="mb-1 flex items-center justify-between">
        <Link href={href(shiftMonth(day, -1))} className="rounded p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Oldingi oy"><ChevronLeft className="size-3.5" /></Link>
        <span className="text-[13px] font-semibold">{MONTHS_TITLE[Number(day.slice(5, 7)) - 1]} {day.slice(0, 4)}</span>
        <Link href={href(shiftMonth(day, 1))} className="rounded p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Keyingi oy"><ChevronRight className="size-3.5" /></Link>
      </div>
      <div className="grid grid-cols-7 text-center text-[10px] text-[#8A8F98]">{WD_SHORT.map((w) => <div key={w} className="py-1">{w}</div>)}</div>
      {weeks.map((w) => (
        <div key={w[0]} className={cn("grid grid-cols-7 text-center", view === "week" && w[0] === weekStart && "rounded-md bg-[#EAF2FE]")}>
          {w.map((d) => (
            <Link key={d} href={href(d)}
              className={cn("mx-auto my-px grid size-6 place-items-center rounded-full text-[11px] tabular-nums",
                d.slice(0, 7) !== month && "text-[#C2C6CC]",
                d === today && d !== day && "font-semibold text-[#2E7CF6]",
                d === day ? "bg-[#2E7CF6] font-semibold text-white" : "hover:bg-[#F1F2F4]")}>
              {Number(d.slice(8))}
            </Link>
          ))}
        </div>
      ))}
    </div>
  );
}

function Panel({ close, children, wide, xl }: { close: string; children: React.ReactNode; wide?: boolean; xl?: boolean }) {
  return (
    <>
      <Link href={close} scroll={false} aria-label="Yopish" className="fixed inset-0 z-40 bg-[#0F1115]/25" />
      <aside className={cn("fixed inset-y-0 right-0 z-50 flex w-full flex-col overflow-y-auto border-l border-[#E3E5E9] bg-white shadow-[-12px_0_40px_rgba(16,24,40,0.16)]", xl ? "max-w-[1120px] bg-[#F5F6F8]" : wide ? "max-w-[780px]" : "max-w-[440px]")}>
        {children}
      </aside>
    </>
  );
}

function Row({ icon, label, children }: { icon: IconName; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 py-1.5">
      <Icon name={icon} className="mt-0.5 size-3.5 shrink-0 text-[#8A8F98]" />
      <div className="w-24 shrink-0 text-[12px] text-[#8A8F98]">{label}</div>
      <div className="min-w-0 flex-1 text-[13px]">{children}</div>
    </div>
  );
}

async function BookingPanel({ me, id, close, back }: { me: OsMe; id: string; close: string; back: string }) {
  const db = (await osDb())!;
  const { data } = await db.from("bookings").select(B_COLS).eq("id", id).maybeSingle();
  const b = data as Booking | null;
  if (!b) return <Panel close={close}><div className="p-5 text-[13px] text-[#5B616B]">Bron topilmadi yoki uni ko&apos;rishga ruxsat yo&apos;q.</div></Panel>;

  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");
  const branchName = me.branches.find((x) => x.id === b.branch_id)?.name ?? "Filial ko'rsatilmagan";
  type Svc = { id: string; name_uz: string | null; name_ru: string; price: number | null };
  const [{ data: client }, stats, { data: pays }, { data: events }, { data: rooms }, specs, { data: author }, itemsRes, { data: svcData }, { data: pkgData }] = await Promise.all([
    b.client_id ? db.from("clients").select("id, full_name, phone, notes, created_at").eq("id", b.client_id).maybeSingle() : Promise.resolve({ data: null }),
    b.client_id ? clientStats(db, [b.client_id], seesMoney) : Promise.resolve(new Map()),
    seesMoney ? db.from("payments").select("id, amount, method, is_refund, note, created_at").eq("booking_id", b.id).order("created_at") : Promise.resolve({ data: [] }),
    db.from("booking_events").select("id, kind, status, body, author, source, created_at").eq("booking_id", b.id).order("created_at", { ascending: false }).limit(20),
    b.branch_id
      ? db.from("rooms").select("id, name, active").eq("branch_id", b.branch_id).order("order_index")
      : db.from("rooms").select("id, name, active").in("id", b.booking_resources.map((r) => r.room_id).filter((x): x is string => !!x).concat(["00000000-0000-0000-0000-000000000000"])),
    b.branch_id ? db.rpc("os_specialists", { p_branch_id: b.branch_id }) : Promise.resolve({ data: [] }),
    b.created_by ? db.from("staff").select("full_name").eq("id", b.created_by).maybeSingle() : Promise.resolve({ data: null }),
    db.from("booking_items").select("id, kind, title, qty, price").eq("booking_id", b.id).order("created_at"),
    db.from("services").select("id, name_uz, name_ru, price").eq("active", true).order("order_index"),
    db.from("packages").select("id, name_uz, name_ru, price").eq("active", true).order("order_index"),
  ]);
  const itemsReady = !itemsRes.error;
  const catalog = itemsReady ? await loadProducts(db) : { ready: false, groups: [] as ProductGroup[] };
  // Fields of database update 07 (who took it, client confirmation, another visitor, card guarantee).
  const extraRes = await db.from("bookings").select("responsible_id, client_confirmed, visitor_name, visitor_phone, card_guarantee, remind").eq("id", b.id).maybeSingle();
  const ex = extraRes.error ? null : (extraRes.data as { responsible_id: string | null; client_confirmed: boolean; visitor_name: string | null; visitor_phone: string | null; card_guarantee: boolean; remind: boolean } | null);
  // Subscriptions of the client (database update 08): active ones, and sessions this booking took.
  type Sub = { id: string; title: string; sessions_left: number; sessions_total: number; expires_on: string | null; state: string; branch_id: string | null };
  const subsRes = b.client_id ? await db.from("client_subscriptions_v").select("id, title, sessions_left, sessions_total, expires_on, state, branch_id").eq("client_id", b.client_id).order("created_at", { ascending: false }) : null;
  const subs = (subsRes && !subsRes.error ? subsRes.data ?? [] : []) as Sub[];
  const usesRes = subs.length ? await db.from("subscription_uses").select("id, subscription_id").eq("booking_id", b.id) : null;
  const uses = (usesRes?.data ?? []) as { id: string; subscription_id: string }[];
  const { data: resp } = ex?.responsible_id && ex.responsible_id !== b.created_by
    ? await db.from("staff").select("full_name").eq("id", ex.responsible_id).maybeSingle() : { data: null };
  const items = (itemsRes.data ?? []) as { id: string; kind: string; title: string; qty: number; price: number }[];
  const roomList = (rooms ?? []) as { id: string; name: string; active: boolean }[];
  const curRooms = b.booking_resources.filter((r) => r.room_id && (r.active || ["cancelled", "no_show"].includes(b.state))).map((r) => r.room_id as string);
  const curStaff = b.booking_resources.filter((r) => r.active && r.staff_id).map((r) => r.staff_id);
  const c = client as { id: string; full_name: string | null; phone: string; notes: string | null; created_at: string } | null;
  const st = (b.client_id && (stats as Map<string, typeof EMPTY_STATS>).get(b.client_id)) || EMPTY_STATS;
  const res = b.booking_resources.filter((r) => r.active);
  const roomNames = res.map((r) => ((rooms ?? []) as { id: string; name: string }[]).find((x) => x.id === r.room_id)?.name).filter(Boolean);
  const specNames = res.map((r) => ((specs.data ?? []) as { id: string; full_name: string }[]).find((x) => x.id === r.staff_id)?.full_name).filter(Boolean);
  const payments = (pays ?? []) as { id: string; amount: number; method: string; is_refund: boolean; note: string | null; created_at: string }[];
  const due = Math.max(0, (b.total ?? 0) - (b.paid ?? 0));
  const minutes = b.starts_at && b.ends_at ? Math.round((new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime()) / 60000) : null;
  const canEdit = can(me, "bookings", "update");
  const digits = phoneDigits(c?.phone ?? b.phone);
  const isNewClient = st.visits + st.upcoming <= 1;
  const keepFields = (state: string) => (
    <>
      <input type="hidden" name="id" value={b.id} /><input type="hidden" name="state" value={state} />
      <input type="hidden" name="d" value={back.match(/d=(\d{4}-\d{2}-\d{2})/)?.[1] ?? ""} />
      <input type="hidden" name="v" value={back.match(/v=(day|week|list)/)?.[1] ?? ""} /><input type="hidden" name="b" value={b.id} />
    </>
  );

  return (
    <Panel close={close} wide>
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-[#ECEEF1] bg-white px-4 py-2.5">
        <Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge>
        <span className="min-w-0 truncate text-[14px] font-semibold">{b.name}</span>
        <span className="shrink-0 text-[12px] text-[#8A8F98]">{b.starts_at ? `${shortDay(tashkentDay(b.starts_at))}, ${hhmm(b.starts_at)}` : "vaqt yo'q"}</span>
        <Link href={close} scroll={false} className="ml-auto rounded-md p-1.5 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Yopish"><X className="size-4" /></Link>
      </div>

      <div className="grid flex-1 md:grid-cols-[1fr_250px]">
        <div className="min-w-0 border-[#ECEEF1] p-4 md:border-r">
          {/* status */}
          {canEdit && (
            <div className="mb-4 flex flex-wrap items-center gap-1">
              {STEPS.map((s) => {
                const current = b.state === s;
                const allowed = (NEXT[b.state] ?? []).includes(s);
                return current ? (
                  <span key={s} className="inline-flex h-7 items-center rounded-md bg-[#111318] px-2.5 text-[12px] font-medium text-white">{STATE[s].label}</span>
                ) : allowed ? (
                  <form key={s} action={setBookingState}>{keepFields(s)}<button className={cn(btnCls.small, "border-[#2E7CF6] text-[#2E7CF6] hover:bg-[#F3F8FF]")}>{STATE[s].label}</button></form>
                ) : (
                  <span key={s} className="inline-flex h-7 items-center rounded-md border border-[#ECEEF1] px-2 text-[12px] text-[#B4B8BF]">{STATE[s].label}</span>
                );
              })}
              {(NEXT[b.state] ?? []).includes("no_show") && (
                <form action={setBookingState}>{keepFields("no_show")}<button className={btnCls.small}>Kelmadi</button></form>
              )}
              {ex && !["cancelled", "no_show", "completed"].includes(b.state) && (
                <form action={setClientConfirmed}>
                  <input type="hidden" name="id" value={b.id} /><input type="hidden" name="back" value={back} /><input type="hidden" name="value" value={ex.client_confirmed ? "0" : "1"} />
                  <button className={cn(btnCls.small, ex.client_confirmed && "border-[#16A34A] bg-[#E9F8EF] text-[#15803D]")}>{ex.client_confirmed ? "✓ Mijoz tasdiqladi" : "Mijoz tasdiqladi"}</button>
                </form>
              )}
              {!["cancelled", "no_show", "completed"].includes(b.state) && (
                <details className="w-full">
                  <summary className="mt-1 inline-flex cursor-pointer list-none text-[12px] text-[#C2333A] hover:underline [&::-webkit-details-marker]:hidden">Bronni bekor qilish</summary>
                  <form action={setBookingState} className="mt-1.5 flex gap-1.5">
                    {keepFields("cancelled")}
                    <input name="note" required placeholder="Bekor qilish sababi" className={inputCls} />
                    <SubmitButton variant="danger" className="h-8 shrink-0">Bekor qilish</SubmitButton>
                  </form>
                </details>
              )}
            </div>
          )}

          <div className="mb-4 rounded-lg bg-[#F8F8FA] px-3 py-1">
            <Row icon="calendar" label="Sana">{b.starts_at ? dayLabel(tashkentDay(b.starts_at)) : "—"}</Row>
            <Row icon="clock" label="Vaqt">{hhmm(b.starts_at)}–{hhmm(b.ends_at)}{minutes ? <span className="text-[#8A8F98]"> · {durationLabel(minutes)}</span> : null}</Row>
            <Row icon="door" label="Zona">{roomNames.length ? roomNames.join(", ") : <span className="text-[#8A8F98]">berilmagan</span>}</Row>
            {ex?.visitor_name && <Row icon="users" label="Mehmon">{ex.visitor_name}{ex.visitor_phone ? <span className="text-[#8A8F98]"> · +{ex.visitor_phone}</span> : null}</Row>}
            {(ex?.card_guarantee || ex?.remind) && <Row icon="check" label="Belgilar">{[ex.card_guarantee && "karta kafolati", ex.remind && "tashrif eslatmasi"].filter(Boolean).join(", ")}</Row>}
            {specNames.length > 0 && <Row icon="user" label="Mutaxassis">{specNames.join(", ")}</Row>}
            <Row icon="building" label="Filial">{branchName}</Row>
            <Row icon="users" label="Mehmonlar">{b.guests} kishi</Row>
            <Row icon="message" label="Manba">{SOURCES[b.source ?? ""] ?? b.source ?? "—"}{(author as { full_name: string } | null)?.full_name ? <span className="text-[#8A8F98]"> · yozdi: {(author as { full_name: string }).full_name}</span> : null}{(resp as { full_name: string } | null)?.full_name ? <span className="text-[#8A8F98]"> · xodim: {(resp as { full_name: string }).full_name}</span> : null}</Row>
            {b.message && <Row icon="file" label="Izoh"><span className="whitespace-pre-wrap">{b.message}</span></Row>}
          </div>

          {canEdit && b.starts_at && b.branch_id && (
            <details open={!digits} className="mb-4 rounded-lg border border-[#ECEEF1]">
              <summary className="cursor-pointer list-none px-3 py-1.5 text-[12px] text-[#2E7CF6] hover:bg-[#F3F8FF] [&::-webkit-details-marker]:hidden">Vaqt, xona yoki ma&apos;lumotni o&apos;zgartirish</summary>
              <form action={updateBooking} className="grid grid-cols-6 items-end gap-1.5 border-t border-[#ECEEF1] bg-[#FAFAFB] px-3 py-2">
                <input type="hidden" name="id" value={b.id} /><input type="hidden" name="back" value={back} />
                <Field label="Sana" className="col-span-6 sm:col-span-2"><input name="date" type="date" required defaultValue={tashkentDay(b.starts_at)} className={inputCls} /></Field>
                <Field label="Vaqt" className="col-span-3 sm:col-span-2"><input name="time" type="time" step={900} required defaultValue={hhmm(b.starts_at)} className={inputCls} /></Field>
                <Field label="Daqiqa" className="col-span-3 sm:col-span-2"><input name="minutes" type="number" min={15} step={15} required defaultValue={minutes ?? 60} className={inputCls} /></Field>
                <fieldset className="col-span-6">
                  <legend className="mb-1 text-[12px] text-[#5B616B]">Zonalar</legend>
                  <div className="flex flex-wrap gap-1">
                    {roomList.filter((r) => r.active || curRooms.includes(r.id)).map((r) => (
                      <label key={r.id} className="flex cursor-pointer items-center gap-1 rounded-md border border-[#E3E5E9] bg-white px-1.5 py-0.5 text-[12px] has-[:checked]:border-[#2E7CF6] has-[:checked]:bg-[#F3F8FF]">
                        <input type="checkbox" name="rooms" value={r.id} defaultChecked={curRooms.includes(r.id)} className="accent-[#2E7CF6]" /> {r.name}
                      </label>
                    ))}
                    {roomList.length === 0 && <span className="text-[12px] text-[#8A8F98]">Bu filialda zonalar yo&apos;q</span>}
                  </div>
                </fieldset>
                <Field label="Mehmonlar" className="col-span-2"><input name="guests" type="number" min={1} max={20} defaultValue={b.guests} className={inputCls} /></Field>
                <Field label="Ism" className={digits ? "col-span-4" : "col-span-4 sm:col-span-2"}><input name="name" defaultValue={b.name} className={inputCls} /></Field>
                {!digits && <Field label="Mijoz telefoni" className="col-span-6 sm:col-span-2"><input name="phone" inputMode="tel" placeholder="+998" className={inputCls} /></Field>}
                {((specs.data ?? []) as { id: string; full_name: string }[]).length > 0 && (
                  <div className="col-span-6 flex flex-wrap gap-1">
                    {((specs.data ?? []) as { id: string; full_name: string }[]).map((x) => (
                      <label key={x.id} className="flex cursor-pointer items-center gap-1 rounded-md border border-[#E3E5E9] bg-white px-1.5 py-0.5 text-[12px] has-[:checked]:border-[#2E7CF6] has-[:checked]:bg-[#F3F8FF]">
                        <input type="checkbox" name="staff" value={x.id} defaultChecked={curStaff.includes(x.id)} className="accent-[#2E7CF6]" /> {x.full_name}
                      </label>
                    ))}
                  </div>
                )}
                <Field label="Izoh" className="col-span-6"><input name="message" defaultValue={b.message ?? ""} className={inputCls} /></Field>
                <SubmitButton className="col-span-6 h-9 sm:col-span-2 sm:h-8">Saqlash</SubmitButton>
              </form>
            </details>
          )}

          <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">Xizmatlar</h3>
          <div className="mb-4 rounded-lg border border-[#ECEEF1]">
            {items.length === 0 ? (
              <div className="flex items-center justify-between gap-3 px-3 py-2 text-[13px]">
                <span>{b.service || "Xizmat ko'rsatilmagan"}{b.guests > 1 ? <span className="text-[#8A8F98]"> · {b.guests} kishi</span> : null}</span>
                <span className="tabular-nums">{som(b.total)}</span>
              </div>
            ) : items.map((it) => (
              <div key={it.id} className="group flex items-center gap-2 border-b border-[#ECEEF1] px-3 py-1.5 text-[13px] last:border-b-0">
                <span className="min-w-0 flex-1 truncate">{it.title}</span>
                {it.qty > 1 && <span className="text-[12px] tabular-nums text-[#8A8F98]">×{it.qty}</span>}
                <span className={cn("w-28 text-right tabular-nums", it.kind === "discount" && "text-[#15803D]")}>{it.kind === "discount" ? "−" : ""}{som(it.qty * it.price)}</span>
                {canEdit && (
                  <form action={removeBookingItem}>
                    <input type="hidden" name="id" value={it.id} /><input type="hidden" name="back" value={back} />
                    <button className="rounded p-0.5 text-[#B4B8BF] hover:bg-[#FDECEF] hover:text-[#E5484D]" aria-label="Olib tashlash" title="Olib tashlash"><X className="size-3.5" /></button>
                  </form>
                )}
              </div>
            ))}
            {canEdit && (
              <details className="border-t border-[#ECEEF1]">
                <summary className="cursor-pointer list-none px-3 py-1.5 text-[12px] text-[#2E7CF6] hover:bg-[#F3F8FF] [&::-webkit-details-marker]:hidden">+ Qator qo&apos;shish (paket, sertifikat, qo&apos;shimcha mehmon, tungi to&apos;lov, jarima, chegirma)</summary>
                {itemsReady ? (
                  <form action={addBookingItem} className="grid grid-cols-6 items-end gap-1.5 bg-[#FAFAFB] px-3 py-2">
                    <input type="hidden" name="booking" value={b.id} /><input type="hidden" name="back" value={back} />
                    <Field label="Paket yoki sertifikat" className="col-span-6">
                      <select name="pick" className={inputCls}>
                        <option value="">— o&apos;zim yozaman (qo&apos;shimcha mehmon, tungi to&apos;lov, jarima, chegirma) —</option>
                        {catalog.groups.map((g) => (
                          <optgroup key={g.name} label={g.name}>{g.items.map((x) => <option key={x.id} value={`x:${x.id}`}>{x.name} · {som(x.price)}</option>)}</optgroup>
                        ))}
                        {catalog.groups.length === 0 && <>
                          <optgroup label="Sayt paketlari">{((pkgData ?? []) as Svc[]).map((x) => <option key={x.id} value={`p:${x.id}`}>{x.name_uz || x.name_ru}{x.price ? ` · ${som(x.price)}` : ""}</option>)}</optgroup>
                          <optgroup label="Sayt xizmatlari">{((svcData ?? []) as Svc[]).map((x) => <option key={x.id} value={`s:${x.id}`}>{x.name_uz || x.name_ru}{x.price ? ` · ${som(x.price)}` : ""}</option>)}</optgroup>
                        </>}
                      </select>
                    </Field>
                    <Field label="Turi (o'zim yozsam)" className="col-span-6 sm:col-span-2">
                      <select name="kind" defaultValue="extra_guest" className={inputCls}>
                        <option value="extra_guest">Qo&apos;shimcha mehmon</option><option value="night">Tungi to&apos;lov</option>
                        <option value="fine">Jarima</option><option value="discount">Chegirma</option><option value="other">Boshqa</option>
                      </select>
                    </Field>
                    <Field label="Nomi" className="col-span-6 sm:col-span-4"><input name="title" placeholder="tanlangan xizmat nomi" className={inputCls} /></Field>
                    <Field label="Soni" className="col-span-2 sm:col-span-1"><input name="qty" type="number" min={1} max={100} defaultValue={1} className={inputCls} /></Field>
                    <Field label="Narxi (dona)" className="col-span-4 sm:col-span-3"><input name="price" inputMode="numeric" placeholder="xizmat narxi" className={inputCls} /></Field>
                    <SubmitButton className="col-span-6 h-9 sm:col-span-2 sm:h-8">Qo&apos;shish</SubmitButton>
                  </form>
                ) : (
                  <p className="bg-[#FAFAFB] px-3 py-2 text-[12px] text-[#8A8F98]">Bir nechta qator (paket, qo&apos;shimcha mehmon, tungi to&apos;lov, jarima) baza yangilangandan keyin ishlaydi.</p>
                )}
              </details>
            )}
            <div className="grid grid-cols-3 border-t border-[#ECEEF1] bg-[#FAFAFB] text-[12px]">
              <div className="px-3 py-1.5"><div className="text-[#8A8F98]">Jami</div><div className="font-semibold tabular-nums">{som(b.total)}</div></div>
              <div className="border-x border-[#ECEEF1] px-3 py-1.5"><div className="text-[#8A8F98]">To&apos;langan</div><div className="font-semibold tabular-nums text-[#15803D]">{som(b.paid)}</div></div>
              <div className="px-3 py-1.5"><div className="text-[#8A8F98]">Qoldiq</div><div className={cn("font-semibold tabular-nums", due > 0 && "text-[#E5484D]")}>{som(due)}</div></div>
            </div>
          </div>

          {subs.length > 0 && (
            <>
              <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">Abonementlar</h3>
              <div className="mb-4 rounded-lg border border-[#ECEEF1]">
                {subs.filter((x) => x.state === "active" || uses.some((u) => u.subscription_id === x.id)).map((x) => {
                  const use = uses.find((u) => u.subscription_id === x.id);
                  return (
                    <div key={x.id} className="flex items-center gap-2 border-b border-[#ECEEF1] px-3 py-1.5 text-[13px] last:border-b-0">
                      <span className="min-w-0 flex-1 truncate">{x.title}</span>
                      <span className="text-[12px] tabular-nums text-[#5B616B]">{x.sessions_left}/{x.sessions_total} qoldi{x.expires_on ? ` · ${x.expires_on.split("-").reverse().join(".")} gacha` : ""}</span>
                      {canEdit && (use ? (
                        <form action={returnSession}><input type="hidden" name="use" value={use.id} /><input type="hidden" name="back" value={back} />
                          <button className={cn(btnCls.small, "border-[#16A34A] bg-[#E9F8EF] text-[#15803D]")} title="Seansni qaytarish">✓ Yechildi</button></form>
                      ) : !["cancelled", "no_show"].includes(b.state) && (
                        <form action={takeSession}><input type="hidden" name="sub" value={x.id} /><input type="hidden" name="booking" value={b.id} /><input type="hidden" name="back" value={back} />
                          <button className={btnCls.small}>Seans yechish</button></form>
                      ))}
                    </div>
                  );
                })}
                {subs.every((x) => x.state !== "active" && !uses.some((u) => u.subscription_id === x.id)) && <p className="px-3 py-2 text-[12px] text-[#8A8F98]">Faol abonement yo&apos;q.</p>}
              </div>
            </>
          )}

          {seesMoney && (
            <>
              <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">To&apos;lovlar</h3>
              <div className="mb-4 rounded-lg border border-[#ECEEF1]">
                {payments.length === 0 && <p className="px-3 py-2 text-[12px] text-[#A3A8B0]">Hali to&apos;lov yo&apos;q</p>}
                {payments.map((p) => (
                  <div key={p.id} className="flex items-center gap-2 border-b border-[#ECEEF1] px-3 py-1.5 text-[12px] last:border-b-0">
                    <span className="tabular-nums text-[#8A8F98]">{dayTime(p.created_at)}</span>
                    <Badge tone="gray">{METHOD[p.method] ?? p.method}</Badge>
                    {p.note && <span className="truncate text-[#5B616B]">{p.note}</span>}
                    <span className={cn("ml-auto tabular-nums", p.is_refund && "text-[#E5484D]")}>{p.is_refund ? "−" : ""}{som(p.amount)}</span>
                  </div>
                ))}
                {can(me, "cash", "create") && b.branch_id && due > 0 && !["cancelled", "no_show"].includes(b.state) && (
                  <form action={takePayment} className="flex flex-wrap items-end gap-1.5 border-t border-[#ECEEF1] bg-[#FAFAFB] px-3 py-2">
                    <input type="hidden" name="branch" value={b.branch_id} /><input type="hidden" name="booking" value={b.id} />
                    <input type="hidden" name="back" value={back} />
                    <Field label="Summa" className="w-32"><input name="amount" inputMode="numeric" required defaultValue={String(due)} className={inputCls} /></Field>
                    <Field label="Turi" className="w-32">
                      <select name="method" className={inputCls}>{Object.entries(METHOD).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                    </Field>
                    <SubmitButton className="h-8">To&apos;lov qabul qilish</SubmitButton>
                  </form>
                )}
              </div>
            </>
          )}

          <details>
            <summary className="mb-1.5 cursor-pointer list-none text-[12px] font-medium text-[#8A8F98] hover:text-[#0F1115] [&::-webkit-details-marker]:hidden">
              O&apos;zgarishlar tarixi · {(events ?? []).length}
            </summary>
            <div className="rounded-lg border border-[#ECEEF1]">
              {((events ?? []) as { id: string; kind: string; status: string | null; body: string | null; author: string | null; source: string | null; created_at: string }[]).map((e) => (
                <div key={e.id} className="flex gap-2 border-b border-[#ECEEF1] px-3 py-1.5 text-[12px] last:border-b-0">
                  <span className="shrink-0 tabular-nums text-[#8A8F98]">{dayTime(e.created_at)}</span>
                  <span className="min-w-0 flex-1">{e.status ? (STATE[e.status]?.label ?? e.status) : e.kind}{e.body ? ` · ${e.body}` : ""}</span>
                  <span className="shrink-0 text-[#8A8F98]">{e.author ?? e.source ?? ""}</span>
                </div>
              ))}
              {(events ?? []).length === 0 && <p className="px-3 py-2 text-[12px] text-[#A3A8B0]">Yozuv yo&apos;q</p>}
            </div>
          </details>
        </div>

        {/* client card */}
        <div className="bg-[#FAFAFB] p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#DCE9FE] text-[12px] font-semibold text-[#2E7CF6]">{initials(c?.full_name || b.name)}</span>
            <div className="min-w-0">
              <div className="truncate text-[14px] font-semibold">{c?.full_name || b.name}</div>
              {digits && <a href={`tel:+${digits}`} className="text-[12px] tabular-nums text-[#5B616B] hover:text-[#2E7CF6]">+{digits}</a>}
            </div>
          </div>
          {!digits && <p className="mt-2 text-[12px] text-[#8A8F98]">Bo&apos;sh bron: mijoz hali biriktirilmagan. Telefonni &quot;O&apos;zgartirish&quot; bo&apos;limida kiriting.</p>}
          {digits && isNewClient && <div className="mt-2"><Badge tone="blue">Yangi mijoz</Badge></div>}
          {digits && <div className="mt-3 grid grid-cols-3 gap-1.5">
            <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className={cn(btnCls.small, "w-full")}>WhatsApp</a>
            <a href={`https://t.me/+${digits}`} target="_blank" rel="noreferrer" className={cn(btnCls.small, "w-full")}>Telegram</a>
            <a href={`tel:+${digits}`} className={cn(btnCls.small, "w-full")}>Qo&apos;ng&apos;iroq</a>
          </div>}

          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-[12px]">
            <div><div className="text-[#8A8F98]">Oxirgi tashrif</div><div className="tabular-nums">{st.last ? dayTime(st.last) : "—"}</div></div>
            <div><div className="text-[#8A8F98]">Tashriflar</div><div className="tabular-nums">{st.visits}</div></div>
            <div><div className="text-[#8A8F98]">Sotilgan</div><div className="tabular-nums">{som(st.sold)}</div></div>
            {st.paid !== null && <div><div className="text-[#8A8F98]">To&apos;langan</div><div className="tabular-nums">{som(st.paid)}</div></div>}
            {st.noShows > 0 && <div><div className="text-[#8A8F98]">Kelmagan</div><div className="tabular-nums text-[#E5484D]">{st.noShows}</div></div>}
            {st.upcoming > 0 && <div><div className="text-[#8A8F98]">Kelajakdagi</div><div className="tabular-nums">{st.upcoming}</div></div>}
          </div>

          {c && (
            can(me, "clients", "update") ? (
              <form action={updateClient} className="mt-4 flex flex-col gap-1.5">
                <input type="hidden" name="id" value={c.id} /><input type="hidden" name="back" value={back} />
                <Field label="Mijoz haqida izoh"><textarea name="notes" rows={3} defaultValue={c.notes ?? ""} className={cn(inputCls, "h-auto py-1.5")} /></Field>
                <SubmitButton variant="ghost" className="h-7 text-[12px]">Izohni saqlash</SubmitButton>
              </form>
            ) : c.notes ? <p className="mt-4 whitespace-pre-wrap text-[12px] text-[#5B616B]">{c.notes}</p> : null
          )}
          {c && can(me, "clients", "read") && (
            <Link href={`/app/mijozlar?c=${c.id}`} className={cn(btnCls.small, "mt-3 w-full")}><Icon name="user" className="size-3.5" /> Mijoz kartasi va tashriflar</Link>
          )}
        </div>
      </div>
    </Panel>
  );
}

async function NewBookingPanel({ me, sp, branchId, close, view, day }: {
  me: OsMe; sp: Record<string, string | undefined>; branchId: string | null; close: string; view: View; day: string;
}) {
  const db = (await osDb())!;
  const br = sp.br && me.branches.some((b) => b.id === sp.br) ? sp.br : branchId;
  let roomQ = db.from("rooms").select("id, name, branch_id, kind").eq("active", true).order("order_index");
  if (br) roomQ = roomQ.eq("branch_id", br);
  let recentQ = db.from("bookings").select("name, phone, created_at").neq("phone", "").order("created_at", { ascending: false }).limit(400);
  if (br) recentQ = recentQ.eq("branch_id", br);
  const [{ data: roomData }, specs, staffRes, polRes, { data: recent }, catalog] = await Promise.all([
    roomQ,
    br ? db.rpc("os_specialists", { p_branch_id: br }) : Promise.resolve({ data: [] }),
    br ? db.rpc("os_branch_staff", { p_branch_id: br }) : Promise.resolve({ data: null, error: null }),
    br ? db.from("branches").select("payment_policy").eq("id", br).maybeSingle() : db.from("branches").select("payment_policy").limit(1).maybeSingle(),
    recentQ,
    loadProducts(db),
  ]);
  const ready = !polRes.error;   // database update 07 applied
  const policy = (br && polRes.data ? (polRes.data as { payment_policy: NbPolicy }).payment_policy : null) ?? null;
  const meRow = { id: me.id, full_name: me.full_name || "Men" };
  const staffList = ((staffRes.data ?? []) as { id: string; full_name: string }[]);
  const staff = staffList.some((x) => x.id === me.id) ? staffList : [meRow, ...staffList];
  // Recent clients, newest first, one row per phone.
  const seen = new Set<string>();
  const clients: NbClient[] = [];
  for (const r of (recent ?? []) as { name: string; phone: string }[]) {
    const ph = phoneDigits(r.phone);
    if (!ph || seen.has(ph)) continue;
    seen.add(ph);
    clients.push({ name: r.name, phone: ph });
  }
  const packages: NbPackage[] = catalog.groups.flatMap((g) => g.items);
  const date = sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) ? sp.d : day;
  const time = sp.t && /^\d{1,2}:\d{2}$/.test(sp.t) ? sp.t.padStart(5, "0") : "12:00";

  return (
    <Panel close={close} xl>
      <NewBookingForm
        close={close} view={view} lead={sp.lead ?? ""}
        branches={me.branches.map((b) => ({ id: b.id, name: b.name }))} branchId={br}
        rooms={(roomData ?? []) as Room[]} room={sp.room ?? ""} date={date} time={time} minutes={Number(sp.min) > 0 ? Number(sp.min) : 0}
        staff={staff} meId={me.id} specialists={(specs.data ?? []) as { id: string; full_name: string }[]}
        packages={packages} clients={clients} policy={policy} ready={ready} canSetup={can(me, "settings", "update")}
        tel={sp.tel ?? ""} name={sp.ism ?? ""} source={sp.lead ? "instagram" : "call"}
      />
    </Panel>
  );
}

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!can(me, "bookings", "read")) notFound();
  const sp = await searchParams;
  const today = todayTashkent();
  const day = sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) ? sp.d : today;
  const view: View = sp.v === "week" || sp.v === "list" ? sp.v : "day";
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);
  const branches = branchId ? me!.branches.filter((b) => b.id === branchId) : me!.branches;
  const canCreate = can(me, "bookings", "create");

  const from = view === "week" ? mondayOf(day) : day;
  const to = shiftDay(from, view === "week" ? 7 : 1);
  let bq = db.from("bookings").select(B_COLS).gte("starts_at", `${from}T00:00:00+05:00`).lt("starts_at", `${to}T00:00:00+05:00`).order("starts_at");
  let rq = db.from("bookings").select("id", { count: "exact", head: true }).eq("state", "requested");
  let roomQ = db.from("rooms").select("id, name, branch_id, kind").eq("active", true).order("order_index");
  if (branchId) { bq = bq.eq("branch_id", branchId); rq = rq.eq("branch_id", branchId); roomQ = roomQ.eq("branch_id", branchId); }
  // Phone list: the 7 days from the picked day, as cards (desktop never shows it).
  const mGrid = sp.m === "grid";
  const aTo = shiftDay(day, 7);
  let aq = db.from("bookings").select(B_COLS).gte("starts_at", `${day}T00:00:00+05:00`).lt("starts_at", `${aTo}T00:00:00+05:00`).order("starts_at").limit(400);
  if (branchId) aq = aq.eq("branch_id", branchId);
  const [{ data: bData }, { count: requests }, { data: roomData }, aRes] = await Promise.all([bq, rq, roomQ, mGrid ? Promise.resolve({ data: [], error: null }) : aq]);
  const bookings = (bData ?? []) as Booking[];
  const rooms = (roomData ?? []) as Room[];
  const stats = await clientStats(db, [...new Set(bookings.map((b) => b.client_id).filter((x): x is string => !!x))], false);

  const base = `/app/bronlar?d=${day}&v=${view}${mGrid ? "&m=grid" : ""}`;
  const href = (extra: Record<string, string>) => `/app/bronlar?${new URLSearchParams({ d: day, v: view, ...(mGrid ? { m: "grid" } : {}), ...extra })}`;

  const agendaAll = (aRes.data ?? []) as Booking[];
  const aStaffIds = [...new Set(agendaAll.flatMap((b) => b.booking_resources.map((r) => r.staff_id).filter((x): x is string => !!x)))];
  const aStaff = aStaffIds.length ? await db.from("staff").select("id, full_name").in("id", aStaffIds) : { data: [] };
  const staffMap = new Map(((aStaff.data ?? []) as { id: string; full_name: string }[]).map((x) => [x.id, x.full_name]));
  const roomMap = new Map(((roomData ?? []) as Room[]).map((r) => [r.id, r.name]));
  const aClash = overlaps(agendaAll);
  const CHIPS: [string, string, string[]][] = [["", "Hammasi", []], ["requested", "So'rovlar", ["requested"]], ["confirmed", "Tasdiqlangan", ["confirmed"]],
    ["arrived", "Keldi", ["arrived", "in_progress"]], ["completed", "Yakunlangan", ["completed"]], ["clash", "Ustma-ust", []], ["cancelled", "Bekor", ["cancelled", "no_show"]]];
  const chip = CHIPS.find((c) => c[0] === (sp.st ?? "")) ?? CHIPS[0];
  const qq = (sp.q ?? "").trim().toLowerCase();
  const qDigits = qq.replace(/\D/g, "");
  const agenda = agendaAll.filter((b) => (chip[0] === "" ? !["cancelled", "no_show"].includes(b.state) : chip[0] === "clash" ? aClash.has(b.id) : chip[2].includes(b.state))
    && (!qq || b.name.toLowerCase().includes(qq) || (qDigits.length >= 3 && b.phone.replace(/\D/g, "").includes(qDigits))));
  const aDays = [...new Set(agenda.map((b) => tashkentDay(b.starts_at!)))];
  const ahref = (extra: Record<string, string>) => `/app/bronlar?${new URLSearchParams({ d: day, ...(sp.st ? { st: sp.st } : {}), ...(sp.q ? { q: sp.q } : {}), ...extra })}`;
  const count = (c: (typeof CHIPS)[number]) => c[0] === "" ? agendaAll.filter((b) => !["cancelled", "no_show"].includes(b.state)).length : c[0] === "clash" ? aClash.size : agendaAll.filter((b) => c[2].includes(b.state)).length;
  const roomOf = (b: Booking) => b.booking_resources.find((r) => r.active && r.room_id)?.room_id ?? null;
  const roomName = (id: string | null) => rooms.find((r) => r.id === id)?.name;
  const branchIdx = (id: string | null) => me!.branches.findIndex((b) => b.id === id);

  // Columns: rooms of each branch in view (day), or the seven days (week).
  let columns: GridColumn[] = [];
  if (view === "day") {
    for (const br of branches) {
      const list = rooms.filter((r) => r.branch_id === br.id);
      const dot = branches.length > 1 ? BRANCH_BG[branchIdx(br.id) % BRANCH_BG.length] : undefined;
      for (const r of list) columns.push({ key: r.id, label: r.name, sub: branches.length > 1 ? br.name : undefined, date: day, roomId: r.id, branchId: br.id, dot });
      const noRoom = bookings.some((b) => b.branch_id === br.id && !roomOf(b));
      if (list.length === 0 || noRoom) columns.push({ key: `none-${br.id}`, label: list.length ? "Xonasiz" : br.name, sub: list.length ? (branches.length > 1 ? br.name : undefined) : "xonalar qo'shilmagan", date: day, branchId: br.id, dot });
    }
    if (!branchId && bookings.some((b) => !b.branch_id)) columns.push({ key: "none-x", label: "Filialsiz", date: day });
  } else if (view === "week") {
    columns = Array.from({ length: 7 }, (_, i) => {
      const d = shiftDay(from, i);
      return { key: d, label: `${WD_SHORT[i]}, ${shortDay(d)}`, date: d, branchId: branchId ?? undefined, dot: d === today ? "bg-[#2E7CF6]" : undefined };
    });
  }
  // A booking that holds several zones shows in each of their columns.
  const roomsOf = (b: Booking) => b.booking_resources.filter((r) => r.room_id && (r.active || ["cancelled", "no_show"].includes(b.state))).map((r) => r.room_id as string);
  const blocks: GridBlock[] = bookings.filter((b) => b.starts_at).flatMap((b) => {
    const all = roomsOf(b);
    return (view === "day" && all.length > 1 ? all : [null]).map((only) => ({ b, only }));
  }).map(({ b, only }) => {
    const start = tashkentMinutes(b.starts_at!);
    const len = b.ends_at ? Math.max(30, Math.round((new Date(b.ends_at).getTime() - new Date(b.starts_at!).getTime()) / 60000)) : 60;
    const room = only ?? roomOf(b);
    const s = b.client_id ? stats.get(b.client_id) : undefined;
    return {
      id: only ? `${b.id}:${only}` : b.id,
      col: view === "week" ? tashkentDay(b.starts_at!) : room ?? (b.branch_id ? `none-${b.branch_id}` : "none-x"),
      start, end: Math.min(24 * 60, start + len),
      time: `${hhmm(b.starts_at)}–${hhmm(b.ends_at)}`,
      name: b.name, phone: phoneDigits(b.phone) ? `+${phoneDigits(b.phone)}` : "",
      lines: [b.service, b.guests > 1 ? `${b.guests} kishi` : null, b.total ? som(b.total) : null].filter((x): x is string => !!x),
      tone: STATE[b.state]?.block ?? STATE.cancelled.block,
      isNew: !s || s.visits + s.upcoming <= 1,
      off: b.state === "cancelled" || b.state === "no_show",
      href: href({ b: b.id }),
      room: view === "week" ? roomName(room) : undefined,
    };
  });
  const nowMin = tashkentMinutes(new Date().toISOString());
  const title = view === "week" ? `${shortDay(from)} – ${shortDay(shiftDay(from, 6))}` : dayLabel(day);
  const step = view === "week" ? 7 : 1;
  const active = bookings.filter((b) => !["cancelled", "no_show"].includes(b.state));

  return (
    <>
      {!mGrid && (
        <div className="md:hidden">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[30px] font-semibold tracking-[-0.02em]">Bronlar</h1>
            <span className="text-[14px] text-[#8A8F98]">{agenda.length} ta</span>
          </div>
          <form className="mt-3 flex h-12 items-center gap-2.5 rounded-full bg-white px-4 ring-1 ring-[#ECEDF1]">
            <input type="hidden" name="d" value={day} />{sp.st && <input type="hidden" name="st" value={sp.st} />}
            <Search className="size-[18px] shrink-0 text-[#8A8F98]" />
            <input name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Ism yoki telefon bo'yicha qidirish" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#A3A8B0]" />
          </form>
          <div className="mt-3 flex items-center gap-2">
            <Link href={ahref({ d: shiftDay(day, -7) })} className="grid size-9 place-items-center rounded-full bg-white ring-1 ring-[#E6E8EC]" aria-label="Oldingi hafta"><ChevronLeft className="size-4" /></Link>
            <div className="min-w-0 flex-1 text-center text-[13px] text-[#5B616B]">{dayShort(day)} – {dayShort(shiftDay(day, 6))}{day !== today && <> · <Link href={ahref({ d: today })} className="text-[#2E7CF6]">Bugun</Link></>}</div>
            <Link href={ahref({ d: shiftDay(day, 7) })} className="grid size-9 place-items-center rounded-full bg-white ring-1 ring-[#E6E8EC]" aria-label="Keyingi hafta"><ChevronRight className="size-4" /></Link>
          </div>
          <nav className="-mx-4 mt-3 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] after:block after:w-1 after:shrink-0 after:content-['']">
            <Link href={`/app/bronlar?d=${day}&v=day&m=grid`} className="flex shrink-0 items-center gap-1 rounded-full bg-white px-3.5 py-2 text-[13px] ring-1 ring-[#E6E8EC]"><Icon name="grid" className="size-3.5" /> Timeline</Link>
            <span className="mx-0.5 h-5 w-px shrink-0 bg-[#DADDE3]" />
            {CHIPS.map((c) => {
              const n = count(c);
              if (c[0] && n === 0 && chip[0] !== c[0]) return null;
              const on = chip[0] === c[0];
              return (
                <Link key={c[0] || "all"} href={`/app/bronlar?${new URLSearchParams({ d: day, ...(c[0] ? { st: c[0] } : {}), ...(sp.q ? { q: sp.q } : {}) })}`}
                  className={cn("shrink-0 rounded-full px-4 py-2 text-[13px]", on ? "bg-[#2E7CF6] text-white" : "bg-[#EBECF0] text-[#3B4049]", c[0] === "clash" && !on && "text-[#C2333A]")}>
                  {c[1]}{n > 0 && <span className={cn("ml-1", on ? "text-white/70" : "text-[#8A8F98]")}>{n}</span>}
                </Link>
              );
            })}
          </nav>
          <div className="mt-3 flex flex-col gap-2.5">
            {agenda.length === 0 && <div className="rounded-2xl bg-white px-4 py-8 text-center text-[13px] text-[#8A8F98] ring-1 ring-[#EDEEF2]">Bu kunlarda {chip[0] ? "bunday " : ""}bron yo&apos;q</div>}
            {aDays.map((d) => (
              <div key={d}>
                <div className="mb-1.5 mt-1 px-1 text-[12px] font-medium uppercase tracking-wide text-[#8A8F98]">{d === today ? "Bugun" : d === shiftDay(today, 1) ? "Ertaga" : dayLabel(d)}</div>
                <div className="flex flex-col gap-2.5">
                  {agenda.filter((b) => tashkentDay(b.starts_at!) === d).map((b) => {
                    const st = +new Date(b.starts_at!), en = b.ends_at ? +new Date(b.ends_at) : st + 3600e3;
                    return <AgendaCard key={b.id} b={b} href={ahref({ b: b.id })} rooms={roomMap} staff={staffMap} clash={aClash.has(b.id)} now={st <= Date.now() && Date.now() < en} />;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {mGrid && (
        <div className="-mt-1 mb-3 flex gap-1.5 md:hidden">
          <Link href={`/app/bronlar?d=${day}`} className="flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] ring-1 ring-[#E6E8EC]"><Icon name="list" className="size-3.5" /> Ro&apos;yxat</Link>
          <span className="flex items-center gap-1 rounded-full bg-[#111318] px-3 py-1.5 text-[13px] text-white"><Icon name="grid" className="size-3.5" /> Timeline</span>
        </div>
      )}
      <div className={cn(!mGrid && "max-md:hidden")}>
      {/* toolbar */}
      <div className="-mx-4 -mt-4 mb-3 flex flex-wrap items-center gap-2 border-b border-[#ECEEF1] px-4 py-2 md:-mx-6 md:px-6">
        <Link href={href({ d: today })} className={btnCls.ghost}>Bugun</Link>
        <div className="flex">
          <Link href={href({ d: shiftDay(day, -step) })} className="grid h-8 w-8 place-items-center rounded-l-lg border border-[#E3E5E9] text-[#5B616B] hover:bg-[#F5F6F8]" aria-label="Oldingi"><ChevronLeft className="size-4" /></Link>
          <Link href={href({ d: shiftDay(day, step) })} className="-ml-px grid h-8 w-8 place-items-center rounded-r-lg border border-[#E3E5E9] text-[#5B616B] hover:bg-[#F5F6F8]" aria-label="Keyingi"><ChevronRight className="size-4" /></Link>
        </div>
        <h1 className="text-[16px] font-semibold first-letter:uppercase">{title}</h1>
        <span className="text-[12px] text-[#8A8F98]">{active.length} ta bron{day === today && view === "day" ? " bugun" : ""}</span>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {(requests ?? 0) > 0 && (
            <Link href={`/app/bronlar?d=${day}&v=list`} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#FDECEF] px-2.5 text-[12px] font-medium text-[#C2333A]">
              <Icon name="inbox" className="size-3.5" /> {requests} ta so&apos;rov
            </Link>
          )}
          <div className="flex rounded-lg border border-[#E3E5E9] p-0.5">
            {([["day", "Kun"], ["week", "Hafta"], ["list", "Ro'yxat"]] as const).map(([v, l]) => (
              <Link key={v} href={`/app/bronlar?d=${day}&v=${v}`} className={cn("rounded-md px-2.5 py-1 text-[12px]", view === v ? "bg-[#111318] text-white" : "text-[#5B616B] hover:text-[#0F1115]")}>{l}</Link>
            ))}
          </div>
          {canCreate && <Link href={href({ yangi: "1" })} className={btnCls.primary}><Plus className="size-4" /> Yangi bron</Link>}
        </div>
      </div>
      {sp.m && <Notice tone={/saqlandi|yangilandi|yozildi|yechildi|qaytarildi|qo'shildi|olib tashlandi|sotildi/.test(sp.m) ? "green" : "red"}>{sp.m}</Notice>}

      {view !== "list" && branches.filter((br) => !rooms.some((r) => r.branch_id === br.id)).map((br) => (
        <div key={br.id} className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#DCE9FE] bg-[#F3F8FF] px-3 py-2 text-[13px]">
          <Icon name="door" className="size-4 text-[#2E7CF6]" />
          <span><b>{br.name}</b>: zonalar hali qo&apos;shilmagan. Timeline zonalar bo&apos;yicha ustun bo&apos;ladi.</span>
          {can(me, "settings", "update") && (
            <form action={seedZones} className="ml-auto flex items-center gap-2">
              <input type="hidden" name="branch" value={br.id} /><input type="hidden" name="back" value={base} />
              <span className="text-[12px] text-[#5B616B]">VIP-1…VIP-4, King zone, Bali, Java, Sumba, Flores</span>
              <button className={btnCls.primary}>Standart zonalarni qo&apos;shish</button>
            </form>
          )}
          <Link href="/app/sozlamalar" className="text-[12px] text-[#2E7CF6] hover:underline">O&apos;zim qo&apos;shaman</Link>
        </div>
      ))}

      {view !== "list" ? (
        <div className="flex gap-4">
          <div className="hidden w-[188px] shrink-0 xl:block">
            <MiniMonth day={day} view={view} today={today} />
            <div className="mt-4 border-t border-[#ECEEF1] pt-3">
              <div className="mb-1.5 text-[11px] text-[#8A8F98]">Holatlar</div>
              {STEPS.concat("cancelled").map((s) => (
                <div key={s} className="flex items-center gap-2 py-0.5 text-[12px]">
                  <span className={cn("size-2.5 rounded-sm border", STATE[s].block)} />{STATE[s].label}
                  <span className="ml-auto tabular-nums text-[#8A8F98]">{bookings.filter((b) => (s === "cancelled" ? ["cancelled", "no_show"].includes(b.state) : b.state === s)).length}</span>
                </div>
              ))}
            </div>
            {canCreate && <p className="mt-4 text-[11px] leading-relaxed text-[#8A8F98]">Bo&apos;sh joyni bosing yoki sichqoncha bilan sudrang: o&apos;sha xona va vaqtga yangi bron ochiladi.</p>}
          </div>
          <div className="min-w-0 flex-1">
            <CalendarGrid columns={columns} blocks={blocks} createBase={canCreate ? base : null} today={today} nowMin={nowMin} colWidth={view === "week" ? 160 : 150} />
          </div>
        </div>
      ) : (
        LIST_GROUPS.map((g) => {
          const rows = bookings.filter((b) => g.states.includes(b.state));
          return (
            <StatusGroup key={g.title} title={g.title} icon={g.icon} tone={g.tone} count={rows.length} open={g.open && rows.length > 0} empty="Bu kunda bunday bron yo'q.">
              <DataTable mIcon="calendar" columns={[
                { label: "Vaqt", icon: "clock", m: "date" }, { label: "Mijoz", icon: "user", m: "title" }, { label: "Xizmat", icon: "sparkle", m: "sub" },
                { label: "Xona", icon: "door", m: "meta" }, { label: "Filial", icon: "building", m: "hide" }, { label: "Summa", icon: "coins", m: "amount" }, { label: "Holat", icon: "dot", m: "status" },
              ]}>
                {rows.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAFAFB]">
                    <Td className="tabular-nums"><Link href={href({ b: b.id })} className="hover:text-[#2E7CF6]">{hhmm(b.starts_at)}–{hhmm(b.ends_at)}</Link></Td>
                    <Td><Link href={href({ b: b.id })} className="font-medium hover:text-[#2E7CF6]">{b.name}</Link> {phoneDigits(b.phone) && <span className="text-[#8A8F98]">+{phoneDigits(b.phone)}</span>}</Td>
                    <Td muted>{b.service ?? "—"}{b.guests > 1 ? ` · ${b.guests} kishi` : ""}</Td>
                    <Td muted>{roomName(roomOf(b)) ?? "—"}</Td>
                    <Td muted>{me!.branches.find((x) => x.id === b.branch_id)?.name ?? "—"}</Td>
                    <Td className="tabular-nums">{b.total ? som(b.total) : "—"}</Td>
                    <Td><Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge></Td>
                  </tr>
                ))}
              </DataTable>
            </StatusGroup>
          );
        })
      )}

      </div>

      {sp.b && <BookingPanel me={me!} id={sp.b} close={mGrid ? base : ahref({})} back={mGrid ? href({ b: sp.b }) : ahref({ b: sp.b })} />}
      {!sp.b && sp.yangi === "1" && canCreate && <NewBookingPanel me={me!} sp={sp} branchId={branchId} close={base} view={view} day={day} />}
    </>
  );
}
