import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import {
  Badge, btnCls, Card, DataTable, dayTime, Empty, Field, hhmm, inputCls, Notice, PageHeader, som,
  StatusGroup, SubmitButton, Td, todayTashkent, TONE, type Tone,
} from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { createBooking, setBookingState } from "./actions";

export const metadata = { title: "Bronlar" };

const STATE: Record<string, { label: string; tone: Tone }> = {
  requested: { label: "So'rov", tone: "pink" },
  confirmed: { label: "Tasdiqlangan", tone: "blue" },
  arrived: { label: "Keldi", tone: "amber" },
  in_progress: { label: "Jarayonda", tone: "violet" },
  completed: { label: "Yakunlandi", tone: "green" },
  no_show: { label: "Kelmadi", tone: "gray" },
  cancelled: { label: "Bekor", tone: "gray" },
};
// The next step a desk usually takes from each state.
const NEXT: Record<string, { state: string; label: string }[]> = {
  requested: [{ state: "confirmed", label: "Tasdiqlash" }],
  confirmed: [{ state: "arrived", label: "Keldi" }, { state: "no_show", label: "Kelmadi" }],
  arrived: [{ state: "in_progress", label: "Boshlandi" }, { state: "completed", label: "Yakunlandi" }],
  in_progress: [{ state: "completed", label: "Yakunlandi" }],
};
const SOURCES: Record<string, string> = { call: "Qo'ng'iroq", instagram: "Instagram", telegram: "Telegram", walk_in: "O'zi keldi", site: "Sayt", other: "Boshqa" };

// Status groups of the list view, like "To Do / In Progress / Done" in the reference.
const GROUPS: { key: string; title: string; icon: IconName; tone: Tone; states: string[]; open: boolean }[] = [
  { key: "confirmed", title: "Tasdiqlangan", icon: "calendarCheck", tone: "blue", states: ["confirmed"], open: true },
  { key: "active", title: "Keldi / jarayonda", icon: "loader", tone: "amber", states: ["arrived", "in_progress"], open: true },
  { key: "done", title: "Yakunlangan", icon: "check", tone: "green", states: ["completed"], open: true },
  { key: "off", title: "Bekor / kelmadi", icon: "x", tone: "gray", states: ["cancelled", "no_show"], open: false },
];
const KANBAN: { state: string; title: string; icon: IconName; tone: Tone }[] = [
  { state: "requested", title: "So'rov", icon: "inbox", tone: "pink" },
  { state: "confirmed", title: "Tasdiqlangan", icon: "calendarCheck", tone: "blue" },
  { state: "arrived", title: "Keldi", icon: "door", tone: "amber" },
  { state: "in_progress", title: "Jarayonda", icon: "loader", tone: "violet" },
  { state: "completed", title: "Yakunlandi", icon: "check", tone: "green" },
];
type View = "list" | "kanban" | "calendar";

type Booking = {
  id: string; name: string; phone: string; service: string | null; starts_at: string | null; ends_at: string | null;
  state: string; guests: number; total: number; paid: number; branch_id: string | null; source: string | null; message: string | null;
  booking_resources: { room_id: string | null; staff_id: string | null; active: boolean }[];
};
type Room = { id: string; name: string; branch_id: string; kind: string };

