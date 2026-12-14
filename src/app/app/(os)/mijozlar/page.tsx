import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import { can, getMe, osDb, type OsMe } from "@/lib/os/session";
import { clientStats, EMPTY_STATS, phoneDigits, segmentOf, type ClientStats } from "@/lib/os/clients";
import { cn } from "@/lib/utils";
import { Badge, btnCls, DataTable, dayTime, Empty, inputCls, Notice, som, Td, type Tone } from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { tashkentDay } from "../../_ui/dates";
import { ClientTable, type ClientRow } from "../../_ui/ClientTable";
import { EscClose, PhoneField, PhotoField } from "../../_ui/ClientBits";
import { sellSubscription, updateClient, updateSubscription } from "./actions";

export const metadata = { title: "Mijozlar" };

const SEGMENTS: { id: string; label: string; hint: string }[] = [
  { id: "new", label: "Yangi", hint: "bitta tashrif yoki hali kelmagan" },
  { id: "repeat", label: "Qayta keluvchi", hint: "2 va undan ko'p tashrif" },
  { id: "lost", label: "Yo'qolgan", hint: "90 kundan beri kelmagan" },
  { id: "sub", label: "Abonementi tugayapti", hint: "2 tadan kam seans qolgan yoki 14 kun ichida muddati tugaydi" },
];
const F_VISITS: Record<string, string> = { "0": "Hali kelmagan", "1": "1 ta tashrif", "2-4": "2–4 tashrif", "5": "5 va ko'p" };
const F_CLIENTS: Record<string, string> = { month: "Bu oy qo'shilgan", bday: "Shu oy tug'ilgan", debt: "Qarzdorlar", blocked: "Onlayn yozilish taqiqlangan" };
const F_SALES: Record<string, string> = { "0": "Sotuvsiz", lt1: "1 mln gacha", "1-5": "1–5 mln", "5": "5 mln dan ko'p" };
const STATE: Record<string, { label: string; tone: Tone }> = {
  requested: { label: "So'rov", tone: "pink" }, confirmed: { label: "Tasdiqlangan", tone: "blue" }, arrived: { label: "Keldi", tone: "amber" },
  in_progress: { label: "Jarayonda", tone: "violet" }, completed: { label: "Yakunlandi", tone: "green" }, no_show: { label: "Kelmadi", tone: "gray" },
  cancelled: { label: "Bekor", tone: "gray" },
};
const SOURCES: Record<string, string> = { call: "Qo'ng'iroq", instagram: "Instagram", telegram: "Telegram", walk_in: "O'zi keldi", site: "Sayt", whatsapp: "WhatsApp", other: "Boshqa" };
const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "card", label: "Mijoz kartasi", icon: "user" }, { id: "visits", label: "Tashriflar tarixi", icon: "file" },
  { id: "stats", label: "Statistika", icon: "trend" }, { id: "msgs", label: "Xabarlar va qo'ng'iroqlar", icon: "phone" },
  { id: "loyalty", label: "Sodiqlik va abonementlar", icon: "sparkle" }, { id: "notify", label: "Eslatmalar", icon: "message" },
];
const PER_PAGE = 25;
const OFF = ["cancelled", "no_show", "requested"];

type Client = {
  id: string; full_name: string | null; phone: string; notes: string | null; source: string | null; created_at: string; birthday: string | null;
  extra_phone?: string | null; email?: string | null; card_number?: string | null; block_online?: boolean; gender?: string | null;
  importance?: string | null; discount?: number | null; category?: string | null; photo?: string | null;
};
const split = (n: string | null) => { const [f, ...r] = (n ?? "").trim().split(/\s+/); return [f ?? "", r.join(" ")]; };
const fmtPhone = (p: string) => {
  const d = phoneDigits(p);
  return d.length === 12 && d.startsWith("998") ? `+998 ${d.slice(3, 5)} ${d.slice(5, 8)}-${d.slice(8, 10)}-${d.slice(10)}` : d ? `+${d}` : "—";
};

