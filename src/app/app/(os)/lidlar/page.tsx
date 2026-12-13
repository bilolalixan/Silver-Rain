import Link from "next/link";
import { notFound } from "next/navigation";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, Card, Empty, Field, inputCls, Notice, PageHeader, SubmitButton } from "../../_ui/kit";
import { addLead, setLeadStatus } from "./actions";

export const metadata = { title: "Lidlar" };

const SOURCE: Record<string, string> = {
  site: "Sayt", telegram: "Telegram", instagram: "Instagram", call: "Qo'ng'iroq",
  walk_in: "O'zi keldi", whatsapp: "WhatsApp", other: "Boshqa",
};
const STATUS: Record<string, { label: string; tone: string }> = {
  new: { label: "Yangi", tone: "yellow" },
  contacted: { label: "Bog'lanildi", tone: "blue" },
  offered: { label: "Taklif berildi", tone: "blue" },
  booked: { label: "Bron qilindi", tone: "green" },
  lost: { label: "Yo'qotildi", tone: "red" },
};
const TABS = [
  { id: "open", label: "Ochiq" },
  { id: "unanswered", label: "Javobsiz" },
  { id: "done", label: "Yopilgan" },
];

type Lead = {
  id: string; name: string; phone: string | null; source: string; message: string | null; status: string;
  lost_reason: string | null; created_at: string; first_response_at: string | null; branch_id: string | null; booking_id: string | null;
};

