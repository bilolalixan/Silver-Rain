import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Search, Trash2, X } from "lucide-react";
import { can, currentBranchId, getMe, osDb, type OsMe } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import {
  Badge, btnCls, Card, DataTable, dayTime, Empty, Field, inputCls, Notice, PageHeader, Stat, StatusGroup, SubmitButton, Td, TONE,
  todayTashkent, type Tone,
} from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { EscClose } from "../../_ui/ClientBits";
import { addLead, addLeadNote, assignLead, logCall, setFollowup, setLeadStatus, updateLead } from "./actions";

export const metadata = { title: "Lidlar" };

const SOURCE: Record<string, string> = {
  site: "Sayt", telegram: "Telegram", instagram: "Instagram", call: "Qo'ng'iroq",
  walk_in: "O'zi keldi", whatsapp: "WhatsApp", other: "Boshqa",
};
const CHANNEL: Record<string, string> = { dm: "Direct", comment: "Izoh", form: "Forma", call: "Qo'ng'iroq", message: "Xabar", other: "Boshqa" };
const STATUS: Record<string, { label: string; tone: Tone; icon: IconName }> = {
  new: { label: "Yangi", tone: "pink", icon: "sparkle" },
  contacted: { label: "Bog'lanildi", tone: "blue", icon: "phone" },
  offered: { label: "Taklif berildi", tone: "amber", icon: "tag" },
  booked: { label: "Bron qilindi", tone: "green", icon: "calendarCheck" },
  lost: { label: "Yo'qotildi", tone: "gray", icon: "x" },
};
const ORDER = ["new", "contacted", "offered", "booked", "lost"];
const OPEN = ["new", "contacted", "offered"];
const RESULT: Record<string, { label: string; tone: Tone }> = {
  answered: { label: "Gaplashildi", tone: "green" }, missed: { label: "O'tkazib yuborildi", tone: "pink" },
  no_answer: { label: "Javob bermadi", tone: "amber" }, busy: { label: "Band", tone: "amber" },
  wrong_number: { label: "Noto'g'ri raqam", tone: "gray" }, callback: { label: "Qayta qo'ng'iroq so'radi", tone: "blue" },
  booked: { label: "Bron qilindi", tone: "green" }, not_interested: { label: "Qiziqmadi", tone: "gray" },
};
const VIEWS = ["list", "kanban", "queue", "unanswered", "calls"] as const;
type View = (typeof VIEWS)[number];
const PANEL_TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "card", label: "Lid", icon: "inbox" }, { id: "calls", label: "Qo'ng'iroqlar", icon: "phone" },
  { id: "history", label: "Tarix", icon: "clock" }, { id: "dup", label: "Shu raqam", icon: "users" },
];
const OK = /saqlandi|qo'shildi|yozildi|Saqlandi|olib tashlandi/;

type Lead = {
  id: string; name: string; phone: string | null; source: string; message: string | null; status: string;
  lost_reason: string | null; created_at: string; first_response_at: string | null; branch_id: string | null; booking_id: string | null;
  client_id: string | null; assigned_to: string | null;
  next_action_at?: string | null; next_action?: string | null; channel?: string | null; repeat_count?: number; last_activity_at?: string | null;
};
type Call = {
  id: string; branch_id: string | null; lead_id: string | null; client_id: string | null; staff_id: string | null; direction: string;
  phone: string | null; started_at: string; duration_sec: number; result: string; note: string | null; recording_url: string | null; provider: string;
};
type Script = { id: string; title: string; body: string; kind: string };

const BASE = "id, name, phone, source, message, status, lost_reason, created_at, first_response_at, branch_id, booking_id, client_id, assigned_to";
const MORE = ", next_action_at, next_action, channel, repeat_count, last_activity_at";