function Lbl({ children }: { children: React.ReactNode }) {
  return <div className="mb-1 text-[11px] text-[#8A8F98]">{children}</div>;
}
function Tile({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-[#ECEEF1] px-3 py-2">
      <div className="text-[11px] text-[#8A8F98]">{k}</div>
      <div className="truncate text-[14px] font-semibold tabular-nums">{v}</div>
    </div>
  );
}

async function ClientPanel({ me, id, tab, close, here, seesMoney, onlyDebt }: {
  me: OsMe; id: string; tab: string; close: string; here: (extra: Record<string, string>) => string; seesMoney: boolean; onlyDebt: boolean;
}) {
  const db = (await osDb())!;
  const full = await db.from("clients").select("id, full_name, phone, notes, source, created_at, birthday, extra_phone, email, card_number, block_online, gender, importance, discount, category, photo").eq("id", id).maybeSingle();
  const ready = !full.error;   // database update 07 applied
  const basic = ready ? null : await db.from("clients").select("id, full_name, phone, notes, source, created_at, birthday, extra_phone").eq("id", id).maybeSingle();
  const c = (ready ? full.data : basic?.data) as unknown as Client | null;
  if (!c) {
    return (
      <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-[820px] border-l border-[#E3E5E9] bg-white p-5 shadow-[-12px_0_40px_rgba(16,24,40,0.12)]">
        <Link href={close} scroll={false} className="float-right rounded-md p-1.5 hover:bg-[#F1F2F4]" aria-label="Yopish"><X className="size-4" /></Link>
        <p className="text-[13px] text-[#5B616B]">Mijoz topilmadi yoki uni ko&apos;rishga ruxsat yo&apos;q.</p>
      </aside>
    );
  }
  const [stats, { data: bData }, { data: lData }, { data: depData }] = await Promise.all([
    clientStats(db, [c.id], seesMoney),
    db.from("bookings").select("id, starts_at, ends_at, state, service, guests, total, paid, branch_id, source, created_at").eq("client_id", c.id).order("starts_at", { ascending: false }).limit(300),
    can(me, "leads", "read") ? db.from("leads").select("id, source, message, status, created_at").eq("client_id", c.id).order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] }),
    seesMoney ? db.from("payments").select("amount, is_refund").eq("client_id", c.id).eq("method", "deposit") : Promise.resolve({ data: [] }),
  ]);
  const s: ClientStats = stats.get(c.id) ?? EMPTY_STATS;
  type Bk = { id: string; starts_at: string | null; ends_at: string | null; state: string; service: string | null; guests: number; total: number; paid: number; branch_id: string | null; source: string | null; created_at: string };
  const bookings = (bData ?? []) as Bk[];
  const leads = (lData ?? []) as { id: string; source: string; message: string | null; status: string; created_at: string }[];
  const deposits = ((depData ?? []) as { amount: number; is_refund: boolean }[]).reduce((t, p) => t + (p.is_refund ? -p.amount : p.amount), 0);
  const debtOf = (b: Bk) => (OFF.includes(b.state) ? 0 : Math.max(0, (b.total ?? 0) - (b.paid ?? 0)));
  const balance = (s.paid ?? 0) - s.sold;
  const [first, last] = split(c.full_name);
  const canEdit = can(me, "clients", "update");
  const digits = phoneDigits(c.phone);
  const seg = segmentOf(s);
  const nowIso = new Date().toISOString();
  const done = bookings.filter((b) => !OFF.includes(b.state) && b.starts_at && b.starts_at <= nowIso);
  const upcoming = bookings.filter((b) => b.starts_at && b.starts_at > nowIso && !OFF.includes(b.state));
  const services = new Map<string, number>();
  for (const b of done) if (b.service) services.set(b.service, (services.get(b.service) ?? 0) + 1);
  const favourite = [...services.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const debtCount = bookings.filter((b) => debtOf(b) > 0).length;
  // Subscriptions and the reminder log come with database update 08.
  type Sub = { id: string; title: string; sessions_total: number; sessions_used: number; sessions_left: number; starts_on: string; expires_on: string | null; price: number; state: string; note: string | null; branch_id: string | null };
  const [subsRes, prodRes, logRes] = await Promise.all([
    db.from("client_subscriptions_v").select("id, title, sessions_total, sessions_used, sessions_left, starts_on, expires_on, price, state, note, branch_id").eq("client_id", c.id).order("created_at", { ascending: false }),
    db.from("products").select("id, name, price, sessions, valid_days, product_categories!inner(kind)").eq("active", true).eq("product_categories.kind", "subscription"),
    db.from("reminder_log").select("id, kind, channel, status, body, created_at").eq("client_id", c.id).order("created_at", { ascending: false }).limit(30),
  ]);
  const subsReady = !subsRes.error;
  const subs = (subsRes.data ?? []) as Sub[];
  const subProducts = (prodRes.data ?? []) as unknown as { id: string; name: string; price: number; sessions: number | null; valid_days: number | null }[];
  const logs = (logRes.data ?? []) as { id: string; kind: string; channel: string; status: string; body: string; created_at: string }[];
  const SUB_STATE: Record<string, { label: string; tone: Tone }> = {
    active: { label: "Faol", tone: "green" }, frozen: { label: "To'xtatilgan", tone: "amber" }, cancelled: { label: "Bekor", tone: "gray" },
    expired: { label: "Muddati o'tgan", tone: "pink" }, used_up: { label: "Seanslar tugagan", tone: "gray" },
  };
  const KIND: Record<string, string> = { confirm: "Bron tasdig'i", before: "Tashrif oldidan", noshow: "Kelmaganga", sub_ending: "Abonement tugayapti" };
  const ymd = (d: string | null) => (d ? d.split("-").reverse().join(".") : "muddatsiz");

  return (
    <aside className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[820px] flex-col border-l border-[#E3E5E9] bg-white shadow-[-12px_0_40px_rgba(16,24,40,0.12)]">
      <EscClose href={close} />
      <div className="flex items-center gap-1 overflow-x-auto border-b border-[#ECEEF1] px-3 py-2">
        {TABS.map((t) => (
          <Link key={t.id} href={here({ c: c.id, ct: t.id === "card" ? "" : t.id })} scroll={false}
            className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-[12px]", tab === t.id ? "bg-[#F1F2F4] font-medium text-[#0F1115]" : "text-[#5B616B] hover:bg-[#F5F6F8]")}>
            <Icon name={t.icon} className="size-3.5" />{t.label}
          </Link>
        ))}
        <Link href={close} scroll={false} className="ml-auto shrink-0 rounded-md p-1.5 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Yopish (Esc)" title="Yopish (Esc)"><X className="size-4" /></Link>
      </div>

      <div className="flex flex-wrap items-center gap-2 px-5 pt-4">
        <h2 className="truncate text-[20px] font-semibold tracking-[-0.01em]">{c.full_name || "Ismsiz"}</h2>
        <Badge tone={seg === "new" ? "blue" : seg === "repeat" ? "green" : "pink"}>{SEGMENTS.find((x) => x.id === seg)?.label}</Badge>
        {c.block_online && <Badge tone="pink">Onlayn yozilish taqiqlangan</Badge>}
        {can(me, "bookings", "create") && digits && (
          <Link href={`/app/bronlar?yangi=1&tel=${digits}&ism=${encodeURIComponent(c.full_name ?? "")}`} className={cn(btnCls.small, "ml-auto")}>Yangi bron</Link>
        )}
      </div>

      {tab === "card" ? (
        <form action={updateClient} className="flex min-h-0 flex-1 flex-col">
          <input type="hidden" name="id" value={c.id} /><input type="hidden" name="back" value={here({ c: c.id })} /><input type="hidden" name="card_form" value="1" />
          <div className="grid flex-1 gap-5 overflow-y-auto px-5 py-3 md:grid-cols-[1fr_210px]">
            <fieldset disabled={!canEdit} className="grid content-start gap-3 md:grid-cols-2">
              <div className="md:col-span-2"><Lbl>Ism</Lbl><input name="first" defaultValue={first} className={inputCls} /></div>
              <div className="md:col-span-2"><Lbl>Familiya</Lbl><input name="last" defaultValue={last} placeholder="Familiya" className={inputCls} /></div>
              <div><Lbl>Telefon</Lbl><PhoneField name="phone" value={c.phone} label="Telefon" /></div>
              <div><Lbl>Qo&apos;shimcha telefon</Lbl><PhoneField name="extra_phone" value={c.extra_phone ?? ""} label="Qo'shimcha telefon" /></div>
              {ready && <>
                <div className="md:col-span-2"><Lbl>Email</Lbl><input name="email" type="email" defaultValue={c.email ?? ""} placeholder="example@gmail.com" className={inputCls} /></div>
              </>}
              <div><Lbl>Tug&apos;ilgan sana</Lbl><input name="birthday" type="date" defaultValue={c.birthday ?? ""} className={inputCls} /></div>
              {ready ? <>
                <div><Lbl>Jinsi</Lbl>
                  <select name="gender" defaultValue={c.gender ?? ""} className={inputCls}><option value="">Tanlanmagan</option><option value="female">Ayol</option><option value="male">Erkak</option></select>
                </div>
                <div className="md:col-span-2"><Lbl>Muhimlik darajasi</Lbl>
                  <select name="importance" defaultValue={c.importance ?? ""} className={inputCls}>
                    <option value="">Darajasiz</option><option value="a">A · eng muhim</option><option value="b">B</option><option value="c">C</option>
                  </select>
                </div>
                <div><Lbl>Karta raqami</Lbl><input name="card_number" defaultValue={c.card_number ?? ""} placeholder="000 000 000" className={inputCls} /></div>
                <div><Lbl>Chegirma, %</Lbl><input name="discount" inputMode="decimal" defaultValue={String(c.discount ?? 0)} className={inputCls} /></div>
                <label className="flex cursor-pointer items-center gap-2.5 py-1 text-[13px] md:col-span-2">
                  <input type="checkbox" name="block_online" defaultChecked={!!c.block_online} className="peer sr-only" />
                  <span className="relative h-5 w-9 shrink-0 rounded-full bg-[#DADDE3] transition after:absolute after:left-0.5 after:top-0.5 after:size-4 after:rounded-full after:bg-white after:transition peer-checked:bg-[#2E7CF6] peer-checked:after:translate-x-4" />
                  Onlayn yozilishni taqiqlash
                </label>
              </> : <div />}
              <div><Lbl>Izoh</Lbl><textarea name="notes" rows={4} defaultValue={c.notes ?? ""} placeholder="allergiya, afzal ko'rgan mutaxassis, xohishlari" className={cn(inputCls, "h-auto py-1.5")} /></div>
              {ready && (
                <div><Lbl>Kategoriya</Lbl>
                  <input name="category" list="client-cats" defaultValue={c.category ?? ""} placeholder="Tanlanmagan" className={inputCls} />
                  <datalist id="client-cats"><option value="VIP" /><option value="Doimiy" /><option value="Korporativ" /><option value="Sertifikat egasi" /><option value="Bloger" /></datalist>
                </div>
              )}
              {!ready && <p className="text-[11px] text-[#8A8F98] md:col-span-2">Email, jins, muhimlik darajasi, karta, chegirma, onlayn taqiq, kategoriya va rasm baza yangilangandan keyin ochiladi.</p>}
            </fieldset>

            <div className="flex flex-col gap-4 border-[#ECEEF1] md:border-l md:pl-5">
              {ready ? <PhotoField current={c.photo ?? null} /> : <div className="grid size-24 place-items-center rounded-xl bg-[#EEF0FB]"><Icon name="user" className="size-9 text-[#7C86C9]" /></div>}
              <div>
                <h3 className="mb-2 text-[14px] font-semibold">Hisob tarixi</h3>
                <Lbl>Sotilgan xizmat va tovarlar, so&apos;m</Lbl>
                <div className="rounded-lg border border-[#E3E5E9] px-2.5 py-1.5 tabular-nums">{som(s.sold)}</div>
                <p className="mb-2.5 mt-1 text-[11px] text-[#8A8F98]">{s.visits} ta tashrif uchun</p>
                {seesMoney && <>
                  <Lbl>Kassaga to&apos;langan, so&apos;m</Lbl>
                  <div className="mb-2.5 rounded-lg border border-[#E3E5E9] px-2.5 py-1.5 tabular-nums">{som(s.paid ?? 0)}</div>
                  <Lbl>Balans, so&apos;m</Lbl>
                  <div className={cn("mb-2.5 rounded-lg border px-2.5 py-1.5 tabular-nums", balance < 0 ? "border-[#F6CDD3] bg-[#FFF6F7] text-[#E5484D]" : "border-[#E3E5E9]")}>{balance < 0 ? "−" : ""}{som(Math.abs(balance))}</div>
                  <Lbl>Depozitlar, so&apos;m</Lbl>
                  <div className="mb-2.5 rounded-lg border border-[#E3E5E9] px-2.5 py-1.5 tabular-nums">{som(deposits)}</div>
                </>}
                <Link href={here({ c: c.id, ct: "visits", debt: "1" })} scroll={false} className={cn(btnCls.small, "w-full")}>Qarzli tashriflar · {debtCount}</Link>
              </div>
              <div>
                <h3 className="text-[13px] font-semibold">Mobil ilova</h3>
                <p className="text-[12px] text-[#8A8F98]">Ma&apos;lumot yo&apos;q</p>
              </div>
            </div>
          </div>
          {canEdit && (
            <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-[#ECEEF1] bg-white px-5 py-2.5">
              <Link href={close} scroll={false} className={btnCls.ghost}>Yopish</Link>
              <button type="submit" className="inline-flex h-8 items-center rounded-lg bg-[#FFD666] px-4 text-[13px] font-medium text-[#5C3B00] hover:bg-[#FFCB3D]">Saqlash</button>
            </div>
          )}
        </form>
      ) : (
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {tab === "visits" && (
            <>
              <div className="mb-2 flex items-center gap-2 text-[12px]">
                <Link href={here({ c: c.id, ct: "visits" })} scroll={false} className={cn("rounded-md border px-2 py-0.5", !onlyDebt ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9]")}>Hammasi · {bookings.length}</Link>
                <Link href={here({ c: c.id, ct: "visits", debt: "1" })} scroll={false} className={cn("rounded-md border px-2 py-0.5", onlyDebt ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9]")}>Qarzli · {debtCount}</Link>
              </div>
              {(onlyDebt ? bookings.filter((b) => debtOf(b) > 0) : bookings).length === 0 ? <Empty>{onlyDebt ? "Qarzli tashrif yo'q." : "Bron yo'q."}</Empty> : (
                <DataTable mIcon="calendar" columns={[{ label: "Sana", icon: "calendar", m: "title" }, { label: "Xizmat", icon: "sparkle", m: "sub" }, { label: "Filial", icon: "building", m: "hide" }, { label: "Summa", icon: "coins", m: "amount" }, { label: "Holat", icon: "dot", m: "status" }]}>
                  {(onlyDebt ? bookings.filter((b) => debtOf(b) > 0) : bookings).map((b) => (
                    <tr key={b.id} className="hover:bg-[#FAFAFB]">
                      <Td className="tabular-nums">{b.starts_at ? <Link href={`/app/bronlar?d=${tashkentDay(b.starts_at)}&b=${b.id}`} className="text-[#2E7CF6] hover:underline">{dayTime(b.starts_at)}</Link> : "—"}</Td>
                      <Td muted>{b.service ?? "—"}{b.guests > 1 ? ` · ${b.guests} kishi` : ""}</Td>
                      <Td muted>{me.branches.find((x) => x.id === b.branch_id)?.name ?? "—"}</Td>
                      <Td className="tabular-nums">{b.total ? som(b.total) : "—"}{debtOf(b) > 0 ? <span className="text-[#E5484D]"> · qarz {som(debtOf(b))}</span> : null}</Td>
                      <Td><Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge></Td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </>
          )}

          {tab === "stats" && (
            <div className="grid gap-2 sm:grid-cols-3">
              <Tile k="Tashriflar" v={String(s.visits)} />
              <Tile k="Kelajakdagi bronlar" v={String(s.upcoming)} />
              <Tile k="Kelmagan" v={String(s.noShows)} />
              <Tile k="Bekor qilingan" v={String(bookings.filter((b) => b.state === "cancelled").length)} />
              <Tile k="O'rtacha chek" v={s.visits ? som(Math.round(s.sold / s.visits)) : "—"} />
              <Tile k="Jami sotilgan" v={som(s.sold)} />
              <Tile k="Birinchi tashrif" v={s.first ? dayTime(s.first) : "—"} />
              <Tile k="Oxirgi tashrif" v={s.last ? dayTime(s.last) : "—"} />
              <Tile k="Ko'p olgan xizmati" v={favourite ?? "—"} />
              <Tile k="Qayerdan kelgan" v={SOURCES[c.source ?? ""] ?? c.source ?? "—"} />
              <Tile k="Bazaga qo'shilgan" v={dayTime(c.created_at)} />
              <Tile k="Qarz" v={som(bookings.reduce((t, b) => t + debtOf(b), 0))} />
            </div>
          )}

          {tab === "msgs" && (
            <>
              {digits && (
                <div className="mb-3 flex gap-1.5">
                  <a href={`tel:+${digits}`} className={btnCls.small}>Qo&apos;ng&apos;iroq</a>
                  <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className={btnCls.small}>WhatsApp</a>
                  <a href={`https://t.me/+${digits}`} target="_blank" rel="noreferrer" className={btnCls.small}>Telegram</a>
                </div>
              )}
              <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">Murojaatlar · {leads.length}</h3>
              {leads.length === 0 ? <Empty>Murojaat yo&apos;q.</Empty> : (
                <DataTable columns={[{ label: "Sana", icon: "clock" }, { label: "Manba", icon: "message" }, { label: "Nima so'radi", icon: "file" }]}>
                  {leads.map((l) => <tr key={l.id}><Td muted className="tabular-nums">{dayTime(l.created_at)}</Td><Td>{SOURCES[l.source] ?? l.source}</Td><Td muted wrap>{l.message ?? "—"}</Td></tr>)}
                </DataTable>
              )}
              <p className="mt-3 text-[11px] text-[#8A8F98]">Qo&apos;ng&apos;iroqlar yozuvi IP-telefoniya ulanganidan keyin shu yerda chiqadi.</p>
            </>
          )}

          {tab === "loyalty" && (
            <>
              <div className="grid gap-2 sm:grid-cols-4">
                <Tile k="Chegirma" v={`${c.discount ?? 0}%`} />
                <Tile k="Karta raqami" v={c.card_number || "—"} />
                <Tile k="Kategoriya" v={c.category || "—"} />
                <Tile k="Muhimlik darajasi" v={c.importance ? c.importance.toUpperCase() : "Darajasiz"} />
              </div>
              <h3 className="mb-1.5 mt-4 text-[13px] font-semibold">Abonementlar</h3>
              {!subsReady ? <Empty>Abonementlar hisobi baza yangilangandan (08) keyin ishlaydi.</Empty> : (
                <>
                  {subs.length === 0 && <p className="mb-2 text-[12px] text-[#8A8F98]">Bu mijozda abonement yo&apos;q.</p>}
                  {subs.map((x) => (
                    <div key={x.id} className="mb-2 rounded-lg border border-[#ECEEF1] px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium">{x.title}</span>
                        <Badge tone={SUB_STATE[x.state]?.tone}>{SUB_STATE[x.state]?.label ?? x.state}</Badge>
                        <span className="ml-auto text-[12px] tabular-nums text-[#5B616B]">{som(x.price)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F1F2F4]"><div className="h-full rounded-full bg-[#2E7CF6]" style={{ width: `${Math.min(100, (x.sessions_used / x.sessions_total) * 100)}%` }} /></div>
                      <div className="mt-1 flex flex-wrap gap-x-3 text-[12px] text-[#5B616B]">
                        <span><b className="text-[#0F1115]">{x.sessions_left}</b> / {x.sessions_total} seans qoldi</span>
                        <span>{ymd(x.starts_on)} – {ymd(x.expires_on)}</span>
                        {x.branch_id && <span>{me.branches.find((br) => br.id === x.branch_id)?.name}</span>}
                        {x.note && <span>· {x.note}</span>}
                      </div>
                      {canEdit && (
                        <details className="mt-1.5">
                          <summary className="cursor-pointer list-none text-[12px] text-[#2E7CF6] hover:underline [&::-webkit-details-marker]:hidden">O&apos;zgartirish</summary>
                          <form action={updateSubscription} className="mt-1.5 flex flex-wrap items-end gap-1.5">
                            <input type="hidden" name="id" value={x.id} /><input type="hidden" name="back" value={here({ c: c.id, ct: "loyalty" })} />
                            <label className="text-[11px] text-[#8A8F98]">Holati<select name="status" defaultValue={["active", "frozen", "cancelled"].includes(x.state) ? x.state : "active"} className={cn(inputCls, "mt-0.5 w-36")}>
                              <option value="active">Faol</option><option value="frozen">To&apos;xtatilgan</option><option value="cancelled">Bekor qilingan</option></select></label>
                            <label className="text-[11px] text-[#8A8F98]">Tugash sanasi<input name="expires_on" type="date" defaultValue={x.expires_on ?? ""} className={cn(inputCls, "mt-0.5 w-40")} /></label>
                            <label className="text-[11px] text-[#8A8F98]">Izoh<input name="note" defaultValue={x.note ?? ""} className={cn(inputCls, "mt-0.5 w-48")} /></label>
                            <button className={btnCls.small}>Saqlash</button>
                          </form>
                        </details>
                      )}
                    </div>
                  ))}
                  {canEdit && (subProducts.length > 0 ? (
                    <form action={sellSubscription} className="mt-3 grid gap-2 rounded-lg bg-[#F8F8FA] p-3 sm:grid-cols-4">
                      <input type="hidden" name="client" value={c.id} /><input type="hidden" name="back" value={here({ c: c.id, ct: "loyalty" })} />
                      <label className="text-[11px] text-[#8A8F98] sm:col-span-2">Abonement
                        <select name="product" required className={cn(inputCls, "mt-0.5")}>
                          {subProducts.map((p) => <option key={p.id} value={p.id} disabled={!p.sessions}>{p.name} · {som(p.price)}{p.sessions ? ` · ${p.sessions} seans` : " · seanslar yozilmagan"}{p.valid_days ? ` · ${p.valid_days} kun` : ""}</option>)}
                        </select>
                      </label>
                      <label className="text-[11px] text-[#8A8F98]">Boshlanishi<input name="starts_on" type="date" className={cn(inputCls, "mt-0.5")} /></label>
                      <label className="text-[11px] text-[#8A8F98]">Narxi (bo&apos;sh = katalogdagi)<input name="price" inputMode="numeric" className={cn(inputCls, "mt-0.5")} /></label>
                      <label className="text-[11px] text-[#8A8F98]">Filial
                        <select name="branch" className={cn(inputCls, "mt-0.5")}><option value="">Barcha filiallar</option>{me.branches.map((br) => <option key={br.id} value={br.id}>{br.name}</option>)}</select>
                      </label>
                      <label className="text-[11px] text-[#8A8F98] sm:col-span-2">Izoh<input name="note" className={cn(inputCls, "mt-0.5")} /></label>
                      <div className="flex items-end"><button className={btnCls.primary}>Abonement sotish</button></div>
                      <p className="text-[11px] text-[#8A8F98] sm:col-span-4">Pulni kassada yoki bron oynasida qabul qilasiz. Seans bronda &quot;Seans yechish&quot; bilan ayiriladi.</p>
                    </form>
                  ) : <p className="mt-2 text-[12px] text-[#8A8F98]">Mahsulotlar bo&apos;limida &quot;Abonementlar&quot; toifasiga mahsulot qo&apos;shing.</p>)}
                </>
              )}
              <p className="mt-3 text-[11px] text-[#8A8F98]">Bonus va keshbek dasturi keyingi bosqichda ulanadi.</p>
            </>
          )}

          {tab === "notify" && (
            <>
              <h3 className="mb-1.5 text-[12px] font-medium text-[#8A8F98]">Kelajakdagi bronlar · {upcoming.length}</h3>
              {upcoming.length === 0 && <Empty>Kelajakdagi bron yo&apos;q.</Empty>}
              {upcoming.map((b) => (
                <div key={b.id} className="flex items-center justify-between border-b border-[#ECEEF1] py-1.5 text-[13px]">
                  <span className="tabular-nums">{dayTime(b.starts_at)}</span><span className="text-[#5B616B]">{b.service ?? "—"}</span>
                </div>
              ))}
              <h3 className="mb-1.5 mt-4 text-[12px] font-medium text-[#8A8F98]">Eslatmalar jurnali · {logs.length}</h3>
              {logs.length === 0 && <p className="text-[12px] text-[#8A8F98]">Hali eslatma yozilmagan.</p>}
              {logs.map((l) => (
                <div key={l.id} className="border-b border-[#ECEEF1] py-1.5 text-[12px]">
                  <div className="flex items-center gap-2"><span className="font-medium">{KIND[l.kind] ?? l.kind}</span><Badge tone={l.status === "sent" ? "green" : l.status === "failed" ? "pink" : "gray"}>{l.status === "dry_run" ? "sinov, yuborilmadi" : l.status === "sent" ? "yuborildi" : l.status === "failed" ? "xato" : "o'tkazildi"}</Badge><span className="text-[#8A8F98]">{l.channel === "telegram" ? "Telegram" : "SMS"}</span><span className="ml-auto tabular-nums text-[#8A8F98]">{dayTime(l.created_at)}</span></div>
                  <p className="mt-0.5 text-[#5B616B]">{l.body}</p>
                </div>
              ))}
              <p className="mt-3 text-[11px] text-[#8A8F98]">Eslatmalar hozir sinov rejimida: matn tayyorlanadi va shu yerga yoziladi, mijozga hech narsa yuborilmaydi.</p>
            </>
          )}
        </div>
      )}
    </aside>
  );
}

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!can(me, "clients", "read")) notFound();
  const sp = await searchParams;
  const db = (await osDb())!;
  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");

  const full = await db.from("clients").select("id, full_name, phone, notes, source, created_at, birthday, email, card_number, block_online").order("created_at", { ascending: false }).limit(10000);
  const basic = full.error ? await db.from("clients").select("id, full_name, phone, notes, source, created_at, birthday").order("created_at", { ascending: false }).limit(10000) : null;
  const stats = await clientStats(db, null, seesMoney);
  const all = (((full.error ? basic?.data : full.data) ?? []) as unknown as Client[]).map((c) => {
    const s: ClientStats = stats.get(c.id) ?? EMPTY_STATS;
    return { ...c, s, seg: segmentOf(s), debt: seesMoney ? Math.max(0, s.sold - (s.paid ?? 0)) : 0 };
  });

  // Clients whose subscription is ending: 2 sessions or fewer left, or it ends within 14 days (database update 08).
  const endSoon = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const subQ = await db.from("client_subscriptions_v").select("client_id, sessions_left, expires_on, state").eq("state", "active");
  const ending = new Set(((subQ.data ?? []) as { client_id: string; sessions_left: number; expires_on: string | null }[])
    .filter((x) => x.sessions_left <= 2 || (x.expires_on && x.expires_on <= endSoon)).map((x) => x.client_id));
  const q = (sp.q ?? "").trim().toLowerCase();
  const qd = phoneDigits(q);
  const seg = SEGMENTS.some((s) => s.id === sp.seg) ? sp.seg! : "";
  const fv = F_VISITS[sp.fv ?? ""] ? sp.fv! : "", fc = F_CLIENTS[sp.fc ?? ""] ? sp.fc! : "", fs = F_SALES[sp.fs ?? ""] ? sp.fs! : "";
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date()).slice(0, 7);
  const qCard = q.replace(/\s/g, "");
  const rows = all.filter((c) =>
    (!q || (c.full_name ?? "").toLowerCase().includes(q) || (qd.length >= 3 && c.phone.includes(qd))
      || (c.email ?? "").toLowerCase().includes(q) || (!!c.card_number && !!qCard && c.card_number.replace(/\s/g, "").includes(qCard)))
    && (!seg || (seg === "sub" ? ending.has(c.id) : c.seg === seg))
    && (!fv || (fv === "0" ? c.s.visits === 0 : fv === "1" ? c.s.visits === 1 : fv === "2-4" ? c.s.visits >= 2 && c.s.visits <= 4 : c.s.visits >= 5))
    && (!fc || (fc === "month" ? tashkentDay(c.created_at).slice(0, 7) === month : fc === "bday" ? c.birthday?.slice(5, 7) === month.slice(5, 7) : fc === "debt" ? c.debt > 0 : !!c.block_online))
    && (!fs || (fs === "0" ? c.s.sold === 0 : fs === "lt1" ? c.s.sold > 0 && c.s.sold < 1_000_000 : fs === "1-5" ? c.s.sold >= 1_000_000 && c.s.sold <= 5_000_000 : c.s.sold > 5_000_000)))
    .sort((a, b) => ((a.s.last ?? a.created_at) < (b.s.last ?? b.created_at) ? 1 : -1));
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const counts = Object.fromEntries(SEGMENTS.map((s) => [s.id, s.id === "sub" ? all.filter((c) => ending.has(c.id)).length : all.filter((c) => c.seg === s.id).length]));
  const keep: Record<string, string> = { q: sp.q ?? "", seg, fv, fc, fs, p: page > 1 ? String(page) : "" };
  const link = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...keep, ...extra })) if (v) p.set(k, v);
    const str = p.toString();
    return str ? `/app/mijozlar?${str}` : "/app/mijozlar";
  };
  const open = sp.c ?? "";
  const tab = TABS.some((t) => t.id === sp.ct) ? sp.ct! : "card";
  const close = link({});
  const tableRows: ClientRow[] = shown.map((c) => {
    const [first, last] = split(c.full_name);
    const lastDay = c.s.last ? new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "2-digit" }).format(new Date(c.s.last)) : "";
    const meta = c.s.visits ? `${c.s.visits} ta tashrif${lastDay ? ` · oxirgi ${lastDay}` : ""}` : c.s.next ? "Bron qilgan, hali kelmagan" : "Hali tashrif yo'q";
    const segLabel = SEGMENTS.find((x) => x.id === c.seg)?.label ?? "";
    return { id: c.id, first, last, phone: fmtPhone(c.phone), email: c.email ?? "", sold: som(c.s.sold), soldN: c.s.sold, meta,
      badge: segLabel ? { label: segLabel, cls: c.seg === "new" ? "bg-[#EAF2FE] text-[#1B4A9C]" : c.seg === "repeat" ? "bg-[#E9F8EF] text-[#156B37]" : "bg-[#FDECEF] text-[#C2333A]" } : undefined,
      debt: c.debt > 0 ? som(c.debt) : "", href: link({ c: c.id }), active: c.id === open };
  });
  const filtered = !!(q || seg || fv || fc || fs);

  return (
    <div className={cn(open && "lg:pr-[820px]")}>
      <div className="-mx-4 -mt-4 mb-3 px-4 pb-3 pt-3 md:-mx-6 md:border-b md:border-[#ECEEF1] md:px-6">
        <div className="flex items-baseline gap-2">
          <h1 className="text-[30px] font-semibold tracking-[-0.02em] md:text-[19px] md:tracking-[-0.01em]"><span className="md:hidden">Mijozlar</span><span className="max-md:hidden">Mijozlar bazasi</span></h1>
          <span className="text-[14px] text-[#8A8F98] md:text-[12px]">{all.length} ta<span className="max-md:hidden"> mijoz · butun tarmoq</span></span>
        </div>
        {sp.m && !open && <div className="mt-2"><Notice tone={sp.m.includes("saqlandi") ? "green" : "red"}>{sp.m}</Notice></div>}
        <div className="mt-3 flex items-center gap-2">
          <form className="min-w-0 flex-1">
            {seg && <input type="hidden" name="seg" value={seg} />}{fv && <input type="hidden" name="fv" value={fv} />}
            {fc && <input type="hidden" name="fc" value={fc} />}{fs && <input type="hidden" name="fs" value={fs} />}
            <label className="relative block">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-[#8A8F98] max-md:left-4 max-md:top-[15px]" />
              <input name="q" type="search" defaultValue={sp.q ?? ""} placeholder="Ism, telefon yoki karta raqami" className={cn(inputCls, "pl-8 max-md:h-12 max-md:rounded-full max-md:border-[#ECEDF1] max-md:pl-11")} />
            </label>
          </form>
          <details className="group md:hidden">
            <summary className="list-none [&::-webkit-details-marker]:hidden" aria-label="Filtrlar">
              <span className={cn("relative grid size-12 cursor-pointer place-items-center rounded-full ring-1", filtered ? "bg-[#2E7CF6] text-white ring-[#2E7CF6]" : "bg-white text-[#2B2F36] ring-[#ECEDF1]")}><SlidersHorizontal className="size-[18px]" /></span>
              <span className="fixed inset-0 z-[60] hidden bg-[#0F1115]/35 group-open:block" />
            </summary>
            <form className="fixed inset-x-0 bottom-0 z-[61] hidden flex-col gap-3 rounded-t-3xl bg-white px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_40px_rgba(16,24,40,0.18)] group-open:flex">
              <div className="mx-auto h-1 w-10 rounded-full bg-[#D5D8DE]" />
              <div className="flex items-center justify-between"><span className="text-[17px] font-semibold">Filtr</span>{filtered && <Link href="/app/mijozlar" className="text-[14px] text-[#C2333A]">Tozalash</Link>}</div>
              {sp.q && <input type="hidden" name="q" value={sp.q} />}{seg && <input type="hidden" name="seg" value={seg} />}
              <label className="text-[13px] text-[#5B616B]">Tashriflar<select name="fv" defaultValue={fv} className={cn(inputCls, "mt-1 h-11 rounded-xl")}><option value="">Hammasi</option>{Object.entries(F_VISITS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
              <label className="text-[13px] text-[#5B616B]">Mijozlar<select name="fc" defaultValue={fc} className={cn(inputCls, "mt-1 h-11 rounded-xl")}><option value="">Hammasi</option>{Object.entries(F_CLIENTS).filter(([v]) => v !== "debt" || seesMoney).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
              <label className="text-[13px] text-[#5B616B]">Sotuv<select name="fs" defaultValue={fs} className={cn(inputCls, "mt-1 h-11 rounded-xl")}><option value="">Hammasi</option>{Object.entries(F_SALES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
              <button className="mt-1 h-12 rounded-full bg-[#2E7CF6] text-[15px] font-medium text-white">Ko&apos;rsatish</button>
            </form>
          </details>
        </div>
        <div className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] after:block after:w-1 after:shrink-0 after:content-[''] md:hidden">
          <Link href={link({ seg: "", p: "" })} className={cn("shrink-0 rounded-full px-4 py-2 text-[13px]", !seg ? "bg-[#2E7CF6] text-white" : "bg-[#EBECF0] text-[#3B4049]")}>Hammasi</Link>
          {SEGMENTS.map((s) => (
            <Link key={s.id} href={link({ seg: seg === s.id ? "" : s.id, p: "" })}
              className={cn("shrink-0 rounded-full px-4 py-2 text-[13px]", seg === s.id ? "bg-[#2E7CF6] text-white" : "bg-[#EBECF0] text-[#3B4049]")}>
              {s.label} <span className={seg === s.id ? "text-white/70" : "text-[#8A8F98]"}>{counts[s.id]}</span>
            </Link>
          ))}
        </div>
        <div className="mt-2.5 hidden flex-wrap items-center gap-x-3 gap-y-1 text-[12px] md:flex">
          <span className="font-medium text-[#3F444B]">Segmentlar:</span>
          {SEGMENTS.map((s) => (
            <Link key={s.id} href={link({ seg: seg === s.id ? "" : s.id, p: "" })} title={s.hint}
              className={cn("border-b border-dashed", seg === s.id ? "border-[#0F1115] font-medium text-[#0F1115]" : "border-[#2E7CF6] text-[#2E7CF6]")}>
              {s.label} · {counts[s.id]}
            </Link>
          ))}
        </div>
        <form className="mt-2.5 hidden flex-wrap items-center gap-2 text-[12px] md:flex">
          <span className="font-medium text-[#3F444B]">Filtrlar:</span>
          {sp.q && <input type="hidden" name="q" value={sp.q} />}{seg && <input type="hidden" name="seg" value={seg} />}
          <select name="fv" defaultValue={fv} className={cn(inputCls, "h-7 w-44 text-[12px]")}><option value="">Tashriflar bo&apos;yicha</option>{Object.entries(F_VISITS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select name="fc" defaultValue={fc} className={cn(inputCls, "h-7 w-44 text-[12px]")}><option value="">Mijozlar bo&apos;yicha</option>{Object.entries(F_CLIENTS).filter(([v]) => v !== "debt" || seesMoney).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <select name="fs" defaultValue={fs} className={cn(inputCls, "h-7 w-44 text-[12px]")}><option value="">Sotuv bo&apos;yicha</option>{Object.entries(F_SALES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          <button className={cn(btnCls.small, "h-7")}>Qo&apos;llash</button>
          {filtered && <Link href="/app/mijozlar" className="grid size-7 place-items-center rounded-md border border-[#E3E5E9] text-[#5B616B] hover:bg-[#F5F6F8]" title="Tozalash" aria-label="Filtrlarni tozalash"><Trash2 className="size-3.5" /></Link>}
        </form>
        {seg === "sub" && subQ.error && <p className="mt-2 text-[12px] text-[#8A8F98]">Abonementlar hisobi baza yangilangandan (08) keyin ishlaydi.</p>}
      </div>

      {shown.length === 0 ? <Empty>Bunday mijoz topilmadi.</Empty> : <ClientTable rows={tableRows} showSold />}

      <div className="mt-3 flex items-center justify-between text-[12px] text-[#5B616B]">
        <span>{rows.length ? `${(page - 1) * PER_PAGE + 1}–${Math.min(page * PER_PAGE, rows.length)} / ${rows.length}` : "0"} · sahifada 25 ta</span>
        <div className="flex items-center gap-1">
          <Link href={link({ p: String(page - 1) })} aria-disabled={page <= 1} className={cn(btnCls.small, page <= 1 && "pointer-events-none opacity-40")}><ChevronLeft className="size-3.5" /> Orqaga</Link>
          <span className="px-2 tabular-nums">{page} / {pages}</span>
          <Link href={link({ p: String(page + 1) })} aria-disabled={page >= pages} className={cn(btnCls.small, page >= pages && "pointer-events-none opacity-40")}>Oldinga <ChevronRight className="size-3.5" /></Link>
        </div>
      </div>

      {open && (
        <>
          {sp.m && <div className="fixed bottom-16 right-6 z-[60] max-w-sm"><Notice tone={sp.m.includes("saqlandi") ? "green" : "red"}>{sp.m}</Notice></div>}
          <ClientPanel me={me!} id={open} tab={tab} close={close} here={link} seesMoney={seesMoney} onlyDebt={sp.debt === "1"} />
        </>
      )}
    </div>
  );
}
