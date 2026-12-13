import { notFound } from "next/navigation";
import { can, getMe, hasRole, osDb } from "@/lib/os/session";
import { Badge, Card, Empty, Field, inputCls, Notice, PageHeader, SubmitButton } from "../../_ui/kit";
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
      <PageHeader title="Xodimlar" sub="Har xodimning o'z logini, roli va filiali" />
      {m && <Notice>{m}</Notice>}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-2">
          {rows.length === 0 && <Empty>Hali xodim yo&apos;q. O&apos;ngdagi forma bilan qo&apos;shing.</Empty>}
          {rows.map((r) => (
            <Card key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={r.active ? "" : "text-sr-muted line-through"}>{r.full_name}</span>
                  {!r.active && <Badge tone="red">o&apos;chirilgan</Badge>}
                </div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {r.staff_roles.map((x, i) => (
                    <Badge key={i}>{ROLE_LABEL[x.role] ?? x.role} · {branchName(x.branch_id)}</Badge>
                  ))}
                </div>
              </div>
              {can(me, "staff", "update") && r.id !== me!.id && (
                <form action={setActive}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="active" value={r.active ? "0" : "1"} />
                  <SubmitButton variant={r.active ? "danger" : "ghost"}>{r.active ? "O'chirish" : "Yoqish"}</SubmitButton>
                </form>
              )}
            </Card>
          ))}
        </div>

        {can(me, "staff", "create") && (
          <Card>
            <h2 className="mb-4 text-base font-medium">Yangi xodim</h2>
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
        )}
      </div>
    </>
  );
}
