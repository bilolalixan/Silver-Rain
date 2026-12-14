import Link from "next/link";
import { notFound } from "next/navigation";
import { can, currentBranchId, getMe, hasRole, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import {
  Badge, btnCls, Card, DataTable, dayTime, Empty, Field, inputCls, Notice, PageHeader, som, Stat, SubmitButton, Td, todayTashkent,
} from "../../_ui/kit";
import { shiftDay } from "../../_ui/dates";
import { ReceiptField } from "../../_ui/FinanceBits";
import { addBill, addExpense, deleteExpense, payBill, payClientDebt, postRecurring, saveRecurring, saveSupplier } from "./actions";

export const metadata = { title: "Moliya" };

const METHOD: Record<string, string> = {
  cash: "Naqd", card: "Terminal (karta)", click: "Click", payme: "Payme", uzum: "Uzum", transfer: "O'tkazma", certificate: "Sertifikat", deposit: "Depozit",
};
const PAY_OUT = ["cash", "card", "transfer", "click", "payme", "uzum"];
const TABS = [
  { id: "hisobot", label: "Foyda va zarar", icon: "trend" },
  { id: "xarajat", label: "Xarajatlar", icon: "receipt" },
  { id: "takroriy", label: "Har oylik", icon: "clock" },
  { id: "qarz", label: "Qarzlar", icon: "alert" },
  { id: "smena", label: "Kassa smenalari", icon: "wallet" },
] as const;
const PERIODS: Record<string, string> = { month: "Shu oy", prev: "O'tgan oy", "30d": "30 kun", custom: "Tanlash" };
const OFF = ["cancelled", "no_show", "requested"];
const CAT: Record<string, string> = {
  package: "Paketlar va xizmatlar", bar: "Bar", retail: "Kosmetika", subscription: "Abonementlar", extra: "Qo'shimcha to'lovlar", other: "Boshqa", discount: "Chegirmalar",
};

function range(p: string, from?: string, to?: string): [string, string] {
  const t = todayTashkent();
  if (p === "prev") { const first = `${t.slice(0, 7)}-01`; const end = shiftDay(first, -1); return [`${end.slice(0, 7)}-01`, end]; }
  if (p === "30d") return [shiftDay(t, -29), t];
  if (p === "custom" && from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to) && from <= to) {
    return [from, to < shiftDay(from, 366) ? to : shiftDay(from, 366)];
  }
  return [`${t.slice(0, 7)}-01`, t];
}
const ru = (d: string) => d.split("-").reverse().join(".");
const add = (m: Map<string, number>, k: string, v: number) => m.set(k, (m.get(k) ?? 0) + v);
const total = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);

