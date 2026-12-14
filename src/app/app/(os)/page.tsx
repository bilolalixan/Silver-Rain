import Link from "next/link";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { btnCls, Card, inputCls, PageHeader, som, Stat, todayTashkent } from "../_ui/kit";
import { MobileHome } from "../_ui/MobileBits";
import { BarLineChart, Donut, Funnel, Heatmap, PALETTE, RankList } from "../_ui/charts";
import { shiftDay, tashkentDay, tashkentMinutes, WD_SHORT, weekdayIndex } from "../_ui/dates";

export const metadata = { title: "Bosh sahifa" };

const PERIODS: Record<string, string> = { today: "Bugun", "7d": "7 kun", "30d": "30 kun", month: "Shu oy", custom: "Tanlash" };
const STATE_LABEL: Record<string, string> = { requested: "So'rov", confirmed: "Tasdiqlangan", arrived: "Keldi", in_progress: "Jarayonda", completed: "Yakunlandi", no_show: "Kelmadi", cancelled: "Bekor" };
const STATE_COLOR: Record<string, string> = { requested: "#EC4899", confirmed: "#2E7CF6", arrived: "#F59E0B", in_progress: "#7C5CFC", completed: "#16A34A", no_show: "#64748B", cancelled: "#CBD5E1" };
const SOURCE: Record<string, string> = { site: "Sayt", telegram: "Telegram", instagram: "Instagram", call: "Qo'ng'iroq", walk_in: "O'zi keldi", whatsapp: "WhatsApp", other: "Boshqa", admin: "Admin" };
const METHOD: Record<string, string> = { cash: "Naqd", card: "Terminal", click: "Click", payme: "Payme", uzum: "Uzum", transfer: "O'tkazma", certificate: "Sertifikat", deposit: "Depozit" };
const OFF = ["cancelled", "no_show"];

type B = { id: string; starts_at: string; ends_at: string | null; state: string; total: number; paid: number; branch_id: string | null; client_id: string | null; created_by: string | null; source: string | null; service: string | null; booking_resources: { room_id: string | null; active: boolean }[] };

function range(p: string, from?: string, to?: string): [string, string] {
  const t = todayTashkent();
  if (p === "today") return [t, t];
  if (p === "7d") return [shiftDay(t, -6), t];
  if (p === "month") return [`${t.slice(0, 7)}-01`, t];
  if (p === "custom" && from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to) {
    return [from, to < shiftDay(from, 366) ? to : shiftDay(from, 366)];
  }
  return [shiftDay(t, -29), t];
}
function days(a: string, b: string) {
  const out: string[] = [];
  for (let d = a; d <= b && out.length < 400; d = shiftDay(d, 1)) out.push(d);
  return out;
}
const sum = (xs: number[]) => xs.reduce((t, x) => t + x, 0);
const delta = (now: number, before: number) => (before ? Math.round(((now - before) / before) * 100) : null);
function top<T>(m: Map<string, T>, by: (v: T) => number, n = 8) {
  return [...m.entries()].sort((a, b) => by(b[1]) - by(a[1])).slice(0, n);
}

