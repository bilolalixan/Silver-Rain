import { notFound } from "next/navigation";
import { can, getMe, hasRole, osDb } from "@/lib/os/session";
import { cn } from "@/lib/utils";
import { Badge, BRANCH_BG, btnCls, Card, DataTable, Empty, Field, inputCls, Notice, PageHeader, StatusGroup, SubmitButton, Td, type Tone } from "../../_ui/kit";
import { Icon } from "../../_ui/icons";
import { addBranch, addRoom, addRooms, runReminderDryRun, setCallScript, setPaymentPolicy, setReminderSettings, setReminderTemplate, testIntake, toggleRoom } from "./actions";
import { PROVIDERS } from "@/lib/os/telephony";

const BRANCH_TONES: Tone[] = ["blue", "pink", "green", "amber", "violet"];

export const metadata = { title: "Sozlamalar" };

const KIND: Record<string, string> = { vip: "VIP zona", massage: "Massaj xonasi", hammam: "Hammom / sauna", common: "Umumiy zona", other: "Boshqa" };

type Room = { id: string; name: string; kind: string; capacity: number; active: boolean; branch_id: string; order_index: number };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ m?: string; t?: string }> }) {
  const me = await getMe();
  if (!can(me, "settings", "read")) notFound();
  const { m, t } = await searchParams;
  const tab = t === "filiallar" ? "filiallar" : t === "tolov" ? "tolov" : t === "eslatma" ? "eslatma" : t === "lidlar" ? "lidlar" : "xonalar";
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
    { href: "/app/sozlamalar?t=eslatma", label: "Eslatmalar", icon: "message" as const, active: tab === "eslatma" },
    { href: "/app/sozlamalar?t=lidlar", label: "Lid manbalari", icon: "inbox" as const, active: tab === "lidlar" },
  ];

  if (tab === "lidlar") {
    const scr = await db.from("call_scripts").select("id, title, body, kind, sort, active").order("sort").order("title");
    const ready = !scr.error;
    const scripts = (scr.data ?? []) as { id: string; title: string; body: string; kind: string; sort: number; active: boolean }[];
    const env = (k: string) => !!process.env[k];
    const live = process.env.OS_INTAKE_LIVE === "1";
    const tel = process.env.OS_TELEPHONY_PROVIDER ?? "";
    const SOURCES: { name: string; on: boolean; how: string; path: string }[] = [
      { name: "Sayt formasi", on: true, how: "Ishlayapti: saytdagi har bir bron so'rovi lid bo'lib tushadi.", path: "" },
      { name: "Boshqa ilovalar (ChatPlace va h.k.)", on: env("OS_LEADS_WEBHOOK_SECRET"), how: "Maxfiy kalit bilan JSON yuboriladi.", path: "/api/os/leads" },
      { name: "Instagram Direct va izohlar", on: live && env("OS_META_APP_SECRET") && env("OS_META_VERIFY_TOKEN"), how: "Meta ilovasi shu manzilga ulanadi. Faqat lid yozadi, javob yubormaydi.", path: "/api/os/intake/instagram" },
      { name: "Telegram bot (mijozlar uchun)", on: live && env("OS_TG_INTAKE_SECRET"), how: "Botning webhook'i shu manzilga qo'yiladi. Faqat lid yozadi, javob yubormaydi.", path: "/api/os/intake/telegram" },
      { name: "IP-telefoniya", on: !!tel && env("OS_TELEPHONY_SECRET"), how: tel ? `Provayder: ${PROVIDERS[tel]?.label ?? tel}` : "Provayder tanlanmagan.", path: `/api/os/telephony/${tel || "<provayder>"}` },
    ];
    return (
      <>
        <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Lidlar qayerdan tushadi va operatorlar uchun suhbat skriptlari" tabs={tabs} />
        {m && <Notice tone={/saqlandi/.test(m) && !m.includes("keyin") ? "green" : "gray"}>{m}</Notice>}
        <Notice>Instagram, Telegram va IP-telefoniya hozircha sinov rejimida: manzillar tayyor, lekin hech qaysi hisobga ulanmagan va hech kimga xabar yuborilmaydi. Ulash sizning alohida roziligingiz bilan bo&apos;ladi.</Notice>
        <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SOURCES.map((x) => (
            <Card key={x.name}>
              <div className="mb-1.5 flex items-center justify-between gap-2"><h2 className="text-[13px] font-semibold">{x.name}</h2><Badge tone={x.on ? "green" : "gray"}>{x.on ? "Ulangan" : "Ulanmagan"}</Badge></div>
              <p className="text-[12px] text-[#5B616B]">{x.how}</p>
              {x.path && <code className="mt-2 block truncate rounded bg-[#F5F6F8] px-2 py-1 text-[11px] text-[#3F444B]">{x.path}</code>}
            </Card>
          ))}
        </div>

        {canEdit && (
          <Card className="mb-4">
            <h2 className="mb-1 text-[13px] font-semibold">Sinov: xabar qanday lidga aylanadi</h2>
            <p className="mb-3 text-[12px] text-[#5B616B]">Instagram, Telegram yoki telefoniya yuboradigan JSON&apos;ni qo&apos;ying. Tizim natijani ko&apos;rsatadi, lekin hech narsa saqlamaydi.</p>
            <form action={testIntake} className="grid gap-2 md:grid-cols-[200px_1fr_auto]">
              <select name="kind" className={inputCls} defaultValue="instagram">
                <option value="instagram">Instagram webhook</option><option value="telegram">Telegram update</option>
                {Object.entries(PROVIDERS).map(([k, p]) => <option key={k} value={k}>Telefoniya: {p.label}{p.mapped ? "" : " (hali yozilmagan)"}</option>)}
              </select>
              <textarea name="body" rows={3} required placeholder='{"object":"instagram","entry":[...]}' className={cn(inputCls, "h-auto py-1.5 font-mono text-[12px]")} />
              <button className={btnCls.ghost}>Tekshirish</button>
            </form>
          </Card>
        )}

        <h2 className="mb-2 text-[13px] font-semibold">Suhbat skriptlari</h2>
        {!ready ? <Empty>Skriptlar baza yangilangandan (09) keyin ishlaydi.</Empty> : (
          <div className="grid gap-3 md:grid-cols-2">
            {[...scripts, ...(canEdit ? [{ id: "", title: "", body: "", kind: "any", sort: scripts.length + 1, active: true }] : [])].map((x) => (
              <form key={x.id || "new"} action={setCallScript} className="rounded-lg border border-[#ECEEF1] bg-white p-3">
                <input type="hidden" name="id" value={x.id} />
                <div className="mb-1.5 flex items-center gap-2">
                  <input name="title" defaultValue={x.title} placeholder="Yangi skript nomi" disabled={!canEdit} className={cn(inputCls, "font-medium")} />
                  <select name="kind" defaultValue={x.kind} disabled={!canEdit} className={cn(inputCls, "w-32")}><option value="any">Har qanday</option><option value="in">Kiruvchi</option><option value="out">Chiquvchi</option></select>
                  <input name="sort" type="number" defaultValue={x.sort} disabled={!canEdit} className={cn(inputCls, "w-14")} title="Tartib" />
                </div>
                <textarea name="body" rows={5} defaultValue={x.body} disabled={!canEdit} placeholder="1. Salomlashing..." className={cn(inputCls, "h-auto py-1.5")} />
                {canEdit && (
                  <div className="mt-1.5 flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-[12px]"><input type="checkbox" name="active" defaultChecked={x.active} className="accent-[#2E7CF6]" />Ko&apos;rsatilsin</label>
                    <button className={btnCls.small}>{x.id ? "Saqlash" : "Qo'shish"}</button>
                  </div>
                )}
              </form>
            ))}
          </div>
        )}
      </>
    );
  }

  if (tab === "eslatma") {
    const [setRes, tplRes, logRes] = await Promise.all([
      db.from("reminder_settings").select("*"),
      db.from("reminder_templates").select("kind, locale, body").order("kind"),
      db.from("reminder_log").select("id, branch_id, kind, channel, status, body, created_at").order("created_at", { ascending: false }).limit(40),
    ]);
    const ready = !tplRes.error;
    type RSet = { branch_id: string; enabled: boolean; confirm_on: boolean; before_on: boolean; before_hours: number; noshow_on: boolean; sub_on: boolean; sub_days_before: number; sub_sessions_left: number };
    const sets = (setRes.data ?? []) as RSet[];
    const tpls = (tplRes.data ?? []) as { kind: string; locale: string; body: string }[];
    const logs = (logRes.data ?? []) as { id: string; branch_id: string | null; kind: string; channel: string; status: string; body: string; created_at: string }[];
    const KIND: Record<string, string> = { confirm: "Bron tasdig'i", before: "Tashrif oldidan eslatma", noshow: "Kelmagan mijozga", sub_ending: "Abonement tugayapti" };
    const chk = (name: string, on: boolean, label: string) => (
      <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" name={name} defaultChecked={on} disabled={!canEdit} className="accent-[#2E7CF6]" />{label}</label>
    );
    return (
      <>
        <PageHeader title="Sozlamalar" icon="settings" tone="gray" sub="Mijozlarga bron va abonement haqida eslatmalar" tabs={tabs} />
        {m && <Notice tone={/saqlandi|Sinov tugadi/.test(m) && !m.includes("keyin") ? "green" : "gray"}>{m}</Notice>}
        <Notice>Sinov rejimi: tizim kimga qaysi matn ketishini hisoblab jurnalga yozadi, lekin hech bir mijozga yubormaydi. Haqiqiy yuborish (Telegram bot yoki Eskiz SMS) faqat sizning alohida roziligingiz bilan yoqiladi.</Notice>
        {!ready ? <Empty>Eslatmalar baza yangilangandan (08) keyin ishlaydi.</Empty> : (
          <>
            <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {allBranches.map((b, i) => {
                const st = sets.find((x) => x.branch_id === b.id) ?? { enabled: false, confirm_on: true, before_on: true, before_hours: 3, noshow_on: true, sub_on: true, sub_days_before: 7, sub_sessions_left: 1 };
                return (
                  <Card key={b.id}>
                    <h2 className="mb-3 flex items-center gap-2 text-[13px] font-semibold"><span className={cn("size-2.5 rounded-full", BRANCH_BG[i % BRANCH_BG.length])} />{b.name}</h2>
                    <form action={setReminderSettings} className="flex flex-col gap-2">
                      <input type="hidden" name="branch" value={b.id} />
                      {chk("enabled", st.enabled, "Eslatmalar yoqilgan (sinov rejimida)")}
                      <div className="ml-5 flex flex-col gap-1.5 border-l border-[#ECEEF1] pl-3">
                        {chk("confirm_on", st.confirm_on, "Bron qilinganda tasdiq")}
                        <div className="flex items-center gap-2">{chk("before_on", st.before_on, "Tashrifdan")}<input name="before_hours" type="number" min={1} max={72} defaultValue={st.before_hours} disabled={!canEdit} className={cn(inputCls, "h-7 w-14")} /><span className="text-[13px]">soat oldin</span></div>
                        {chk("noshow_on", st.noshow_on, "Kelmagan mijozga qayta taklif")}
                        {chk("sub_on", st.sub_on, "Abonement tugayotganda")}
                        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#5B616B]">
                          <input name="sub_sessions_left" type="number" min={0} max={20} defaultValue={st.sub_sessions_left} disabled={!canEdit} className={cn(inputCls, "h-7 w-14")} /> seans qolganda yoki
                          <input name="sub_days_before" type="number" min={1} max={60} defaultValue={st.sub_days_before} disabled={!canEdit} className={cn(inputCls, "h-7 w-14")} /> kun qolganda
                        </div>
                      </div>
                      {canEdit && <SubmitButton>Saqlash</SubmitButton>}
                    </form>
                    {canEdit && (
                      <form action={runReminderDryRun} className="mt-2">
                        <input type="hidden" name="branch" value={b.id} />
                        <button className={cn(btnCls.ghost, "w-full")}>Sinov: hozir hisoblash</button>
                      </form>
                    )}
                  </Card>
                );
              })}
            </div>

            <h2 className="mb-2 text-[13px] font-semibold">Matn shablonlari</h2>
            <p className="mb-2 text-[12px] text-[#5B616B]">O&apos;zgaruvchilar: {"{ism} {sana} {vaqt} {filial} {xizmat} {telefon} {abonement} {qolgan} {muddat}"}. Mijozning tili rus bo&apos;lsa ruscha, aks holda o&apos;zbekcha matn tanlanadi.</p>
            <div className="mb-4 grid gap-3 md:grid-cols-2">
              {Object.keys(KIND).flatMap((k) => ["uz", "ru"].map((loc) => {
                const tp = tpls.find((x) => x.kind === k && x.locale === loc);
                return (
                  <form key={`${k}-${loc}`} action={setReminderTemplate} className="rounded-lg border border-[#ECEEF1] bg-white p-3">
                    <input type="hidden" name="kind" value={k} /><input type="hidden" name="locale" value={loc} />
                    <div className="mb-1.5 flex items-center gap-2 text-[12px] font-medium">{KIND[k]}<Badge tone="gray">{loc === "uz" ? "O'zbekcha" : "Ruscha"}</Badge></div>
                    <textarea name="body" rows={3} defaultValue={tp?.body ?? ""} disabled={!canEdit} className={cn(inputCls, "h-auto py-1.5")} />
                    {canEdit && <button className={cn(btnCls.small, "mt-1.5")}>Saqlash</button>}
                  </form>
                );
              }))}
            </div>

            <h2 className="mb-2 text-[13px] font-semibold">Jurnal · oxirgi {logs.length}</h2>
            {logs.length === 0 ? <Empty>Hali yozuv yo&apos;q. &quot;Sinov: hozir hisoblash&quot; tugmasi bilan tekshirib ko&apos;ring.</Empty> : (
              <DataTable columns={[{ label: "Vaqt", icon: "clock" }, { label: "Turi", icon: "message" }, { label: "Kanal", icon: "phone" }, { label: "Holat", icon: "dot" }, { label: "Matn", icon: "file" }]}>
                {logs.map((l) => (
                  <tr key={l.id}>
                    <Td muted className="tabular-nums">{new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(l.created_at))}</Td>
                    <Td>{KIND[l.kind] ?? l.kind}</Td>
                    <Td muted>{l.channel === "telegram" ? "Telegram" : "SMS"}</Td>
                    <Td><Badge tone={l.status === "sent" ? "green" : l.status === "failed" ? "pink" : "gray"}>{l.status === "dry_run" ? "sinov" : l.status}</Badge></Td>
                    <Td muted wrap>{l.body}</Td>
                  </tr>
                ))}
              </DataTable>
            )}
          </>
        )}
      </>
    );
  }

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
