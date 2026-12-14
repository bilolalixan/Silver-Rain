import Link from "next/link";
import { notFound } from "next/navigation";
import { can, getMe, osDb } from "@/lib/os/session";
import { clientStats, EMPTY_STATS, phoneDigits, segmentOf } from "@/lib/os/clients";
import { cn } from "@/lib/utils";
import { Badge, btnCls, Card, DataTable, dayTime, Empty, Field, initials, inputCls, Notice, som, Stat, SubmitButton, Td, type Tone } from "../../../_ui/kit";
import { tashkentDay } from "../../../_ui/dates";
import { updateClient } from "../actions";

export const metadata = { title: "Mijoz kartasi" };

const STATE: Record<string, { label: string; tone: Tone }> = {
  requested: { label: "So'rov", tone: "pink" }, confirmed: { label: "Tasdiqlangan", tone: "blue" }, arrived: { label: "Keldi", tone: "amber" },
  in_progress: { label: "Jarayonda", tone: "violet" }, completed: { label: "Yakunlandi", tone: "green" }, no_show: { label: "Kelmadi", tone: "gray" },
  cancelled: { label: "Bekor", tone: "gray" },
};
const SEG: Record<string, { label: string; tone: Tone }> = { new: { label: "Yangi mijoz", tone: "blue" }, repeat: { label: "Qayta keluvchi", tone: "green" }, lost: { label: "Yo'qolgan", tone: "pink" } };
const SOURCES: Record<string, string> = { call: "Qo'ng'iroq", instagram: "Instagram", telegram: "Telegram", walk_in: "O'zi keldi", site: "Sayt", whatsapp: "WhatsApp", other: "Boshqa" };

