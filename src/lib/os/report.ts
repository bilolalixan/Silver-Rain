// Silver Rain OS: the day report as numbers and as a Telegram message.

export type DayRow = {
  branch_id: string; branch_name: string;
  revenue: number; refunds: number; cash: number; card: number; online: number; other: number;
  expenses: number; bookings_total: number; bookings_done: number; no_shows: number; cancelled: number;
  leads_new: number; leads_unanswered: number; shift_difference: number | null;
};

const n = (v: number | null | undefined) =>
  new Intl.NumberFormat("ru-RU").format(Math.round(Number(v ?? 0))).replace(/ /g, " ");

export function totals(rows: DayRow[]) {
  const sum = (k: keyof DayRow) => rows.reduce((s, r) => s + Number(r[k] ?? 0), 0);
  return {
    revenue: sum("revenue") - sum("refunds"),
    expenses: sum("expenses"),
    bookings: sum("bookings_total"),
    done: sum("bookings_done"),
    noShows: sum("no_shows"),
    leads: sum("leads_new"),
    unanswered: sum("leads_unanswered"),
  };
}

export function reportText(day: string, rows: DayRow[]): string {
  const t = totals(rows);
  const lines = [
    `📊 *Silver Rain — ${day}*`,
    "",
    `💰 Tushum: *${n(t.revenue)} so'm*   Xarajat: ${n(t.expenses)} so'm`,
    `📅 Bronlar: ${t.bookings} (yakunlandi ${t.done}, kelmadi ${t.noShows})`,
    `📥 Lidlar: ${t.leads}${t.unanswered ? `, javobsiz ${t.unanswered} ⚠️` : ""}`,
  ];
  for (const r of rows) {
    lines.push(
      "",
      `*${r.branch_name}*`,
      `  ${n(Number(r.revenue) - Number(r.refunds))} so'm · naqd ${n(r.cash)} · karta ${n(r.card)} · online ${n(r.online)}`,
      `  bron ${r.bookings_total} · lid ${r.leads_new}${r.leads_unanswered ? ` (javobsiz ${r.leads_unanswered})` : ""}`,
    );
    if (r.shift_difference) lines.push(`  ⚠️ Kassa farqi: ${n(r.shift_difference)} so'm`);
  }
  return lines.join("\n");
}