function ago(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 1) return "hozirgina";
  if (min < 60) return `${min} daqiqa oldin`;
  if (min < 60 * 24) return `${Math.floor(min / 60)} soat oldin`;
  return `${Math.floor(min / 1440)} kun oldin`;
}
const dur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)} daq ${s % 60} son` : s > 0 ? `${s} son` : "—");
const fmtPhone = (p: string | null) => {
  const d = (p ?? "").replace(/\D/g, "");
  return d.length === 12 && d.startsWith("998") ? `+998 ${d.slice(3, 5)} ${d.slice(5, 8)}-${d.slice(8, 10)}-${d.slice(10)}` : d ? `+${d}` : "";
};
/** YYYY-MM-DDTHH:MM in Tashkent, for datetime-local inputs. */
const localInput = (iso: string) => {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(iso)).reduce<Record<string, string>>((a, x) => ({ ...a, [x.type]: x.value }), {});
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
};

async function staffNames(me: OsMe, branchId: string | null) {
  const db = (await osDb())!;
  const ids = branchId ? [branchId] : me.branches.map((b) => b.id);
  const res = await Promise.all(ids.map((id) => db.rpc("os_branch_staff", { p_branch_id: id })));
  const map = new Map<string, string>([[me.id, me.full_name]]);
  for (const r of res) for (const s of ((r.data ?? []) as { id: string; full_name: string }[])) map.set(s.id, s.full_name);
  return map;
}

function Ret({ href }: { href: string }) {
  return <input type="hidden" name="ret" value={href} />;
}

function Scripts({ scripts }: { scripts: Script[] }) {
  if (!scripts.length) return <p className="text-[12px] text-[#8A8F98]">Skriptlar baza yangilangandan (09) keyin chiqadi.</p>;
  return (
    <div className="flex flex-col gap-1.5">
      {scripts.map((s, i) => (
        <details key={s.id} open={i === 0} className="rounded-lg border border-[#ECEEF1] bg-[#FAFAFB] px-3 py-2">
          <summary className="cursor-pointer text-[12px] font-medium">{s.title}</summary>
          <p className="mt-2 whitespace-pre-line text-[12px] leading-5 text-[#3F444B]">{s.body}</p>
        </details>
      ))}
    </div>
  );
}

/** Write down a call: direction, result, length, note and when to call back. */
function CallForm({ ret, lead, phone, branchId, ready, compact }: { ret: string; lead?: string; phone?: string; branchId?: string | null; ready: boolean; compact?: boolean }) {
  return (
    <form action={logCall} className={cn("grid gap-2", compact ? "grid-cols-2" : "sm:grid-cols-3")}>
      <Ret href={ret} />
      {lead && <input type="hidden" name="lead" value={lead} />}
      {branchId && <input type="hidden" name="branch" value={branchId} />}
      <Field label="Telefon"><input name="phone" defaultValue={phone ?? ""} placeholder="+998" inputMode="tel" required={!lead} className={inputCls} /></Field>
      <Field label="Yo'nalish">
        <select name="direction" defaultValue="out" className={inputCls}><option value="out">Chiquvchi</option><option value="in">Kiruvchi</option></select>
      </Field>
      <Field label="Natija">
        <select name="result" defaultValue="answered" className={inputCls}>
          {Object.entries(RESULT).map(([v, r]) => <option key={v} value={v}>{r.label}</option>)}
        </select>
      </Field>
      <Field label="Davomiyligi (daq / son)">
        <div className="flex gap-1.5"><input name="min" type="number" min={0} max={300} placeholder="0" className={inputCls} /><input name="sec" type="number" min={0} max={59} placeholder="0" className={inputCls} /></div>
      </Field>
      <Field label="Qayta qo'ng'iroq vaqti"><input name="next" type="datetime-local" className={inputCls} /></Field>
      <Field label="Izoh" className={compact ? "col-span-2" : ""}><input name="note" placeholder="Nima kelishildi" className={inputCls} /></Field>
      <div className={cn("flex items-end", compact ? "col-span-2" : "sm:col-span-3")}>
        <SubmitButton className="w-full sm:w-auto">Qo&apos;ng&apos;iroqni yozish</SubmitButton>
        {!ready && <span className="ml-3 text-[12px] text-[#8A8F98]">Baza yangilangandan (09) keyin saqlanadi.</span>}
      </div>
    </form>
  );
}

async function LeadPanel({ me, id, tab, close, here, staff, scripts, ready, canEdit, canBook }: {
  me: OsMe; id: string; tab: string; close: string; here: (x: Record<string, string>) => string;
  staff: Map<string, string>; scripts: Script[]; ready: boolean; canEdit: boolean; canBook: boolean;
}) {
  const db = (await osDb())!;
  const res = await db.from("leads").select(BASE + (ready ? MORE : "")).eq("id", id).maybeSingle();
  const l = res.data as unknown as Lead | null;
  if (!l) {
    return (
      <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-[760px] border-l border-[#E3E5E9] bg-white p-5 shadow-[-12px_0_40px_rgba(16,24,40,0.12)]">
        <Link href={close} scroll={false} className="float-right rounded-md p-1.5 hover:bg-[#F1F2F4]" aria-label="Yopish"><X className="size-4" /></Link>
        <p className="text-[13px] text-[#5B616B]">Lid topilmadi yoki uni ko&apos;rishga ruxsat yo&apos;q.</p>
      </aside>
    );
  }
  const ret = here({ l: l.id, lt: tab === "card" ? "" : tab });
  const [evRes, callRes, sameRes, clientRes] = await Promise.all([
    db.from("lead_events").select("id, kind, status, body, created_by, created_at").eq("lead_id", l.id).order("created_at", { ascending: false }).limit(200),
    ready ? db.from("calls").select("id, direction, started_at, duration_sec, result, note, recording_url, staff_id, phone, lead_id").or(l.phone ? `lead_id.eq.${l.id},phone.eq.${l.phone}` : `lead_id.eq.${l.id}`).order("started_at", { ascending: false }).limit(100) : Promise.resolve({ data: [] }),
    l.phone ? db.from("leads").select("id, source, status, message, created_at").eq("phone", l.phone).neq("id", l.id).order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
    l.client_id ? db.from("clients").select("id, full_name").eq("id", l.client_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const events = (evRes.data ?? []) as { id: string; kind: string; status: string | null; body: string | null; created_by: string | null; created_at: string }[];
  const calls = (callRes.data ?? []) as unknown as Call[];
  const same = (sameRes.data ?? []) as { id: string; source: string; status: string; message: string | null; created_at: string }[];
  const client = clientRes.data as { id: string; full_name: string | null } | null;
  const bookingCount = l.client_id ? (await db.from("bookings").select("id", { count: "exact", head: true }).eq("client_id", l.client_id)).count ?? 0 : 0;
  const st = STATUS[l.status] ?? STATUS.new;
  const open = OPEN.includes(l.status);
  const overdue = !!l.next_action_at && open && new Date(l.next_action_at).getTime() < Date.now();
  const tomorrow = localInput(new Date(Date.now() + 86400_000).toISOString()).slice(0, 11) + "10:00";
  const EV: Record<string, string> = { status: "Holat", note: "Izoh", call: "Qo'ng'iroq", followup: "Keyingi qadam", assign: "Mas'ul", edit: "Tahrir", repeat: "Yana yozdi" };

  const Move = ({ status, label, primary }: { status: string; label: string; primary?: boolean }) => (
    <form action={setLeadStatus}>
      <Ret href={ret} /><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value={status} />
      <button className={cn(btnCls.small, primary && "border-[#2E7CF6] bg-[#2E7CF6] text-white hover:bg-[#1F6CE5]")}>{label}</button>
    </form>
  );

  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[760px] flex-col border-l border-[#E3E5E9] bg-white shadow-[-12px_0_40px_rgba(16,24,40,0.12)]">
      <EscClose href={close} />
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#ECEEF1] px-3 py-2">
        {PANEL_TABS.map((t) => (
          <Link key={t.id} href={here({ l: l.id, lt: t.id === "card" ? "" : t.id })} scroll={false}
            className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[12px]", tab === t.id ? "bg-[#F1F2F4] font-medium text-[#0F1115]" : "text-[#5B616B] hover:bg-[#F5F6F8]")}>
            <Icon name={t.icon} className="size-3.5" />{t.label}
            {t.id === "calls" && calls.length > 0 && <span className="text-[#8A8F98]">{calls.length}</span>}
            {t.id === "dup" && same.length > 0 && <span className="text-[#8A8F98]">{same.length}</span>}
          </Link>
        ))}
        <Link href={close} scroll={false} className="ml-auto shrink-0 rounded-md p-1.5 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Yopish (Esc)" title="Yopish (Esc)"><X className="size-4" /></Link>
      </div>

      <div className="px-5 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="truncate text-[20px] font-semibold tracking-[-0.01em]">{l.name || "Ismsiz"}</h2>
          <Badge tone={st.tone}>{st.label}</Badge>
          <Badge tone="gray">{SOURCE[l.source] ?? l.source}{l.channel ? ` · ${CHANNEL[l.channel] ?? l.channel}` : ""}</Badge>
          {(l.repeat_count ?? 0) > 0 && <Badge tone="violet">{(l.repeat_count ?? 0) + 1} marta yozdi</Badge>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#5B616B]">
          {l.phone && <a href={`tel:+${l.phone}`} className="tabular-nums text-[#2E7CF6]">{fmtPhone(l.phone)}</a>}
          <span>Keldi: {dayTime(l.created_at)} ({ago(l.created_at)})</span>
          {l.branch_id && <span>{me.branches.find((b) => b.id === l.branch_id)?.name}</span>}
          <span>Mas&apos;ul: {l.assigned_to ? staff.get(l.assigned_to) ?? "xodim" : "yo'q"}</span>
        </div>
        {l.next_action_at && open && (
          <div className={cn("mt-2 rounded-lg border px-3 py-1.5 text-[12px]", overdue ? "border-[#F6CDD3] bg-[#FFF6F7] text-[#C2333A]" : "border-[#DCE9FE] bg-[#F3F8FF] text-[#1E5FCC]")}>
            Keyingi qadam: {l.next_action ?? "Qayta bog'lanish"} · {dayTime(l.next_action_at)}{overdue ? " · vaqti o'tdi" : ""}
          </div>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {canEdit && open && l.status === "new" && <Move status="contacted" label="Bog'landim" primary />}
          {canEdit && open && l.status !== "offered" && <Move status="offered" label="Taklif berdim" />}
          {canBook && open && (
            <Link href={`/app/bronlar?yangi=1&lead=${l.id}&tel=${l.phone ?? ""}&ism=${encodeURIComponent(l.name)}`}
              className={cn(btnCls.small, "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D] hover:bg-[#D3F1DE]")}>
              <Icon name="calendarCheck" className="size-3.5" /> Bron qilish
            </Link>
          )}
          {client && <Link href={`/app/mijozlar?c=${client.id}`} className={btnCls.small}><Icon name="user" className="size-3.5" /> Mijoz kartasi</Link>}
          {canEdit && open && (
            <details className="relative">
              <summary className={cn(btnCls.small, "cursor-pointer list-none text-[#C2333A] [&::-webkit-details-marker]:hidden")}>Yo&apos;qotildi</summary>
              <form action={setLeadStatus} className="absolute z-10 mt-2 flex w-64 flex-col gap-2 rounded-xl border border-[#ECEEF1] bg-white p-3 shadow-lg">
                <Ret href={ret} /><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="lost" />
                <input name="note" required placeholder="Sabab: qimmat, vaqt yo'q..." className={inputCls} />
                <SubmitButton variant="danger" className="h-8 text-[12px]">Saqlash</SubmitButton>
              </form>
            </details>
          )}
          {canEdit && !open && <Move status="contacted" label="Qayta ochish" />}
        </div>
        {l.lost_reason && l.status === "lost" && <p className="mt-2 text-[12px] text-[#E5484D]">Sabab: {l.lost_reason}</p>}
      </div>

      <div className="mt-3 flex-1 overflow-y-auto border-t border-[#ECEEF1] px-5 py-4">
        {tab === "card" && (
          <div className="grid gap-4">
            {canEdit && (
              <div className="grid gap-3 sm:grid-cols-2">
                <form action={assignLead} className="rounded-xl border border-[#ECEEF1] p-3">
                  <Ret href={ret} /><input type="hidden" name="id" value={l.id} />
                  <div className="mb-2 text-[12px] font-medium">Mas&apos;ul xodim</div>
                  <div className="flex gap-1.5">
                    <select name="staff" defaultValue={l.assigned_to ?? ""} className={inputCls}>
                      <option value="">Hech kim</option>
                      {[...staff.entries()].map(([sid, n]) => <option key={sid} value={sid}>{n}{sid === me.id ? " (men)" : ""}</option>)}
                    </select>
                    <SubmitButton variant="ghost" className="h-8 shrink-0">Saqlash</SubmitButton>
                  </div>
                </form>
                <form action={setFollowup} className="rounded-xl border border-[#ECEEF1] p-3">
                  <Ret href={ret} /><input type="hidden" name="id" value={l.id} />
                  <div className="mb-2 text-[12px] font-medium">Keyingi qadam</div>
                  <div className="flex gap-1.5">
                    <input name="at" type="datetime-local" defaultValue={l.next_action_at ? localInput(l.next_action_at) : tomorrow} className={inputCls} />
                    <SubmitButton variant="ghost" className="h-8 shrink-0">Saqlash</SubmitButton>
                  </div>
                  <input name="what" defaultValue={l.next_action ?? ""} placeholder="Nima qilish kerak: qo'ng'iroq, narx yuborish..." className={cn(inputCls, "mt-1.5")} />
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {[["1h", "1 soatdan keyin"], ["3h", "3 soatdan keyin"], ["1d", "Ertaga 10:00"], ["3d", "3 kundan keyin"]].map(([v, t]) => (
                      <button key={v} name="preset" value={v} className={cn(btnCls.small, "h-6 text-[11px]")}>{t}</button>
                    ))}
                    {l.next_action_at && <button name="clear" value="1" className={cn(btnCls.small, "h-6 text-[11px] text-[#C2333A]")}>Olib tashlash</button>}
                  </div>
                </form>
              </div>
            )}
            {canEdit ? (
              <form action={updateLead} className="grid gap-3 rounded-xl border border-[#ECEEF1] p-3 sm:grid-cols-2">
                <Ret href={ret} /><input type="hidden" name="id" value={l.id} />
                <Field label="Ism"><input name="name" defaultValue={l.name} className={inputCls} /></Field>
                <Field label="Telefon"><input name="phone" defaultValue={l.phone ? `+${l.phone}` : ""} placeholder="+998" inputMode="tel" className={inputCls} /></Field>
                <Field label="Filial">
                  <select name="branch" defaultValue={l.branch_id ?? ""} className={inputCls}>
                    <option value="">Hali noma&apos;lum</option>
                    {me.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
                <Field label="Kanal">
                  <select name="channel" defaultValue={l.channel ?? ""} className={inputCls}>
                    <option value="">—</option>
                    {Object.entries(CHANNEL).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                </Field>
                <Field label="Nima so'radi" className="sm:col-span-2"><textarea name="message" defaultValue={l.message ?? ""} rows={2} className={cn(inputCls, "h-auto py-1.5")} /></Field>
                <div className="flex items-center gap-3 sm:col-span-2">
                  <SubmitButton>Saqlash</SubmitButton>
                  {!ready && <span className="text-[12px] text-[#8A8F98]">Tahrirlash baza yangilangandan (09) keyin ishlaydi.</span>}
                  {ready && !client && <span className="text-[12px] text-[#8A8F98]">Telefon saqlanganda mijoz kartasi ham ochiladi.</span>}
                </div>
              </form>
            ) : (
              <p className="text-[13px] text-[#3F444B]">{l.message || "—"}</p>
            )}
            {canEdit && (
              <form action={addLeadNote} className="flex gap-1.5">
                <Ret href={ret} /><input type="hidden" name="id" value={l.id} />
                <input name="body" required placeholder="Izoh qo'shish: kelishuv, savol, eslatma" className={inputCls} />
                <SubmitButton variant="ghost" className="h-8 shrink-0">Qo&apos;shish</SubmitButton>
              </form>
            )}
            <div>
              <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">So&apos;nggi harakatlar</h3>
              {events.length === 0 ? <p className="text-[12px] text-[#8A8F98]">Hali yo&apos;q.</p> : (
                <ul className="flex flex-col gap-1.5">
                  {events.slice(0, 5).map((e) => (
                    <li key={e.id} className="text-[12px]"><span className="tabular-nums text-[#8A8F98]">{dayTime(e.created_at)}</span> · <span className="font-medium">{EV[e.kind] ?? e.kind}</span>{e.status ? `: ${STATUS[e.status]?.label ?? e.status}` : ""}{e.body ? ` · ${e.body}` : ""}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {tab === "calls" && (
          <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
            <div className="flex flex-col gap-4">
              {canEdit && <div className="rounded-xl border border-[#ECEEF1] p-3"><CallForm ret={ret} lead={l.id} phone={l.phone ? `+${l.phone}` : ""} ready={ready} compact /></div>}
              {calls.length === 0 ? <Empty>Bu lid bo&apos;yicha qo&apos;ng&apos;iroq yozilmagan.</Empty> : (
                <DataTable columns={[{ label: "Vaqt", icon: "clock" }, { label: "Natija", icon: "phone" }, { label: "Davomiyligi" }, { label: "Izoh", icon: "file" }]}>
                  {calls.map((c) => (
                    <tr key={c.id}>
                      <Td muted className="tabular-nums">{dayTime(c.started_at)}<div className="text-[11px]">{c.direction === "in" ? "Kiruvchi" : "Chiquvchi"}{c.staff_id ? ` · ${staff.get(c.staff_id) ?? ""}` : ""}</div></Td>
                      <Td><Badge tone={RESULT[c.result]?.tone ?? "gray"}>{RESULT[c.result]?.label ?? c.result}</Badge></Td>
                      <Td muted className="tabular-nums">{dur(c.duration_sec)}</Td>
                      <Td muted wrap>{c.note ?? "—"}{c.recording_url && <div><a href={c.recording_url} target="_blank" rel="noreferrer" className="text-[#2E7CF6]">Yozuvni tinglash</a></div>}</Td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </div>
            <div><h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">Suhbat skriptlari</h3><Scripts scripts={scripts} /></div>
          </div>
        )}

        {tab === "history" && (
          <ol className="relative ml-2 border-l border-[#ECEEF1]">
            {events.map((e) => (
              <li key={e.id} className="mb-3 ml-4">
                <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full border-2 border-white bg-[#2E7CF6]" />
                <div className="text-[11px] tabular-nums text-[#8A8F98]">{dayTime(e.created_at)}{e.created_by ? ` · ${staff.get(e.created_by) ?? "xodim"}` : ""}</div>
                <div className="text-[13px]"><span className="font-medium">{EV[e.kind] ?? e.kind}</span>{e.status ? `: ${STATUS[e.status]?.label ?? e.status}` : ""}{e.body ? ` · ${e.body}` : ""}</div>
              </li>
            ))}
            <li className="ml-4">
              <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full border-2 border-white bg-[#A3A8B0]" />
              <div className="text-[11px] tabular-nums text-[#8A8F98]">{dayTime(l.created_at)}</div>
              <div className="text-[13px]"><span className="font-medium">Lid keldi</span> · {SOURCE[l.source] ?? l.source}{l.message ? ` · ${l.message}` : ""}</div>
            </li>
          </ol>
        )}

        {tab === "dup" && (
          !l.phone ? <Empty>Telefon raqami yo&apos;q, takrorlarni tekshirib bo&apos;lmaydi. Raqamni &quot;Lid&quot; bo&apos;limida kiriting.</Empty> : (
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-[#ECEEF1] p-3 text-[13px]">
                {client ? (
                  <>Bu raqam mijozlar bazasida bor: <Link href={`/app/mijozlar?c=${client.id}`} className="font-medium text-[#2E7CF6]">{client.full_name || "Ismsiz"}</Link> · {bookingCount} ta bron.</>
                ) : "Bu raqam mijozlar bazasida yo'q."}
              </div>
              <h3 className="text-[12px] font-medium text-[#8A8F98]">Shu raqamdan boshqa lidlar · {same.length}</h3>
              {same.length === 0 ? <p className="text-[12px] text-[#8A8F98]">Boshqa lid yo&apos;q. Shu raqamdan yangi xabar kelsa, u ochiq lidga qo&apos;shiladi.</p> : (
                <DataTable columns={[{ label: "Keldi", icon: "clock" }, { label: "Manba" }, { label: "Holat" }, { label: "Nima so'radi", icon: "file" }]}>
                  {same.map((x) => (
                    <tr key={x.id} className="hover:bg-[#FAFAFB]">
                      <Td muted className="tabular-nums"><Link href={here({ l: x.id })} scroll={false} className="text-[#2E7CF6]">{dayTime(x.created_at)}</Link></Td>
                      <Td>{SOURCE[x.source] ?? x.source}</Td>
                      <Td><Badge tone={STATUS[x.status]?.tone ?? "gray"}>{STATUS[x.status]?.label ?? x.status}</Badge></Td>
                      <Td muted wrap>{x.message ?? "—"}</Td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </div>
          )
        )}
      </div>
    </aside>
  );
}

export default async function LeadsPage({ searchParams }: {
  searchParams: Promise<{ m?: string; t?: string; yangi?: string; l?: string; lt?: string; q?: string; src?: string; who?: string; dir?: string; res?: string }>;
}) {
  const me = await getMe();
  if (!can(me, "leads", "read")) notFound();
  const sp = await searchParams;
  const view: View = (VIEWS as readonly string[]).includes(sp.t ?? "") ? (sp.t as View) : "list";
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);

  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();
  const load = (cols: string) => {
    let openQ = db.from("leads").select(cols).in("status", OPEN).order("created_at", { ascending: false }).limit(500);
    let doneQ = db.from("leads").select(cols).in("status", ["booked", "lost"]).gte("created_at", monthAgo).order("created_at", { ascending: false }).limit(300);
    if (branchId) {
      openQ = openQ.or(`branch_id.eq.${branchId},branch_id.is.null`);
      doneQ = doneQ.or(`branch_id.eq.${branchId},branch_id.is.null`);
    }
    return Promise.all([openQ, doneQ]);
  };
  let [o, d] = await load(BASE + MORE);
  const ready = !o.error;   // database update 09 applied
  if (!ready) [o, d] = await load(BASE);
  const all = [...((o.data ?? []) as unknown as Lead[]), ...((d.data ?? []) as unknown as Lead[])];
  const [staff, scriptRes] = await Promise.all([
    staffNames(me!, branchId),
    db.from("call_scripts").select("id, title, body, kind").eq("active", true).order("sort").order("title"),
  ]);
  const scripts = (scriptRes.data ?? []) as Script[];

  const waiting = (l: Lead) => (l.first_response_at ? 0 : Math.floor((Date.now() - new Date(l.created_at).getTime()) / 60000));
  const isOverdue = (l: Lead) => l.status === "new" && !l.first_response_at && waiting(l) >= 15;
  const followLate = (l: Lead) => !!l.next_action_at && OPEN.includes(l.status) && new Date(l.next_action_at).getTime() < Date.now();
  const endToday = new Date(`${todayTashkent()}T23:59:59+05:00`).getTime();
  const unanswered = all.filter((l) => l.status === "new" && !l.first_response_at);
  const queue = all.filter((l) => OPEN.includes(l.status) && ((!!l.next_action_at && new Date(l.next_action_at).getTime() <= endToday) || (l.status === "new" && !l.first_response_at)))
    .sort((a, b) => new Date(a.next_action_at ?? a.created_at).getTime() - new Date(b.next_action_at ?? b.created_at).getTime());
  const overdueCount = all.filter(isOverdue).length;
  const lateCount = all.filter(followLate).length;
  const branchName = (id: string | null) => (id ? me!.branches.find((b) => b.id === id)?.name : null);
  const canEdit = can(me, "leads", "update");
  const canBook = can(me, "bookings", "create");
  const canAdd = can(me, "leads", "create");

  // Filters: search, source, owner.
  const q = (sp.q ?? "").trim().toLowerCase();
  const qd = q.replace(/\D/g, "");
  const src = SOURCE[sp.src ?? ""] ? sp.src! : "";
  const who = ["mine", "none"].includes(sp.who ?? "") ? sp.who! : "";
  const match = (l: Lead) =>
    (!q || l.name.toLowerCase().includes(q) || (qd.length >= 3 && (l.phone ?? "").includes(qd)) || (l.message ?? "").toLowerCase().includes(q))
    && (!src || l.source === src)
    && (!who || (who === "mine" ? l.assigned_to === me!.id : !l.assigned_to));
  const dirF = ["in", "out"].includes(sp.dir ?? "") ? sp.dir! : "";
  const resF = RESULT[sp.res ?? ""] || sp.res === "unreturned" ? sp.res! : "";
  const keep: Record<string, string> = { t: view === "list" ? "" : view, q: sp.q ?? "", src, who, dir: dirF, res: resF };
  const link = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...keep, ...extra })) if (v) p.set(k, v);
    const str = p.toString();
    return str ? `/app/lidlar?${str}` : "/app/lidlar";
  };
  const openId = sp.l ?? "";
  const ptab = PANEL_TABS.some((t) => t.id === sp.lt) ? sp.lt! : "card";
  const close = link({});
  const shown = all.filter(match);
  const filtered = !!(q || src || who);

  const tabs = ([
    { v: "list", label: "Ro'yxat", icon: "list" },
    { v: "kanban", label: "Kanban", icon: "kanban" },
    { v: "queue", label: `Bugungi navbat${queue.length ? ` · ${queue.length}` : ""}`, icon: "target" },
    { v: "unanswered", label: `Javobsiz${unanswered.length ? ` · ${unanswered.length}` : ""}`, icon: "alert" },
    { v: "calls", label: "Qo'ng'iroqlar", icon: "phone" },
  ] as const).map((t) => ({ href: link({ t: t.v === "list" ? "" : t.v }), label: t.label, icon: t.icon as IconName, active: view === t.v }));

  const Quick = ({ l }: { l: Lead }) => {
    if (!canEdit || !OPEN.includes(l.status)) return null;
    return (
      <div className="flex flex-wrap items-center gap-1">
        {l.status === "new" && (
          <form action={setLeadStatus}>
            <Ret href={link({})} /><input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="contacted" />
            <button className={cn(btnCls.small, "border-[#2E7CF6] bg-[#2E7CF6] text-white hover:bg-[#1F6CE5]")}>Bog&apos;landim</button>
          </form>
        )}
        {l.phone && <a href={`tel:+${l.phone}`} className={btnCls.small} title="Qo'ng'iroq qilish"><Icon name="phone" className="size-3.5" /></a>}
        {canBook && (
          <Link href={`/app/bronlar?yangi=1&lead=${l.id}&tel=${l.phone ?? ""}&ism=${encodeURIComponent(l.name)}`}
            className={cn(btnCls.small, "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D] hover:bg-[#D3F1DE]")} title="Bron qilish">
            <Icon name="calendarCheck" className="size-3.5" />
          </Link>
        )}
      </div>
    );
  };

  const Next = ({ l }: { l: Lead }) => (
    l.next_action_at && OPEN.includes(l.status)
      ? <span className={cn("text-[12px]", followLate(l) ? "font-medium text-[#C2333A]" : "text-[#3F444B]")}>{dayTime(l.next_action_at)}<span className="block truncate text-[11px] text-[#8A8F98]">{l.next_action}</span></span>
      : <span className="text-[12px] text-[#A3A8B0]">—</span>
  );

  const Table = ({ rows }: { rows: Lead[] }) => (
    <DataTable mIcon="inbox" columns={[
      { label: "Mijoz", icon: "user", m: "title" }, { label: "Manba", icon: "message", m: "status" }, { label: "Nima so'radi", icon: "file", m: "sub" },
      { label: "Mas'ul", icon: "user", m: "meta" }, { label: "Keyingi qadam", icon: "target" }, { label: "Keldi", icon: "clock", m: "date" },
      ...(canEdit ? [{ label: "", className: "w-[1%]" }] : []),
    ]}>
      {rows.map((l) => {
        const overdue = isOverdue(l);
        return (
          <tr key={l.id} className={cn("hover:bg-[#FAFAFB]", overdue && "bg-[#FFF6F7]", l.id === openId && "bg-[#F3F8FF]")}>
            <Td>
              <Link href={link({ l: l.id })} scroll={false} className="font-medium hover:text-[#2E7CF6]">{l.name || "Ismsiz"}</Link>
              {(l.repeat_count ?? 0) > 0 && <span className="ml-1.5 text-[11px] text-[#7C5CFC]">×{(l.repeat_count ?? 0) + 1}</span>}
              {l.phone && <div className="text-[12px] tabular-nums text-[#8A8F98]">{fmtPhone(l.phone)}</div>}
            </Td>
            <Td><Badge tone="gray">{SOURCE[l.source] ?? l.source}{l.channel ? ` · ${CHANNEL[l.channel] ?? ""}` : ""}</Badge><div className="text-[11px] text-[#8A8F98]">{branchName(l.branch_id) ?? ""}</div></Td>
            <Td muted wrap>
              <span className="line-clamp-2">{l.message || "—"}</span>
              {l.lost_reason && l.status === "lost" && <div className="text-[12px] text-[#E5484D]">Sabab: {l.lost_reason}</div>}
            </Td>
            <Td muted>{l.assigned_to ? staff.get(l.assigned_to) ?? "xodim" : "—"}</Td>
            <Td><Next l={l} /></Td>
            <Td muted>
              {ago(l.created_at)}
              {overdue && <div className="mt-0.5"><Badge tone="pink">{waiting(l)} daq. javobsiz</Badge></div>}
            </Td>
            {canEdit && <Td wrap><Quick l={l} /></Td>}
          </tr>
        );
      })}
    </DataTable>
  );

  // Calls journal (last 7 days) for the calls view.
  let calls: Call[] = [];
  let callsReady = ready;
  const leadNames = new Map<string, string>(all.map((l) => [l.id, l.name]));
  if (view === "calls") {
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    let cq = db.from("calls").select("id, branch_id, lead_id, client_id, staff_id, direction, phone, started_at, duration_sec, result, note, recording_url, provider")
      .gte("started_at", weekAgo).order("started_at", { ascending: false }).limit(1000);
    if (branchId) cq = cq.or(`branch_id.eq.${branchId},branch_id.is.null`);
    const cr = await cq;
    callsReady = !cr.error;
    calls = (cr.data ?? []) as unknown as Call[];
    const missingIds = [...new Set(calls.map((c) => c.lead_id).filter((x): x is string => !!x && !leadNames.has(x)))];
    if (missingIds.length) {
      const { data } = await db.from("leads").select("id, name").in("id", missingIds.slice(0, 300));
      for (const x of (data ?? []) as { id: string; name: string }[]) leadNames.set(x.id, x.name);
    }
  }
  const today = todayTashkent();
  const dayOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date(iso));
  const todayCalls = calls.filter((c) => dayOf(c.started_at) === today);
  const answeredToday = todayCalls.filter((c) => !["missed", "no_answer", "busy"].includes(c.result));
  // An incoming missed call counts as returned once a later call with the same number happened.
  const missedOpen = calls.filter((c) => c.direction === "in" && c.result === "missed"
    && !calls.some((x) => x.id !== c.id && x.phone === c.phone && new Date(x.started_at) > new Date(c.started_at)));
  const callRows = (resF === "unreturned" ? missedOpen : calls).filter((c) => (!dirF || c.direction === dirF) && (!resF || resF === "unreturned" || c.result === resF));
  const talked = calls.filter((c) => c.duration_sec > 0);

  return (
    <div className={cn(openId && "lg:pr-[760px]")}>
      <PageHeader title="Lidlar" icon="inbox" tone="pink" tabs={tabs} count={`${shown.length} ta`}
        sub={`Sayt, Telegram, Instagram va qo'ng'iroqlar bitta joyda${overdueCount ? ` · ${overdueCount} tasi 15 daqiqadan beri javobsiz` : ""}${lateCount ? ` · ${lateCount} ta keyingi qadam vaqti o'tgan` : ""}`}>
        {canAdd && <Link href={link({ yangi: "1" })} className={btnCls.primary}><Plus className="size-4" /> Yangi lid</Link>}
      </PageHeader>
      {sp.m && !openId && <Notice tone={OK.test(sp.m) ? "green" : "red"}>{sp.m}</Notice>}
      {!ready && <Notice>Mas&apos;ul, keyingi qadam, qo&apos;ng&apos;iroqlar jurnali va takror xabarlarni bitta lidga qo&apos;shish baza yangilanishi (09) qo&apos;llangandan keyin ishlaydi.</Notice>}

      {canAdd && sp.yangi === "1" && (
        <Card className="mb-4 max-md:fixed max-md:inset-0 max-md:z-[61] max-md:mb-0 max-md:overflow-y-auto max-md:rounded-none max-md:border-0 max-md:px-4 max-md:pb-[calc(24px+env(safe-area-inset-bottom))] max-md:pt-[calc(8px+env(safe-area-inset-top))]">
          <div className="mb-3 flex items-center justify-between max-md:sticky max-md:top-0 max-md:z-10 max-md:-mx-4 max-md:mb-4 max-md:border-b max-md:border-[#F1F2F4] max-md:bg-white max-md:px-4 max-md:py-2">
            <h2 className="flex items-center gap-2 text-[14px] font-semibold max-md:text-[17px]"><Icon name="plus" className="size-3.5 text-[#2E7CF6] max-md:hidden" /> Yangi lid</h2>
            <Link href={link({})} className="text-[13px] text-[#5B616B] hover:text-[#0F1115] max-md:text-[15px] max-md:text-[#2E7CF6]">Yopish</Link>
          </div>
          <form action={addLead} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Ret href={link({})} />
            <Field label="Manba">
              <select name="source" className={inputCls} defaultValue="call">
                {["call", "instagram", "telegram", "walk_in", "whatsapp", "site", "other"].map((s) => <option key={s} value={s}>{SOURCE[s]}</option>)}
              </select>
            </Field>
            <Field label="Kanal">
              <select name="channel" className={inputCls} defaultValue="">
                <option value="">—</option>
                {Object.entries(CHANNEL).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </Field>
            <Field label="Telefon"><input name="phone" inputMode="tel" placeholder="+998" className={inputCls} /></Field>
            <Field label="Ism"><input name="name" className={inputCls} /></Field>
            {!branchId && me!.branches.length > 1 ? (
              <Field label="Filial">
                <select name="branch" className={inputCls}>
                  <option value="">Hali noma&apos;lum</option>
                  {me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </Field>
            ) : <div className="hidden lg:block" />}
            <Field label="Nima so'radi" className="sm:col-span-2 lg:col-span-4"><input name="message" className={inputCls} /></Field>
            <div className="flex items-end"><SubmitButton className="w-full">Qo&apos;shish</SubmitButton></div>
          </form>
          <p className="mt-2 text-[12px] text-[#8A8F98]">Shu raqamdan 30 kun ichida ochiq lid bo&apos;lsa, yangi lid ochilmaydi: xabar o&apos;sha lidga qo&apos;shiladi.</p>
        </Card>
      )}

      {view !== "calls" && (
        <form className="mb-3 flex flex-wrap items-center gap-2 text-[12px]">
          {view !== "list" && <input type="hidden" name="t" value={view} />}
          <label className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-[#8A8F98] max-md:left-4 max-md:top-[15px]" />
            <input name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Ism, telefon yoki so'rov" className={cn(inputCls, "pl-8 max-md:h-12 max-md:rounded-full max-md:border-[#ECEDF1] max-md:pl-11")} />
          </label>
          <select name="src" defaultValue={src} className={cn(inputCls, "h-8 w-36 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}>
            <option value="">Barcha manbalar</option>
            {Object.entries(SOURCE).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
          <select name="who" defaultValue={who} className={cn(inputCls, "h-8 w-40 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}>
            <option value="">Barcha mas&apos;ullar</option><option value="mine">Mening lidlarim</option><option value="none">Mas&apos;ulsiz</option>
          </select>
          <button className={cn(btnCls.small, "h-8 max-md:h-11 max-md:rounded-full max-md:px-4")}>Qo&apos;llash</button>
          {filtered && <Link href={link({ q: "", src: "", who: "" })} className="grid size-8 place-items-center rounded-md border border-[#E3E5E9] text-[#5B616B] hover:bg-[#F5F6F8]" title="Tozalash" aria-label="Filtrlarni tozalash"><Trash2 className="size-3.5" /></Link>}
        </form>
      )}

      {view === "list" && ORDER.map((s) => {
        const rows = shown.filter((l) => l.status === s);
        const st = STATUS[s];
        return (
          <StatusGroup key={s} title={s === "booked" || s === "lost" ? `${st.label} (30 kun)` : st.label} icon={st.icon} tone={st.tone}
            count={rows.length} open={s !== "lost" && rows.length > 0} empty="Bu holatda lid yo'q.">
            <Table rows={rows} />
          </StatusGroup>
        );
      })}

      {view === "queue" && (() => {
        const rows = queue.filter(match);
        const late = rows.filter((l) => followLate(l) || isOverdue(l)).length;
        return (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
              <Stat label="Bugun bog'lanish kerak" icon="target" tone="blue" value={rows.length} />
              <Stat label="Vaqti o'tgan" icon="alert" tone="pink" value={late} warn={late > 0} />
              <Stat label="Mening navbatim" icon="user" tone="green" value={queue.filter((l) => l.assigned_to === me!.id).length} />
            </div>
            {rows.length === 0 ? <Empty>Bugun uchun navbat bo&apos;sh. Lidni ochib, &quot;Keyingi qadam&quot; vaqtini qo&apos;ying.</Empty>
              : <StatusGroup title="Bugungi navbat: avval vaqti o'tganlar" icon="target" tone="blue" count={rows.length}><Table rows={rows} /></StatusGroup>}
          </>
        );
      })()}

      {view === "unanswered" && (
        unanswered.filter(match).length === 0
          ? <Empty>Javob kutayotgan lid yo&apos;q. Zo&apos;r!</Empty>
          : <StatusGroup title="Javob kutmoqda" icon="alert" tone="pink" count={unanswered.filter(match).length}><Table rows={unanswered.filter(match)} /></StatusGroup>
      )}

      {view === "kanban" && (
        <div className="-mx-4 overflow-x-auto px-4 pb-2 md:-mx-6 md:px-6">
          <div className="flex min-w-max gap-3">
            {ORDER.map((s) => {
              const items = shown.filter((l) => l.status === s);
              const st = STATUS[s];
              return (
                <div key={s} className="w-[78vw] max-w-[260px] shrink-0 rounded-xl bg-[#F6F7F9] p-2 md:w-[240px]">
                  <div className={cn("mb-2 flex items-center gap-2 rounded-lg px-2.5 py-1.5", TONE[st.tone].bar)}>
                    <Icon name={st.icon} className={cn("size-3.5", TONE[st.tone].text)} />
                    <span className="text-[13px] font-medium">{st.label}</span>
                    <span className={cn("rounded-md px-1.5 text-[12px]", TONE[st.tone].badge)}>{items.length}</span>
                  </div>
                  <div className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto">
                    {items.length === 0 && <p className="px-3 py-4 text-[12px] text-[#A3A8B0]">Bo&apos;sh</p>}
                    {items.map((l) => (
                      <Link key={l.id} href={link({ l: l.id })} scroll={false}
                        className={cn("block rounded-xl border bg-white p-3 hover:border-[#C9D7F0]", isOverdue(l) || followLate(l) ? "border-[#F6CDD3]" : "border-[#ECEEF1]", l.id === openId && "border-[#2E7CF6]")}>
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="gray">{SOURCE[l.source] ?? l.source}</Badge>
                          <span className="text-[12px] text-[#8A8F98]">{ago(l.created_at)}</span>
                        </div>
                        <div className="mt-2 truncate text-[13px] font-medium">{l.name || "Ismsiz"}</div>
                        {l.message && <div className="mt-0.5 line-clamp-2 text-[12px] text-[#5B616B]">{l.message}</div>}
                        {l.phone && <div className="mt-1 text-[12px] tabular-nums text-[#8A8F98]">{fmtPhone(l.phone)}</div>}
                        <div className="mt-2 flex flex-wrap gap-1">
                          {isOverdue(l) && <Badge tone="pink">{waiting(l)} daq. javobsiz</Badge>}
                          {l.next_action_at && OPEN.includes(l.status) && <Badge tone={followLate(l) ? "pink" : "blue"}>{dayTime(l.next_action_at)}</Badge>}
                          {l.assigned_to && <Badge tone="gray">{staff.get(l.assigned_to) ?? "xodim"}</Badge>}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "calls" && (
        !callsReady ? <Empty>Qo&apos;ng&apos;iroqlar jurnali baza yangilanishi (09) qo&apos;llangandan keyin ishlaydi.</Empty> : (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              <Stat label="Bugun qo'ng'iroqlar" icon="phone" tone="blue" value={todayCalls.length} hint={`${todayCalls.filter((c) => c.direction === "in").length} kiruvchi · ${todayCalls.filter((c) => c.direction === "out").length} chiquvchi`} />
              <Stat label="Bugun gaplashildi" icon="check" tone="green" value={answeredToday.length} />
              <Stat label="Qayta qo'ng'iroq qilinmagan" icon="alert" tone="pink" value={missedOpen.length} warn={missedOpen.length > 0} hint="O'tkazib yuborilgan kiruvchilar, 7 kun" />
              <Stat label="O'rtacha suhbat" icon="clock" tone="amber" value={talked.length ? dur(Math.round(talked.reduce((t, c) => t + c.duration_sec, 0) / talked.length)) : "—"} />
            </div>
            {canAdd && (
              <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_300px]">
                <Card>
                  <h2 className="mb-3 text-[14px] font-semibold">Qo&apos;ng&apos;iroqni yozish</h2>
                  <CallForm ret={link({})} branchId={branchId} ready={ready} />
                  <p className="mt-2 text-[12px] text-[#8A8F98]">Kiruvchi qo&apos;ng&apos;iroqda shu raqamdan ochiq lid bo&apos;lmasa, yangi lid ochiladi. IP-telefoniya ulanganda qo&apos;ng&apos;iroqlar bu yerga o&apos;zi tushadi.</p>
                </Card>
                <Card><h2 className="mb-3 text-[14px] font-semibold">Suhbat skriptlari</h2><Scripts scripts={scripts} /></Card>
              </div>
            )}
            <form className="mb-3 flex flex-wrap items-center gap-2 text-[12px]">
              <input type="hidden" name="t" value="calls" />
              <select name="dir" defaultValue={dirF} className={cn(inputCls, "h-8 w-36 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}><option value="">Barcha yo&apos;nalish</option><option value="in">Kiruvchi</option><option value="out">Chiquvchi</option></select>
              <select name="res" defaultValue={resF} className={cn(inputCls, "h-8 w-52 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}>
                <option value="">Barcha natijalar</option><option value="unreturned">Qayta qo&apos;ng&apos;iroq qilinmagan</option>
                {Object.entries(RESULT).map(([v, r]) => <option key={v} value={v}>{r.label}</option>)}
              </select>
              <button className={cn(btnCls.small, "h-8 max-md:h-11 max-md:rounded-full max-md:px-4")}>Qo&apos;llash</button>
              <span className="text-[#8A8F98]">So&apos;nggi 7 kun · {callRows.length} ta</span>
            </form>
            {callRows.length === 0 ? <Empty>Qo&apos;ng&apos;iroq yo&apos;q.</Empty> : (
              <DataTable mIcon="phone" columns={[{ label: "Vaqt", icon: "clock", m: "date" }, { label: "Kim", icon: "phone", m: "title" }, { label: "Natija", m: "status" }, { label: "Davomiyligi", m: "meta" }, { label: "Xodim", icon: "user" }, { label: "Izoh", icon: "file", m: "sub" }]}>
                {callRows.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFB]">
                    <Td muted className="tabular-nums">{dayTime(c.started_at)}<div className="text-[11px]">{c.direction === "in" ? "Kiruvchi" : "Chiquvchi"}{c.provider !== "manual" ? ` · ${c.provider}` : ""}</div></Td>
                    <Td>
                      {c.lead_id ? <Link href={link({ l: c.lead_id, lt: "calls" })} scroll={false} className="font-medium hover:text-[#2E7CF6]">{leadNames.get(c.lead_id) || "Ismsiz"}</Link> : <span className="text-[#8A8F98]">Lidsiz</span>}
                      {c.phone && <div className="text-[12px] tabular-nums"><a href={`tel:+${c.phone}`} className="text-[#8A8F98] hover:text-[#2E7CF6]">{fmtPhone(c.phone)}</a></div>}
                    </Td>
                    <Td><Badge tone={RESULT[c.result]?.tone ?? "gray"}>{RESULT[c.result]?.label ?? c.result}</Badge></Td>
                    <Td muted className="tabular-nums">{dur(c.duration_sec)}</Td>
                    <Td muted>{c.staff_id ? staff.get(c.staff_id) ?? "xodim" : "—"}</Td>
                    <Td muted wrap>{c.note ?? "—"}{c.recording_url && <div><a href={c.recording_url} target="_blank" rel="noreferrer" className="text-[#2E7CF6]">Yozuvni tinglash</a></div>}</Td>
                  </tr>
                ))}
              </DataTable>
            )}
          </>
        )
      )}

      {openId && (
        <>
          {sp.m && <div className="fixed bottom-16 right-6 z-[60] max-w-sm"><Notice tone={OK.test(sp.m) ? "green" : "red"}>{sp.m}</Notice></div>}
          <LeadPanel me={me!} id={openId} tab={ptab} close={close} here={link} staff={staff} scripts={scripts} ready={ready} canEdit={canEdit} canBook={canBook} />
        </>
      )}
    </div>
  );
}
