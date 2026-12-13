import Link from "next/link";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { totals, type DayRow } from "@/lib/os/report";
import { Card, DataTable, PageHeader, som, Stat, Td, todayTashkent } from "../_ui/kit";

export default async function Dashboard() {
  const me = await getMe();
  if (!me) return null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(new Date()));
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";
  const title = `${hello}, ${me.full_name.split(" ")[0]}`;

  if (!can(me, "dashboard")) {
    return (
      <>
        <PageHeader title={title} icon="home" tone="gray" />
        <Card><p className="text-[15px] text-[#5B616B]">Chapdagi menyudan o&apos;z bo&apos;limingizni tanlang.</p></Card>
      </>
    );
  }

  const db = (await osDb())!;
  const branchId = await currentBranchId(me);
  const day = todayTashkent();
  let unansweredQ = db.from("leads").select("id", { count: "exact", head: true }).eq("status", "new").is("first_response_at", null);
  let requestsQ = db.from("bookings").select("id", { count: "exact", head: true }).eq("state", "requested");
  if (branchId) {
    unansweredQ = unansweredQ.or(`branch_id.eq.${branchId},branch_id.is.null`);
    requestsQ = requestsQ.eq("branch_id", branchId);
  }
  const [{ data: rep }, { count: unanswered }, { count: requests }] = await Promise.all([
    db.rpc("os_day_report", { p_day: day }),
    unansweredQ,
    requestsQ,
  ]);
  const rows = ((rep ?? []) as DayRow[]).filter((r) => !branchId || r.branch_id === branchId);
  const t = totals(rows);
  const seesMoney = can(me, "cash", "read") || can(me, "finance", "read");

  const dayText = new Intl.DateTimeFormat("uz-UZ", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Tashkent" }).format(new Date());

  return (
    <>
      <PageHeader title={title} icon="home" tone="gray" sub={`Bugungi holat · ${dayText}`} />
      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {seesMoney && <Stat label="Bugungi tushum" icon="coins" tone="green" value={som(t.revenue)} hint={`Xarajat ${som(t.expenses)}`} />}
        <Link href="/app/bronlar">
          <Stat label="Bugungi bronlar" icon="calendar" tone="blue" value={t.bookings} hint={`Yakunlandi ${t.done} · kelmadi ${t.noShows}`} />
        </Link>
        <Link href="/app/lidlar?t=unanswered">
          <Stat label="Javobsiz lidlar" icon="inbox" tone="pink" value={unanswered ?? 0} warn={(unanswered ?? 0) > 0} hint="Har biriga 15 daqiqada javob" />
        </Link>
        <Link href="/app/bronlar">
          <Stat label="Tasdiqlanmagan so'rovlar" icon="alert" tone="amber" value={requests ?? 0} warn={(requests ?? 0) > 0} hint="Saytdan kelgan bronlar" />
        </Link>
      </div>

      {rows.length > 1 && (
        <>
          <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold"><span className="text-[#8A8F98]">Filiallar bo&apos;yicha</span></h2>
          <DataTable columns={[
            { label: "Filial", icon: "building" },
            ...(seesMoney ? [{ label: "Tushum", icon: "coins" as const }] : []),
            { label: "Bron", icon: "calendar" }, { label: "Lid", icon: "inbox" }, { label: "Javobsiz", icon: "alert" },
            ...(seesMoney ? [{ label: "Kassa farqi", icon: "cash" as const }] : []),
          ]}>
            {rows.map((r) => (
              <tr key={r.branch_id} className="hover:bg-[#FAFAFB]">
                <Td className="font-medium">{r.branch_name}</Td>
                {seesMoney && <Td className="tabular-nums">{som(Number(r.revenue) - Number(r.refunds))}</Td>}
                <Td className="tabular-nums">{r.bookings_total}</Td>
                <Td className="tabular-nums">{r.leads_new}</Td>
                <Td className={r.leads_unanswered ? "tabular-nums text-[#E5484D]" : "tabular-nums"}>{r.leads_unanswered}</Td>
                {seesMoney && <Td className={r.shift_difference ? "tabular-nums text-[#E5484D]" : "tabular-nums"}>{r.shift_difference ? som(r.shift_difference) : "—"}</Td>}
              </tr>
            ))}
          </DataTable>
        </>
      )}
    </>
  );
}
