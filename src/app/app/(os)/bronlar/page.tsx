import Link from "next/link";
import { notFound } from "next/navigation";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, Card, Empty, Field, hhmm, inputCls, Notice, PageHeader, som, SubmitButton, todayTashkent } from "../../_ui/kit";
import { createBooking, setBookingState } from "./actions";

export const metadata = { title: "Bronlar" };

const STATE: Record<string, { label: string; tone: string }> = {
  requested: { label: "So'rov", tone: "yellow" },
  confirmed: { label: "Tasdiqlangan", tone: "green" },
  arrived: { label: "Keldi", tone: "blue" },
  in_progress: { label: "Jarayonda", tone: "blue" },
  completed: { label: "Yakunlandi", tone: "gray" },
  no_show: { label: "Kelmadi", tone: "red" },
  cancelled: { label: "Bekor", tone: "red" },
};
// The next step a desk usually takes from each state.
const NEXT: Record<string, { state: string; label: string }[]> = {
  requested: [{ state: "confirmed", label: "Tasdiqlash" }],
  confirmed: [{ state: "arrived", label: "Keldi" }, { state: "no_show", label: "Kelmadi" }],
  arrived: [{ state: "in_progress", label: "Boshlandi" }, { state: "completed", label: "Yakunlandi" }],
  in_progress: [{ state: "completed", label: "Yakunlandi" }],
};
const SOURCES: Record<string, string> = { call: "Qo'ng'iroq", instagram: "Instagram", telegram: "Telegram", walk_in: "O'zi keldi", site: "Sayt", other: "Boshqa" };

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

