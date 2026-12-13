import { notFound } from "next/navigation";
import { can, currentBranchId, getMe, hasRole, osDb } from "@/lib/os/session";
import { Badge, Card, Empty, Field, hhmm, inputCls, Notice, PageHeader, som, Stat, SubmitButton, todayTashkent } from "../../_ui/kit";
import { addExpense, closeShift, openShift, takePayment } from "./actions";

export const metadata = { title: "Kassa" };

const METHOD: Record<string, string> = {
  cash: "Naqd", card: "Terminal (karta)", click: "Click", payme: "Payme", transfer: "O'tkazma", certificate: "Sertifikat", deposit: "Depozit",
};

type Shift = { id: string; opened_at: string; opening_cash: number };
type Payment = { id: string; amount: number; method: string; is_refund: boolean; note: string | null; created_at: string; bookings: { name: string; service: string | null } | null };
type Expense = { id: string; amount: number; method: string; note: string | null; expense_categories: { name: string } | null };

export default async function CashPage({ searchParams }: { searchParams: Promise<{ m?: string; ok?: string; bron?: string }> }) {
  const me = await getMe();
  if (!can(me, "cash", "read")) notFound();
  const sp = await searchParams;
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);

  if (!branchId) {
    return (
      <>
        <PageHeader title="Kassa" />
        <Notice>Kassa har filialda alohida. Yuqoridan filialni tanlang.</Notice>
      </>
    );
  }

  const day = todayTashkent();
  const t0 = `${day}T00:00:00+05:00`;
  const [{ data: shiftData }, { data: payData }, { data: expData }, { data: cats }, { data: todays }] = await Promise.all([
    db.from("cash_shifts").select("id, opened_at, opening_cash").eq("branch_id", branchId).is("closed_at", null).maybeSingle(),
    db.from("payments").select("id, amount, method, is_refund, note, created_at, bookings(name, service)")
      .eq("branch_id", branchId).gte("created_at", t0).order("created_at", { ascending: false }),
    db.from("expenses").select("id, amount, method, note, expense_categories(name)").eq("branch_id", branchId).eq("spent_on", day),
    db.from("expense_categories").select("id, name").eq("active", true).order("name"),
    db.from("bookings").select("id, name, service, starts_at, total, paid")
      .eq("branch_id", branchId).gte("starts_at", t0).lt("starts_at", `${day}T23:59:59+05:00`).not("state", "in", "(cancelled,no_show)").order("starts_at"),
  ]);
  const shift = shiftData as Shift | null;
  const payments = (payData ?? []) as unknown as Payment[];
  const expenses = (expData ?? []) as unknown as Expense[];
  const bookings = (todays ?? []) as { id: string; name: string; service: string | null; starts_at: string; total: number; paid: number }[];

  const sum = (f: (p: Payment) => boolean) => payments.filter(f).reduce((s, p) => s + (p.is_refund ? -p.amount : p.amount), 0);
  const revenue = sum(() => true);
  const cashIn = sum((p) => p.method === "cash");
  const cashOut = expenses.filter((e) => e.method === "cash").reduce((s, e) => s + e.amount, 0);
  const expected = shift ? shift.opening_cash + cashIn - cashOut : null;
  const preBooking = bookings.find((b) => b.id === sp.bron);
  const isManager = hasRole(me, "owner") || hasRole(me, "manager");

  return (
    <>
      <PageHeader title="Kassa" sub={`${me!.branches.find((b) => b.id === branchId)?.name} · bugun`} />
      {sp.m && <Notice tone={sp.ok ? "green" : "gray"}>{sp.m}</Notice>}

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Stat label="Bugungi tushum" value={som(revenue)} />
        <Stat label="Kassada bo'lishi kerak" value={expected === null ? "—" : som(expected)} hint={shift ? `Smena ${hhmm(shift.opened_at)} da ochilgan` : "Smena yopiq"} />
        <Stat label="Bugungi xarajat" value={som(expenses.reduce((s, e) => s + e.amount, 0))} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <section>
            <h2 className="mb-2 text-sm uppercase tracking-wide text-sr-muted">Bugungi to&apos;lovlar · {payments.length}</h2>
            {payments.length === 0 && <Empty>Hali to&apos;lov yo&apos;q.</Empty>}
            <div className="flex flex-col gap-2">
              {payments.map((p) => (
                <Card key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-sr-muted">{hhmm(p.created_at)}</span>
                      <span>{p.bookings?.name ?? "Bronsiz to'lov"}</span>
                      <Badge>{METHOD[p.method] ?? p.method}</Badge>
                      {p.is_refund && <Badge tone="red">qaytarildi</Badge>}
                    </div>
                    {(p.bookings?.service || p.note) && <div className="text-xs text-sr-muted">{[p.bookings?.service, p.note].filter(Boolean).join(" · ")}</div>}
                  </div>
                  <span className={`tabular-nums ${p.is_refund ? "text-red-700" : ""}`}>{p.is_refund ? "−" : ""}{som(p.amount)}</span>
                </Card>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-sm uppercase tracking-wide text-sr-muted">Bugungi xarajatlar · {expenses.length}</h2>
            {expenses.length === 0 && <Empty>Xarajat yo&apos;q.</Empty>}
            <div className="flex flex-col gap-2">
              {expenses.map((e) => (
                <Card key={e.id} className="flex items-center justify-between py-3">
                  <div className="flex items-center gap-2">
                    <span>{e.expense_categories?.name ?? "Xarajat"}</span>
                    <Badge>{METHOD[e.method] ?? e.method}</Badge>
                    {e.note && <span className="text-xs text-sr-muted">{e.note}</span>}
                  </div>
                  <span className="tabular-nums">{som(e.amount)}</span>
                </Card>
              ))}
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          {!shift && can(me, "cash", "create") && (
            <Card>
              <h2 className="mb-3 text-base font-medium">Smenani ochish</h2>
              <form action={openShift} className="flex flex-col gap-3">
                <input type="hidden" name="branch" value={branchId} />
                <Field label="Kassadagi naqd pul (so'm)"><input name="opening" inputMode="numeric" required placeholder="0" className={inputCls} /></Field>
                <SubmitButton>Ochish</SubmitButton>
              </form>
            </Card>
          )}

          {can(me, "cash", "create") && (
            <Card>
              <h2 className="mb-3 text-base font-medium">To&apos;lov qabul qilish</h2>
              <form action={takePayment} className="flex flex-col gap-3">
                <input type="hidden" name="branch" value={branchId} />
                <Field label="Bron">
                  <select name="booking" defaultValue={preBooking?.id ?? ""} className={inputCls}>
                    <option value="">Bronsiz</option>
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {hhmm(b.starts_at)} {b.name}{b.total > b.paid ? ` · qoldiq ${som(b.total - b.paid)}` : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Summa (so'm)">
                  <input name="amount" inputMode="numeric" required defaultValue={preBooking ? String(Math.max(0, preBooking.total - preBooking.paid) || "") : ""} className={inputCls} />
                </Field>
                <Field label="To'lov turi">
                  <select name="method" className={inputCls}>{Object.entries(METHOD).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                </Field>
                <Field label="Izoh"><input name="note" className={inputCls} /></Field>
                {isManager && (
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="refund" value="1" /> Bu pulni qaytarish (sabab izohda)</label>
                )}
                <SubmitButton>Yozish</SubmitButton>
              </form>
            </Card>
          )}

          {can(me, "finance", "create") && (
            <Card>
              <h2 className="mb-3 text-base font-medium">Xarajat</h2>
              <form action={addExpense} className="flex flex-col gap-3">
                <input type="hidden" name="branch" value={branchId} />
                <Field label="Turi">
                  <select name="category" className={inputCls}>
                    {((cats ?? []) as { id: string; name: string }[]).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </Field>
                <Field label="Summa (so'm)"><input name="amount" inputMode="numeric" required className={inputCls} /></Field>
                <Field label="Qayerdan to'landi">
                  <select name="method" className={inputCls}>
                    <option value="cash">Kassadan (naqd)</option>
                    <option value="card">Karta</option>
                    <option value="transfer">O&apos;tkazma</option>
                  </select>
                </Field>
                <Field label="Izoh"><input name="note" className={inputCls} /></Field>
                <SubmitButton variant="ghost">Yozish</SubmitButton>
              </form>
            </Card>
          )}

          {shift && can(me, "cash", "update") && (
            <Card>
              <h2 className="mb-1 text-base font-medium">Smenani yopish</h2>
              <p className="mb-3 text-xs text-sr-muted">Kassadagi naqdni sanab yozing. Tizim kutgan summa: {som(expected)}.</p>
              <form action={closeShift} className="flex flex-col gap-3">
                <input type="hidden" name="shift" value={shift.id} />
                <Field label="Sanalgan naqd (so'm)"><input name="counted" inputMode="numeric" required className={inputCls} /></Field>
                <Field label="Izoh (farq bo'lsa majburiy)"><input name="note" className={inputCls} /></Field>
                <SubmitButton variant="danger">Yopish</SubmitButton>
              </form>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
