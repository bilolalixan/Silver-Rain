import Link from "next/link";
import { can, currentBranchId, getMe, osDb } from "@/lib/os/session";
import { totals, type DayRow } from "@/lib/os/report";
import { Card, PageHeader, som, Stat, todayTashkent } from "../_ui/kit";

export default async function Dashboard() {
  const me = await getMe();
  if (!me) return null;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Tashkent", hour: "2-digit", hour12: false }).format(new Date()));
  const hello = hour < 12 ? "Xayrli tong" : hour < 18 ? "Xayrli kun" : "Xayrli kech";
  const title = `${hello}, ${me.full_name.split(" ")[0]}`;

  if (!can(me, "dashboard")) {
    return (
      <>
        <PageHeader title={title} />
        <Card><p className="text-sm text-sr-muted">Chapdagi menyudan o&apos;z bo&apos;limingizni tanlang.</p></Card>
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

  return (
    <>
      <PageHeader title={title} sub="Bugungi holat" />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {seesMoney && <Stat label="Bugungi tushum" value={som(t.revenue)} hint={`Xarajat ${som(t.expenses)}`} />}
        <Stat label="Bugungi bronlar" value={t.bookings} hint={`Yakunlandi ${t.done} · kelmadi ${t.noShows}`} />
        <Link href="/app/lidlar?t=unanswered">
          <Stat label="Javobsiz lidlar" value={unanswered ?? 0} tone={(unanswered ?? 0) > 0 ? "warn" : "ok"} hint="Hammasiga javob berilishi kerak" />
        </Link>
        <Link href="/app/bronlar">
          <Stat label="Tasdiqlanmagan so'rovlar" value={requests ?? 0} tone={(requests ?? 0) > 0 ? "warn" : undefined} />
        </Link>
      </div>

      {rows.length > 1 && (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-sr-muted">
              <tr className="border-b border-sr-border">
                <th className="p-3 font-normal">Filial</th>
                {seesMoney && <th className="p-3 font-normal">Tushum</th>}
                <th className="p-3 font-normal">Bron</th>
                <th className="p-3 font-normal">Lid</th>
                <th className="p-3 font-normal">Javobsiz</th>
                {seesMoney && <th className="p-3 font-normal">Kassa farqi</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.branch_id} className="border-b border-sr-border last:border-0">
                  <td className="p-3">{r.branch_name}</td>
                  {seesMoney && <td className="p-3 tabular-nums">{som(Number(r.revenue) - Number(r.refunds))}</td>}
                  <td className="p-3 tabular-nums">{r.bookings_total}</td>
                  <td className="p-3 tabular-nums">{r.leads_new}</td>
                  <td className={`p-3 tabular-nums ${r.leads_unanswered ? "text-red-700" : ""}`}>{r.leads_unanswered}</td>
                  {seesMoney && <td className={`p-3 tabular-nums ${r.shift_difference ? "text-red-700" : ""}`}>{r.shift_difference ? som(r.shift_difference) : "—"}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
