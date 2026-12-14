// Phone screens of Silver Rain OS (shown below 768px; desktop keeps its own layout).
// Look: soft grey page, white rounded cards with roomy padding, a date + time line on top of
// each booking card, a zone line with an icon, small avatars, a red badge when two bookings clash.
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { can, osDb, type OsMe } from "@/lib/os/session";
import { hhmm, initials, todayTashkent } from "./kit";
import { MONTHS, shiftDay, tashkentDay, WEEKDAYS, weekdayIndex } from "./dates";
import { Icon, type IconName } from "./icons";

export type AgendaBooking = {
  id: string; name: string; service: string | null; starts_at: string | null; ends_at: string | null; state: string;
  guests?: number; branch_id?: string | null; booking_resources: { room_id: string | null; staff_id: string | null; active: boolean }[];
};

const STATE_DOT: Record<string, { label: string; cls: string }> = {
  requested: { label: "So'rov", cls: "bg-[#FDECEF] text-[#C2333A]" },
  confirmed: { label: "Tasdiqlangan", cls: "bg-[#EAF2FE] text-[#1B4A9C]" },
  arrived: { label: "Keldi", cls: "bg-[#FFF3DF] text-[#7A4A00]" },
  in_progress: { label: "Jarayonda", cls: "bg-[#F1EEFE] text-[#4B2FB8]" },
  completed: { label: "Yakunlandi", cls: "bg-[#E9F8EF] text-[#156B37]" },
  no_show: { label: "Kelmadi", cls: "bg-[#F2F3F5] text-[#4B5563]" },
  cancelled: { label: "Bekor", cls: "bg-[#F2F3F5] text-[#4B5563]" },
};
const OFF = ["cancelled", "no_show"];

