"use client";

// New booking, laid out like the booking window of the system the desk already knows:
// left: who, when, zones, comment; middle: status, payment policy, packages; right: client.
// Dragging on the calendar opens it with the zone, start and length filled in.
import Link from "next/link";
import { useMemo, useState } from "react";
import { Bell, Clock, List, Pin, Plus, Repeat, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { btnCls, inputCls, som } from "./kit";
import { createBooking } from "../(os)/bronlar/actions";

export type NbRoom = { id: string; name: string; branch_id: string };
export type NbPackage = { id: string; name: string; price: number; duration_min: number | null };
export type NbClient = { name: string; phone: string };
export type NbPolicy = { mode?: string; deposit?: number; note?: string | null } | null;

const STATUS = [
  { v: "wait", label: "Kutilmoqda", icon: Clock },
  { v: "arrived", label: "Mijoz keldi", icon: Plus },
  { v: "no_show", label: "Kelmadi", icon: X },
  { v: "confirmed", label: "Tasdiqladi", icon: null },
] as const;
const CODES = ["+998", "+7", "+90", "+971", "+62", "+1"];
const SOURCES: [string, string][] = [["call", "Qo'ng'iroq"], ["instagram", "Instagram"], ["telegram", "Telegram"], ["walk_in", "O'zi keldi"], ["site", "Sayt"], ["other", "Boshqa"]];
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return (h || 0) * 60 + (m || 0); };
const toTime = (n: number) => { const x = ((n % 1440) + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
const durLabel = (n: number) => { const h = Math.floor(n / 60), m = n % 60; return [h ? `${h} soat` : "", m ? `${m} daq.` : ""].filter(Boolean).join(" ") || "0 daq."; };
const MONTHS_UZ = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const WD_UZ = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
/** "14 dekabr, dushanba" */
const uzDate = (d: string) => { const x = new Date(`${d}T12:00:00Z`); return isNaN(+x) ? "Sanani tanlang" : `${x.getUTCDate()} ${MONTHS_UZ[x.getUTCMonth()]}, ${WD_UZ[x.getUTCDay()]}`; };
/** 90 123-45-67 */
function mask998(d: string) {
  const x = d.replace(/\D/g, "").slice(0, 9);
  return [x.slice(0, 2), x.slice(2, 5), x.slice(5, 7), x.slice(7, 9)].reduce((s, p, i) => (p ? s + (i === 0 ? "" : i === 1 ? " " : "-") + p : s), "");
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1 text-[11px] text-[#8A8F98]">{children}</div>;
}
function Tile({ on, onClick, icon: I, children }: { on: boolean; onClick: () => void; icon: typeof List; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={cn("flex flex-col items-center gap-1 rounded-lg border bg-white px-2 py-2 text-center text-[11px] leading-tight",
        on ? "border-[#2E7CF6] bg-[#F3F8FF] text-[#1E5FCC]" : "border-[#E3E5E9] text-[#3F444B] hover:bg-[#F8F8FA]")}>
      <I className="size-3.5" />{children}
    </button>
  );
}

export function NewBookingForm(props: {
  close: string; view: string; lead: string;
  branches: { id: string; name: string }[]; branchId: string | null;
  rooms: NbRoom[]; room: string; date: string; time: string; minutes: number;
  staff: { id: string; full_name: string }[]; meId: string;
  specialists: { id: string; full_name: string }[];
  packages: NbPackage[]; clients: NbClient[]; policy: NbPolicy; ready: boolean; canSetup: boolean;
  tel: string; name: string; source: string;
}) {
  const [day, setDay] = useState(props.date);
  const [branch, setBranch] = useState(props.branchId ?? "");
  const [start, setStart] = useState(props.time);
  const [len, setLen] = useState(props.minutes || 60);
  const [lenTouched, setLenTouched] = useState(props.minutes > 0);
  const [brk, setBrk] = useState<number | null>(null);
  const [extraRooms, setExtraRooms] = useState<string[]>([]);
  const [status, setStatus] = useState<string>("wait");
  const [lines, setLines] = useState<{ id: string; qty: number }[]>([]);
  const [open, setOpen] = useState<{ ext: boolean; rep: boolean; rem: boolean }>({ ext: false, rep: false, rem: false });
  const tel0 = props.tel.replace(/\D/g, "");
  const [code, setCode] = useState(tel0 && !tel0.startsWith("998") ? "" : "+998");
  const [phone, setPhone] = useState(tel0.startsWith("998") ? mask998(tel0.slice(3)) : tel0 ? `+${tel0}` : "");
  const [first, setFirst] = useState(props.name.split(" ")[0] ?? "");
  const [last, setLast] = useState(props.name.split(" ").slice(1).join(" "));
  const [other, setOther] = useState(false);

  const rooms = props.rooms.filter((r) => !branch || r.branch_id === branch);
  const pkg = (id: string) => props.packages.find((p) => p.id === id);
  const sum = lines.reduce((s, l) => s + (pkg(l.id)?.price ?? 0) * l.qty, 0);
  const end = toTime(toMin(start) + len);
  const durations = [...new Set([30, 45, 60, 90, 120, 150, 180, 240, 300, len])].sort((a, b) => a - b);
  const digits = phone.replace(/\D/g, "");
  const fullPhone = code === "+998" ? (digits ? `+998${digits}` : "") : code ? (digits ? `${code}${digits}` : "") : phone;
  const empty = !digits && !first.trim() && !last.trim();
  const query = `${first} ${last} ${digits}`.trim().toLowerCase();
  const matches = useMemo(() => {
    const q = query.replace(/\s+/g, " ");
    const list = q ? props.clients.filter((c) => c.name.toLowerCase().includes(q.replace(/\d/g, "").trim() || "\u0000") || (digits.length >= 3 && c.phone.includes(digits))) : props.clients;
    return list.slice(0, 8);
  }, [query, digits, props.clients]);

  function addPackage(id: string) {
    if (!id) return;
    setLines((xs) => (xs.some((x) => x.id === id) ? xs.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)) : [...xs, { id, qty: 1 }]));
    const d = pkg(id)?.duration_min;
    if (d && !lenTouched && lines.length === 0) setLen(d);
  }
  function pickClient(c: NbClient) {
    const p = c.phone.replace(/\D/g, "");
    if (p.startsWith("998")) { setCode("+998"); setPhone(mask998(p.slice(3))); } else { setCode(""); setPhone(`+${p}`); }
    const [f, ...rest] = c.name.split(" ");
    setFirst(f ?? ""); setLast(rest.join(" "));
  }

  return (
    <form action={createBooking} className="flex min-h-full flex-col bg-[#F5F6F8]">
      <input type="hidden" name="lead" value={props.lead} /><input type="hidden" name="v" value={props.view} />
      <input type="hidden" name="minutes" value={len} /><input type="hidden" name="status" value={status} />
      <input type="hidden" name="phone" value={fullPhone} /><input type="hidden" name="break" value={brk ?? 0} />
      {lines.map((l) => <span key={l.id}><input type="hidden" name="prod" value={l.id} /><input type="hidden" name="qty" value={l.qty} /></span>)}

      <div className="sticky top-0 z-20 flex h-[52px] shrink-0 items-center border-b border-[#ECEEF1] bg-white px-2 pt-[env(safe-area-inset-top)] [box-sizing:content-box] md:hidden">
        <Link href={props.close} scroll={false} aria-label="Yopish" className="grid size-11 place-items-center rounded-full text-[#2B2F36] active:bg-[#F1F2F4]"><X className="size-5" /></Link>
        <span className="flex-1 text-center text-[16px] font-semibold">Yangi bron</span>
        <span className="size-11" />
      </div>
      <div className="grid flex-1 gap-2 p-2 lg:grid-cols-[230px_1fr_250px] max-md:flex max-md:flex-col max-md:gap-3 max-md:px-4 max-md:py-4">
        {/* ── left: who, when, zones ── */}
        <div className="flex flex-col gap-2 max-md:order-3 max-md:gap-3">
          <div className="flex flex-col gap-2.5 rounded-lg bg-white p-3">
            <div><Label>Xodim</Label>
              <select name="responsible" defaultValue={props.meId} className={inputCls}>
                {props.staff.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}
              </select>
            </div>
            {!props.branchId && (
              <div><Label>Filial</Label>
                <select name="branch" required value={branch} onChange={(e) => { setBranch(e.target.value); setExtraRooms([]); }} className={inputCls}>
                  <option value="">Tanlang</option>{props.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            )}
            {props.branchId && <input type="hidden" name="branch" value={branch} />}
            <div><Label>Sana</Label>
              <label className="relative block">
                <input name="date" type="date" required value={day} onChange={(e) => setDay(e.target.value)} className={cn(inputCls, "max-md:absolute max-md:inset-0 max-md:opacity-0")} />
                <span className={cn(inputCls, "pointer-events-none flex items-center md:hidden")}>{uzDate(day)}</span>
              </label>
            </div>
            <div><Label>Vaqt va davomiylik</Label>
              <div className="grid grid-cols-2 gap-1.5">
                <input name="time" type="time" required step={300} value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} aria-label="Boshlanishi" />
                <input type="time" step={300} value={end} aria-label="Tugashi"
                  onChange={(e) => { const n = toMin(e.target.value) - toMin(start); if (n > 0) { setLen(n); setLenTouched(true); } }} className={inputCls} />
              </div>
              <select value={len} onChange={(e) => { setLen(Number(e.target.value)); setLenTouched(true); }} className={cn(inputCls, "mt-1.5")} aria-label="Davomiylik">
                {durations.map((n) => <option key={n} value={n}>{durLabel(n)}</option>)}
              </select>
            </div>
            <div><Label>Texnik tanaffus</Label>
              {brk === null ? (
                <button type="button" onClick={() => setBrk(15)} className={btnCls.small}><Plus className="size-3.5" /> Tanaffus qo&apos;shish</button>
              ) : (
                <div className="flex gap-1.5">
                  <select value={brk} onChange={(e) => setBrk(Number(e.target.value))} className={inputCls}>
                    {[10, 15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>+{n} daq. keyin</option>)}
                  </select>
                  <button type="button" onClick={() => setBrk(null)} className="rounded-md px-1.5 text-[#8A8F98] hover:bg-[#F1F2F4]" aria-label="Olib tashlash"><X className="size-3.5" /></button>
                </div>
              )}
              <p className="mt-1 text-[10.5px] text-[#8A8F98] max-md:hidden">Har bron keyin 15 daq. tozalashga band bo&apos;ladi.</p>
            </div>
            <div><Label>Zona</Label>
              <div className="flex gap-1.5">
                <select name="room" defaultValue={props.room} className={inputCls}>
                  <option value="">Zonasiz</option>
                  {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <button type="button" title="Yana zona" aria-label="Yana zona qo'shish" disabled={!rooms.length}
                  onClick={() => setExtraRooms((xs) => [...xs, ""])} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#E3E5E9] text-[#5B616B] hover:bg-[#F5F6F8] disabled:opacity-40"><Plus className="size-3.5" /></button>
              </div>
              {extraRooms.map((v, i) => (
                <div key={i} className="mt-1.5 flex gap-1.5">
                  <select name="room_extra" value={v} onChange={(e) => setExtraRooms((xs) => xs.map((x, j) => (j === i ? e.target.value : x)))} className={inputCls}>
                    <option value="">Zonani tanlang</option>
                    {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                  <button type="button" onClick={() => setExtraRooms((xs) => xs.filter((_, j) => j !== i))} className="rounded-md px-1.5 text-[#8A8F98] hover:bg-[#F1F2F4]" aria-label="Olib tashlash"><X className="size-3.5" /></button>
                </div>
              ))}
              {extraRooms.length > 0 && !props.ready && <p className="mt-1 text-[10.5px] text-[#C2333A]">Bir nechta zona baza yangilangandan keyin saqlanadi.</p>}
            </div>
          </div>

          <div className="rounded-lg bg-white p-3">
            <div className="mb-1 flex items-center gap-1 text-[11px] font-medium text-[#3F444B]"><Pin className="size-3" /> Biriktirilgan maydonlar</div>
            <Label>Bron izohi</Label>
            <textarea name="message" rows={3} className={cn(inputCls, "h-auto py-1.5")} />
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <Tile on={open.ext} onClick={() => setOpen((o) => ({ ...o, ext: !o.ext }))} icon={List}>Kengaytirilgan maydonlar</Tile>
            <Tile on={open.rep} onClick={() => setOpen((o) => ({ ...o, rep: !o.rep }))} icon={Repeat}>Takroriy bron</Tile>
            <Tile on={open.rem} onClick={() => setOpen((o) => ({ ...o, rem: !o.rem }))} icon={Bell}>Tashrif eslatmalari</Tile>
          </div>
          {open.ext && (
            <div className="flex flex-col gap-2 rounded-lg bg-white p-3">
              <div className="grid grid-cols-2 gap-1.5">
                <div><Label>Mehmonlar</Label><input name="guests" type="number" min={1} max={20} defaultValue={1} className={inputCls} /></div>
                <div><Label>Manba</Label>
                  <select name="source" defaultValue={props.source} className={inputCls}>{SOURCES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                </div>
              </div>
              <div><Label>Xizmat nomi (kalendarda ko&apos;rinadi)</Label><input name="service_label" placeholder="paket nomidan o'zi olinadi" className={inputCls} /></div>
              {props.specialists.length > 0 && (
                <div><Label>Mutaxassis(lar)</Label>
                  <div className="flex flex-wrap gap-1">
                    {props.specialists.map((s) => (
                      <label key={s.id} className="flex cursor-pointer items-center gap-1 rounded-md border border-[#E3E5E9] px-1.5 py-0.5 text-[12px] has-[:checked]:border-[#2E7CF6] has-[:checked]:bg-[#F3F8FF]">
                        <input type="checkbox" name="staff" value={s.id} className="accent-[#2E7CF6]" /> {s.full_name}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          {!open.ext && <input type="hidden" name="source" value={props.source} />}
          {open.rep && (
            <div className="rounded-lg bg-white p-3">
              <Label>Takrorlash</Label>
              <div className="grid grid-cols-2 gap-1.5">
                <select name="repeat_step" defaultValue="7" className={inputCls}>
                  <option value="1">Har kuni</option><option value="7">Har hafta</option><option value="14">Har 2 haftada</option>
                </select>
                <select name="repeat_count" defaultValue="4" className={inputCls}>
                  {[2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n} marta</option>)}
                </select>
              </div>
              <p className="mt-1 text-[10.5px] text-[#8A8F98]">Band bo&apos;lgan kunlar o&apos;tkazib yuboriladi va sizga aytiladi.</p>
            </div>
          )}
          {open.rem && (
            <label className="flex items-start gap-2 rounded-lg bg-white p-3 text-[12px]">
              <input type="checkbox" name="remind" defaultChecked className="mt-0.5 accent-[#2E7CF6]" />
              <span>Mijozga tashrifdan oldin eslatma yuborilsin<span className="block text-[10.5px] text-[#8A8F98] max-md:hidden">Belgi bronda saqlanadi; SMS va Telegram yuborish keyingi bosqichda ulanadi.</span></span>
            </label>
          )}
        </div>

        {/* ── middle: status, payment policy, packages ── */}
        <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-white p-3 max-md:order-2 max-md:gap-3 max-md:rounded-2xl max-md:p-4">
          <div className="flex flex-wrap gap-1 max-md:grid max-md:grid-cols-4 max-md:gap-1 max-md:rounded-xl max-md:bg-[#F2F3F5] max-md:p-1">
            {STATUS.map((s) => { const I = s.icon; return (
              <button key={s.v} type="button" onClick={() => setStatus(s.v)}
                className={cn("inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[12px] max-md:h-9 max-md:justify-center max-md:rounded-lg max-md:px-1 max-md:text-[12px] max-md:leading-tight",
                  status === s.v ? "bg-[#111318] font-medium text-white max-md:bg-white max-md:text-[#0F1115] max-md:shadow-[0_1px_3px_rgba(16,24,40,0.12)]" : "border border-[#E3E5E9] text-[#8A8F98] hover:text-[#3F444B] max-md:border-0 max-md:text-[#5B616B]")}>
                {I ? <I className="size-3 max-md:hidden" /> : <span className="text-[11px] max-md:hidden">✓</span>}{s.label}
              </button>
            ); })}
          </div>

          <div className={cn("rounded-lg border border-[#E3E5E9] px-3 py-2.5", !props.policy?.mode && "max-md:hidden")}>
            <div className="flex items-start justify-between gap-3">
              <div className="text-[13px] font-medium">To&apos;lov siyosati</div>
              {props.canSetup && <Link href="/app/sozlamalar?t=tolov" className="rounded-md border border-[#F5CF8A] px-2 py-0.5 text-[11px] text-[#B7791F] hover:bg-[#FFF7E8]">Sozlash</Link>}
            </div>
            {props.policy?.mode === "deposit" ? (
              <p className="mt-1 text-[12px] text-[#5B616B]">Depozit: <b className="tabular-nums text-[#0F1115]">{som(props.policy.deposit ?? 0)}</b>{props.policy.note ? ` · ${props.policy.note}` : ""}. Saqlagandan keyin depozitni bron oynasida qabul qilasiz.</p>
            ) : props.policy?.mode === "card" ? (
              <label className="mt-1 flex items-center gap-2 text-[12px] text-[#5B616B]">
                <input type="checkbox" name="card_guarantee" className="accent-[#2E7CF6]" /> Bron karta bilan kafolatlandi{props.policy.note ? ` · ${props.policy.note}` : ""}
              </label>
            ) : (
              <p className="mt-1 text-[12px] text-[#8A8F98]">To&apos;lov siyosati hali sozlanmagan. Bronni depozit yoki karta kafolati bilan himoyalash mumkin.</p>
            )}
          </div>

          <div className="mt-1">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-[12px] font-medium text-[#3F444B]">Paketlar va sertifikatlar</span>
              {lines.length > 0 && <span className="text-[12px] tabular-nums text-[#5B616B]">Jami: <b className="text-[#0F1115]">{som(sum)}</b></span>}
            </div>
            {lines.map((l) => {
              const p = pkg(l.id);
              return (
                <div key={l.id} className="flex items-center gap-2 border-b border-[#ECEEF1] py-1.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate">{p?.name}{p?.duration_min ? <span className="text-[#8A8F98]"> · {durLabel(p.duration_min)}</span> : null}</span>
                  <input type="number" min={1} max={100} value={l.qty} aria-label="Soni"
                    onChange={(e) => setLines((xs) => xs.map((x) => (x.id === l.id ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)))}
                    className={cn(inputCls, "h-7 w-14 px-1.5")} />
                  <span className="w-28 text-right tabular-nums">{som((p?.price ?? 0) * l.qty)}</span>
                  <button type="button" onClick={() => setLines((xs) => xs.filter((x) => x.id !== l.id))} className="rounded p-0.5 text-[#B4B8BF] hover:bg-[#FDECEF] hover:text-[#E5484D]" aria-label="Olib tashlash"><X className="size-3.5" /></button>
                </div>
              );
            })}
            {props.packages.length > 0 ? (
              <select value="" onChange={(e) => addPackage(e.target.value)} className={cn(inputCls, "mt-1.5")}>
                <option value="">+ Paket yoki sertifikat qo&apos;shish</option>
                {props.packages.map((p) => <option key={p.id} value={p.id}>{p.name} · {som(p.price)}{p.duration_min ? ` · ${durLabel(p.duration_min)}` : ""}</option>)}
              </select>
            ) : (
              <p className="text-[12px] text-[#8A8F98]">Paketlar ro&apos;yxati hali yo&apos;q. Mahsulotlar bo&apos;limida &quot;Paketlar va sertifikatlar&quot; ga qo&apos;shing.</p>
            )}
            <p className="mt-1.5 text-[10.5px] text-[#8A8F98] max-md:hidden">Bar va kosmetika bronga qo&apos;shilmaydi, ular Ombor bo&apos;limida sotiladi. Qo&apos;shimcha mehmon, tungi to&apos;lov va chegirma bron oynasida qo&apos;shiladi.</p>
          </div>
        </div>

        {/* ── right: client ── */}
        <div className="flex flex-col gap-2.5 rounded-lg bg-white p-3 max-md:order-1 max-md:gap-3 max-md:rounded-2xl max-md:p-4">
          <div className="hidden text-[15px] font-semibold md:hidden max-md:block">Mijoz</div>
          <div><Label>Mijoz ismi</Label><input name="first" value={first} onChange={(e) => setFirst(e.target.value)} placeholder="Ism" autoComplete="off" className={inputCls} /></div>
          <div><Label>Familiya</Label><input name="last" value={last} onChange={(e) => setLast(e.target.value)} placeholder="Familiya" autoComplete="off" className={inputCls} /></div>
          <div><Label>Telefon</Label>
            <div className="flex gap-1.5">
              <select value={code} onChange={(e) => { setCode(e.target.value); setPhone(""); }} className={cn(inputCls, "w-[78px] shrink-0 px-1.5")} aria-label="Davlat kodi">
                {CODES.map((c) => <option key={c} value={c}>{c}</option>)}<option value="">boshqa</option>
              </select>
              <input inputMode="tel" value={phone} autoComplete="off" autoFocus placeholder={code === "+998" ? "00 000-00-00" : "+…"}
                onChange={(e) => setPhone(code === "+998" ? mask998(e.target.value) : e.target.value)} className={inputCls} aria-label="Telefon raqami" />
            </div>
          </div>
          <div><Label>Email</Label><input name="email" type="email" placeholder="example@gmail.com" className={inputCls} /></div>
          <label className="flex items-center gap-2 text-[12px] text-[#3F444B]">
            <input type="checkbox" checked={other} onChange={(e) => setOther(e.target.checked)} className="accent-[#2E7CF6]" /> Boshqa mehmonni yozyapti
          </label>
          {other && (
            <div className="grid gap-1.5 rounded-lg bg-[#F8F8FA] p-2">
              <input name="visitor_name" placeholder="Mehmon ismi" className={inputCls} />
              <input name="visitor_phone" inputMode="tel" placeholder="Mehmon telefoni" className={inputCls} />
            </div>
          )}

          <div className="mt-1">
            <div className="mb-1 flex items-center gap-1 text-[12px] font-medium text-[#3F444B]">
              {query ? <><Search className="size-3" /> Topilgan mijozlar</> : "Oldingi mijozlar"}
            </div>
            {matches.length === 0 && <p className="text-[12px] text-[#8A8F98]">{query ? "Yangi mijoz bo'ladi." : "Hali mijoz yo'q."}</p>}
            {matches.map((c) => (
              <button key={c.phone} type="button" onClick={() => pickClient(c)} className="block w-full rounded-md px-1.5 py-1 text-left hover:bg-[#F3F8FF]">
                <div className="truncate text-[13px]">{c.name || "Ismsiz"}</div>
                <div className="text-[11px] tabular-nums text-[#8A8F98]">+{c.phone}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky bottom-0 flex items-center gap-2 border-t border-[#E3E5E9] bg-white px-4 py-2.5 max-md:pb-[calc(10px+env(safe-area-inset-bottom))]">
        <span className="text-[14px] font-semibold max-md:hidden">Yangi bron</span>
        <span className="text-[12px] tabular-nums text-[#8A8F98] max-md:hidden">{start}–{end} · {durLabel(len)}{lines.length ? ` · ${som(sum)}` : ""}</span>
        <Link href={props.close} scroll={false} className={cn(btnCls.ghost, "ml-auto max-md:hidden")}>Bekor</Link>
        <button type="submit" className={cn(empty ? "inline-flex h-8 items-center rounded-lg bg-[#FFE8B0] px-3 text-[13px] font-medium text-[#7A4A00] hover:bg-[#FFDF95]" : btnCls.primary,
          "max-md:h-12 max-md:w-full max-md:justify-center max-md:rounded-full max-md:text-[15px]")}>
          <span className="md:hidden">{empty ? "Bo'sh bronni saqlash" : "Saqlash"} · {start}–{end}</span>
          <span className="max-md:hidden">{empty ? "Bo'sh bronni saqlash" : "Saqlash"}</span>
        </button>
      </div>
    </form>
  );
}
