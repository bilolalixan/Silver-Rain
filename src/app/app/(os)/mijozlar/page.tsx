import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { can, getMe, osDb } from "@/lib/os/session";
import { clientStats, EMPTY_STATS, phoneDigits, segmentOf, type ClientStats } from "@/lib/os/clients";
import { cn } from "@/lib/utils";
import { Badge, btnCls, DataTable, dayTime, Empty, inputCls, PageHeader, som, Td, type Tone } from "../../_ui/kit";

export const metadata = { title: "Mijozlar" };

const SEGMENTS: { id: string; label: string; tone: Tone; hint: string }[] = [
  { id: "new", label: "Yangi", tone: "blue", hint: "bitta tashrif yoki hali kelmagan" },
  { id: "repeat", label: "Qayta keluvchi", tone: "green", hint: "2 va undan ko'p tashrif" },
  { id: "lost", label: "Yo'qolgan", tone: "pink", hint: "90 kundan beri kelmagan" },
];
const SORTS: Record<string, string> = { last: "Oxirgi tashrif", visits: "Tashriflar", sold: "Sotilgan", name: "Ism", created: "Qo'shilgan" };
const PER_PAGE = 25;

type Client = { id: string; full_name: string | null; phone: string; notes: string | null; source: string | null; created_at: string };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!can(me, "clients", "read")) notFound();
  const sp = await searchParams;
  const db = (await osDb())!;
  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");

  const [{ data }, stats] = await Promise.all([
    db.from("clients").select("id, full_name, phone, notes, source, created_at").order("created_at", { ascending: false }).limit(10000),
    clientStats(db, null, seesMoney),
  ]);
  const all = ((data ?? []) as Client[]).map((c) => {
    const s: ClientStats = stats.get(c.id) ?? EMPTY_STATS;
    return { ...c, s, seg: segmentOf(s) };
  });

  const q = (sp.q ?? "").trim().toLowerCase();
  const qd = phoneDigits(q);
  const seg = SEGMENTS.some((s) => s.id === sp.seg) ? sp.seg : "";
  const vmin = Number(sp.vmin) || 0, vmax = Number(sp.vmax) || 0, smin = Number((sp.smin ?? "").replace(/\D/g, "")) || 0;
  const sort = sp.s && SORTS[sp.s] ? sp.s : "last";
  let rows = all.filter((c) =>
    (!q || (c.full_name ?? "").toLowerCase().includes(q) || (qd.length >= 3 && c.phone.includes(qd)))
    && (!seg || c.seg === seg)
    && (!vmin || c.s.visits >= vmin) && (!vmax || c.s.visits <= vmax) && (!smin || c.s.sold >= smin));
  const key = (c: (typeof all)[number]): string | number =>
    sort === "visits" ? c.s.visits : sort === "sold" ? c.s.sold : sort === "name" ? (c.full_name ?? "") : sort === "created" ? c.created_at : (c.s.last ?? "");
  rows = rows.sort((a, b) => {
    const x = key(a), y = key(b);
    if (sort === "name") return String(x).localeCompare(String(y));
    return x < y ? 1 : x > y ? -1 : 0;
  });
  const pages = Math.max(1, Math.ceil(rows.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const shown = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const counts = Object.fromEntries(SEGMENTS.map((s) => [s.id, all.filter((c) => c.seg === s.id).length]));
  const link = (extra: Record<string, string>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: sp.q ?? "", seg, vmin: sp.vmin ?? "", vmax: sp.vmax ?? "", smin: sp.smin ?? "", s: sort, ...extra })) if (v) p.set(k, v);
    return `/app/mijozlar?${p}`;
  };

  return (
    <>
      <PageHeader title="Mijozlar bazasi" icon="users" tone="blue" sub={`Butun tarmoq bo'yicha · ${all.length} ta mijoz`} />

      <form className="mb-3 flex flex-wrap items-end gap-2">
        <label className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-[#8A8F98]" />
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Ism yoki telefon bo'yicha qidirish" className={cn(inputCls, "pl-8")} />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-[#5B616B]">Tashriflar
          <span className="flex gap-1">
            <input name="vmin" defaultValue={sp.vmin ?? ""} inputMode="numeric" placeholder="dan" className={cn(inputCls, "w-16")} />
            <input name="vmax" defaultValue={sp.vmax ?? ""} inputMode="numeric" placeholder="gacha" className={cn(inputCls, "w-16")} />
          </span>
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-[#5B616B]">Sotilgan (dan)
          <input name="smin" defaultValue={sp.smin ?? ""} inputMode="numeric" placeholder="so'm" className={cn(inputCls, "w-32")} />
        </label>
        <label className="flex flex-col gap-1 text-[12px] text-[#5B616B]">Tartib
          <select name="s" defaultValue={sort} className={cn(inputCls, "w-36")}>{Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        {seg && <input type="hidden" name="seg" value={seg} />}
        <button className={btnCls.primary}>Topish</button>
        {(q || seg || vmin || vmax || smin) ? <Link href="/app/mijozlar" className={btnCls.ghost}>Tozalash</Link> : null}
      </form>

      <div className="mb-3 flex flex-wrap items-center gap-1.5 text-[12px]">
        <span className="text-[#8A8F98]">Segmentlar:</span>
        <Link href={link({ seg: "", p: "" })} className={cn("rounded-md border px-2 py-0.5", !seg ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9] hover:bg-[#F5F6F8]")}>Hammasi · {all.length}</Link>
        {SEGMENTS.map((s) => (
          <Link key={s.id} href={link({ seg: s.id, p: "" })} title={s.hint}
            className={cn("rounded-md border px-2 py-0.5", seg === s.id ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9] hover:bg-[#F5F6F8]")}>
            {s.label} · {counts[s.id]}
          </Link>
        ))}
      </div>

      {shown.length === 0 ? <Empty>Bunday mijoz topilmadi.</Empty> : (
        <DataTable columns={[
          { label: "Ism", icon: "user" }, { label: "Telefon", icon: "phone" }, { label: "Sotilgan", icon: "coins" },
          ...(seesMoney ? [{ label: "To'langan", icon: "cash" as const }] : []),
          { label: "Tashriflar", icon: "hash" }, { label: "Oxirgi tashrif", icon: "clock" }, { label: "Birinchi tashrif", icon: "calendar" }, { label: "Segment", icon: "tag" },
        ]}>
          {shown.map((c) => {
            const sg = SEGMENTS.find((x) => x.id === c.seg)!;
            return (
              <tr key={c.id} className="hover:bg-[#FAFAFB]">
                <Td><Link href={`/app/mijozlar/${c.id}`} className="font-medium text-[#2E7CF6] hover:underline">{c.full_name || "Ismsiz"}</Link></Td>
                <Td muted className="tabular-nums">+{c.phone}</Td>
                <Td className="tabular-nums">{som(c.s.sold)}</Td>
                {seesMoney && <Td className="tabular-nums">{som(c.s.paid ?? 0)}</Td>}
                <Td className="tabular-nums">{c.s.visits}{c.s.upcoming ? <span className="text-[#8A8F98]"> +{c.s.upcoming}</span> : null}</Td>
                <Td muted className="tabular-nums">{c.s.last ? dayTime(c.s.last) : "—"}</Td>
                <Td muted className="tabular-nums">{c.s.first ? dayTime(c.s.first) : "—"}</Td>
                <Td><Badge tone={sg.tone}>{sg.label}</Badge></Td>
              </tr>
            );
          })}
        </DataTable>
      )}

      <div className="mt-3 flex items-center justify-between text-[12px] text-[#5B616B]">
        <span>{rows.length ? `${(page - 1) * PER_PAGE + 1}–${Math.min(page * PER_PAGE, rows.length)} / ${rows.length}` : "0"}</span>
        <div className="flex items-center gap-1">
          <Link href={link({ p: String(page - 1) })} aria-disabled={page <= 1} className={cn(btnCls.small, page <= 1 && "pointer-events-none opacity-40")}><ChevronLeft className="size-3.5" /> Orqaga</Link>
          <span className="px-2 tabular-nums">{page} / {pages}</span>
          <Link href={link({ p: String(page + 1) })} aria-disabled={page >= pages} className={cn(btnCls.small, page >= pages && "pointer-events-none opacity-40")}>Oldinga <ChevronRight className="size-3.5" /></Link>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-[#8A8F98]">Tashrif: vaqti o&apos;tgan, bekor qilinmagan va tasdiqlangan bron. &quot;+N&quot; kelajakdagi bronlar.</p>
    </>
  );
}
