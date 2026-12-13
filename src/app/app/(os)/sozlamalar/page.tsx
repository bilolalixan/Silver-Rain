import { notFound } from "next/navigation";
import { can, getMe, osDb } from "@/lib/os/session";
import { Badge, btnCls, Card, DataTable, Field, inputCls, Notice, PageHeader, StatusGroup, SubmitButton, Td, type Tone } from "../../_ui/kit";
import { Icon } from "../../_ui/icons";

const BRANCH_TONES: Tone[] = ["blue", "pink", "green", "amber", "violet"];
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
      <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Filiallar xonalari: bron kalendarining ustunlari" />
      {m && <Notice>{m}</Notice>}
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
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
            <h2 className="mb-4 flex items-center gap-2 text-[16px] font-semibold"><Icon name="plus" className="size-[18px] text-[#2E7CF6]" />Yangi xona</h2>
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