function Panel({ title, children, className, right }: { title: string; children: React.ReactNode; className?: string; right?: React.ReactNode }) {
  return (
    <Card className={cn("p-3", className)}>
      <div className="mb-2 flex items-center justify-between gap-2"><h2 className="text-[13px] font-semibold">{title}</h2>{right}</div>
      {children}
    </Card>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!me) return null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(new Date()));
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";
  const title = `${hello}, ${me.full_name.split(" ")[0]}`;
  if (!can(me, "dashboard")) {
    return (<><PageHeader title={title} icon="home" tone="gray" /><Card><p className="text-[13px] text-[#5B616B]">Chapdagi menyudan o&apos;z bo&apos;limingizni tanlang.</p></Card></>);
  }

  const sp = await searchParams;
  const period = PERIODS[sp.p ?? ""] ? sp.p! : "30d";
  const [from, to] = range(period, sp.from, sp.to);
  const len = days(from, to).length;
  const [pFrom, pTo] = [shiftDay(from, -len), shiftDay(from, -1)];
  const t0 = `${pFrom}T00:00:00+05:00`, tMid = `${from}T00:00:00+05:00`, t1 = `${shiftDay(to, 1)}T00:00:00+05:00`;
  const db = (await osDb())!;
  const branchId = await currentBranchId(me);
  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");

  let bq = db.from("bookings").select("id, starts_at, ends_at, state, total, paid, branch_id, client_id, created_by, source, service, booking_resources(room_id, active)")
    .gte("starts_at", t0).lt("starts_at", t1).limit(20000);
  let pq = db.from("payments").select("amount, is_refund, method, branch_id, created_by, created_at, client_id").gte("created_at", t0).lt("created_at", t1).limit(20000);
  let eq = db.from("expenses").select("amount, branch_id, spent_on, expense_categories(name)").gte("spent_on", pFrom).lte("spent_on", to).limit(20000);
  let rq = db.from("rooms").select("id, name, branch_id").eq("active", true).order("order_index");
  if (branchId) { bq = bq.eq("branch_id", branchId); pq = pq.eq("branch_id", branchId); eq = eq.eq("branch_id", branchId); rq = rq.eq("branch_id", branchId); }
  // Debts for the finance panel: clients owe on past bookings, we owe suppliers (database update 10).
  let dq = db.from("bookings").select("total, paid").lt("starts_at", new Date().toISOString()).not("state", "in", "(cancelled,no_show,requested)").limit(20000);
  let sbq = db.from("supplier_bills_v").select("left_to_pay, due_on").gt("left_to_pay", 0).limit(2000);
  if (branchId) { dq = dq.eq("branch_id", branchId); sbq = sbq.eq("branch_id", branchId); }
  const [dRes, sbRes] = await Promise.all([
    seesMoney ? dq : Promise.resolve({ data: [], error: null }),
    can(me, "finance", "read") ? sbq : Promise.resolve({ data: [], error: null }),
  ]);
  const clientDebt = ((dRes.data ?? []) as { total: number; paid: number }[]).reduce((t, b) => t + Math.max(0, b.total - b.paid), 0);
  const supplierBills = sbRes.error ? null : ((sbRes.data ?? []) as { left_to_pay: number; due_on: string | null }[]);
  const supplierDebt = supplierBills ? supplierBills.reduce((t, b) => t + b.left_to_pay, 0) : null;
  const supplierLate = supplierBills ? supplierBills.filter((b) => b.due_on && b.due_on < todayTashkent()).length : 0;
  let cq = db.from("calls").select("staff_id, direction, result, duration_sec, branch_id").gte("started_at", tMid).lt("started_at", t1).limit(20000);
  if (branchId) cq = cq.or(`branch_id.eq.${branchId},branch_id.is.null`);
  const [bRes, pRes, eRes, lRes, rRes, sRes, iRes, cRes] = await Promise.all([
    bq,
    seesMoney ? pq : Promise.resolve({ data: [] }),
    seesMoney ? eq : Promise.resolve({ data: [] }),
    can(me, "leads", "read") ? db.from("leads").select("source, status, created_at, branch_id, assigned_to, first_response_at").gte("created_at", tMid).lt("created_at", t1).limit(20000) : Promise.resolve({ data: [] }),
    rq,
    db.from("staff").select("id, full_name"),
    db.from("booking_items").select("booking_id, title, qty, price, kind, product_id").limit(50000),
    can(me, "leads", "read") ? cq : Promise.resolve({ data: [], error: null }),   // calls journal comes with database update 09
  ]);
  const callsCur = cRes.error ? [] : ((cRes.data ?? []) as { staff_id: string | null; direction: string; result: string; duration_sec: number }[]);
  const allB = (bRes.data ?? []) as unknown as B[];
  const cur = allB.filter((b) => b.starts_at >= tMid);
  const prev = allB.filter((b) => b.starts_at < tMid);
  const pays = (pRes.data ?? []) as { amount: number; is_refund: boolean; method: string; branch_id: string; created_by: string | null; created_at: string; client_id: string | null }[];
  const payCur = pays.filter((p) => p.created_at >= tMid), payPrev = pays.filter((p) => p.created_at < tMid);
  const exps = (eRes.data ?? []) as unknown as { amount: number; branch_id: string; spent_on: string; expense_categories: { name: string } | null }[];
  const expCur = exps.filter((e) => e.spent_on >= from);
  const leads = ((lRes.data ?? []) as { source: string; status: string; created_at: string; branch_id: string | null; assigned_to: string | null; first_response_at: string | null }[])
    .filter((l) => !branchId || l.branch_id === branchId || !l.branch_id);
  const rooms = (rRes.data ?? []) as { id: string; name: string; branch_id: string }[];
  const staffName = new Map(((sRes.data ?? []) as { id: string; full_name: string }[]).map((s) => [s.id, s.full_name]));
  const curIds = new Set(cur.map((b) => b.id));
  const items = iRes.error ? [] : ((iRes.data ?? []) as { booking_id: string; title: string; qty: number; price: number; kind: string }[]).filter((i) => curIds.has(i.booking_id));

  // KPIs
  const net = (xs: typeof pays) => sum(xs.map((p) => (p.is_refund ? -p.amount : p.amount)));
  const revenue = seesMoney ? net(payCur) : sum(cur.filter((b) => !OFF.includes(b.state)).map((b) => b.total));
  const revenuePrev = seesMoney ? net(payPrev) : sum(prev.filter((b) => !OFF.includes(b.state)).map((b) => b.total));
  const live = cur.filter((b) => !OFF.includes(b.state) && b.state !== "requested");
  const livePrev = prev.filter((b) => !OFF.includes(b.state) && b.state !== "requested");
  const avg = live.length ? Math.round(sum(live.map((b) => b.total)) / live.length) : 0;
  const noShow = cur.filter((b) => b.state === "no_show").length;
  const cancelled = cur.filter((b) => b.state === "cancelled").length;
  const expenses = sum(expCur.map((e) => e.amount));

  // New vs returning clients (first booking ever falls in this period?)
  const clientIds = [...new Set(live.map((b) => b.client_id).filter((x): x is string => !!x))];
  const { data: firstData } = clientIds.length
    ? await db.from("bookings").select("client_id, starts_at").in("client_id", clientIds).lt("starts_at", tMid).not("state", "in", "(cancelled,no_show,requested)").limit(20000)
    : { data: [] };
  const returning = new Set(((firstData ?? []) as { client_id: string }[]).map((x) => x.client_id));
  const newClients = clientIds.filter((c) => !returning.has(c)).length;

  // Trend per day
  const dayList = days(from, to);
  const fmtDay = (d: string) => `${Number(d.slice(8))}.${d.slice(5, 7)}`;
  const revByDay = dayList.map((d) => seesMoney ? net(payCur.filter((p) => tashkentDay(p.created_at) === d)) : sum(live.filter((b) => tashkentDay(b.starts_at) === d).map((b) => b.total)));
  const expByDay = dayList.map((d) => sum(expCur.filter((e) => e.spent_on === d).map((e) => e.amount)));
  const bookByDay = dayList.map((d) => cur.filter((b) => tashkentDay(b.starts_at) === d && !OFF.includes(b.state)).length);

  // Best sellers: booking lines when there are any, otherwise the service text of the booking.
  const sellers = new Map<string, { revenue: number; count: number }>();
  if (items.length) {
    for (const i of items) if (i.kind !== "discount") {
      const s = sellers.get(i.title) ?? { revenue: 0, count: 0 };
      s.revenue += i.qty * i.price; s.count += i.qty; sellers.set(i.title, s);
    }
  } else {
    for (const b of live) {
      const k = (b.service ?? "Ko'rsatilmagan").trim();
      const s = sellers.get(k) ?? { revenue: 0, count: 0 };
      s.revenue += b.total; s.count += 1; sellers.set(k, s);
    }
  }

  // Top clients
  const byClient = new Map<string, { spent: number; visits: number }>();
  for (const b of live) if (b.client_id) {
    const c = byClient.get(b.client_id) ?? { spent: 0, visits: 0 };
    c.spent += b.total; c.visits += 1; byClient.set(b.client_id, c);
  }
  const topClients = top(byClient, (v) => v.spent);
  const { data: cNames } = topClients.length ? await db.from("clients").select("id, full_name, phone").in("id", topClients.map(([id]) => id)) : { data: [] };
  const clientName = new Map(((cNames ?? []) as { id: string; full_name: string | null; phone: string }[]).map((c) => [c.id, c.full_name || `+${c.phone}`]));

  // Managers: bookings they entered, their sum, payments they took, leads they closed
  const byStaff = new Map<string, { bookings: number; sum: number; taken: number; won: number; leads: number; calls: number }>();
  const st = (id: string) => byStaff.get(id) ?? { bookings: 0, sum: 0, taken: 0, won: 0, leads: 0, calls: 0 };
  for (const b of cur) if (b.created_by && !OFF.includes(b.state)) { const s = st(b.created_by); s.bookings++; s.sum += b.total; byStaff.set(b.created_by, s); }
  for (const p of payCur) if (p.created_by) { const s = st(p.created_by); s.taken += p.is_refund ? -p.amount : p.amount; byStaff.set(p.created_by, s); }
  for (const l of leads) if (l.assigned_to) { const s = st(l.assigned_to); s.leads++; if (l.status === "booked") s.won++; byStaff.set(l.assigned_to, s); }
  for (const c of callsCur) if (c.staff_id) { const s = st(c.staff_id); s.calls++; byStaff.set(c.staff_id, s); }
  const topStaff = top(byStaff, (v) => v.sum + v.taken);

  // Occupancy: booked minutes per room over the 11:00–23:00 working day; heatmap by weekday × hour.
  const roomMin = new Map<string, number>();
  const heat = Array.from({ length: 7 }, () => Array<number>(24).fill(0));
  for (const b of live) {
    const start = tashkentMinutes(b.starts_at);
    const mins = b.ends_at ? Math.max(30, Math.round((new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime()) / 60000)) : 60;
    const room = b.booking_resources.find((r) => r.active && r.room_id)?.room_id;
    if (room) roomMin.set(room, (roomMin.get(room) ?? 0) + mins);
    const wd = weekdayIndex(tashkentDay(b.starts_at));
    for (let m = start; m < start + mins; m += 60) heat[(wd + Math.floor(m / 1440)) % 7][Math.floor(m / 60) % 24]++;
  }
  const capacity = len * 12 * 60;

  // Leads: minutes from arrival to the first answer
  const answeredLeads = leads.filter((l) => l.first_response_at)
    .map((l) => Math.max(0, Math.round((new Date(l.first_response_at!).getTime() - new Date(l.created_at).getTime()) / 60000))).sort((a, b) => a - b);
  const respMedian = answeredLeads.length ? answeredLeads[Math.floor(answeredLeads.length / 2)] : null;
  const lCount = (s: string[]) => leads.filter((l) => s.includes(l.status)).length;
  const funnel = [
    { label: "Murojaat", value: leads.length },
    { label: "Bog'lanildi", value: lCount(["contacted", "offered", "booked"]) },
    { label: "Taklif berildi", value: lCount(["offered", "booked"]) },
    { label: "Bron qilindi", value: lCount(["booked"]) },
  ];
  const bySource = new Map<string, number>();
  for (const l of leads) bySource.set(l.source, (bySource.get(l.source) ?? 0) + 1);
  const byBookingSource = new Map<string, number>();
  for (const b of live) byBookingSource.set(b.source ?? "other", (byBookingSource.get(b.source ?? "other") ?? 0) + 1);

  // Money split
  const byMethod = new Map<string, number>();
  for (const p of payCur) byMethod.set(p.method, (byMethod.get(p.method) ?? 0) + (p.is_refund ? -p.amount : p.amount));
  const byExpense = new Map<string, number>();
  for (const e of expCur) { const k = e.expense_categories?.name ?? "Boshqa"; byExpense.set(k, (byExpense.get(k) ?? 0) + e.amount); }
  const branchesShown = branchId ? me.branches.filter((b) => b.id === branchId) : me.branches;

  const link = (p: string) => `/app?p=${p}`;
  const dRev = delta(revenue, revenuePrev), dBook = delta(live.length, livePrev.length);
  const hint = (d: number | null) => (d === null ? "oldingi davr bilan solishtirib bo'lmaydi" : `${d >= 0 ? "+" : ""}${d}% oldingi davrga nisbatan`);

  // Subscriptions (database update 08): active, ending soon, sold and used in the period.
  const [subRes, useRes] = await Promise.all([
    db.from("client_subscriptions_v").select("id, price, state, sessions_left, expires_on, created_at, branch_id").limit(20000),
    db.from("subscription_uses").select("used_at").gte("used_at", tMid).lt("used_at", t1).limit(20000),
  ]);
  const subsReady = !subRes.error;
  const subRows = ((subRes.data ?? []) as { price: number; state: string; sessions_left: number; expires_on: string | null; created_at: string; branch_id: string | null }[])
    .filter((x) => !branchId || !x.branch_id || x.branch_id === branchId);
  const soon = shiftDay(todayTashkent(), 14);
  const [msFrom, msTo] = [new Date(tMid).getTime(), new Date(t1).getTime()];
  const soldNow = subRows.filter((x) => { const t = new Date(x.created_at).getTime(); return t >= msFrom && t < msTo; });
  const subStats = {
    active: subRows.filter((x) => x.state === "active").length,
    ending: subRows.filter((x) => x.state === "active" && (x.sessions_left <= 2 || (!!x.expires_on && x.expires_on <= soon))).length,
    sold: soldNow.length, sum: sum(soldNow.map((x) => Number(x.price))), used: (useRes.data ?? []).length,
    left: sum(subRows.filter((x) => x.state === "active").map((x) => x.sessions_left)),
  };

  return (
    <>
      <MobileHome me={me} branchId={branchId} />
      <PageHeader title={title} icon="home" tone="gray" mobileTitle={false}
        sub={`${branchId ? branchesShown[0]?.name : "Barcha filiallar"} · Bugun ${todayTashkent().split("-").reverse().join(".")} · ${period === "custom" ? "Davr" : PERIODS[period]}: ${from === to ? from.split("-").reverse().join(".") : `${from.split("-").reverse().slice(0, from.slice(0, 4) === to.slice(0, 4) ? 2 : 3).join(".")} – ${to.split("-").reverse().join(".")}`}`}>
        <div className="flex max-w-full overflow-x-auto rounded-lg border border-[#E3E5E9] p-0.5">
          {Object.entries(PERIODS).filter(([k]) => k !== "custom").map(([k, l]) => (
            <Link key={k} href={link(k)} className={cn("rounded-md px-2.5 py-1 text-[12px]", period === k ? "bg-[#111318] text-white" : "text-[#5B616B] hover:text-[#0F1115]")}>{l}</Link>
          ))}
        </div>
        <form className="flex w-full items-center gap-1 sm:w-auto">
          <input type="hidden" name="p" value="custom" />
          <input type="date" name="from" defaultValue={from} className={cn(inputCls, "h-9 min-w-0 flex-1 text-[12px] sm:h-7 sm:w-[124px] sm:flex-none")} />
          <span className="text-[#8A8F98]">–</span>
          <input type="date" name="to" defaultValue={to} className={cn(inputCls, "h-9 min-w-0 flex-1 text-[12px] sm:h-7 sm:w-[124px] sm:flex-none")} />
          <button className={cn(btnCls.small, period === "custom" && "border-[#111318]")}>Ko&apos;rish</button>
        </form>
      </PageHeader>

      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        <Stat label={seesMoney ? "Tushum (to'lovlar)" : "Bronlar summasi"} icon="coins" tone="green" value={som(revenue)} hint={hint(dRev)} />
        <Stat label="Bronlar" icon="calendar" tone="blue" value={live.length} hint={hint(dBook)} />
        <Stat label="O'rtacha chek" icon="receipt" tone="violet" value={som(avg)} />
        <Stat label="Yangi mijozlar" icon="user" tone="blue" value={newClients} hint={`${clientIds.length - newClients} ta qayta keldi`} />
        <Stat label="Kelmagan / bekor" icon="x" tone="pink" value={`${noShow} / ${cancelled}`} hint={cur.length ? `${Math.round(((noShow + cancelled) / cur.length) * 100)}% bronlardan` : undefined} warn={noShow > 0} />
        {seesMoney ? <Stat label="Xarajat" icon="cash" tone="amber" value={som(expenses)} hint={`Foyda taxminan ${som(revenue - expenses)}`} />
          : <Stat label="Lidlar" icon="inbox" tone="amber" value={leads.length} hint={`${lCount(["booked"])} tasi bronga aylandi`} />}
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <Panel title={seesMoney ? "Tushum va xarajat, kunlar bo'yicha" : "Bronlar summasi, kunlar bo'yicha"} className="xl:col-span-2">
          <BarLineChart labels={dayList.map(fmtDay)} bars={revByDay} line={seesMoney ? expByDay : undefined} barName={seesMoney ? "Tushum" : "Bronlar summasi"} lineName={seesMoney ? "Xarajat" : undefined} />
        </Panel>
        <Panel title="Bronlar holati">
          <Donut parts={Object.keys(STATE_LABEL).map((s) => ({ label: STATE_LABEL[s], value: cur.filter((b) => b.state === s).length, color: STATE_COLOR[s] })).filter((p) => p.value > 0)} sub="bron" />
        </Panel>

        <Panel title="Eng ko'p sotilgan (summa bo'yicha)" right={<span className="text-[11px] text-[#8A8F98]">{items.length ? "bron qatorlari" : "bron xizmati"}</span>}>
          <RankList rows={top(sellers, (v) => v.revenue).map(([k, v]) => ({ label: k, value: v.revenue, extra: `${v.count} ta` }))} />
        </Panel>
        <Panel title="Eng ko'p sotilgan (soni bo'yicha)">
          <RankList money={false} rows={top(sellers, (v) => v.count).map(([k, v]) => ({ label: k, value: v.count, extra: som(v.revenue) }))} />
        </Panel>
        <Panel title="Bronlar soni, kunlar bo'yicha">
          <BarLineChart labels={dayList.map(fmtDay)} bars={bookByDay} barName="Bronlar" money={false} height={150} />
        </Panel>

        <Panel title="Eng ko'p xarid qilgan mijozlar">
          <RankList rows={topClients.map(([id, v]) => ({ label: clientName.get(id) ?? "Mijoz", value: v.spent, extra: `${v.visits} marta`, href: `/app/mijozlar?c=${id}` }))} />
        </Panel>
        <Panel title="Eng ko'p kelgan mijozlar">
          <RankList money={false} rows={top(byClient, (v) => v.visits).map(([id, v]) => ({ label: clientName.get(id) ?? "Mijoz", value: v.visits, extra: som(v.spent), href: `/app/mijozlar?c=${id}` }))} />
        </Panel>
        <Panel title="Eng yaxshi menejerlar">
          {topStaff.length === 0 ? <p className="py-2 text-[12px] text-[#A3A8B0]">OS orqali kiritilgan bron yoki to&apos;lov hali yo&apos;q</p> : (
            <div className="space-y-1">
              {topStaff.map(([id, v], i) => (
                <div key={id} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md px-2 py-1 text-[12px] odd:bg-[#FAFAFB]">
                  <span className="w-4 text-right text-[#8A8F98]">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{staffName.get(id) ?? "Xodim"}</span>
                  <span className="tabular-nums text-[#5B616B]" title="Kiritgan bronlari">{v.bookings} bron</span>
                  <span className="tabular-nums text-[#5B616B]" title="Lid → bron">{v.leads ? `${Math.round((v.won / v.leads) * 100)}% lid` : ""}</span>
                  {v.calls > 0 && <span className="tabular-nums text-[#5B616B]" title="Yozilgan qo'ng'iroqlar">{v.calls} qo&apos;ng&apos;iroq</span>}
                  <span className="w-16 text-right font-semibold tabular-nums">{som(v.sum).replace(" so'm", "")}</span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Zonalar bandligi" right={<span className="text-[11px] text-[#8A8F98]">11:00–23:00 ga nisbatan</span>}>
          {rooms.length === 0 ? <p className="py-2 text-[12px] text-[#A3A8B0]">Zonalar qo&apos;shilmagan</p> : (
            <RankList money={false} rows={rooms.map((r) => ({ label: r.name, value: Math.min(100, Math.round(((roomMin.get(r.id) ?? 0) / capacity) * 100)), sub: branchId ? undefined : me.branches.find((b) => b.id === r.branch_id)?.name }))
              .sort((a, b) => b.value - a.value).map((r) => ({ ...r, extra: "%" }))} />
          )}
        </Panel>
        <Panel title="Band soatlar (hafta kuni × soat)" className="xl:col-span-2">
          <Heatmap rows={WD_SHORT} cols={Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0"))} values={heat} unit="bron" />
        </Panel>

        {seesMoney && (
          <Panel title="Moliya" right={can(me, "finance", "read") ? <Link href="/app/moliya" className="text-[11px] text-[#2E7CF6] hover:underline">Foyda va zarar</Link> : undefined}>
            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {[
                ["Foyda (taxminan)", som(revenue - expenses)],
                ["Xarajat", som(expenses)],
                ["Mijozlar qarzi", som(clientDebt)],
                ["Yetkazib beruvchilarga qarz", supplierDebt === null ? "—" : `${som(supplierDebt)}${supplierLate ? ` · ${supplierLate} ta muddati o'tgan` : ""}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[#ECEEF1] px-3 py-2"><div className="text-[11px] text-[#8A8F98]">{k}</div><div className="text-[14px] font-semibold tabular-nums">{v}</div></div>
              ))}
            </div>
          </Panel>
        )}
        <Panel title="Lidlar voronkasi"><Funnel stages={funnel} /></Panel>
        <Panel title="Javob tezligi va qo'ng'iroqlar">
          <div className="grid grid-cols-2 gap-2 text-[12px]">
            {[
              ["Lidga birinchi javob (median)", respMedian === null ? "—" : respMedian < 60 ? `${respMedian} daq` : `${Math.round(respMedian / 60)} soat`],
              ["15 daqiqada javob berilgan", answeredLeads.length ? `${Math.round((answeredLeads.filter((m) => m <= 15).length / answeredLeads.length) * 100)}%` : "—"],
              ["Kiruvchi qo'ng'iroqlar", String(callsCur.filter((c) => c.direction === "in").length)],
              ["Chiquvchi qo'ng'iroqlar", String(callsCur.filter((c) => c.direction === "out").length)],
              ["O'tkazib yuborilgan", String(callsCur.filter((c) => c.result === "missed").length)],
              ["Gaplashilgan vaqt", `${Math.round(sum(callsCur.map((c) => c.duration_sec)) / 60)} daq`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-[#ECEEF1] px-3 py-2"><div className="text-[11px] text-[#8A8F98]">{k}</div><div className="text-[15px] font-semibold tabular-nums">{v}</div></div>
            ))}
          </div>
          <Link href="/app/lidlar?t=calls" className="mt-2 inline-block text-[12px] text-[#2E7CF6] hover:underline">Qo&apos;ng&apos;iroqlar jurnali</Link>
        </Panel>
        <Panel title="Lid manbalari">
          <Donut parts={[...bySource.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: SOURCE[k] ?? k, value: v }))} sub="lid" />
        </Panel>
        <Panel title="Bronlar qayerdan kelgan">
          <Donut parts={[...byBookingSource.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: SOURCE[k] ?? k, value: v }))} sub="bron" />
        </Panel>

        <Panel title="Yangi va qayta kelgan mijozlar">
          <Donut parts={[{ label: "Yangi", value: newClients, color: "#2E7CF6" }, { label: "Qayta kelgan", value: clientIds.length - newClients, color: "#16A34A" }]} sub="mijoz" />
        </Panel>
        {subsReady && (
          <Panel title="Abonementlar" right={<Link href="/app/mijozlar?seg=sub" className="text-[11px] text-[#2E7CF6] hover:underline">tugayotganlar</Link>}>
            <div className="grid grid-cols-2 gap-2">
              {[["Faol", String(subStats.active)], ["Tugayapti", String(subStats.ending)], ["Davrda sotilgan", String(subStats.sold)], ["Sotuv summasi", som(subStats.sum)], ["Davrda ishlatilgan seans", String(subStats.used)], ["Qolgan seanslar", String(subStats.left)]].map(([k, v]) => (
                <div key={k} className="rounded-lg border border-[#ECEEF1] px-2.5 py-1.5"><div className="text-[11px] text-[#8A8F98]">{k}</div><div className="text-[14px] font-semibold tabular-nums">{v}</div></div>
              ))}
            </div>
          </Panel>
        )}
        {seesMoney && (
          <>
            <Panel title="To'lov turlari"><Donut money parts={[...byMethod.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: METHOD[k] ?? k, value: v }))} /></Panel>
            <Panel title="Xarajatlar turlari"><Donut money parts={[...byExpense.entries()].sort((a, b) => b[1] - a[1]).map(([k, v], i) => ({ label: k, value: v, color: PALETTE[(i + 2) % PALETTE.length] }))} /></Panel>
            {!branchId && me.branches.length > 1 && (
              <Panel title="Filiallar bo'yicha pul" className="xl:col-span-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  {me.branches.map((b, i) => {
                    const inc = net(payCur.filter((p) => p.branch_id === b.id));
                    const out = sum(expCur.filter((e) => e.branch_id === b.id).map((e) => e.amount));
                    const bk = live.filter((x) => x.branch_id === b.id).length;
                    return (
                      <div key={b.id} className="rounded-lg border border-[#ECEEF1] p-2.5">
                        <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium"><span className="size-2 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />{b.name}</div>
                        <div className="grid grid-cols-3 text-[11px] text-[#8A8F98]">
                          <div>Tushum<div className="text-[13px] font-semibold text-[#0F1115]">{som(inc).replace(" so'm", "")}</div></div>
                          <div>Xarajat<div className="text-[13px] font-semibold text-[#0F1115]">{som(out).replace(" so'm", "")}</div></div>
                          <div>Bronlar<div className="text-[13px] font-semibold text-[#0F1115]">{bk}</div></div>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-[#F1F2F4]"><div className="h-1.5 rounded-full" style={{ width: `${revenue ? Math.min(100, (inc / revenue) * 100) : 0}%`, background: PALETTE[i % PALETTE.length] }} /></div>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )}
          </>
        )}
      </div>
      <p className="mt-3 text-[11px] text-[#8A8F98]">Tushum: shu davrda qabul qilingan to&apos;lovlar. Bronlar: shu davrga belgilangan, bekor qilinmagan bronlar. Menejerlar: OS orqali kiritilgan bron va to&apos;lovlar.</p>
    </>
  );
}
