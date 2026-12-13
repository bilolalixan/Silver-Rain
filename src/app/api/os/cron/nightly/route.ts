// Every night at 23:30 Tashkent time: the day's numbers per branch to the owner.
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { tgApi } from "@/lib/telegram";
import { isCron } from "@/lib/os/cron";
import { reportText, type DayRow } from "@/lib/os/report";

export async function GET(req: NextRequest) {
  if (!isCron(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const chatId = process.env.OS_REPORT_CHAT_ID;
  if (!chatId) return NextResponse.json({ error: "OS_REPORT_CHAT_ID is not set" }, { status: 503 });

  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());
  const { data, error } = await getSupabaseAdmin().rpc("os_day_report_all", { p_day: day });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const ok = await tgApi("sendMessage", { chat_id: chatId, text: reportText(day, (data ?? []) as DayRow[]), parse_mode: "Markdown" });
  return NextResponse.json({ sent: ok !== null });
}