/** "14 dek" */
export function dayShort(day: string) {
  const d = new Date(`${day}T12:00:00Z`);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`;
}

/** Ids of bookings that share a zone at the same time with another live booking. */
export function overlaps(list: AgendaBooking[]) {
  const out = new Set<string>();
  const live = list.filter((b) => b.starts_at && !OFF.includes(b.state));
  for (let i = 0; i < live.length; i++) {
    for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j];
      const ra = a.booking_resources.filter((r) => r.active && r.room_id).map((r) => r.room_id);
      if (!b.booking_resources.some((r) => r.active && r.room_id && ra.includes(r.room_id))) continue;
      const as = +new Date(a.starts_at!), ae = a.ends_at ? +new Date(a.ends_at) : as + 3600e3;
      const bs = +new Date(b.starts_at!), be = b.ends_at ? +new Date(b.ends_at) : bs + 3600e3;
      if (as < be && bs < ae) { out.add(a.id); out.add(b.id); }
    }
  }
  return out;
}

export function AgendaCard({ b, href, rooms, staff, clash, now, className, showState = true }: {
  b: AgendaBooking; href: string; rooms: Map<string, string>; staff: Map<string, string>; clash?: boolean; now?: boolean; className?: string; showState?: boolean;
}) {
  const zones = [...new Set(b.booking_resources.filter((r) => r.room_id && (r.active || OFF.includes(b.state))).map((r) => rooms.get(r.room_id!) ?? ""))].filter(Boolean);
  const people = [...new Set(b.booking_resources.filter((r) => r.active && r.staff_id).map((r) => staff.get(r.staff_id!) ?? ""))].filter(Boolean);
  const st = STATE_DOT[b.state] ?? STATE_DOT.cancelled;
  return (
    <Link href={href} scroll={false} className={cn("block rounded-2xl bg-white px-4 py-3.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ring-1 ring-[#EDEEF2] active:bg-[#FAFAFB]", OFF.includes(b.state) && "opacity-60", className)}>
      <div className="flex items-center gap-2 border-b border-[#F1F2F4] pb-2.5">
        <span className="text-[16px] font-semibold tracking-[-0.01em]">{b.starts_at ? dayShort(tashkentDay(b.starts_at)) : "—"}</span>
        {now && <span className="rounded-full bg-[#111318] px-2 py-0.5 text-[10px] font-medium text-white">hozir</span>}
        {clash && <span className="rounded-full bg-[#FDECEF] px-2 py-0.5 text-[10px] font-medium text-[#C2333A]">Ustma-ust</span>}
        <span className="ml-auto text-[12px] tabular-nums text-[#8A8F98]">{hhmm(b.starts_at)} – {hhmm(b.ends_at)}</span>
      </div>
      <div className="mt-2.5 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-medium text-[#0F1115]">{b.name || "Ismsiz"}</div>
          <div className="mt-0.5 flex items-center gap-1.5 truncate text-[12.5px] text-[#8A8F98]">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{[zones.join(", ") || "Zona berilmagan", b.service].filter(Boolean).join(" · ")}</span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          {showState && <span className={cn("rounded-full px-2 py-0.5 text-[10.5px] font-medium", st.cls)}>{st.label}</span>}
          {people.length > 0 && (
            <div className="flex -space-x-1.5">
              {people.slice(0, 3).map((p) => (
                <span key={p} title={p} className="grid size-6 place-items-center rounded-full bg-[#DCE9FE] text-[9.5px] font-semibold text-[#2E7CF6] ring-2 ring-white">{initials(p)}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

function SmallStat({ href, icon, value, label, warn }: { href: string; icon: IconName; value: number | string; label: string; warn?: boolean }) {
  return (
    <Link href={href} className="rounded-2xl bg-white p-3.5 ring-1 ring-[#EDEEF2] active:bg-[#FAFAFB]">
      <div className="flex items-center justify-between text-[#3B4049]"><Icon name={icon} className="size-[18px]" /><ArrowRight className="size-4 text-[#8A8F98]" /></div>
      <div className={cn("mt-4 text-[24px] font-semibold leading-none tabular-nums", warn && "text-[#E5484D]")}>{value}</div>
      <div className="mt-1.5 text-[12.5px] text-[#5B616B]">{label}</div>
    </Link>
  );
}

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(new Date())) % 24;
  return h < 5 ? "Xayrli tun" : h < 12 ? "Xayrli tong" : h < 18 ? "Xayrli kun" : "Xayrli kech";
}

/** Top of the home screen on a phone: date, greeting, the booking going on now, today's counts, the next bookings. */
export async function MobileHome({ me, branchId }: { me: OsMe; branchId: string | null }) {
  const db = (await osDb())!;
  const today = todayTashkent();
  const seesBookings = can(me, "bookings", "read");
  const seesLeads = can(me, "leads", "read");
  let bq = db.from("bookings").select("id, name, service, starts_at, ends_at, state, branch_id, booking_resources(room_id, staff_id, active)")
    .gte("starts_at", `${today}T00:00:00+05:00`).lt("starts_at", `${shiftDay(today, 8)}T00:00:00+05:00`).order("starts_at").limit(80);
  let lq = db.from("leads").select("id", { count: "exact", head: true }).eq("status", "new").is("first_response_at", null);
  let rq = db.from("rooms").select("id, name");
  if (branchId) { bq = bq.eq("branch_id", branchId); lq = lq.eq("branch_id", branchId); rq = rq.eq("branch_id", branchId); }
  const [bRes, lRes, rRes] = await Promise.all([
    seesBookings ? bq : Promise.resolve({ data: [], error: null }),
    seesLeads ? lq : Promise.resolve({ count: 0, error: null }),
    rq,
  ]);
  const list = ((bRes.data ?? []) as AgendaBooking[]).filter((b) => !OFF.includes(b.state));
  const staffIds = [...new Set(list.flatMap((b) => b.booking_resources.map((r) => r.staff_id).filter((x): x is string => !!x)))];
  const sRes = staffIds.length ? await db.from("staff").select("id, full_name").in("id", staffIds) : { data: [] };
  const rooms = new Map(((rRes.data ?? []) as { id: string; name: string }[]).map((r) => [r.id, r.name]));
  const staff = new Map(((sRes.data ?? []) as { id: string; full_name: string }[]).map((s) => [s.id, s.full_name]));
  const clash = overlaps(list);
  const nowMs = Date.now();
  const todays = list.filter((b) => b.starts_at && tashkentDay(b.starts_at) === today);
  const current = todays.find((b) => +new Date(b.starts_at!) <= nowMs && (b.ends_at ? +new Date(b.ends_at) : +new Date(b.starts_at!) + 3600e3) > nowMs);
  const upcoming = list.filter((b) => +new Date(b.starts_at!) > nowMs && b.id !== current?.id).slice(0, 8);
  const leftToday = todays.filter((b) => +new Date(b.starts_at!) > nowMs).length;
  const first = me.full_name.split(/\s+/)[0] || me.full_name;
  const d = new Date(`${today}T12:00:00Z`);
  const bookHref = (id: string, iso: string | null) => `/app/bronlar?${new URLSearchParams({ b: id, ...(iso ? { d: tashkentDay(iso) } : {}) })}`;

  return (
    <section className="mb-5 md:hidden">
      <p className="text-[13px] text-[#8A8F98]">{WEEKDAYS[weekdayIndex(today)][0].toUpperCase() + WEEKDAYS[weekdayIndex(today)].slice(1)}, {d.getUTCDate()} {MONTHS[d.getUTCMonth()]}</p>
      <h1 className="mt-1 text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#0F1115]">{greeting()},<br /><span className="text-[#8A8F98]">{first}</span></h1>

      {seesBookings && (
        <Link href={current ? bookHref(current.id, current.starts_at) : upcoming[0] ? bookHref(upcoming[0].id, upcoming[0].starts_at) : "/app/bronlar"}
          className="mt-5 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 ring-1 ring-[#EDEEF2] active:bg-[#FAFAFB]">
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] text-[#8A8F98]">{current ? "Hozirgi bron" : "Keyingi bron"}</div>
            <div className="truncate text-[15px] font-medium">
              {current ? `${current.name} · ${hhmm(current.starts_at)}–${hhmm(current.ends_at)}`
                : upcoming[0] ? `${upcoming[0].name} · ${dayShort(tashkentDay(upcoming[0].starts_at!))}, ${hhmm(upcoming[0].starts_at)}` : "Yaqin kunlarda bron yo'q"}
            </div>
          </div>
          {current && <span className="rounded-full bg-[#111318] px-2 py-0.5 text-[10px] font-medium text-white">hozir</span>}
          <ArrowRight className="size-5 shrink-0 text-[#5B616B]" />
        </Link>
      )}

      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        {seesBookings && <SmallStat href="/app/bronlar" icon="calendar" value={todays.length} label={leftToday ? `Bugungi bronlar · ${leftToday} kutilmoqda` : "Bugungi bronlar"} />}
        {seesLeads && <SmallStat href="/app/lidlar?t=unanswered" icon="inbox" value={lRes.count ?? 0} label="Javob kutayotgan lid" warn={(lRes.count ?? 0) > 0} />}
        {seesBookings && !seesLeads && <SmallStat href="/app/bronlar?v=list" icon="alert" value={clash.size} label="Ustma-ust bronlar" warn={clash.size > 0} />}
      </div>

      {seesBookings && upcoming.length > 0 && (
        <>
          <Link href="/app/bronlar" className="mt-6 flex items-center justify-between">
            <h2 className="text-[19px] font-semibold tracking-[-0.01em]">Keyingi bronlar</h2>
            <ArrowRight className="size-5 text-[#5B616B]" />
          </Link>
          <div className="-mx-4 mt-3 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] after:block after:w-1 after:shrink-0 after:content-['']">
            {upcoming.map((b) => (
              <AgendaCard key={b.id} b={b} href={bookHref(b.id, b.starts_at)} rooms={rooms} staff={staff} clash={clash.has(b.id)} showState={false}
                className="w-[82%] shrink-0 snap-start" />
            ))}
          </div>
        </>
      )}
      <h2 className="mt-7 text-[19px] font-semibold tracking-[-0.01em]">Hisobot</h2>
    </section>
  );
}