export default async function BookingsPage({
  searchParams,
}: { searchParams: Promise<{ d?: string; m?: string; yangi?: string; lead?: string; tel?: string; ism?: string }> }) {
  const me = await getMe();
  if (!can(me, "bookings", "read")) notFound();
  const sp = await searchParams;
  const day = sp.d && /^\d{4}-\d{2}-\d{2}$/.test(sp.d) ? sp.d : todayTashkent();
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
  const showForm = canCreate && (sp.yangi === "1" || bookings.length === 0);

  // Day grid: rooms as columns, 10:00–24:00 as rows (one branch only).
  const START_H = 10, END_H = 24, PX_PER_MIN = 1;
  const minuteOf = (iso: string) => {
    const [h, m] = hhmm(iso).split(":").map(Number);
    return (h < START_H ? h + 24 : h) * 60 + m - START_H * 60;
  };

  return (
    <>
      <PageHeader title="Bronlar" sub={dayLabel(day)}>
        <Link href={`/app/bronlar?d=${shiftDay(day, -1)}`} className="h-10 rounded-lg border border-sr-border bg-white px-3 text-sm leading-10">←</Link>
        <Link href="/app/bronlar" className="h-10 rounded-lg border border-sr-border bg-white px-3 text-sm leading-10">Bugun</Link>
        <Link href={`/app/bronlar?d=${shiftDay(day, 1)}`} className="h-10 rounded-lg border border-sr-border bg-white px-3 text-sm leading-10">→</Link>
        {canCreate && <Link href={`/app/bronlar?d=${day}&yangi=1`} className="h-10 rounded-lg bg-sr-text px-4 text-sm leading-10 text-white">+ Yangi bron</Link>}
      </PageHeader>
      {sp.m && <Notice tone={sp.m.includes("saqlandi") || sp.m.includes("yangilandi") ? "green" : "gray"}>{sp.m}</Notice>}

      {showForm && (
        <Card className="mb-6">
          <h2 className="mb-4 text-base font-medium">Yangi bron</h2>
          <form action={createBooking} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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
                <legend className="mb-1 text-sm text-sr-muted">Mutaxassis(lar)</legend>
                <div className="flex flex-wrap gap-2">
                  {specialists.map((s) => (
                    <label key={s.id} className="flex items-center gap-2 rounded-lg border border-sr-border px-3 py-2 text-sm">
                      <input type="checkbox" name="staff" value={s.id} /> {s.full_name}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <Field label="Izoh" className="sm:col-span-2 lg:col-span-3"><input name="message" className={inputCls} /></Field>
            <div className="flex items-end"><SubmitButton className="w-full">Saqlash</SubmitButton></div>
          </form>
          <p className="mt-3 text-xs text-sr-muted">Xona va mutaxassis band bo&apos;lsa, tizim saqlamaydi. Har brondan keyin 15 daqiqa tozalash vaqti qo&apos;shiladi.</p>
        </Card>
      )}

      {branchId && rooms.length > 0 && bookings.length > 0 && (
        <Card className="mb-6 overflow-x-auto p-0">
          <div className="flex min-w-max">
            <div className="w-14 shrink-0 border-r border-sr-border pt-10">
              {Array.from({ length: END_H - START_H }, (_, i) => (
                <div key={i} style={{ height: 60 * PX_PER_MIN }} className="pr-2 text-right text-[11px] text-sr-muted">{START_H + i}:00</div>
              ))}
            </div>
            {[...rooms, { id: "", name: "Xonasiz", branch_id: branchId, kind: "" }].map((room) => {
              const items = bookings.filter((b) => {
                const roomIds = b.booking_resources.filter((r) => r.room_id).map((r) => r.room_id);
                return room.id ? roomIds.includes(room.id) : roomIds.length === 0;
              });
              if (!room.id && items.length === 0) return null;
              return (
                <div key={room.id || "none"} className="w-44 shrink-0 border-r border-sr-border">
                  <div className="h-10 truncate border-b border-sr-border px-2 text-sm leading-10">{room.name}</div>
                  <div className="relative" style={{ height: (END_H - START_H) * 60 * PX_PER_MIN }}>
                    {items.map((b) => {
                      if (!b.starts_at) return null;
                      const top = Math.max(0, minuteOf(b.starts_at)) * PX_PER_MIN;
                      const len = b.ends_at ? (new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime()) / 60000 : 60;
                      return (
                        <a key={b.id} href={`#b-${b.id}`}
                          className={cn("absolute inset-x-1 overflow-hidden rounded-md border px-2 py-1 text-xs",
                            b.state === "cancelled" || b.state === "no_show" ? "border-red-200 bg-red-50 opacity-60" : "border-sr-border bg-sr-hover")}
                          style={{ top, height: Math.max(24, len * PX_PER_MIN) }}>
                          <div className="font-medium">{hhmm(b.starts_at)} {b.name}</div>
                          <div className="truncate text-sr-muted">{b.service}</div>
                        </a>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-2">
          <h2 className="text-sm uppercase tracking-wide text-sr-muted">Kun bronlari · {bookings.length}</h2>
          {bookings.length === 0 && <Empty>Bu kunda bron yo&apos;q.</Empty>}
          {bookings.map((b) => {
            const res = b.booking_resources.filter((r) => r.active);
            const due = Math.max(0, (b.total ?? 0) - (b.paid ?? 0));
            return (
              <Card key={b.id} className="py-4">
                <div id={`b-${b.id}`} className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-lg font-light">{hhmm(b.starts_at)}–{hhmm(b.ends_at)}</span>
                      <span className="font-medium">{b.name}</span>
                      <Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge>
                      {!branchId && <span className="text-xs text-sr-muted">{branchName(b.branch_id)}</span>}
                    </div>
                    <div className="mt-1 text-sm text-sr-text-2">
                      {[b.service, b.guests > 1 ? `${b.guests} kishi` : null,
                        ...res.map((r) => roomName(r.room_id) ?? specName(r.staff_id)).filter(Boolean)].filter(Boolean).join(" · ")}
                    </div>
                    <div className="mt-1 text-xs text-sr-muted">
                      <a href={`tel:+${b.phone.replace(/\D/g, "")}`} className="underline-offset-2 hover:underline">{b.phone}</a>
                      {b.total > 0 && <> · {som(b.total)} · to&apos;langan {som(b.paid)}{due > 0 && <span className="text-red-700"> · qoldiq {som(due)}</span>}</>}
                    </div>
                    {b.message && <p className="mt-1 text-xs text-sr-muted">{b.message}</p>}
                  </div>
                  {canEdit && (
                    <div className="flex flex-wrap items-center gap-2">
                      {(NEXT[b.state] ?? []).map((n) => (
                        <form key={n.state} action={setBookingState}>
                          <input type="hidden" name="id" value={b.id} /><input type="hidden" name="state" value={n.state} /><input type="hidden" name="d" value={day} />
                          <SubmitButton variant={n.state === "no_show" ? "danger" : "ghost"}>{n.label}</SubmitButton>
                        </form>
                      ))}
                      {can(me, "cash", "create") && due > 0 && !["cancelled", "no_show"].includes(b.state) && (
                        <Link href={`/app/kassa?bron=${b.id}`} className="inline-flex h-10 items-center rounded-lg bg-sr-text px-4 text-sm text-white">To&apos;lov</Link>
                      )}
                      {!["cancelled", "no_show", "completed"].includes(b.state) && (
                        <details className="relative">
                          <summary className="inline-flex h-10 cursor-pointer list-none items-center rounded-lg border border-red-200 px-3 text-sm text-red-700">Bekor</summary>
                          <form action={setBookingState} className="absolute right-0 z-10 mt-2 flex w-64 flex-col gap-2 rounded-xl border border-sr-border bg-white p-3 shadow-lg">
                            <input type="hidden" name="id" value={b.id} /><input type="hidden" name="state" value="cancelled" /><input type="hidden" name="d" value={day} />
                            <input name="note" required placeholder="Bekor qilish sababi" className={inputCls} />
                            <SubmitButton variant="danger">Bekor qilish</SubmitButton>
                          </form>
                        </details>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm uppercase tracking-wide text-sr-muted">Tasdiqlanmagan so&apos;rovlar · {requests.length}</h2>
          {requests.length === 0 && <Empty>Hamma so&apos;rovlar ko&apos;rib chiqilgan.</Empty>}
          {requests.map((r) => (
            <Card key={r.id} className="py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{r.name}</span>
                <span className="text-xs text-sr-muted">{r.starts_at ? new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(r.starts_at)) : "vaqt yo'q"}</span>
              </div>
              <div className="mt-1 text-xs text-sr-muted">{[r.service, branchName(r.branch_id), r.phone].filter(Boolean).join(" · ")}</div>
              {canEdit && (
                <div className="mt-2 flex gap-2">
                  <form action={setBookingState}>
                    <input type="hidden" name="id" value={r.id} /><input type="hidden" name="state" value="confirmed" /><input type="hidden" name="d" value={day} />
                    <SubmitButton variant="ghost" className="h-8 text-xs">Tasdiqlash</SubmitButton>
                  </form>
                </div>
              )}
            </Card>
          ))}
          <p className="mt-1 text-xs text-sr-muted">Saytdan kelgan so&apos;rovlarga xona va vaqt berish uchun &quot;+ Yangi bron&quot; bilan qayta kiriting (keyingi qadamda bir bosishga aylanadi).</p>
        </div>
      </div>
    </>
  );
}