function Ret({ href }: { href: string }) {
  return <input type="hidden" name="ret" value={href} />;
}
function Row({ k, v, strong, neg, sub }: { k: string; v: number; strong?: boolean; neg?: boolean; sub?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3 px-3 py-1.5 text-[13px]", strong && "border-t border-[#ECEEF1] font-semibold")}>
      <span className={cn(!strong && "text-[#3F444B]")}>{k}{sub && <span className="ml-1.5 text-[11px] font-normal text-[#8A8F98]">{sub}</span>}</span>
      <span className={cn("tabular-nums", (neg || v < 0) && "text-[#C2333A]")}>{neg && v > 0 ? "−" : ""}{som(Math.abs(v))}</span>
    </div>
  );
}

export default async function FinancePage({ searchParams }: {
  searchParams: Promise<{ t?: string; m?: string; p?: string; from?: string; to?: string; cat?: string; met?: string }>;
}) {
  const me = await getMe();
  // Finance is for roles with finance:read (owner, manager, accountant); admins only add expenses from the cash desk.
  if (!can(me, "finance", "read")) notFound();
  const sp = await searchParams;
  const tab = TABS.some((t) => t.id === sp.t) ? sp.t! : "hisobot";
  const period = PERIODS[sp.p ?? ""] ? sp.p! : "month";
  const [from, to] = range(period, sp.from, sp.to);
  const t0 = `${from}T00:00:00+05:00`, t1 = `${shiftDay(to, 1)}T00:00:00+05:00`;
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);
  const branches = branchId ? me!.branches.filter((b) => b.id === branchId) : me!.branches;
  const bName = (id: string | null) => me!.branches.find((b) => b.id === id)?.name ?? "—";
  const canAdd = can(me, "finance", "create");
  const canDelete = can(me, "finance", "update") && (hasRole(me, "owner") || hasRole(me, "manager"));
  const keep = { t: tab === "hisobot" ? "" : tab, p: period === "month" ? "" : period, from: period === "custom" ? from : "", to: period === "custom" ? to : "", cat: sp.cat ?? "", met: sp.met ?? "" };
  const link = (x: Record<string, string>) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...keep, ...x })) if (v) q.set(k, v);
    const str = q.toString();
    return str ? `/app/moliya?${str}` : "/app/moliya";
  };
  const here = link({});
  const tabs = TABS.map((t) => ({ href: link({ t: t.id === "hisobot" ? "" : t.id, cat: "", met: "" }), label: t.label, icon: t.icon, active: tab === t.id }));
  const { data: catData } = await db.from("expense_categories").select("id, name").eq("active", true).order("name");
  const cats = (catData ?? []) as { id: string; name: string }[];
  const supRes = await db.from("suppliers").select("id, name, phone, note, active").order("name");
  const ready = !supRes.error;   // database update 10 applied
  const suppliers = (supRes.data ?? []) as { id: string; name: string; phone: string | null; note: string | null; active: boolean }[];
  const branchSel = (name = "branch") => (
    <select name={name} defaultValue={branchId ?? branches[0]?.id} className={inputCls}>
      {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
    </select>
  );
  const periodBar = (
    <>
      <div className="flex max-w-full overflow-x-auto rounded-lg border border-[#E3E5E9] p-0.5">
        {Object.entries(PERIODS).filter(([k]) => k !== "custom").map(([k, l]) => (
          <Link key={k} href={link({ p: k === "month" ? "" : k, from: "", to: "" })} className={cn("rounded-md px-2.5 py-1 text-[12px]", period === k ? "bg-[#111318] text-white" : "text-[#5B616B] hover:text-[#0F1115]")}>{l}</Link>
        ))}
      </div>
      <form className="flex w-full items-center gap-1 sm:w-auto">
        {tab !== "hisobot" && <input type="hidden" name="t" value={tab} />}
        <input type="hidden" name="p" value="custom" />
        <input type="date" name="from" defaultValue={from} className={cn(inputCls, "h-9 min-w-0 flex-1 text-[12px] sm:h-7 sm:w-[124px] sm:flex-none")} />
        <span className="text-[#8A8F98]">–</span>
        <input type="date" name="to" defaultValue={to} className={cn(inputCls, "h-9 min-w-0 flex-1 text-[12px] sm:h-7 sm:w-[124px] sm:flex-none")} />
        <button className={cn(btnCls.small, period === "custom" && "border-[#111318]")}>Ko&apos;rish</button>
      </form>
    </>
  );
  const head = (sub: string, withPeriod = true) => (
    <>
      <PageHeader title="Moliya" icon="coins" tone="green" tabs={tabs} sub={`${branchId ? bName(branchId) : "Barcha filiallar"} · ${sub}`}>
        {withPeriod && periodBar}
      </PageHeader>
      {sp.m && <Notice tone={/yozildi|saqlandi|o'chirildi/.test(sp.m) && !sp.m.includes("keyin") ? "green" : "red"}>{sp.m}</Notice>}
      {!ready && tab !== "hisobot" && tab !== "smena" && <Notice>Chek rasmi, yetkazib beruvchilar va har oylik xarajatlar baza yangilanishi (10) qo&apos;llangandan keyin ishlaydi.</Notice>}
    </>
  );
  const periodLabel = from === to ? ru(from) : `${ru(from)} – ${ru(to)}`;

  // ── Profit and loss ──────────────────────────────────────────────────────
  if (tab === "hisobot") {
    let bq = db.from("bookings").select("id, branch_id, state, total, booking_resources(room_id, staff_id, active)").gte("starts_at", t0).lt("starts_at", t1).limit(20000);
    let pq = db.from("payments").select("branch_id, amount, method, is_refund").gte("created_at", t0).lt("created_at", t1).limit(50000);
    let eq = db.from("expenses").select("branch_id, amount, method, category_id").gte("spent_on", from).lte("spent_on", to).limit(50000);
    let sq = db.from("client_subscriptions").select("branch_id, price, status, booking_id").is("booking_id", null).gte("created_at", t0).lt("created_at", t1).limit(20000);
    let shq = db.from("cash_shifts").select("branch_id, difference").gte("closed_at", t0).lt("closed_at", t1);
    if (branchId) { bq = bq.eq("branch_id", branchId); pq = pq.eq("branch_id", branchId); eq = eq.eq("branch_id", branchId); sq = sq.eq("branch_id", branchId); shq = shq.eq("branch_id", branchId); }
    const [bRes, pRes, eRes, sRes, shRes, roomRes] = await Promise.all([bq, pq, eq, sq, shq, db.from("rooms").select("id, name")]);
    type Bk = { id: string; branch_id: string; state: string; total: number; booking_resources: { room_id: string | null; staff_id: string | null; active: boolean }[] };
    const books = ((bRes.data ?? []) as unknown as Bk[]).filter((b) => !OFF.includes(b.state));
    const ids = books.map((b) => b.id);
    const items: { booking_id: string; kind: string; qty: number; price: number; products: { product_categories: { kind: string } | null } | null }[] = [];
    for (let i = 0; i < ids.length; i += 300) {
      const { data } = await db.from("booking_items").select("booking_id, kind, qty, price, products(product_categories(kind))").in("booking_id", ids.slice(i, i + 300));
      items.push(...((data ?? []) as unknown as typeof items));
    }
    const pays = (pRes.data ?? []) as { branch_id: string; amount: number; method: string; is_refund: boolean }[];
    const exps = (eRes.data ?? []) as { branch_id: string; amount: number; method: string; category_id: string | null }[];
    const subs = sRes.error ? [] : ((sRes.data ?? []) as { branch_id: string | null; price: number; status: string }[]).filter((x) => x.status !== "cancelled");
    const shiftDiff = ((shRes.data ?? []) as { difference: number | null }[]).reduce((t, x) => t + (x.difference ?? 0), 0);
    const roomName = new Map(((roomRes.data ?? []) as { id: string; name: string }[]).map((r) => [r.id, r.name]));
    const staffIds = [...new Set(books.flatMap((b) => b.booking_resources.filter((r) => r.active && r.staff_id).map((r) => r.staff_id!)))];
    const { data: stData } = staffIds.length ? await db.from("staff").select("id, full_name").in("id", staffIds) : { data: [] };
    const staffName = new Map(((stData ?? []) as { id: string; full_name: string }[]).map((x) => [x.id, x.full_name]));

    // Sales by category: booking lines by their product's category; what a booking has without lines counts as packages and services.
    const byCat = new Map<string, number>();
    const byBranchRev = new Map<string, number>();
    const itemsOf = new Map<string, typeof items>();
    for (const it of items) itemsOf.set(it.booking_id, [...(itemsOf.get(it.booking_id) ?? []), it]);
    for (const b of books) {
      let lines = 0;
      for (const it of itemsOf.get(b.id) ?? []) {
        const amt = it.qty * it.price;
        if (it.kind === "discount") { add(byCat, "discount", -amt); lines -= amt; continue; }
        const ck = it.products?.product_categories?.kind;
        const key = ck && CAT[ck] ? ck : ["extra_guest", "night", "fine"].includes(it.kind) ? "extra" : it.kind === "other" ? "other" : "package";
        add(byCat, key, amt); lines += amt;
      }
      if (b.total > lines) add(byCat, "package", b.total - lines);
      add(byBranchRev, b.branch_id, b.total);
    }
    for (const x of subs) { add(byCat, "subscription", x.price); if (x.branch_id) add(byBranchRev, x.branch_id, x.price); }
    const revenue = total(byCat);
    const catName = new Map(cats.map((c) => [c.id, c.name]));
    const expByCat = new Map<string, number>(), expByBranch = new Map<string, number>(), outByMethod = new Map<string, number>();
    for (const e of exps) { add(expByCat, e.category_id ? catName.get(e.category_id) ?? "Boshqa" : "Boshqa", e.amount); add(expByBranch, e.branch_id, e.amount); add(outByMethod, e.method, e.amount); }
    const expenses = total(expByCat);
    const inByMethod = new Map<string, number>();
    let refunds = 0;
    for (const p of pays) { if (p.is_refund) refunds += p.amount; else add(inByMethod, p.method, p.amount); }
    const received = total(inByMethod) - refunds;
    // Revenue per zone and per specialist: a booking's total split evenly over its zones, and over its specialists.
    const byRoom = new Map<string, number>(), byMaster = new Map<string, number>();
    for (const b of books) {
      const rooms = b.booking_resources.filter((r) => r.active && r.room_id), staff = b.booking_resources.filter((r) => r.active && r.staff_id);
      for (const r of rooms) add(byRoom, r.room_id!, b.total / rooms.length);
      for (const r of staff) add(byMaster, r.staff_id!, b.total / staff.length);
    }
    const topOf = (m: Map<string, number>, name: (k: string) => string) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ k: name(k), v }));

    return (
      <>
        {head(`Davr: ${periodLabel}`)}
        <div className="mb-3 grid grid-cols-2 gap-2 xl:grid-cols-4">
          <Stat label="Sotuv (bronlar va abonementlar)" icon="coins" tone="green" value={som(revenue)} hint={`${books.length} ta bron`} />
          <Stat label="Xarajatlar" icon="receipt" tone="amber" value={som(expenses)} />
          <Stat label="Foyda" icon="trend" tone={revenue - expenses >= 0 ? "blue" : "pink"} value={som(revenue - expenses)} warn={revenue - expenses < 0} hint={revenue ? `${Math.round(((revenue - expenses) / revenue) * 100)}% sotuvdan` : undefined} />
          <Stat label="Kassaga tushgan pul" icon="cash" tone="violet" value={som(received)} hint={refunds ? `Qaytarilgan: ${som(refunds)}` : "To'lovlar bo'yicha"} />
        </div>
        <div className="grid gap-3 xl:grid-cols-3">
          <Card className="p-0">
            <h2 className="px-3 pb-1 pt-3 text-[13px] font-semibold">Foyda va zarar</h2>
            {Object.keys(CAT).filter((k) => byCat.get(k)).map((k) => <Row key={k} k={CAT[k]} v={byCat.get(k)!} />)}
            <Row k="Sotuv jami" v={revenue} strong />
            {[...expByCat.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => <Row key={k} k={k} v={v} neg />)}
            <Row k="Xarajat jami" v={expenses} strong neg />
            <Row k="Foyda" v={revenue - expenses} strong />
            <p className="px-3 pb-3 pt-1 text-[11px] text-[#8A8F98]">Sotuv bron sanasi bo&apos;yicha (bekor, kelmagan va so&apos;rov holatidagilarsiz), xarajat to&apos;langan kuni bo&apos;yicha.</p>
          </Card>
          <Card className="p-0">
            <h2 className="px-3 pb-1 pt-3 text-[13px] font-semibold">Pul oqimi, to&apos;lov turlari bo&apos;yicha</h2>
            <DataTable columns={[{ label: "Turi" }, { label: "Kirim" }, { label: "Chiqim" }]}>
              {Object.keys(METHOD).filter((k) => inByMethod.get(k) || outByMethod.get(k)).map((k) => (
                <tr key={k}><Td>{METHOD[k]}</Td><Td className="tabular-nums">{som(inByMethod.get(k) ?? 0)}</Td><Td className="tabular-nums text-[#C2333A]">{outByMethod.get(k) ? som(outByMethod.get(k)!) : "—"}</Td></tr>
              ))}
              <tr><Td className="font-semibold">Jami</Td><Td className="font-semibold tabular-nums">{som(total(inByMethod))}</Td><Td className="font-semibold tabular-nums text-[#C2333A]">{som(expenses)}</Td></tr>
            </DataTable>
            <div className="px-3 py-2 text-[12px] text-[#5B616B]">
              {refunds > 0 && <div>Mijozlarga qaytarilgan: {som(refunds)}</div>}
              <div>Kassa smenalari farqi: <span className={cn("tabular-nums", shiftDiff < 0 && "text-[#C2333A]")}>{som(shiftDiff)}</span></div>
            </div>
          </Card>
          {!branchId && me!.branches.length > 1 ? (
            <Card className="p-0">
              <h2 className="px-3 pb-1 pt-3 text-[13px] font-semibold">Filiallar bo&apos;yicha</h2>
              <DataTable columns={[{ label: "Filial" }, { label: "Sotuv" }, { label: "Xarajat" }, { label: "Foyda" }]}>
                {me!.branches.map((b) => {
                  const r = byBranchRev.get(b.id) ?? 0, e = expByBranch.get(b.id) ?? 0;
                  return <tr key={b.id}><Td className="font-medium">{b.name}</Td><Td className="tabular-nums">{som(r)}</Td><Td className="tabular-nums">{som(e)}</Td><Td className={cn("tabular-nums font-medium", r - e < 0 && "text-[#C2333A]")}>{som(r - e)}</Td></tr>;
                })}
              </DataTable>
            </Card>
          ) : <div className="hidden xl:block" />}
          <Card className="p-0">
            <h2 className="px-3 pb-1 pt-3 text-[13px] font-semibold">Zonalar bo&apos;yicha sotuv</h2>
            {byRoom.size === 0 ? <p className="px-3 pb-3 text-[12px] text-[#8A8F98]">Zonaga bog&apos;langan bron yo&apos;q.</p> : topOf(byRoom, (k) => roomName.get(k) ?? "Zona").map((x) => <Row key={x.k} k={x.k} v={Math.round(x.v)} />)}
          </Card>
          <Card className="p-0">
            <h2 className="px-3 pb-1 pt-3 text-[13px] font-semibold">Mutaxassislar bo&apos;yicha sotuv</h2>
            {byMaster.size === 0 ? <p className="px-3 pb-3 text-[12px] text-[#8A8F98]">Mutaxassis biriktirilgan bron yo&apos;q.</p> : topOf(byMaster, (k) => staffName.get(k) ?? "Mutaxassis").map((x) => <Row key={x.k} k={x.k} v={Math.round(x.v)} />)}
            <p className="px-3 pb-3 text-[11px] text-[#8A8F98]">Bir bronda bir nechta zona yoki mutaxassis bo&apos;lsa, summa teng bo&apos;linadi.</p>
          </Card>
        </div>
      </>
    );
  }

  // ── Expenses ─────────────────────────────────────────────────────────────
  if (tab === "xarajat") {
    let q = db.from("expenses").select(ready ? "id, branch_id, amount, method, note, spent_on, created_at, category_id, receipt, supplier_id, recurring_id, bill_id" : "id, branch_id, amount, method, note, spent_on, created_at, category_id")
      .gte("spent_on", from).lte("spent_on", to).order("spent_on", { ascending: false }).order("created_at", { ascending: false }).limit(2000);
    if (branchId) q = q.eq("branch_id", branchId);
    if (sp.cat) q = q.eq("category_id", sp.cat);
    if (sp.met && METHOD[sp.met]) q = q.eq("method", sp.met);
    const { data } = await q;
    type Ex = { id: string; branch_id: string; amount: number; method: string; note: string | null; spent_on: string; category_id: string | null; receipt?: string | null; supplier_id?: string | null; recurring_id?: string | null; bill_id?: string | null };
    const rows = (data ?? []) as unknown as Ex[];
    const catName = new Map(cats.map((c) => [c.id, c.name]));
    const supName = new Map(suppliers.map((x) => [x.id, x.name]));
    return (
      <>
        {head(`Davr: ${periodLabel} · ${rows.length} ta · ${som(rows.reduce((t, r) => t + r.amount, 0))}`)}
        {canAdd && (
          <Card className="mb-3">
            <h2 className="mb-3 text-[13px] font-semibold">Xarajat qo&apos;shish</h2>
            <form action={addExpense} className="grid gap-2 sm:grid-cols-3 xl:grid-cols-7">
              <Ret href={here} />
              <Field label="Filial">{branchSel()}</Field>
              <Field label="Turi"><select name="category" className={inputCls}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
              <Field label="Summa (so'm)"><input name="amount" inputMode="numeric" required className={inputCls} /></Field>
              <Field label="Qayerdan to'landi"><select name="method" defaultValue="transfer" className={inputCls}>{PAY_OUT.map((m) => <option key={m} value={m}>{m === "cash" ? "Kassadan (naqd)" : METHOD[m]}</option>)}</select></Field>
              <Field label="Sana"><input name="spent_on" type="date" defaultValue={todayTashkent()} className={inputCls} /></Field>
              <Field label="Yetkazib beruvchi"><select name="supplier" className={inputCls} disabled={!ready}><option value="">—</option>{suppliers.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
              <Field label="Izoh"><input name="note" className={inputCls} /></Field>
              <div className="flex items-end gap-2 sm:col-span-3 xl:col-span-7">{ready && <ReceiptField />}<SubmitButton>Yozish</SubmitButton><span className="text-[12px] text-[#8A8F98]">Naqd xarajat uchun shu filialda kassa smenasi ochiq bo&apos;lishi kerak.</span></div>
            </form>
          </Card>
        )}
        <form className="mb-3 flex flex-wrap items-center gap-2 text-[12px]">
          <input type="hidden" name="t" value="xarajat" />
          {period !== "month" && <input type="hidden" name="p" value={period} />}
          {period === "custom" && <><input type="hidden" name="from" value={from} /><input type="hidden" name="to" value={to} /></>}
          <select name="cat" defaultValue={sp.cat ?? ""} className={cn(inputCls, "h-8 w-44 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}><option value="">Barcha turlar</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <select name="met" defaultValue={sp.met ?? ""} className={cn(inputCls, "h-8 w-40 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-full")}><option value="">Barcha usullar</option>{PAY_OUT.map((m) => <option key={m} value={m}>{METHOD[m]}</option>)}</select>
          <button className={cn(btnCls.small, "h-8")}>Qo&apos;llash</button>
        </form>
        {rows.length === 0 ? <Empty>Bu davrda xarajat yo&apos;q.</Empty> : (
          <DataTable mIcon="receipt" columns={[{ label: "Sana", icon: "clock", m: "date" }, { label: "Turi", icon: "tag", m: "title" }, { label: "Filial", icon: "building", m: "hide" }, { label: "Usul", icon: "card", m: "status" }, { label: "Izoh", icon: "file", m: "sub" }, { label: "Summa", icon: "coins", m: "amount" }, ...(canDelete ? [{ label: "", className: "w-[1%]" }] : [])]}>
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-[#FAFAFB]">
                <Td muted className="tabular-nums">{ru(r.spent_on)}</Td>
                <Td className="font-medium">{r.category_id ? catName.get(r.category_id) ?? "Xarajat" : "Xarajat"}{r.recurring_id && <> <Badge tone="blue">har oylik</Badge></>}{r.bill_id && <> <Badge tone="violet">qarz to&apos;lovi</Badge></>}</Td>
                <Td muted>{bName(r.branch_id)}</Td>
                <Td><Badge tone="gray">{METHOD[r.method] ?? r.method}</Badge></Td>
                <Td muted wrap>
                  {[r.supplier_id ? supName.get(r.supplier_id) : null, r.note].filter(Boolean).join(" · ") || "—"}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {r.receipt && <details className="mt-1"><summary className="cursor-pointer text-[12px] text-[#2E7CF6]">Chek rasmi</summary><img src={r.receipt} alt="Chek" className="mt-1 max-h-80 rounded-md border border-[#ECEEF1]" /></details>}
                </Td>
                <Td className="tabular-nums">{som(r.amount)}</Td>
                {canDelete && (
                  <Td wrap>
                    <details className="relative">
                      <summary className={cn(btnCls.small, "cursor-pointer list-none text-[#C2333A] [&::-webkit-details-marker]:hidden")}>O&apos;chirish</summary>
                      <form action={deleteExpense} className="absolute right-0 z-10 mt-2 flex w-60 flex-col gap-2 rounded-xl border border-[#ECEEF1] bg-white p-3 shadow-lg">
                        <Ret href={here} /><input type="hidden" name="id" value={r.id} />
                        <input name="reason" required placeholder="Sabab: xato summa, ikki marta..." className={inputCls} />
                        <SubmitButton variant="danger" className="h-8 text-[12px]">O&apos;chirish</SubmitButton>
                      </form>
                    </details>
                  </Td>
                )}
              </tr>
            ))}
          </DataTable>
        )}
      </>
    );
  }

  // ── Monthly templates ────────────────────────────────────────────────────
  if (tab === "takroriy") {
    let q = db.from("recurring_expenses").select("id, branch_id, category_id, supplier_id, title, amount, method, day_of_month, active").order("day_of_month");
    if (branchId) q = q.eq("branch_id", branchId);
    const res = await q;
    const rows = (res.data ?? []) as { id: string; branch_id: string; category_id: string | null; supplier_id: string | null; title: string; amount: number; method: string; day_of_month: number; active: boolean }[];
    const month = todayTashkent().slice(0, 7);
    const { data: posted } = rows.length ? await db.from("expenses").select("recurring_id").in("recurring_id", rows.map((r) => r.id)).gte("spent_on", `${month}-01`) : { data: [] };
    const postedIds = new Set(((posted ?? []) as { recurring_id: string }[]).map((x) => x.recurring_id));
    const blank = { id: "", branch_id: branchId ?? branches[0]?.id ?? "", category_id: cats.find((c) => c.name === "Ijara")?.id ?? null, supplier_id: null, title: "", amount: 0, method: "transfer", day_of_month: 1, active: true };
    return (
      <>
        {head("Ijara, internet, maosh kabi har oy takrorlanadigan xarajatlar", false)}
        {ready && canAdd && (
          <form action={postRecurring} className="mb-3 flex flex-wrap items-center gap-2">
            <Ret href={here} />{branchId && <input type="hidden" name="branch" value={branchId} />}
            <button className={btnCls.primary}>Bu oy uchun xarajatlarni yozish</button>
            <span className="text-[12px] text-[#8A8F98]">Kuni kelgan va bu oy hali yozilmaganlar yoziladi. Har biri oyiga bir marta.</span>
          </form>
        )}
        {ready && (
          <div className="grid gap-3 md:grid-cols-2">
            {[...rows, ...(canAdd ? [blank] : [])].map((r) => (
              <form key={r.id || "new"} action={saveRecurring} className="rounded-xl border border-[#ECEEF1] bg-white p-3">
                <Ret href={here} /><input type="hidden" name="id" value={r.id} />
                <div className="mb-2 flex items-center gap-2">
                  <input name="title" defaultValue={r.title} required placeholder="Yangi: masalan, Ijara" disabled={!canAdd} className={cn(inputCls, "font-medium")} />
                  {r.id && (postedIds.has(r.id) ? <Badge tone="green">bu oy yozilgan</Badge> : <Badge tone="amber">bu oy yozilmagan</Badge>)}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Field label="Filial"><select name="branch" defaultValue={r.branch_id} disabled={!canAdd} className={inputCls}>{branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
                  <Field label="Turi"><select name="category" defaultValue={r.category_id ?? ""} disabled={!canAdd} className={inputCls}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
                  <Field label="Summa"><input name="amount" inputMode="numeric" defaultValue={r.amount || ""} required disabled={!canAdd} className={inputCls} /></Field>
                  <Field label="Usul"><select name="method" defaultValue={r.method} disabled={!canAdd} className={inputCls}>{PAY_OUT.map((m) => <option key={m} value={m}>{METHOD[m]}</option>)}</select></Field>
                  <Field label="Oyning kuni"><input name="day" type="number" min={1} max={28} defaultValue={r.day_of_month} disabled={!canAdd} className={inputCls} /></Field>
                  <Field label="Kimga"><select name="supplier" defaultValue={r.supplier_id ?? ""} disabled={!canAdd} className={inputCls}><option value="">—</option>{suppliers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
                </div>
                {canAdd && (
                  <div className="mt-2 flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-[12px]"><input type="checkbox" name="active" defaultChecked={r.active} className="accent-[#2E7CF6]" />Faol</label>
                    <button className={btnCls.small}>{r.id ? "Saqlash" : "Qo'shish"}</button>
                  </div>
                )}
              </form>
            ))}
          </div>
        )}
      </>
    );
  }

  // ── Debts: clients owe us, we owe suppliers ──────────────────────────────
  if (tab === "qarz") {
    const now = new Date().toISOString();
    let cq = db.from("bookings").select("id, branch_id, name, phone, client_id, starts_at, state, total, paid, service").lt("starts_at", now).not("state", "in", "(cancelled,no_show,requested)").order("starts_at", { ascending: false }).limit(3000);
    let bq = db.from("supplier_bills_v").select("id, supplier_id, supplier_name, branch_id, amount, paid, left_to_pay, issued_on, due_on, note").order("issued_on", { ascending: false }).limit(500);
    if (branchId) { cq = cq.eq("branch_id", branchId); bq = bq.eq("branch_id", branchId); }
    const [cRes, bRes] = await Promise.all([cq, bq]);
    const owed = ((cRes.data ?? []) as { id: string; branch_id: string; name: string; phone: string | null; client_id: string | null; starts_at: string; total: number; paid: number; service: string | null }[]).filter((b) => b.total > b.paid);
    const bills = (bRes.data ?? []) as { id: string; supplier_name: string; branch_id: string; amount: number; paid: number; left_to_pay: number; issued_on: string; due_on: string | null; note: string | null }[];
    const open = bills.filter((b) => b.left_to_pay > 0);
    const today = todayTashkent();
    const canTake = can(me, "cash", "create");
    return (
      <>
        {head("Mijozlarning qarzi va yetkazib beruvchilarga qarzimiz", false)}
        <div className="mb-3 grid grid-cols-2 gap-2">
          <Stat label="Mijozlar bizga qarz" icon="users" tone="pink" value={som(owed.reduce((t, b) => t + b.total - b.paid, 0))} hint={`${owed.length} ta bron`} />
          <Stat label="Biz yetkazib beruvchilarga qarz" icon="building" tone="amber" value={som(open.reduce((t, b) => t + b.left_to_pay, 0))} hint={`${open.length} ta hisob · ${open.filter((b) => b.due_on && b.due_on < today).length} tasining muddati o'tgan`} />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <div>
            <h2 className="mb-2 text-[13px] font-semibold">Mijozlar qarzi</h2>
            {owed.length === 0 ? <Empty>Qarzdor mijoz yo&apos;q.</Empty> : (
              <DataTable mIcon="user" columns={[{ label: "Mijoz", icon: "user", m: "title" }, { label: "Bron", icon: "calendar", m: "sub" }, { label: "Qoldiq", icon: "coins", m: "amount" }, ...(canTake ? [{ label: "", className: "w-[1%]" }] : [])]}>
                {owed.slice(0, 200).map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAFAFB]">
                    <Td>{b.client_id ? <Link href={`/app/mijozlar?c=${b.client_id}`} className="font-medium hover:text-[#2E7CF6]">{b.name || "Ismsiz"}</Link> : <span className="font-medium">{b.name || "Ismsiz"}</span>}{b.phone && <div className="text-[12px] tabular-nums text-[#8A8F98]">+{b.phone}</div>}</Td>
                    <Td muted>{dayTime(b.starts_at)}<div className="text-[11px]">{[b.service, branchId ? null : bName(b.branch_id)].filter(Boolean).join(" · ")}</div></Td>
                    <Td className="tabular-nums font-medium text-[#C2333A]">{som(b.total - b.paid)}<div className="text-[11px] font-normal text-[#8A8F98]">{som(b.paid)} / {som(b.total)}</div></Td>
                    {canTake && (
                      <Td wrap>
                        <details className="relative">
                          <summary className={cn(btnCls.small, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>Qarzni yopish</summary>
                          <form action={payClientDebt} className="absolute right-0 z-10 mt-2 flex w-60 flex-col gap-2 rounded-xl border border-[#ECEEF1] bg-white p-3 shadow-lg">
                            <Ret href={here} /><input type="hidden" name="booking" value={b.id} /><input type="hidden" name="branch" value={b.branch_id} />
                            <input name="amount" inputMode="numeric" defaultValue={b.total - b.paid} required className={inputCls} />
                            <select name="method" className={inputCls}>{["cash", "card", "click", "payme", "uzum", "transfer"].map((m) => <option key={m} value={m}>{METHOD[m]}</option>)}</select>
                            <SubmitButton className="h-8 text-[12px]">To&apos;lovni yozish</SubmitButton>
                          </form>
                        </details>
                      </Td>
                    )}
                  </tr>
                ))}
              </DataTable>
            )}
          </div>
          <div>
            <h2 className="mb-2 text-[13px] font-semibold">Yetkazib beruvchilarga qarz</h2>
            {!ready ? <Empty>Baza yangilanishi (10) qo&apos;llangandan keyin ishlaydi.</Empty> : (
              <>
                {open.length === 0 ? <Empty>Ochiq qarz yo&apos;q.</Empty> : (
                  <DataTable mIcon="building" columns={[{ label: "Kimga", icon: "building", m: "title" }, { label: "Muddat", icon: "clock", m: "date" }, { label: "Qoldiq", icon: "coins", m: "amount" }, ...(canAdd ? [{ label: "", className: "w-[1%]" }] : [])]}>
                    {open.map((b) => (
                      <tr key={b.id} className={cn("hover:bg-[#FAFAFB]", b.due_on && b.due_on < today && "bg-[#FFF6F7]")}>
                        <Td><span className="font-medium">{b.supplier_name}</span><div className="text-[11px] text-[#8A8F98]">{[b.note, branchId ? null : bName(b.branch_id)].filter(Boolean).join(" · ")}</div></Td>
                        <Td muted>{b.due_on ? ru(b.due_on) : "—"}{b.due_on && b.due_on < today && <div><Badge tone="pink">muddati o&apos;tgan</Badge></div>}</Td>
                        <Td className="tabular-nums font-medium">{som(b.left_to_pay)}<div className="text-[11px] font-normal text-[#8A8F98]">{som(b.paid)} / {som(b.amount)}</div></Td>
                        {canAdd && (
                          <Td wrap>
                            <details className="relative">
                              <summary className={cn(btnCls.small, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>To&apos;lash</summary>
                              <form action={payBill} className="absolute right-0 z-10 mt-2 flex w-60 flex-col gap-2 rounded-xl border border-[#ECEEF1] bg-white p-3 shadow-lg">
                                <Ret href={here} /><input type="hidden" name="bill" value={b.id} />
                                <input name="amount" inputMode="numeric" defaultValue={b.left_to_pay} required className={inputCls} />
                                <select name="method" defaultValue="transfer" className={inputCls}>{PAY_OUT.map((m) => <option key={m} value={m}>{m === "cash" ? "Kassadan (naqd)" : METHOD[m]}</option>)}</select>
                                <SubmitButton className="h-8 text-[12px]">To&apos;lovni yozish</SubmitButton>
                                <p className="text-[11px] text-[#8A8F98]">To&apos;lov xarajat bo&apos;lib yoziladi.</p>
                              </form>
                            </details>
                          </Td>
                        )}
                      </tr>
                    ))}
                  </DataTable>
                )}
                {canAdd && (
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    <Card>
                      <h3 className="mb-2 text-[12px] font-semibold">Yangi qarz (hisob-faktura)</h3>
                      <form action={addBill} className="grid grid-cols-2 gap-2">
                        <Ret href={here} />
                        <Field label="Kimga" className="col-span-2"><select name="supplier" required className={inputCls}><option value="">Tanlang</option>{suppliers.filter((x) => x.active).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
                        <Field label="Filial">{branchSel()}</Field>
                        <Field label="Turi"><select name="category" className={inputCls}>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
                        <Field label="Summa"><input name="amount" inputMode="numeric" required className={inputCls} /></Field>
                        <Field label="To'lash muddati"><input name="due_on" type="date" className={inputCls} /></Field>
                        <Field label="Izoh" className="col-span-2"><input name="note" placeholder="Masalan: dekabr uchun kosmetika" className={inputCls} /></Field>
                        <SubmitButton className="col-span-2">Qo&apos;shish</SubmitButton>
                      </form>
                    </Card>
                    <Card>
                      <h3 className="mb-2 text-[12px] font-semibold">Yetkazib beruvchilar · {suppliers.length}</h3>
                      <form action={saveSupplier} className="mb-3 grid gap-2">
                        <Ret href={here} />
                        <input name="name" required placeholder="Nomi" className={inputCls} />
                        <input name="phone" placeholder="Telefon" className={inputCls} />
                        <SubmitButton variant="ghost">Qo&apos;shish</SubmitButton>
                      </form>
                      <ul className="max-h-48 overflow-y-auto text-[12px]">
                        {suppliers.map((x) => <li key={x.id} className="flex justify-between border-t border-[#F1F2F4] py-1"><span className={cn(!x.active && "text-[#A3A8B0]")}>{x.name}</span><span className="tabular-nums text-[#8A8F98]">{x.phone ?? ""}</span></li>)}
                      </ul>
                    </Card>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  // ── Cash shifts ──────────────────────────────────────────────────────────
  let sq = db.from("cash_shifts").select("id, branch_id, opened_by, opened_at, opening_cash, closed_by, closed_at, expected_cash, counted_cash, difference, note").gte("opened_at", t0).lt("opened_at", t1).order("opened_at", { ascending: false }).limit(200);
  if (branchId) sq = sq.eq("branch_id", branchId);
  const { data: shData } = await sq;
  const shifts = (shData ?? []) as { id: string; branch_id: string; opened_by: string | null; opened_at: string; opening_cash: number; closed_by: string | null; closed_at: string | null; expected_cash: number | null; counted_cash: number | null; difference: number | null; note: string | null }[];
  const shiftIds = shifts.map((x) => x.id);
  const byShift = new Map<string, Map<string, number>>();
  for (let i = 0; i < shiftIds.length; i += 200) {
    const { data } = await db.from("payments").select("shift_id, method, amount, is_refund").in("shift_id", shiftIds.slice(i, i + 200));
    for (const p of (data ?? []) as { shift_id: string; method: string; amount: number; is_refund: boolean }[]) {
      const m = byShift.get(p.shift_id) ?? new Map<string, number>();
      add(m, p.method, p.is_refund ? -p.amount : p.amount);
      byShift.set(p.shift_id, m);
    }
  }
  const people = [...new Set(shifts.flatMap((x) => [x.opened_by, x.closed_by]).filter((x): x is string => !!x))];
  const { data: ppl } = people.length ? await db.from("staff").select("id, full_name").in("id", people) : { data: [] };
  const who = new Map(((ppl ?? []) as { id: string; full_name: string }[]).map((x) => [x.id, x.full_name]));
  const diffTotal = shifts.reduce((t, x) => t + (x.difference ?? 0), 0);
  return (
    <>
      {head(`Davr: ${periodLabel} · ${shifts.length} ta smena`)}
      <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Stat label="Smenalar" icon="wallet" tone="blue" value={shifts.length} hint={`${shifts.filter((x) => !x.closed_at).length} tasi ochiq`} />
        <Stat label="Farq jami" icon="alert" tone={diffTotal < 0 ? "pink" : "green"} value={som(diffTotal)} warn={diffTotal < 0} />
        <Stat label="Farqli smenalar" icon="x" tone="amber" value={shifts.filter((x) => (x.difference ?? 0) !== 0).length} />
      </div>
      {shifts.length === 0 ? <Empty>Bu davrda smena yo&apos;q. Smena Kassa bo&apos;limida ochiladi.</Empty> : (
        <DataTable mIcon="wallet" columns={[{ label: "Smena", icon: "clock", m: "title" }, { label: "Kim", icon: "user", m: "sub" }, { label: "To'lov turlari bo'yicha", icon: "card" }, { label: "Naqd: kutilgan / sanalgan", icon: "cash" }, { label: "Farq", icon: "alert", m: "amount" }]}>
          {shifts.map((x) => {
            const m = byShift.get(x.id) ?? new Map<string, number>();
            return (
              <tr key={x.id} className={cn("hover:bg-[#FAFAFB]", (x.difference ?? 0) < 0 && "bg-[#FFF6F7]")}>
                <Td muted className="tabular-nums">{dayTime(x.opened_at)} – {x.closed_at ? dayTime(x.closed_at) : <Badge tone="green">ochiq</Badge>}<div className="text-[11px]">{branchId ? "" : bName(x.branch_id)}</div></Td>
                <Td muted>{x.opened_by ? who.get(x.opened_by) ?? "xodim" : "—"}{x.closed_by && x.closed_by !== x.opened_by ? ` → ${who.get(x.closed_by) ?? "xodim"}` : ""}</Td>
                <Td wrap>{m.size === 0 ? <span className="text-[12px] text-[#A3A8B0]">To&apos;lov yo&apos;q</span> : <div className="flex flex-wrap gap-1">{[...m.entries()].map(([k, v]) => <Badge key={k} tone="gray">{METHOD[k] ?? k}: {som(v)}</Badge>)}</div>}</Td>
                <Td className="tabular-nums">{x.closed_at ? `${som(x.expected_cash ?? 0)} / ${som(x.counted_cash ?? 0)}` : `boshida ${som(x.opening_cash)}`}</Td>
                <Td className={cn("tabular-nums font-medium", (x.difference ?? 0) < 0 && "text-[#C2333A]", (x.difference ?? 0) > 0 && "text-[#15803D]")}>{x.closed_at ? som(x.difference ?? 0) : "—"}{x.note && <div className="text-[11px] font-normal text-[#8A8F98]">{x.note}</div>}</Td>
              </tr>
            );
          })}
        </DataTable>
      )}
    </>
  );
}
