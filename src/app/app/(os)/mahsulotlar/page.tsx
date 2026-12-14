import Link from "next/link";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import { can, currentBranchId, getMe, hasRole, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, btnCls, Card, DataTable, Empty, Field, inputCls, Notice, PageHeader, som, SubmitButton, Td } from "../../_ui/kit";
import { Icon, type IconName } from "../../_ui/icons";
import { durationLabel } from "../../_ui/dates";
import { addProduct, toggleProduct, updateProduct } from "./actions";

export const metadata = { title: "Mahsulotlar" };

const KIND_ICON: Record<string, IconName> = { package: "sparkle", service: "sparkle", bar: "coins", subscription: "calendarCheck", retail: "tag", other: "file" };
type Cat = { id: string; slug: string; name: string; kind: string };
type Product = { id: string; category_id: string; name: string; price: number; unit: string; duration_min: number | null; track_stock: boolean; min_qty: number; comment: string | null; active: boolean };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const me = await getMe();
  if (!can(me, "products", "read") && !hasRole(me, "owner")) notFound();
  const sp = await searchParams;
  const db = (await osDb())!;
  const branchId = await currentBranchId(me!);
  const [{ data: cData, error }, { data: pData }, { data: mData }, subRes] = await Promise.all([
    db.from("product_categories").select("id, slug, name, kind").eq("active", true).order("order_index"),
    db.from("products").select("id, category_id, name, price, unit, duration_min, track_stock, min_qty, comment, active").order("name"),
    (() => { let q = db.from("stock_movements").select("product_id, qty").limit(50000); if (branchId) q = q.eq("branch_id", branchId); return q; })(),
    db.from("products").select("id, sessions, valid_days"),
  ]);
  // Sessions and validity of subscriptions come with database update 08.
  const subReady = !subRes.error;
  const subOf = new Map(((subRes.data ?? []) as { id: string; sessions: number | null; valid_days: number | null }[]).map((x) => [x.id, x]));
  if (error) {
    return (
      <>
        <PageHeader title="Mahsulotlar" icon="tag" tone="violet" sub="Paketlar, bar, abonementlar va kosmetika" />
        <Empty>Mahsulotlar bo&apos;limi baza yangilanishi (06) qo&apos;llangandan keyin ishlaydi. Unda hozirgi tizimingizdagi 82 ta mahsulot narxi bilan tayyor turibdi.</Empty>
      </>
    );
  }
  const cats = (cData ?? []) as Cat[];
  const all = (pData ?? []) as Product[];
  const stock = new Map<string, number>();
  for (const m of (mData ?? []) as { product_id: string; qty: number }[]) stock.set(m.product_id, (stock.get(m.product_id) ?? 0) + m.qty);
  const cat = cats.find((c) => c.slug === sp.c);
  const q = (sp.q ?? "").trim().toLowerCase();
  const rows = all.filter((p) => (!cat || p.category_id === cat.id) && (!q || p.name.toLowerCase().includes(q)) && (sp.off === "1" || p.active));
  const canAdd = can(me, "products", "create");
  const canEdit = can(me, "products", "update");
  const seesStock = can(me, "warehouse", "read");
  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? "—";
  const catKind = (id: string) => cats.find((c) => c.id === id)?.kind ?? "";
  const tabs = [
    { href: "/app/mahsulotlar", label: `Hammasi · ${all.filter((p) => p.active).length}`, icon: "list" as IconName, active: !cat },
    ...cats.map((c) => ({ href: `/app/mahsulotlar?c=${c.slug}`, label: `${c.name} · ${all.filter((p) => p.active && p.category_id === c.id).length}`, icon: KIND_ICON[c.kind] ?? "tag", active: cat?.id === c.id })),
  ];

  return (
    <>
      <PageHeader title="Mahsulotlar" icon="tag" tone="violet" sub="Bronga qo'shiladigan va sotiladigan hamma narsa: paketlar, bar, abonementlar, kosmetika" tabs={tabs} />
      {sp.m && <Notice tone={/qo'shildi|saqlandi|Saqlandi/.test(sp.m) ? "green" : "red"}>{sp.m}</Notice>}

      <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <form className="mb-3 flex gap-2">
            {cat && <input type="hidden" name="c" value={cat.slug} />}
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-4 text-[#8A8F98]" />
              <input name="q" defaultValue={sp.q ?? ""} placeholder="Nomi bo'yicha qidirish" className={cn(inputCls, "pl-8")} />
            </label>
            <label className="flex items-center gap-1.5 text-[12px] text-[#5B616B]"><input type="checkbox" name="off" value="1" defaultChecked={sp.off === "1"} className="accent-[#2E7CF6]" /> o&apos;chirilganlar ham</label>
            <button className={btnCls.ghost}>Topish</button>
          </form>
          {rows.length === 0 ? <Empty>Mahsulot topilmadi.</Empty> : (
            <DataTable mIcon="tag" columns={[
              { label: "Nomi", icon: "tag", m: "title" }, ...(cat ? [] : [{ label: "Kategoriya", icon: "list" as IconName, m: "sub" as const }]), { label: "Narxi", icon: "coins", m: "amount" },
              { label: "Birlik", icon: "hash" }, { label: "Davomiylik", icon: "clock" }, ...(seesStock ? [{ label: "Omborda", icon: "receipt" as IconName }] : []),
              { label: "Izoh", icon: "file" }, ...(canEdit ? [{ label: "", className: "w-[1%]" }] : []),
            ]}>
              {rows.map((p) => {
                const left = stock.get(p.id) ?? 0;
                return (
                  <tr key={p.id} className={cn("hover:bg-[#FAFAFB]", !p.active && "opacity-50")}>
                    <Td className="font-medium">{p.name}</Td>
                    {!cat && <Td muted>{catName(p.category_id)}</Td>}
                    <Td className="tabular-nums">{som(p.price)}</Td>
                    <Td muted>{p.unit}</Td>
                    <Td muted>{catKind(p.category_id) === "subscription" && subOf.get(p.id)?.sessions
                      ? `${subOf.get(p.id)!.sessions} seans${subOf.get(p.id)!.valid_days ? ` · ${subOf.get(p.id)!.valid_days} kun` : " · muddatsiz"}`
                      : p.duration_min ? durationLabel(p.duration_min) : "—"}</Td>
                    {seesStock && (
                      <Td>{p.track_stock
                        ? <Badge tone={left <= 0 ? "pink" : left <= p.min_qty ? "amber" : "green"}>{left} {p.unit}</Badge>
                        : <span className="text-[#A3A8B0]">hisobsiz</span>}</Td>
                    )}
                    <Td muted>{p.comment ?? ""}</Td>
                    {canEdit && (
                      <Td wrap>
                        <details>
                          <summary className={cn(btnCls.small, "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>Tahrirlash</summary>
                          <form action={updateProduct} className="mt-2 grid w-[min(340px,calc(100vw-48px))] grid-cols-2 gap-1.5">
                            <input type="hidden" name="id" value={p.id} /><input type="hidden" name="cat" value={cat?.slug ?? ""} />
                            <Field label="Nomi" className="col-span-2"><input name="name" defaultValue={p.name} className={inputCls} /></Field>
                            <Field label="Narxi"><input name="price" inputMode="numeric" defaultValue={String(p.price)} className={inputCls} /></Field>
                            <Field label="Birlik"><input name="unit" defaultValue={p.unit} className={inputCls} /></Field>
                            <Field label="Davomiylik (daq.)"><input name="duration" type="number" min={0} defaultValue={p.duration_min ?? 0} className={inputCls} /></Field>
                            <Field label="Kam qoldiq chegarasi"><input name="min_qty" type="number" min={0} defaultValue={p.min_qty} className={inputCls} /></Field>
                            {subReady && catKind(p.category_id) === "subscription" && <>
                              <Field label="Seanslar soni"><input name="sessions" type="number" min={1} max={500} defaultValue={subOf.get(p.id)?.sessions ?? ""} className={inputCls} /></Field>
                              <Field label="Amal qilish (kun, bo'sh = muddatsiz)"><input name="valid_days" type="number" min={1} max={3650} defaultValue={subOf.get(p.id)?.valid_days ?? ""} className={inputCls} /></Field>
                            </>}
                            <label className="col-span-2 flex items-center gap-1.5 text-[12px]"><input type="checkbox" name="track" value="1" defaultChecked={p.track_stock} className="accent-[#2E7CF6]" /> Omborda hisoblanadi</label>
                            <Field label="Izoh" className="col-span-2"><input name="comment" defaultValue={p.comment ?? ""} className={inputCls} /></Field>
                            <SubmitButton className="h-7 text-[12px]">Saqlash</SubmitButton>
                          </form>
                          <form action={toggleProduct} className="mt-1">
                            <input type="hidden" name="id" value={p.id} /><input type="hidden" name="active" value={p.active ? "0" : "1"} /><input type="hidden" name="cat" value={cat?.slug ?? ""} />
                            <button className="text-[12px] text-[#C2333A] hover:underline">{p.active ? "Sotuvdan olish" : "Sotuvga qaytarish"}</button>
                          </form>
                        </details>
                      </Td>
                    )}
                  </tr>
                );
              })}
            </DataTable>
          )}
        </div>

        {canAdd && (
          <Card className="h-fit">
            <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><Icon name="plus" className="size-3.5 text-[#2E7CF6]" />Yangi mahsulot</h2>
            <form action={addProduct} className="grid grid-cols-2 gap-2">
              <Field label="Kategoriya" className="col-span-2">
                <select name="category" defaultValue={cat?.id ?? ""} required className={inputCls}>
                  <option value="">Tanlang</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Nomi" className="col-span-2"><input name="name" required className={inputCls} /></Field>
              <Field label="Narxi (so'm)"><input name="price" inputMode="numeric" required className={inputCls} /></Field>
              <Field label="Birlik"><input name="unit" defaultValue="dona" className={inputCls} /></Field>
              <Field label="Davomiylik (daq.)"><input name="duration" type="number" min={0} placeholder="paketlar uchun" className={inputCls} /></Field>
              <Field label="Kam qoldiq chegarasi"><input name="min_qty" type="number" min={0} defaultValue={0} className={inputCls} /></Field>
              <label className="col-span-2 flex items-center gap-1.5 text-[12px]"><input type="checkbox" name="track" value="1" defaultChecked={cat ? ["bar", "retail"].includes(cat.kind) : false} className="accent-[#2E7CF6]" /> Omborda hisoblanadi (bar, kosmetika)</label>
              <Field label="Izoh" className="col-span-2"><input name="comment" className={inputCls} /></Field>
              <SubmitButton className="col-span-2">Qo&apos;shish</SubmitButton>
            </form>
            <p className="mt-3 text-[11px] text-[#8A8F98]">Qoldiq va kirim <Link href="/app/ombor" className="text-[#2E7CF6] hover:underline">Omborda</Link>.</p>
          </Card>
        )}
      </div>
    </>
  );
}
