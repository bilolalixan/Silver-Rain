import { notFound } from "next/navigation";
import { can, getMe, hasRole, osDb } from "@/lib/os/session";
import { Badge, btnCls, Card, DataTable, Empty, Field, initials, inputCls, MobileSheet, Notice, PageHeader, SubmitButton, Td } from "../../_ui/kit";
import { Icon } from "../../_ui/icons";
import { addStaff, setActive } from "./actions";

export const metadata = { title: "Xodimlar" };

const ROLE_LABEL: Record<string, string> = {
  owner: "Ega", manager: "Filial menejeri", admin: "Administrator", operator: "Call operator",
  specialist: "Mutaxassis", accountant: "Buxgalter", hr: "HR", storekeeper: "Omborchi",
};

type Row = { id: string; full_name: string; phone: string | null; active: boolean; staff_roles: { role: string; branch_id: string | null }[] };

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const me = await getMe();
  if (!can(me, "staff", "read")) notFound();
  const { m } = await searchParams;
  const db = (await osDb())!;
  const { data } = await db.from("staff").select("id, full_name, phone, active, staff_roles(role, branch_id)").order("full_name");
  const rows = (data ?? []) as Row[];
  const branchName = (id: string | null) => (id ? me!.branches.find((b) => b.id === id)?.name ?? "Boshqa filial" : "Barcha filiallar");
  const isOwner = hasRole(me, "owner");
  const roleOptions = Object.entries(ROLE_LABEL).filter(([r]) => isOwner || !["owner", "manager", "accountant"].includes(r));

  return (
    <>
      <PageHeader title="Xodimlar" icon="users" tone="violet" count={`${rows.filter((r) => r.active).length} faol`} sub={`Har xodimning o'z logini, roli va filiali · ${rows.filter((r) => r.active).length} faol`} />
      {m && <Notice tone={m.toLowerCase().includes("qo'shildi") || m.includes("Saqlandi") ? "green" : "gray"}>{m}</Notice>}

      <div className="grid gap-4 md:gap-6 xl:grid-cols-[1fr_360px]">
        <div className="min-w-0">
          {rows.length === 0 ? <Empty>Hali xodim yo&apos;q. O&apos;ngdagi forma bilan qo&apos;shing.</Empty> : (
            <DataTable mIcon="user" columns={[
              { label: "Xodim", icon: "user", m: "title" }, { label: "Rol va filial", icon: "tag", m: "sub" }, { label: "Telefon", icon: "phone", m: "meta" }, { label: "Holat", icon: "dot", m: "status" },
              ...(can(me, "staff", "update") ? [{ label: "", className: "w-[1%]" }] : []),
            ]}>
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAFAFB]">
                  <Td>
                    <div className="flex items-center gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#E4DDFE] text-[12px] font-semibold text-[#6D4AE8] max-md:hidden">{initials(r.full_name)}</span>
                      <span className={r.active ? "font-medium" : "font-medium text-[#8A8F98] line-through"}>{r.full_name}</span>
                    </div>
                  </Td>
                  <Td wrap>
                    <div className="flex flex-wrap gap-1">
                      {r.staff_roles.map((x, i) => <Badge key={i} tone="gray">{ROLE_LABEL[x.role] ?? x.role} · {branchName(x.branch_id)}</Badge>)}
                    </div>
                  </Td>
                  <Td muted className="tabular-nums">{r.phone || <span className="max-md:hidden">—</span>}</Td>
                  <Td>{r.active ? <Badge tone="green">Faol</Badge> : <Badge tone="pink">O&apos;chirilgan</Badge>}</Td>
                  {can(me, "staff", "update") && (
                    <Td wrap>
                      {r.id !== me!.id && (
                        <form action={setActive}>
                          <input type="hidden" name="id" value={r.id} />
                          <input type="hidden" name="active" value={r.active ? "0" : "1"} />
                          <button className={r.active ? `${btnCls.small} text-[#C2333A]` : btnCls.small}>{r.active ? "O'chirish" : "Yoqish"}</button>
                        </form>
                      )}
                    </Td>
                  )}
                </tr>
              ))}
            </DataTable>
          )}
        </div>

        {can(me, "staff", "create") && (
          <div className="max-md:order-first">
            <MobileSheet label="Yangi xodim" title="Yangi xodim" desktop={
              <Card className="h-fit">
                <h2 className="mb-4 flex items-center gap-2 text-[14px] font-semibold"><Icon name="plus" className="size-3.5 text-[#2E7CF6]" />Yangi xodim</h2>
                <form action={addStaff} className="flex flex-col gap-3">
                  <Field label="Ism familiya"><input name="full_name" required className={inputCls} /></Field>
                  <Field label="Telefon"><input name="phone" className={inputCls} placeholder="+998" /></Field>
                  <Field label="Email (login)"><input name="email" type="email" required className={inputCls} /></Field>
                  <Field label="Vaqtinchalik parol (kamida 8 belgi)"><input name="password" type="text" minLength={8} required className={inputCls} /></Field>
                  <Field label="Rol">
                    <select name="role" required className={inputCls}>
                      {roleOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </Field>
                  <Field label="Filial">
                    <select name="branch" className={inputCls}>
                      {me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      {isOwner && <option value="all">Barcha filiallar</option>}
                    </select>
                  </Field>
                  <SubmitButton className="mt-2">Qo&apos;shish</SubmitButton>
                </form>
              </Card>
            }>
              <form action={addStaff} className="flex flex-col gap-3">
                <Field label="Ism familiya"><input name="full_name" required className={inputCls} /></Field>
                <Field label="Telefon"><input name="phone" className={inputCls} placeholder="+998" /></Field>
                <Field label="Email (login)"><input name="email" type="email" required className={inputCls} /></Field>
                <Field label="Vaqtinchalik parol (kamida 8 belgi)"><input name="password" type="text" minLength={8} required className={inputCls} /></Field>
                <Field label="Rol">
                  <select name="role" required className={inputCls}>
                    {roleOptions.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </Field>
                <Field label="Filial">
                  <select name="branch" className={inputCls}>
                    {me!.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                    {isOwner && <option value="all">Barcha filiallar</option>}
                  </select>
                </Field>
                <SubmitButton className="mt-2">Qo&apos;shish</SubmitButton>
              </form>
            </MobileSheet>
          </div>
        )}
      </div>
    </>
  );
}