export default async function ClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ m?: string }> }) {
  const me = await getMe();
  if (!can(me, "clients", "read")) notFound();
  const { id } = await params;
  const { m } = await searchParams;
  const db = (await osDb())!;
  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");
  const { data } = await db.from("clients").select("id, full_name, phone, notes, source, birthday, created_at").eq("id", id).maybeSingle();
  const c = data as { id: string; full_name: string | null; phone: string; notes: string | null; source: string | null; birthday: string | null; created_at: string } | null;
  if (!c) notFound();

  const [stats, { data: bData }, { data: lData }] = await Promise.all([
    clientStats(db, [c.id], seesMoney),
    db.from("bookings").select("id, starts_at, ends_at, state, service, guests, total, paid, branch_id, source").eq("client_id", c.id).order("starts_at", { ascending: false }).limit(200),
    can(me, "leads", "read") ? db.from("leads").select("id, source, message, status, created_at").eq("client_id", c.id).order("created_at", { ascending: false }).limit(20) : Promise.resolve({ data: [] }),
  ]);
  const s = stats.get(c.id) ?? EMPTY_STATS;
  const seg = SEG[segmentOf(s)];
  const bookings = (bData ?? []) as { id: string; starts_at: string | null; ends_at: string | null; state: string; service: string | null; guests: number; total: number; paid: number; branch_id: string | null; source: string | null }[];
  const leads = (lData ?? []) as { id: string; source: string; message: string | null; status: string; created_at: string }[];
  const digits = phoneDigits(c.phone);
  const debt = bookings.filter((b) => !["cancelled", "no_show", "requested"].includes(b.state)).reduce((t, b) => t + Math.max(0, (b.total ?? 0) - (b.paid ?? 0)), 0);
  const canEdit = can(me, "clients", "update");

  return (
    <>
      <div className="-mx-4 -mt-4 mb-4 flex flex-wrap items-center gap-3 border-b border-[#ECEEF1] px-4 py-3 md:-mx-6 md:px-6">
        <span className="grid size-10 place-items-center rounded-full bg-[#DCE9FE] text-[13px] font-semibold text-[#2E7CF6]">{initials(c.full_name || "?")}</span>
        <div>
          <div className="flex items-center gap-2"><h1 className="text-[17px] font-semibold">{c.full_name || "Ismsiz"}</h1><Badge tone={seg.tone}>{seg.label}</Badge></div>
          <div className="text-[12px] text-[#5B616B]"><span className="tabular-nums">+{digits}</span> · qo&apos;shilgan {dayTime(c.created_at)}{c.source ? ` · ${SOURCES[c.source] ?? c.source}` : ""}</div>
        </div>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className={btnCls.ghost}>WhatsApp</a>
          <a href={`https://t.me/+${digits}`} target="_blank" rel="noreferrer" className={btnCls.ghost}>Telegram</a>
          <a href={`tel:+${digits}`} className={btnCls.ghost}>Qo&apos;ng&apos;iroq</a>
          {can(me, "bookings", "create") && (
            <Link href={`/app/bronlar?yangi=1&tel=${digits}&ism=${encodeURIComponent(c.full_name ?? "")}`} className={btnCls.primary}>Yangi bron</Link>
          )}
        </div>
      </div>
      {m && <Notice tone={m.includes("saqlandi") ? "green" : "red"}>{m}</Notice>}

      <div className="mb-4 grid gap-2 sm:grid-cols-3 xl:grid-cols-6">
        <Stat label="Tashriflar" icon="hash" tone="blue" value={s.visits} hint={s.upcoming ? `+${s.upcoming} kelajakda` : undefined} />
        <Stat label="Oxirgi tashrif" icon="clock" tone="gray" value={s.last ? tashkentDay(s.last).split("-").reverse().join(".") : "—"} />
        <Stat label="Sotilgan" icon="coins" tone="green" value={som(s.sold)} />
        {s.paid !== null && <Stat label="To'langan" icon="cash" tone="green" value={som(s.paid)} />}
        <Stat label="Qarz" icon="alert" tone="pink" value={som(debt)} warn={debt > 0} />
        <Stat label="Kelmagan" icon="x" tone="gray" value={s.noShows} warn={s.noShows > 0} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <h2 className="mb-2 text-[13px] font-semibold">Tashriflar tarixi · {bookings.length}</h2>
          {bookings.length === 0 ? <Empty>Bron yo&apos;q.</Empty> : (
            <DataTable columns={[
              { label: "Sana", icon: "calendar" }, { label: "Xizmat", icon: "sparkle" }, { label: "Filial", icon: "building" },
              { label: "Summa", icon: "coins" }, { label: "Holat", icon: "dot" },
            ]}>
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-[#FAFAFB]">
                  <Td className="tabular-nums">
                    {b.starts_at ? <Link href={`/app/bronlar?d=${tashkentDay(b.starts_at)}&b=${b.id}`} className="text-[#2E7CF6] hover:underline">{dayTime(b.starts_at)}</Link> : "—"}
                  </Td>
                  <Td muted>{b.service ?? "—"}{b.guests > 1 ? ` · ${b.guests} kishi` : ""}</Td>
                  <Td muted>{me!.branches.find((x) => x.id === b.branch_id)?.name ?? "—"}</Td>
                  <Td className="tabular-nums">{b.total ? som(b.total) : "—"}{b.total > b.paid && !["cancelled", "no_show", "requested"].includes(b.state) ? <span className="text-[#E5484D]"> · qoldiq {som(b.total - b.paid)}</span> : null}</Td>
                  <Td><Badge tone={STATE[b.state]?.tone}>{STATE[b.state]?.label ?? b.state}</Badge></Td>
                </tr>
              ))}
            </DataTable>
          )}
          {leads.length > 0 && (
            <>
              <h2 className="mb-2 mt-4 text-[13px] font-semibold">Murojaatlar · {leads.length}</h2>
              <DataTable columns={[{ label: "Sana", icon: "clock" }, { label: "Manba", icon: "message" }, { label: "Nima so'radi", icon: "file" }]}>
                {leads.map((l) => (
                  <tr key={l.id}><Td muted className="tabular-nums">{dayTime(l.created_at)}</Td><Td>{SOURCES[l.source] ?? l.source}</Td><Td muted>{l.message ?? "—"}</Td></tr>
                ))}
              </DataTable>
            </>
          )}
        </div>
        <Card className="h-fit">
          <h2 className="mb-3 text-[13px] font-semibold">Mijoz ma&apos;lumoti</h2>
          {canEdit ? (
            <form action={updateClient} className="flex flex-col gap-2.5">
              <input type="hidden" name="id" value={c.id} /><input type="hidden" name="back" value={`/app/mijozlar/${c.id}`} />
              <Field label="Ism"><input name="full_name" defaultValue={c.full_name ?? ""} className={inputCls} /></Field>
              <Field label="Izoh (allergiya, afzal ko'rgan mutaxassis, xohishlari)">
                <textarea name="notes" rows={5} defaultValue={c.notes ?? ""} className={cn(inputCls, "h-auto py-1.5")} />
              </Field>
              <SubmitButton>Saqlash</SubmitButton>
            </form>
          ) : (
            <p className="whitespace-pre-wrap text-[13px] text-[#5B616B]">{c.notes || "Izoh yo'q."}</p>
          )}
        </Card>
      </div>
    </>
  );
}