function shiftDay(day: string, delta: number) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}
function dayLabel(day: string) {
  return new Intl.DateTimeFormat("uz-UZ", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T12:00:00Z`));
}

/** Hidden fields every state change carries, so the page comes back to the same day and view. */
function Keep({ id, state, day, view }: { id: string; state: string; day: string; view: View }) {
  return (
    <>
      <input type="hidden" name="id" value={id} /><input type="hidden" name="state" value={state} />
      <input type="hidden" name="d" value={day} /><input type="hidden" name="v" value={view} />
    </>
  );
}

export default async function BookingsPage({
  searchParams,
}: { searchParams: Promise<{ d?: string; m?: string; v?: string; yangi?: string; lead?: string; tel?: string; ism?: string }> }) {
  const me = await getMe();
  if (!can(me, "bookings", "read")) notFound();
  const sp = await searchParams;
  const day = sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) ? sp.d : todayTashkent();
  const view: View = sp.v === "kanban" || sp.v === "calendar" ? sp.v : "list";
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);

  const t0 = `${day}T00:00:00+05:00`;
  const t1 = `${shiftDay(day, 1)}T00:00:00+05:00`;
  let bq = db.from("bookings")
    .select("id, name, phone, service, starts_at, ends_at, state, guests, total, paid, branch_id, source, message, booking_resources(room_id, staff_id, active)")
    .gte("starts_at", t0).lt("starts_at", t1).order("starts_at");
  let rq = db.from("bookings").select("id, name, phone, service, starts_at, state, branch_id, message, created_at")
    .eq("state", "requested").order("created_at", { ascending: false }).limit(30);
  let roomQ = db.from("rooms").select("id, name, branch_id, kind").eq("active", true).order("order_index");
  if (branchId) { bq = bq.eq("branch_id", branchId); rq = rq.eq("branch_id", branchId); roomQ = roomQ.eq("branch_id", branchId); }

  const [{ data: bData }, { data: reqData }, { data: roomData }, { data: svcData }, { data: pkgData }, specs] = await Promise.all([
    bq, rq, roomQ,
    db.from("services").select("id, name_uz, name_ru, price").eq("active", true).order("order_index"),
    db.from("packages").select("id, name_uz, name_ru, price").eq("active", true).order("order_index"),
    branchId ? db.rpc("os_specialists", { p_branch_id: branchId }) : Promise.resolve({ data: [] }),
  ]);
  const bookings = (bData ?? []) as Booking[];
  const requests = (reqData ?? []) as (Booking & { created_at: string })[];
  const rooms = (roomData ?? []) as Room[];
  const specialists = (specs.data ?? []) as { id: string; full_name: string }[];
  const services = [
    ...((svcData ?? []) as { id: string; name_uz: string | null; name_ru: string; price: number | null }[]).map((s) => ({ v: `s:${s.id}`, l: s.name_uz || s.name_ru, p: s.price })),
    ...((pkgData ?? []) as { id: string; name_uz: string | null; name_ru: string; price: number | null }[]).map((s) => ({ v: `p:${s.id}`, l: s.name_uz || s.name_ru, p: s.price })),
  ];
  const roomName = (id: string | null) => rooms.find((r) => r.id === id)?.name;
  const specName = (id: string | null) => specialists.find((s) => s.id === id)?.full_name;
  const branchName = (id: string | null) => me!.branches.find((b) => b.id === id)?.name ?? "—";
  const canCreate = can(me, "bookings", "create");
  const canEdit = can(me, "bookings", "update");
  const canPay = can(me, "cash", "create");
  const showForm = canCreate && sp.yangi === "1";
  const resources = (b: Booking) =>
    b.booking_resources.filter((r) => r.active).map((r) => roomName(r.room_id) ?? specName(r.staff_id)).filter(Boolean).join(", ");
  const due = (b: Booking) => Math.max(0, (b.total ?? 0) - (b.paid ?? 0));
  const href = (extra: Record<string, string>) => `/app/bronlar?${new URLSearchParams({ d: day, v: view, ...extra })}`;

  const tabs = ([
    { v: "list", label: "Ro'yxat", icon: "list" },
    { v: "kanban", label: "Kanban", icon: "kanban" },
    { v: "calendar", label: "Kalendar", icon: "grid" },
  ] as const).map((t) => ({ href: `/app/bronlar?${new URLSearchParams({ d: day, v: t.v })}`, label: t.label, icon: t.icon as IconName, active: view === t.v }));

  /** Buttons that move a booking on, take payment or cancel it. */
  const Actions = ({ b, compact }: { b: Booking; compact?: boolean }) => {
    if (!canEdit) return null;
    const left = due(b);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {(NEXT[b.state] ?? []).map((n) => (
          <form key={n.state} action={setBookingState}>
            <Keep id={b.id} state={n.state} day={day} view={view} />
            <button className={cn(btnCls.small, n.state === "confirmed" && "border-[#2E7CF6] bg-[#2E7CF6] text-white hover:bg-[#1F6CE5]")}>{n.label}</button>
          </form>
        ))}
        {canPay && left > 0 && !["cancelled", "no_show", "requested"].includes(b.state) && (
          <Link href={`/app/kassa?bron=${b.id}`} className={cn(btnCls.small, "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D] hover:bg-[#D3F1DE]")}>
            <Icon name="cash" className="size-3.5" /> To&apos;lov
          </Link>
        )}
        {!["cancelled", "no_show", "completed"].includes(b.state) && (
          <details className={cn("group/c", compact ? "w-full" : "")}>
            <summary className={cn(btnCls.small, "cursor-pointer list-none text-[#C2333A] [&::-webkit-details-marker]:hidden")}>Bekor</summary>
            <form action={setBookingState} className="mt-2 flex w-full min-w-[220px] flex-col gap-2">
              <Keep id={b.id} state="cancelled" day={day} view={view} />
              <input name="note" required placeholder="Bekor qilish sababi" className={inputCls} />
              <SubmitButton variant="danger" className="h-9 text-[14px]">Bekor qilish</SubmitButton>
            </form>
          </details>
        )}
      </div>
    );
  };

  // Day grid: rooms as columns, 10:00–24:00 as rows (one branch only).
  const START_H = 10, END_H = 24, PX = 1.1;
  const minuteOf = (iso: string) => {
    const [h, m] = hhmm(iso).split(":").map(Number);
    return (h < START_H ? h + 24 : h) * 60 + m - START_H * 60;
  };
  const dayRequested = bookings.filter((b) => b.state === "requested").length;

  return (
    <>
      <PageHeader title="Bronlar" icon="calendar" tone="blue" tabs={tabs}
        sub={`${dayLabel(day)} · ${bookings.length} ta bron${requests.length ? ` · ${requests.length} ta so'rov kutmoqda` : ""}`}>
        <div className="flex items-center rounded-xl border border-[#E3E5E9] bg-white">
          <Link href={href({ d: shiftDay(day, -1) })} className="grid h-10 w-10 place-items-center text-[#5B616B] hover:text-[#0F1115]" aria-label="Oldingi kun"><ChevronLeft className="size-4" /></Link>
          <Link href={href({ d: todayTashkent() })} className="h-10 border-x border-[#E3E5E9] px-3 text-[14px] leading-10 hover:bg-[#F5F6F8]">Bugun</Link>
          <Link href={href({ d: shiftDay(day, 1) })} className="grid h-10 w-10 place-items-center text-[#5B616B] hover:text-[#0F1115]" aria-label="Keyingi kun"><ChevronRight className="size-4" /></Link>
        </div>
        {canCreate && <Link href={href({ yangi: "1" })} className={btnCls.primary}><Plus className="size-4" /> Yangi bron</Link>}
      </PageHeader>
      {sp.m && <Notice tone={sp.m.includes("saqlandi") || sp.m.includes("yangilandi") ? "green" : "red"}>{sp.m}</Notice>}

      {showForm && (
        <Card className="mb-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold"><Icon name="plus" className="size-[18px] text-[#2E7CF6]" /> Yangi bron</h2>
            <Link href={href({})} className="text-[14px] text-[#5B616B] hover:text-[#0F1115]">Yopish</Link>
          </div>
          <form action={createBooking} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input type="hidden" name="lead" value={sp.lead ?? ""} />
            <Field label="Telefon"><input name="phone" required inputMode="tel" defaultValue={sp.tel ? `+${sp.tel.replace(/^\+/, "")}` : ""} placeholder="+998" className={inputCls} /></Field>
            <Field label="Mijoz ismi"><input name="name" defaultValue={sp.ism ?? ""} className={inputCls} /></Field>
            <Field label="Sana"><input name="date" type="date" required defaultValue={day} className={inputCls} /></Field>
            <Field label="Vaqt"><input name="time" type="time" required step={900} defaultValue="12:00" className={inputCls} /></Field>
            {branchId ? (
              <input type="hidden" name="branch" value={branchId} />
            ) : (
              <Field label="Filial">
                <select name="branch" required className={inputCls}>
                  <option value="">Tanlang</option>
                  {me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </Field>
            )}
            <Field label="Xizmat yoki paket" className="lg:col-span-2">
              <select name="service" className={inputCls}>
                <option value="">—</option>
                {services.map((s) => <option key={s.v} value={s.v}>{s.l}{s.p ? ` · ${som(s.p)}` : ""}</option>)}
              </select>
            </Field>
            <Field label="Izoh uchun xizmat nomi"><input name="service_label" placeholder="masalan, Signature + massaj" className={inputCls} /></Field>
            <Field label="Davomiyligi">
              <select name="minutes" defaultValue="90" className={inputCls}>
                {[30, 45, 60, 90, 120, 150, 180, 240].map((n) => <option key={n} value={n}>{n} daqiqa</option>)}
              </select>
            </Field>
            <Field label="Xona">
              <select name="room" className={inputCls}>
                <option value="">Xonasiz</option>
                {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}{branchId ? "" : ` · ${branchName(r.branch_id)}`}</option>)}
              </select>
            </Field>
            <Field label="Mehmonlar"><input name="guests" type="number" min={1} max={20} defaultValue={1} className={inputCls} /></Field>
            <Field label="Summa (so'm)"><input name="total" inputMode="numeric" placeholder="0" className={inputCls} /></Field>
            <Field label="Manba">
              <select name="source" defaultValue={sp.lead ? "instagram" : "call"} className={inputCls}>
                {Object.entries(SOURCES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            {specialists.length > 0 && (
              <fieldset className="sm:col-span-2 lg:col-span-4">
                <legend className="mb-1.5 text-[14px] text-[#5B616B]">Mutaxassis(lar)</legend>
                <div className="flex flex-wrap gap-2">
                  {specialists.map((s) => (
                    <label key={s.id} className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#E3E5E9] px-3 py-2 text-[14px] has-[:checked]:border-[#2E7CF6] has-[:checked]:bg-[#F3F8FF]">
                      <input type="checkbox" name="staff" value={s.id} className="accent-[#2E7CF6]" /> {s.full_name}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <Field label="Izoh" className="sm:col-span-2 lg:col-span-3"><input name="message" className={inputCls} /></Field>
            <div className="flex items-end"><SubmitButton className="w-full">Saqlash</SubmitButton></div>
          </form>
          <p className="mt-3 text-[13px] text-[#8A8F98]">Xona va mutaxassis band bo&apos;lsa, tizim saqlamaydi. Har brondan keyin 15 daqiqa tozalash vaqti qo&apos;shiladi.</p>
        </Card>
      )}

      {view === "list" && (
        <>
          <StatusGroup title="So'rovlar" icon="inbox" tone="pink" count={requests.length} empty="Hamma so'rovlar ko'rib chiqilgan.">
            <DataTable columns={[
              { label: "Mijoz", icon: "user" }, { label: "Qachonga", icon: "calendar" }, { label: "Xizmat", icon: "sparkle" },
              { label: "Filial", icon: "building" }, { label: "Telefon", icon: "phone" }, { label: "", className: "w-[1%]" },
            ]}>
              {requests.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAFAFB]">
                  <Td className="font-medium">{r.name}</Td>
                  <Td muted>{r.starts_at ? dayTime(r.starts_at) : "vaqt yo'q"}</Td>
                  <Td muted>{r.service ?? "—"}</Td>
                  <Td muted>{branchName(r.branch_id)}</Td>
                  <Td muted><a href={`tel:+${r.phone.replace(/\D/g, "")}`} className="hover:text-[#2E7CF6]">{r.phone}</a></Td>
                  <Td wrap>
                    <div className="flex gap-1.5">
                      {canEdit && (
                        <form action={setBookingState}>
                          <Keep id={r.id} state="confirmed" day={day} view={view} />
                          <button className={cn(btnCls.small, "border-[#2E7CF6] bg-[#2E7CF6] text-white hover:bg-[#1F6CE5]")}>Tasdiqlash</button>
                        </form>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </DataTable>
          </StatusGroup>

          {GROUPS.map((g) => {
            const rows = bookings.filter((b) => g.states.includes(b.state));
            return (
              <StatusGroup key={g.key} title={g.title} icon={g.icon} tone={g.tone} count={rows.length} open={g.open && rows.length > 0}
                empty="Bu kunda bunday bron yo'q.">
                <DataTable columns={[
                  { label: "Vaqt", icon: "clock" }, { label: "Mijoz", icon: "user" }, { label: "Xizmat", icon: "sparkle" },
                  { label: "Xona / mutaxassis", icon: "door" }, { label: "Summa", icon: "coins" }, { label: "Holat", icon: "dot" },
                  ...(canEdit ? [{ label: "", className: "w-[1%]" }] : []),
                ]}>
                  {rows.map((b) => {
                    const left = due(b);
                    return (
                      <tr key={b.id} className="hover:bg-[#FAFAFB]">
                        <Td className="tabular-nums">{hhmm(b.starts_at)}–{hhmm(b.ends_at)}</Td>
                        <Td>
                          <div className="font-medium">{b.name}</div>
                          <div className="text-[13px] text-[#8A8F98]">{b.phone}{!branchId ? ` · ${branchName(b.branch_id)}` : ""}</div>
                        </Td>
                        <Td muted>{[b.service, b.guests > 1 ? `${b.guests} kishi` : null].filter(Boolean).join(" · ") || "—"}</Td>
                        <Td muted>{resources(b) || "—"}</Td>
                        <Td className="tabular-nums">
                          {b.total > 0 ? som(b.total) : "—"}
                          {left > 0 && b.total > 0 && <div className="text-[13px] text-[#E5484D]">qoldiq {som(left)}</div>}
                        </Td>
                        <Td><Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge></Td>
                        {canEdit && <Td wrap><Actions b={b} /></Td>}
                      </tr>
                    );
                  })}
                </DataTable>
              </StatusGroup>
            );
          })}
          {dayRequested > 0 && <p className="text-[13px] text-[#8A8F98]">Bu kundagi {dayRequested} ta so&apos;rov &quot;So&apos;rovlar&quot; guruhida.</p>}
        </>
      )}

      {view === "kanban" && (
        <div className="-mx-5 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8">
          <div className="flex min-w-max gap-3">
            {KANBAN.map((col) => {
              const items = bookings.filter((b) => b.state === col.state);
              return (
                <div key={col.state} className="w-[280px] shrink-0 rounded-2xl bg-[#F6F7F9] p-2">
                  <div className={cn("mb-2 flex items-center gap-2 rounded-xl px-3 py-2.5", TONE[col.tone].bar)}>
                    <Icon name={col.icon} className={cn("size-[17px]", TONE[col.tone].text)} />
                    <span className="text-[15px] font-medium">{col.title}</span>
                    <span className={cn("rounded-md px-1.5 text-[12px]", TONE[col.tone].badge)}>{items.length}</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {items.length === 0 && <p className="px-3 py-4 text-[13px] text-[#A3A8B0]">Bo&apos;sh</p>}
                    {items.map((b) => (
                      <div key={b.id} className="rounded-xl border border-[#ECEEF1] bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] tabular-nums text-[#5B616B]">{hhmm(b.starts_at)}–{hhmm(b.ends_at)}</span>
                          {b.total > 0 && <span className="text-[13px] tabular-nums text-[#5B616B]">{som(b.total)}</span>}
                        </div>
                        <div className="mt-1 truncate text-[15px] font-medium">{b.name}</div>
                        <div className="mt-0.5 truncate text-[13px] text-[#8A8F98]">{[b.service, resources(b)].filter(Boolean).join(" · ") || b.phone}</div>
                        {canEdit && <div className="mt-3"><Actions b={b} compact /></div>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {bookings.some((b) => ["cancelled", "no_show"].includes(b.state)) && (
            <p className="mt-3 text-[13px] text-[#8A8F98]">
              Bekor qilingan yoki kelmagan: {bookings.filter((b) => ["cancelled", "no_show"].includes(b.state)).length} ta (Ro&apos;yxatda ko&apos;rinadi).
            </p>
          )}
        </div>
      )}

      {view === "calendar" && (
        !branchId ? (
          <Empty>Kalendar xonalar bo&apos;yicha chiziladi. Chap menyudagi &quot;Filiallar&quot;dan bitta filialni tanlang.</Empty>
        ) : rooms.length === 0 ? (
          <Empty>Bu filialda hali xona yo&apos;q. Sozlamalardan xonalarni qo&apos;shing.</Empty>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#ECEEF1]">
            <div className="flex min-w-max">
              <div className="w-16 shrink-0 border-r border-[#ECEEF1] bg-[#FAFAFB] pt-11">
                {Array.from({ length: END_H - START_H }, (_, i) => (
                  <div key={i} style={{ height: 60 * PX }} className="border-t border-[#F1F2F4] pr-2 pt-1 text-right text-[12px] tabular-nums text-[#8A8F98]">{START_H + i}:00</div>
                ))}
              </div>
              {[...rooms, { id: "", name: "Xonasiz", branch_id: branchId, kind: "" }].map((room) => {
                const items = bookings.filter((b) => {
                  const roomIds = b.booking_resources.filter((r) => r.room_id).map((r) => r.room_id);
                  return room.id ? roomIds.includes(room.id) : roomIds.length === 0;
                });
                if (!room.id && items.length === 0) return null;
                return (
                  <div key={room.id || "none"} className="w-48 shrink-0 border-r border-[#ECEEF1] last:border-r-0">
                    <div className="flex h-11 items-center gap-2 truncate border-b border-[#ECEEF1] px-3 text-[14px] font-medium">
                      <Icon name={room.id ? "door" : "dashed"} className="size-4 text-[#8A8F98]" /> {room.name}
                    </div>
                    <div className="relative" style={{ height: (END_H - START_H) * 60 * PX }}>
                      {Array.from({ length: END_H - START_H }, (_, i) => (
                        <div key={i} className="absolute inset-x-0 border-t border-[#F1F2F4]" style={{ top: i * 60 * PX }} />
                      ))}
                      {items.map((b) => {
                        if (!b.starts_at) return null;
                        const top = Math.max(0, minuteOf(b.starts_at)) * PX;
                        const len = b.ends_at ? (new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime()) / 60000 : 60;
                        const tone = TONE[STATE[b.state]?.tone ?? "gray"];
                        const off = b.state === "cancelled" || b.state === "no_show";
                        return (
                          <div key={b.id}
                            className={cn("absolute inset-x-1.5 overflow-hidden rounded-lg border-l-[3px] px-2 py-1 text-[12px]", tone.bar, tone.text, off && "opacity-50 line-through")}
                            style={{ top, height: Math.max(26, len * PX), borderLeftColor: "currentColor" }}>
                            <div className="font-medium">{hhmm(b.starts_at)} <span className="text-[#0F1115]">{b.name}</span></div>
                            <div className="truncate text-[#5B616B]">{b.service}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
    </>
  );
}
