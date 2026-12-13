import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import {
  Badge, btnCls, Card, DataTable, Empty, Field, inputCls, Notice, PageHeader, StatusGroup, SubmitButton, Td, TONE, type Tone,
} from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { addLead, setLeadStatus } from "./actions";

export const metadata = { title: "Lidlar" };

const SOURCE: Record<string, string> = {
  site: "Sayt", telegram: "Telegram", instagram: "Instagram", call: "Qo'ng'iroq",
  walk_in: "O'zi keldi", whatsapp: "WhatsApp", other: "Boshqa",
};
const STATUS: Record<string, { label: string; tone: Tone; icon: IconName }> = {
  new: { label: "Yangi", tone: "pink", icon: "sparkle" },
  contacted: { label: "Bog'lanildi", tone: "blue", icon: "phone" },
  offered: { label: "Taklif berildi", tone: "amber", icon: "tag" },
  booked: { label: "Bron qilindi", tone: "green", icon: "calendarCheck" },
  lost: { label: "Yo'qotildi", tone: "gray", icon: "x" },
};
const ORDER = ["new", "contacted", "offered", "booked", "lost"];
type View = "list" | "kanban" | "unanswered";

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

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ m?: string; t?: string; yangi?: string }> }) {
  const me = await getMe();
  if (!can(me, "leads", "read")) notFound();
  const sp = await searchParams;
  const view: View = sp.t === "kanban" || sp.t === "unanswered" ? sp.t : "list";
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);

  const cols = "id, name, phone, source, message, status, lost_reason, created_at, first_response_at, branch_id, booking_id";
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString();
  let openQ = db.from("leads").select(cols).in("status", ["new", "contacted", "offered"]).order("created_at", { ascending: false }).limit(300);
  let doneQ = db.from("leads").select(cols).in("status", ["booked", "lost"]).gte("created_at", monthAgo).order("created_at", { ascending: false }).limit(200);
  if (branchId) {
    openQ = openQ.or(`branch_id.eq.${branchId},branch_id.is.null`);
    doneQ = doneQ.or(`branch_id.eq.${branchId},branch_id.is.null`);
  }
  const [{ data: openData }, { data: doneData }] = await Promise.all([openQ, doneQ]);
  const all = [...((openData ?? []) as Lead[]), ...((doneData ?? []) as Lead[])];
  const waiting = (l: Lead) => (l.first_response_at ? 0 : Math.floor((Date.now() - new Date(l.created_at).getTime()) / 60000));
  const isOverdue = (l: Lead) => l.status === "new" && !l.first_response_at && waiting(l) >= 15;
  const unanswered = all.filter((l) => l.status === "new" && !l.first_response_at);
  const overdueCount = all.filter(isOverdue).length;
  const branchName = (id: string | null) => (id ? me!.branches.find((b) => b.id === id)?.name : null);
  const canEdit = can(me, "leads", "update");
  const canBook = can(me, "bookings", "create");
  const canAdd = can(me, "leads", "create");
  const showForm = canAdd && sp.yangi === "1";

  const tabs = ([
    { v: "list", label: "Ro'yxat", icon: "list" },
    { v: "kanban", label: "Kanban", icon: "kanban" },
    { v: "unanswered", label: `Javobsiz${unanswered.length ? ` · ${unanswered.length}` : ""}`, icon: "alert" },
  ] as const).map((t) => ({ href: `/app/lidlar?t=${t.v}`, label: t.label, icon: t.icon as IconName, active: view === t.v }));

  const Move = ({ l, status, label, primary }: { l: Lead; status: string; label: string; primary?: boolean }) => (
    <form action={setLeadStatus}>
      <input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value={status} />
      <input type="hidden" name="tab" value={view} />
      <button className={cn(btnCls.small, primary && "border-[#2E7CF6] bg-[#2E7CF6] text-white hover:bg-[#1F6CE5]")}>{label}</button>
    </form>
  );

  /** Buttons that move a lead along: contacted, offered, booked or lost. */
  const Actions = ({ l }: { l: Lead }) => {
    if (!canEdit || ["booked", "lost"].includes(l.status)) return null;
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {l.status === "new" && <Move l={l} status="contacted" label="Bog'landim" primary />}
        {l.status !== "offered" && <Move l={l} status="offered" label="Taklif berdim" />}
        {canBook && (
          <Link href={`/app/bronlar?yangi=1&lead=${l.id}&tel=${l.phone ?? ""}&ism=${encodeURIComponent(l.name)}`}
            className={cn(btnCls.small, "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D] hover:bg-[#D3F1DE]")}>
            <Icon name="calendarCheck" className="size-3.5" /> Bron qilish
          </Link>
        )}
        <details>
          <summary className={cn(btnCls.small, "cursor-pointer list-none text-[#C2333A] [&::-webkit-details-marker]:hidden")}>Yo&apos;qotildi</summary>
          <form action={setLeadStatus} className="mt-2 flex min-w-[220px] flex-col gap-2">
            <input type="hidden" name="id" value={l.id} /><input type="hidden" name="status" value="lost" />
            <input type="hidden" name="tab" value={view} />
            <input name="note" required placeholder="Sabab: qimmat, vaqt yo'q..." className={inputCls} />
            <SubmitButton variant="danger" className="h-9 text-[14px]">Saqlash</SubmitButton>
          </form>
        </details>
      </div>
    );
  };

  const Table = ({ rows }: { rows: Lead[] }) => (
    <DataTable columns={[
      { label: "Mijoz", icon: "user" }, { label: "Manba", icon: "message" }, { label: "Nima so'radi", icon: "file" },
      { label: "Filial", icon: "building" }, { label: "Keldi", icon: "clock" },
      ...(canEdit ? [{ label: "", className: "w-[1%]" }] : []),
    ]}>
      {rows.map((l) => {
        const overdue = isOverdue(l);
        return (
          <tr key={l.id} className={cn("hover:bg-[#FAFAFB]", overdue && "bg-[#FFF6F7]")}>
            <Td>
              <div className="font-medium">{l.name || "Ismsiz"}</div>
              {l.phone && <a href={`tel:+${l.phone}`} className="text-[13px] tabular-nums text-[#8A8F98] hover:text-[#2E7CF6]">+{l.phone}</a>}
            </Td>
            <Td><Badge tone="gray">{SOURCE[l.source] ?? l.source}</Badge></Td>
            <Td muted>
              {l.message || "—"}
              {l.lost_reason && <div className="text-[13px] text-[#E5484D]">Sabab: {l.lost_reason}</div>}
            </Td>
            <Td muted>{branchName(l.branch_id) ?? "Noma'lum"}</Td>
            <Td muted>
              {ago(l.created_at)}
              {overdue && <div className="mt-0.5"><Badge tone="pink">{waiting(l)} daq. javobsiz</Badge></div>}
            </Td>
            {canEdit && <Td wrap><Actions l={l} /></Td>}
          </tr>
        );
      })}
    </DataTable>
  );

  return (
    <>
      <PageHeader title="Lidlar" icon="inbox" tone="pink" tabs={tabs}
        sub={`Sayt, Telegram, Instagram va qo'ng'iroqlar bitta joyda${overdueCount ? ` · ${overdueCount} tasi 15 daqiqadan beri javobsiz` : ""}`}>
        {canAdd && <Link href={`/app/lidlar?t=${view}&yangi=1`} className={btnCls.primary}><Plus className="size-4" /> Yangi lid</Link>}
      </PageHeader>
      {sp.m && <Notice tone={sp.m.includes("qo'shildi") || sp.m.includes("Saqlandi") ? "green" : "red"}>{sp.m}</Notice>}

      {showForm && (
        <Card className="mb-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[17px] font-semibold"><Icon name="plus" className="size-[18px] text-[#2E7CF6]" /> Yangi lid</h2>
            <Link href={`/app/lidlar?t=${view}`} className="text-[14px] text-[#5B616B] hover:text-[#0F1115]">Yopish</Link>
          </div>
          <form action={addLead} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Manba">
              <select name="source" className={inputCls} defaultValue="call">
                {["call", "instagram", "telegram", "walk_in", "whatsapp", "other"].map((s) => <option key={s} value={s}>{SOURCE[s]}</option>)}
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
            <Field label="Nima so'radi" className="sm:col-span-2 lg:col-span-3"><input name="message" className={inputCls} /></Field>
            <div className="flex items-end"><SubmitButton className="w-full">Qo&apos;shish</SubmitButton></div>
          </form>
          <p className="mt-3 text-[13px] text-[#8A8F98]">Qo&apos;ng&apos;iroq yoki kelgan mijoz darhol &quot;Bog&apos;lanildi&quot; bo&apos;lib yoziladi.</p>
        </Card>
      )}

      {view === "list" && ORDER.map((s) => {
        const rows = all.filter((l) => l.status === s);
        const st = STATUS[s];
        return (
          <StatusGroup key={s} title={s === "booked" || s === "lost" ? `${st.label} (30 kun)` : st.label} icon={st.icon} tone={st.tone}
            count={rows.length} open={s !== "lost" && rows.length > 0} empty="Bu holatda lid yo'q.">
            <Table rows={rows} />
          </StatusGroup>
        );
      })}

      {view === "unanswered" && (
        unanswered.length === 0
          ? <Empty>Javob kutayotgan lid yo&apos;q. Zo&apos;r!</Empty>
          : <StatusGroup title="Javob kutmoqda" icon="alert" tone="pink" count={unanswered.length}><Table rows={unanswered} /></StatusGroup>
      )}

      {view === "kanban" && (
        <div className="-mx-5 overflow-x-auto px-5 pb-2 md:-mx-8 md:px-8">
          <div className="flex min-w-max gap-3">
            {ORDER.map((s) => {
              const items = all.filter((l) => l.status === s);
              const st = STATUS[s];
              return (
                <div key={s} className="w-[280px] shrink-0 rounded-2xl bg-[#F6F7F9] p-2">
                  <div className={cn("mb-2 flex items-center gap-2 rounded-xl px-3 py-2.5", TONE[st.tone].bar)}>
                    <Icon name={st.icon} className={cn("size-[17px]", TONE[st.tone].text)} />
                    <span className="text-[15px] font-medium">{st.label}</span>
                    <span className={cn("rounded-md px-1.5 text-[12px]", TONE[st.tone].badge)}>{items.length}</span>
                  </div>
                  <div className="flex max-h-[70vh] flex-col gap-2 overflow-y-auto">
                    {items.length === 0 && <p className="px-3 py-4 text-[13px] text-[#A3A8B0]">Bo&apos;sh</p>}
                    {items.map((l) => (
                      <div key={l.id} className={cn("rounded-xl border bg-white p-3", isOverdue(l) ? "border-[#F6CDD3]" : "border-[#ECEEF1]")}>
                        <div className="flex items-center justify-between gap-2">
                          <Badge tone="gray">{SOURCE[l.source] ?? l.source}</Badge>
                          <span className="text-[12px] text-[#8A8F98]">{ago(l.created_at)}</span>
                        </div>
                        <div className="mt-2 truncate text-[15px] font-medium">{l.name || "Ismsiz"}</div>
                        {l.message && <div className="mt-0.5 line-clamp-2 text-[13px] text-[#5B616B]">{l.message}</div>}
                        {l.phone && <a href={`tel:+${l.phone}`} className="mt-1 block text-[13px] tabular-nums text-[#8A8F98]">+{l.phone}</a>}
                        {isOverdue(l) && <div className="mt-2"><Badge tone="pink">{waiting(l)} daq. javobsiz</Badge></div>}
                        {canEdit && !["booked", "lost"].includes(l.status) && <div className="mt-3"><Actions l={l} /></div>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