function ago(iso: string) {
  const min = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 60) return `${min} daqiqa oldin`;
  if (min < 60 * 24) return `${Math.floor(min / 60)} soat oldin`;
  return `${Math.floor(min / 1440)} kun oldin`;
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ m?: string; t?: string }> }) {
  const me = await getMe();
  if (!can(me, "leads", "read")) notFound();
  const { m, t = "open" } = await searchParams;
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);

  let q = db.from("leads")
    .select("id, name, phone, source, message, status, lost_reason, created_at, first_response_at, branch_id, booking_id")
    .order("created_at", { ascending: false }).limit(200);
  if (branchId) q = q.or(`branch_id.eq.${branchId},branch_id.is.null`);
  if (t === "open") q = q.in("status", ["new", "contacted", "offered"]);
  if (t === "unanswered") q = q.is("first_response_at", null).eq("status", "new");
  if (t === "done") q = q.in("status", ["booked", "lost"]);
  const { data } = await q;
  const leads = (data ?? []) as Lead[];
  const branchName = (id: string | null) => (id ? me!.branches.find((b) => b.id === id)?.name : null);
  const canEdit = can(me, "leads", "update");

  return (
    <>
      <PageHeader title="Lidlar" sub="Sayt, Telegram, Instagram va qo'ng'iroqlar bitta ro'yxatda" />
      {m && <Notice>{m}</Notice>}

      <div className="mb-4 flex gap-2">
        {TABS.map((tab) => (
          <Link key={tab.id} href={`/app/lidlar?t=${tab.id}`}
            className={cn("rounded-full border px-4 py-1.5 text-sm", t === tab.id ? "border-sr-text bg-sr-text text-white" : "border-sr-border bg-white")}>
            {tab.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-2">
          {leads.length === 0 && <Empty>Bu ro&apos;yxat bo&apos;sh.</Empty>}
          {leads.map((l) => {
            const waitingMin = l.first_response_at ? 0 : Math.floor((Date.now() - new Date(l.created_at).getTime()) / 60000);
            const overdue = l.status === "new" && !l.first_response_at && waitingMin >= 15;
            return (
              <Card key={l.id} className={cn("py-4", overdue && "border-red-300")}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">{l.name || "Ismsiz"}</span>
                      <Badge tone={STATUS[l.status]?.tone}>{STATUS[l.status]?.label ?? l.status}</Badge>
                      <Badge>{SOURCE[l.source] ?? l.source}</Badge>
                      {branchName(l.branch_id) && <span className="text-xs text-sr-muted">{branchName(l.branch_id)}</span>}
                      {overdue && <Badge tone="red">{waitingMin} daqiqa javobsiz</Badge>}
                    </div>
                    {l.phone && <a href={`tel:+${l.phone}`} className="mt-1 block text-sm tabular-nums underline-offset-2 hover:underline">+{l.phone}</a>}
                    {l.message && <p className="mt-1 text-sm text-sr-text-2">{l.message}</p>}
                    {l.lost_reason && <p className="mt-1 text-xs text-red-700">Sabab: {l.lost_reason}</p>}
                    <p className="mt-1 text-xs text-sr-muted">{ago(l.created_at)}</p>
                  </div>
                  {canEdit && !["booked", "lost"].includes(l.status) && (
                    <div className="flex flex-wrap items-center gap-2">
                      {l.status === "new" && (
                        <form action={setLeadStatus}>
                          <input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="contacted" />
                          <input type="hidden" name="tab" value={t} />
                          <SubmitButton variant="ghost">Bog&apos;landim</SubmitButton>
                        </form>
                      )}
                      {l.status !== "offered" && (
                        <form action={setLeadStatus}>
                          <input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="offered" />
                          <input type="hidden" name="tab" value={t} />
                          <SubmitButton variant="ghost">Taklif berdim</SubmitButton>
                        </form>
                      )}
                      {can(me, "bookings", "create") && (
                        <Link href={`/app/bronlar?yangi=1&lead=${l.id}&tel=${l.phone ?? ""}&ism=${encodeURIComponent(l.name)}`}
                          className="inline-flex h-10 items-center rounded-lg bg-sr-text px-4 text-sm text-white">Bron qilish</Link>
                      )}
                      <details className="relative">
                        <summary className="inline-flex h-10 cursor-pointer list-none items-center rounded-lg border border-red-200 px-3 text-sm text-red-700">Yo&apos;qotildi</summary>
                        <form action={setLeadStatus} className="absolute right-0 z-10 mt-2 flex w-64 flex-col gap-2 rounded-xl border border-sr-border bg-white p-3 shadow-lg">
                          <input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="lost" />
                          <input type="hidden" name="tab" value={t} />
                          <input name="note" required placeholder="Sabab: qimmat, vaqt yo'q..." className={inputCls} />
                          <SubmitButton variant="danger">Saqlash</SubmitButton>
                        </form>
                      </details>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {can(me, "leads", "create") && (
          <Card className="h-fit">
            <h2 className="mb-4 text-base font-medium">Yangi lid</h2>
            <form action={addLead} className="flex flex-col gap-3">
              <Field label="Manba">
                <select name="source" className={inputCls} defaultValue="call">
                  {["call", "instagram", "telegram", "walk_in", "whatsapp", "other"].map((s) => <option key={s} value={s}>{SOURCE[s]}</option>)}
                </select>
              </Field>
              <Field label="Telefon"><input name="phone" inputMode="tel" placeholder="+998" className={inputCls} /></Field>
              <Field label="Ism"><input name="name" className={inputCls} /></Field>
              <Field label="Nima so'radi">
                <textarea name="message" rows={3} className="rounded-lg border border-sr-border bg-white px-3 py-2 text-sm outline-none focus:border-sr-text" />
              </Field>
              {!branchId && me!.branches.length > 1 && (
                <Field label="Filial">
                  <select name="branch" className={inputCls}>
                    <option value="">Hali noma&apos;lum</option>
                    {me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
              )}
              <SubmitButton className="mt-1">Qo&apos;shish</SubmitButton>
              <p className="text-xs text-sr-muted">Qo&apos;ng&apos;iroq yoki kelgan mijoz darhol &quot;Bog&apos;lanildi&quot; bo&apos;lib yoziladi.</p>
            </form>
          </Card>
        )}
      </div>
    </>
  );
}
