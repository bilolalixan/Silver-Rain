import Link from "next/link";
import { notFound } from "next/navigation";
import { can, currentBranchId, getMe, hasRole, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, Card, DataTable, dayTime, Empty, Field, inputCls, Notice, PageHeader, som, Stat, SubmitButton, Td, type Tone } from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { tashkentDay } from "../../_ui/dates";
import { countStock, stockMove } from "./actions";

export const metadata = { title: "Ombor" };

const KIND: Record<string, { label: string; tone: Tone }> = {
  incoming: { label: "Kirim", tone: "green" }, sale: { label: "Sotuv", tone: "blue" }, booking: { label: "Bron", tone: "violet" },
  writeoff: { label: "Hisobdan chiqarish", tone: "pink" }, inventory: { label: "Inventarizatsiya", tone: "amber" },
};
type Product = { id: string; name: string; unit: string; min_qty: number; price: number; category_id: string };
type Move = { id: string; branch_id: string; product_id: string; qty: number; kind: string; unit_cost: number | null; note: string | null; booking_id: string | null; created_at: string };

export default async function WarehousePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!can(me, "warehouse", "read") && !hasRole(me, "owner")) notFound();
  const sp = await searchParams;
  const tab = sp.t === "harakat" || sp.t === "inventar" ? sp.t : "qoldiq";
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);
  const branches = branchId ? me!.branches.filter((b) => b.id === branchId) : me!.branches;
  let mq = db.from("stock_movements").select("id, branch_id, product_id, qty, kind, unit_cost, note, booking_id, created_at").order("created_at", { ascending: false }).limit(20000);
  if (branchId) mq = mq.eq("branch_id", branchId);
  const [{ data: pData, error }, { data: mData }, { data: cData }] = await Promise.all([
    db.from("products").select("id, name, unit, min_qty, price, category_id").eq("track_stock", true).eq("active", true).order("name"),
    mq,
    db.from("product_categories").select("id, name").order("order_index"),
  ]);
  if (error) {
    return (
      <>
        <PageHeader title="Ombor" icon="receipt" tone="amber" sub="Bar va kosmetika qoldig'i" />
        <Empty>Ombor baza yangilanishi (06) qo&apos;llangandan keyin ishlaydi.</Empty>
      </>
    );
  }
  const products = (pData ?? []) as Product[];
  const moves = (mData ?? []) as Move[];
  const cats = (cData ?? []) as { id: string; name: string }[];
  const qty = new Map<string, number>(); // `${branch}|${product}`
  for (const m of moves) qty.set(`${m.branch_id}|${m.product_id}`, (qty.get(`${m.branch_id}|${m.product_id}`) ?? 0) + m.qty);
  const total = (pid: string) => branches.reduce((t, b) => t + (qty.get(`${b.id}|${pid}`) ?? 0), 0);
  const status = (p: Product, n: number): { label: string; tone: Tone } => (n <= 0 ? { label: "Tugagan", tone: "pink" } : n <= p.min_qty ? { label: "Kam qoldi", tone: "amber" } : { label: "Yetarli", tone: "green" });
  const low = products.filter((p) => total(p.id) <= p.min_qty);
  const value = products.reduce((t, p) => t + Math.max(0, total(p.id)) * p.price, 0);
  const today = moves.filter((m) => tashkentDay(m.created_at) === tashkentDay(new Date().toISOString()));
  const canMove = can(me, "warehouse", "create") && !!branchId;
  const canCount = can(me, "warehouse", "update") && !!branchId;
  const pName = (id: string) => products.find((p) => p.id === id)?.name ?? "—";
  const shownRows = products.filter((p) => (!sp.low || total(p.id) <= p.min_qty) && (!sp.c || p.category_id === sp.c));
  const tabs = [
    { href: "/app/ombor", label: "Qoldiq", icon: "receipt" as IconName, active: tab === "qoldiq" },
    { href: "/app/ombor?t=harakat", label: "Harakatlar", icon: "list" as IconName, active: tab === "harakat" },
    { href: "/app/ombor?t=inventar", label: "Inventarizatsiya", icon: "check" as IconName, active: tab === "inventar" },
  ];

  return (
    <>
      <PageHeader title="Ombor" icon="receipt" tone="amber" tabs={tabs}
        sub={`${branchId ? branches[0]?.name : "Barcha filiallar"} · bar va kosmetika · bron bilan sotilgani avtomatik chiqadi`} />
      {sp.m && <Notice tone={/yozildi|chiqarildi|Saqlandi|Farq yo'q/.test(sp.m) ? "green" : "red"}>{sp.m}</Notice>}

      <div className="mb-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Mahsulot turlari" icon="tag" tone="blue" value={products.length} />
        <Link href="/app/ombor?low=1"><Stat label="Kam qolgan yoki tugagan" icon="alert" tone="pink" value={low.length} warn={low.length > 0} /></Link>
        <Stat label="Qoldiq qiymati (sotuv narxida)" icon="coins" tone="green" value={som(value)} />
        <Stat label="Bugungi harakatlar" icon="list" tone="amber" value={today.length} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          {tab === "qoldiq" && (
            <>
              <div className="mb-2 flex flex-wrap items-center gap-1.5 text-[12px]">
                <Link href="/app/ombor" className={cn("rounded-md border px-2 py-0.5", !sp.low && !sp.c ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9]")}>Hammasi</Link>
                <Link href="/app/ombor?low=1" className={cn("rounded-md border px-2 py-0.5", sp.low ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9]")}>Kam qolgan · {low.length}</Link>
                {cats.filter((c) => products.some((p) => p.category_id === c.id)).map((c) => (
                  <Link key={c.id} href={`/app/ombor?c=${c.id}`} className={cn("rounded-md border px-2 py-0.5", sp.c === c.id ? "border-[#111318] bg-[#111318] text-white" : "border-[#E3E5E9]")}>{c.name}</Link>
                ))}
              </div>
              {shownRows.length === 0 ? <Empty>Bu ro&apos;yxat bo&apos;sh.</Empty> : (
                <DataTable columns={[
                  { label: "Mahsulot", icon: "tag" },
                  ...(branches.length > 1 ? branches.map((b) => ({ label: b.name, icon: "building" as IconName })) : []),
                  { label: branches.length > 1 ? "Jami" : "Qoldiq", icon: "hash" }, { label: "Chegara", icon: "alert" }, { label: "Holat", icon: "dot" },
                ]}>
                  {shownRows.map((p) => {
                    const t = total(p.id);
                    const st = status(p, t);
                    return (
                      <tr key={p.id} className="hover:bg-[#FAFAFB]">
                        <Td className="font-medium">{p.name}</Td>
                        {branches.length > 1 && branches.map((b) => <Td key={b.id} className="tabular-nums">{qty.get(`${b.id}|${p.id}`) ?? 0}</Td>)}
                        <Td className="font-semibold tabular-nums">{t} <span className="font-normal text-[#8A8F98]">{p.unit}</span></Td>
                        <Td muted className="tabular-nums">{p.min_qty}</Td>
                        <Td><Badge tone={st.tone}>{st.label}</Badge></Td>
                      </tr>
                    );
                  })}
                </DataTable>
              )}
            </>
          )}

          {tab === "harakat" && (moves.length === 0 ? <Empty>Hali harakat yo&apos;q. O&apos;ngdagi forma bilan birinchi kirimni yozing.</Empty> : (
            <DataTable columns={[
              { label: "Vaqt", icon: "clock" }, { label: "Mahsulot", icon: "tag" }, { label: "Turi", icon: "dot" }, { label: "Soni", icon: "hash" },
              ...(branches.length > 1 ? [{ label: "Filial", icon: "building" as IconName }] : []), { label: "Izoh", icon: "file" },
            ]}>
              {moves.slice(0, 300).map((m) => (
                <tr key={m.id} className="hover:bg-[#FAFAFB]">
                  <Td muted className="tabular-nums">{dayTime(m.created_at)}</Td>
                  <Td className="font-medium">{pName(m.product_id)}</Td>
                  <Td><Badge tone={KIND[m.kind]?.tone}>{KIND[m.kind]?.label ?? m.kind}</Badge></Td>
                  <Td className={cn("font-semibold tabular-nums", m.qty > 0 ? "text-[#15803D]" : "text-[#C2333A]")}>{m.qty > 0 ? "+" : ""}{m.qty}</Td>
                  {branches.length > 1 && <Td muted>{me!.branches.find((b) => b.id === m.branch_id)?.name ?? "—"}</Td>}
                  <Td muted>
                    {m.note ?? ""}{m.unit_cost ? ` · ${som(m.unit_cost)}/dona` : ""}
                    {m.booking_id && <> · <Link href={`/app/bronlar?b=${m.booking_id}`} className="text-[#2E7CF6] hover:underline">bron</Link></>}
                  </Td>
                </tr>
              ))}
            </DataTable>
          ))}

          {tab === "inventar" && (!branchId ? <Empty>Inventarizatsiya filial bo&apos;yicha qilinadi. Chap yuqoridan filialni tanlang.</Empty> : (
            <DataTable columns={[{ label: "Mahsulot", icon: "tag" }, { label: "Tizimda", icon: "hash" }, { label: "Sanaldi", icon: "check" }]}>
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAFAFB]">
                  <Td className="font-medium">{p.name}</Td>
                  <Td className="tabular-nums">{total(p.id)} <span className="text-[#8A8F98]">{p.unit}</span></Td>
                  <Td wrap>
                    {canCount ? (
                      <form action={countStock} className="flex gap-1.5">
                        <input type="hidden" name="branch" value={branchId} /><input type="hidden" name="product" value={p.id} />
                        <input name="counted" type="number" min={0} required placeholder={String(total(p.id))} className={cn(inputCls, "h-7 w-20")} />
                        <SubmitButton variant="ghost" className="h-7 px-2 text-[12px]">Saqlash</SubmitButton>
                      </form>
                    ) : <span className="text-[#8A8F98]">ruxsat yo&apos;q</span>}
                  </Td>
                </tr>
              ))}
            </DataTable>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          {!branchId && <Card><p className="text-[12px] text-[#5B616B]">Kirim yoki hisobdan chiqarish uchun chap yuqoridan bitta filialni tanlang.</p></Card>}
          {canMove && ([
            { kind: "incoming", title: "Kirim", icon: "plus" as IconName, note: "Yetkazib beruvchi, hujjat", cost: true },
            { kind: "writeoff", title: "Hisobdan chiqarish", icon: "x" as IconName, note: "Sababi (majburiy): buzildi, sinov...", cost: false },
            { kind: "sale", title: "Bronsiz sotuv", icon: "cash" as IconName, note: "Izoh", cost: false },
          ]).map((f) => (
            <Card key={f.kind}>
              <h2 className="mb-2.5 flex items-center gap-2 text-[13px] font-semibold"><Icon name={f.icon} className="size-3.5 text-[#2E7CF6]" />{f.title}</h2>
              <form action={stockMove} className="grid grid-cols-2 gap-2">
                <input type="hidden" name="kind" value={f.kind} /><input type="hidden" name="branch" value={branchId} />
                <Field label="Mahsulot" className="col-span-2">
                  <select name="product" required className={inputCls}><option value="">Tanlang</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} · {total(p.id)}</option>)}</select>
                </Field>
                <Field label="Soni"><input name="qty" type="number" min={1} required className={inputCls} /></Field>
                {f.cost ? <Field label="Kelish narxi (dona)"><input name="cost" inputMode="numeric" className={inputCls} /></Field> : <div />}
                <Field label="Izoh" className="col-span-2"><input name="note" required={f.kind === "writeoff"} placeholder={f.note} className={inputCls} /></Field>
                <SubmitButton variant={f.kind === "writeoff" ? "danger" : "primary"} className="col-span-2">{f.title}</SubmitButton>
              </form>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
