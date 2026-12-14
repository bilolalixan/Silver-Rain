import { notFound } from "next/navigation";
import { can, getMe, hasRole, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, BRANCH_BG, btnCls, Card, DataTable, Field, inputCls, Notice, PageHeader, StatusGroup, SubmitButton, Td, type Tone } from "../../_ui/kit";
import { Icon } from "../../_ui/icons";
import { addBranch, addRoom, addRooms, setPaymentPolicy, toggleRoom } from "./actions";

const BRANCH_TONES: Tone[] = ["blue", "pink", "green", "amber", "violet"];

export const metadata = { title: "Sozlamalar" };

const KIND: Record<string, string> = { vip: "VIP zona", massage: "Massaj xonasi", hammam: "Hammom / sauna", common: "Umumiy zona", other: "Boshqa" };

type Room = { id: string; name: string; kind: string; capacity: number; active: boolean; branch_id: string; order_index: number };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ m?: string; t?: string }> }) {
  const me = await getMe();
  if (!can(me, "settings", "read")) notFound();
  const { m, t } = await searchParams;
  const tab = t === "filiallar" ? "filiallar" : t === "tolov" ? "tolov" : "xonalar";
  const db = (await osDb())!;
  const [{ data }, { data: brData }] = await Promise.all([
    db.from("rooms").select("id, name, kind, capacity, active, branch_id, order_index").order("order_index"),
    db.from("branches").select("id, name, phone, address_uz, active").order("order_index"),
  ]);
  const rooms = (data ?? []) as Room[];
  const allBranches = ((brData ?? []) as { id: string; name: string; phone: string | null; address_uz: string | null; active: boolean }[])
    .filter((b) => me!.branches.some((x) => x.id === b.id));
  const canEdit = can(me, "settings", "update");
  const isOwner = hasRole(me, "owner");
  const tabs = [
    { href: "/app/sozlamalar", label: "Xonalar", icon: "door" as const, active: tab === "xonalar" },
    { href: "/app/sozlamalar?t=filiallar", label: "Filiallar", icon: "building" as const, active: tab === "filiallar" },
    { href: "/app/sozlamalar?t=tolov", label: "To'lov siyosati", icon: "card" as const, active: tab === "tolov" },
  ];

  if (tab === "tolov") {
    const pol = await db.from("branches").select("id, payment_policy").order("order_index");
    const ready = !pol.error;
    const policyOf = (id: string) => ((pol.data ?? []) as { id: string; payment_policy: { mode?: string; deposit?: number; note?: string | null } }[]).find((x) => x.id === id)?.payment_policy ?? {};
    return (
      <>
        <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Bronni depozit yoki karta kafolati bilan himoyalash" tabs={tabs} />
        {m && <Notice tone={m.includes("saqlandi") && !m.includes("keyin") ? "green" : "gray"}>{m}</Notice>}
        {!ready && <Notice>To&apos;lov siyosati baza yangilangandan keyin saqlanadi.</Notice>}
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {allBranches.map((b, i) => {
            const p = policyOf(b.id);
            return (
              <Card key={b.id}>
                <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><span className={cn("size-2.5 rounded-full", BRANCH_BG[i % BRANCH_BG.length])} />{b.name}</h2>
                <form action={setPaymentPolicy} className="flex flex-col gap-2.5">
                  <input type="hidden" name="branch" value={b.id} />
                  <Field label="Siyosat">
                    <select name="mode" defaultValue={p.mode ?? "none"} disabled={!canEdit} className={inputCls}>
                      <option value="none">Sozlanmagan</option><option value="deposit">Depozit olinadi</option><option value="card">Karta bilan kafolat</option>
                    </select>
                  </Field>
                  <Field label="Depozit summasi (so'm)"><input name="deposit" inputMode="numeric" defaultValue={p.deposit ? String(p.deposit) : ""} placeholder="masalan, 500 000" disabled={!canEdit} className={inputCls} /></Field>
                  <Field label="Izoh (bron oynasida ko'rinadi)"><input name="note" defaultValue={p.note ?? ""} placeholder="masalan, 24 soat oldin bekor qilinsa qaytariladi" disabled={!canEdit} className={inputCls} /></Field>
                  {canEdit && <SubmitButton>Saqlash</SubmitButton>}
                </form>
              </Card>
            );
          })}
        </div>
      </>
    );
  }

  if (tab === "filiallar") {
    return (
      <>
        <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Tarmoq filiallari" tabs={tabs} />
        {m && <Notice tone={m.includes("qo'shildi") ? "green" : "gray"}>{m}</Notice>}
        <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
          <DataTable columns={[{ label: "Filial", icon: "building" }, { label: "Telefon", icon: "phone" }, { label: "Manzil", icon: "door" }, { label: "Xonalar", icon: "hash" }, { label: "Saytda", icon: "dot" }]}>
            {allBranches.map((b, i) => (
              <tr key={b.id} className="hover:bg-[#FAFAFB]">
                <Td><span className="flex items-center gap-2 font-medium"><span className={cn("size-2.5 rounded-full", BRANCH_BG[i % BRANCH_BG.length])} />{b.name}</span></Td>
                <Td muted className="tabular-nums">{b.phone ?? "—"}</Td>
                <Td muted>{b.address_uz ?? "—"}</Td>
                <Td className="tabular-nums">{rooms.filter((r) => r.branch_id === b.id && r.active).length}</Td>
                <Td>{b.active ? <Badge tone="green">Ko&apos;rinadi</Badge> : <Badge tone="gray">Yashirin</Badge>}</Td>
              </tr>
            ))}
          </DataTable>
          {isOwner && (
            <Card className="h-fit">
              <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><Icon name="plus" className="size-3.5 text-[#2E7CF6]" />Filial qo&apos;shish</h2>
              <form action={addBranch} className="flex flex-col gap-2.5">
                <Field label="Nomi"><input name="name" required placeholder="Silver Rain Chilonzor" className={inputCls} /></Field>
                <Field label="Telefon"><input name="phone" placeholder="+998" className={inputCls} /></Field>
                <Field label="Manzil"><input name="address" className={inputCls} /></Field>
                <SubmitButton>Qo&apos;shish</SubmitButton>
                <p className="text-[11px] text-[#8A8F98]">Yangi filial OS da darhol paydo bo&apos;ladi, saytda esa siz uni sayt adminkasidan yoqmaguningizcha yashirin turadi.</p>
              </form>
            </Card>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Filiallar xonalari: bron kalendarining ustunlari" tabs={tabs} />
      {m && <Notice tone={m.includes("qo'shildi") || m.includes("Saqlandi") ? "green" : "gray"}>{m}</Notice>}
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {me!.branches.map((b, i) => {
            const list = rooms.filter((r) => r.branch_id === b.id);
            return (
              <StatusGroup key={b.id} title={b.name} icon="building" tone={BRANCH_TONES[i % BRANCH_TONES.length]} count={list.length}
                empty="Xona qo'shilmagan.">
                <DataTable columns={[
                  { label: "Xona", icon: "door" }, { label: "Turi", icon: "tag" }, { label: "Sig'imi", icon: "users" },
                  { label: "Tartib", icon: "hash" }, { label: "Holat", icon: "dot" },
                  ...(canEdit ? [{ label: "", className: "w-[1%]" }] : []),
                ]}>
                  {list.map((r) => (
                    <tr key={r.id} className="hover:bg-[#FAFAFB]">
                      <Td className={r.active ? "font-medium" : "font-medium text-[#8A8F98] line-through"}>{r.name}</Td>
                      <Td><Badge tone="gray">{KIND[r.kind] ?? r.kind}</Badge></Td>
                      <Td muted>{r.capacity} kishi</Td>
                      <Td muted className="tabular-nums">{r.order_index}</Td>
                      <Td>{r.active ? <Badge tone="green">Ochiq</Badge> : <Badge tone="gray">Yopiq</Badge>}</Td>
                      {canEdit && (
                        <Td wrap>
                          <form action={toggleRoom}>
                            <input type="hidden" name="id" value={r.id} /><input type="hidden" name="active" value={r.active ? "0" : "1"} />
                            <button className={btnCls.small}>{r.active ? "Yopish" : "Ochish"}</button>
                          </form>
                        </Td>
                      )}
                    </tr>
                  ))}
                </DataTable>
              </StatusGroup>
            );
          })}
        </div>
        {canEdit && (
          <div className="flex flex-col gap-3">
          <Card className="h-fit">
            <h2 className="mb-1 flex items-center gap-2 text-[13px] font-semibold"><Icon name="plus" className="size-3.5 text-[#2E7CF6]" />Bir nechta xona</h2>
            <p className="mb-3 text-[11px] text-[#8A8F98]">Har qatorga bitta nom. Kalendarda shu tartibda ustun bo&apos;ladi.</p>
            <form action={addRooms} className="flex flex-col gap-2.5">
              <Field label="Filial">
                <select name="branch" className={inputCls}>{me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              </Field>
              <Field label="Xonalar"><textarea name="names" rows={6} placeholder={"VIP-1\nVIP-2\nKing zone\nBali\nJava"} className={cn(inputCls, "h-auto py-1.5")} /></Field>
              <Field label="Turi">
                <select name="kind" className={inputCls}>{Object.entries(KIND).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </Field>
              <SubmitButton>Qo&apos;shish</SubmitButton>
            </form>
          </Card>
          <Card className="h-fit">
            <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><Icon name="plus" className="size-3.5 text-[#2E7CF6]" />Bitta xona</h2>
            <form action={addRoom} className="flex flex-col gap-3">
              <Field label="Filial">
                <select name="branch" className={inputCls}>{me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
              </Field>
              <Field label="Nomi"><input name="name" required placeholder="VIP 1" className={inputCls} /></Field>
              <Field label="Turi">
                <select name="kind" className={inputCls}>{Object.entries(KIND).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
              </Field>
              <Field label="Necha kishi sig'adi"><input name="capacity" type="number" min={1} defaultValue={1} className={inputCls} /></Field>
              <Field label="Tartib raqami"><input name="order" type="number" defaultValue={0} className={inputCls} /></Field>
              <SubmitButton className="mt-1">Qo&apos;shish</SubmitButton>
            </form>
          </Card>
          </div>
        )}
      </div>
    </>
  );
}
