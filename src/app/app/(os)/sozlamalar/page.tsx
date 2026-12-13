import { notFound } from "next/navigation";
import { can, getMe, osDb } from "@/lib/os/session";
import { Badge, Card, Empty, Field, inputCls, Notice, PageHeader, SubmitButton } from "../../_ui/kit";
import { addRoom, toggleRoom } from "./actions";

export const metadata = { title: "Sozlamalar" };

const KIND: Record<string, string> = { vip: "VIP zona", massage: "Massaj xonasi", hammam: "Hammom / sauna", common: "Umumiy zona", other: "Boshqa" };

type Room = { id: string; name: string; kind: string; capacity: number; active: boolean; branch_id: string; order_index: number };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const me = await getMe();
  if (!can(me, "settings", "read")) notFound();
  const { m } = await searchParams;
  const db = (await osDb())!;
  const { data } = await db.from("rooms").select("id, name, kind, capacity, active, branch_id, order_index").order("order_index");
  const rooms = (data ?? []) as Room[];
  const canEdit = can(me, "settings", "update");

  return (
    <>
      <PageHeader title="Sozlamalar" sub="Filiallar xonalari: bron kalendarining ustunlari" />
      {m && <Notice>{m}</Notice>}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          {me!.branches.map((b) => {
            const list = rooms.filter((r) => r.branch_id === b.id);
            return (
              <div key={b.id}>
                <h2 className="mb-2 text-sm uppercase tracking-wide text-sr-muted">{b.name} · {list.length}</h2>
                {list.length === 0 && <Empty>Xona qo&apos;shilmagan.</Empty>}
                <div className="flex flex-col gap-2">
                  {list.map((r) => (
                    <Card key={r.id} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-2">
                        <span className={r.active ? "" : "text-sr-muted line-through"}>{r.name}</span>
                        <Badge>{KIND[r.kind] ?? r.kind}</Badge>
                        <span className="text-xs text-sr-muted">{r.capacity} kishi</span>
                      </div>
                      {canEdit && (
                        <form action={toggleRoom}>
                          <input type="hidden" name="id" value={r.id} /><input type="hidden" name="active" value={r.active ? "0" : "1"} />
                          <SubmitButton variant="ghost" className="h-8 text-xs">{r.active ? "Yopish" : "Ochish"}</SubmitButton>
                        </form>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {canEdit && (
          <Card className="h-fit">
            <h2 className="mb-4 text-base font-medium">Yangi xona</h2>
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
        )}
      </div>
    </>
  );
}
