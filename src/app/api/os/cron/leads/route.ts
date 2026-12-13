// Every 5 minutes: leads nobody answered for 15 minutes go to the managers'
// Telegram chat, once each. One small database call per run.
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { tgApi, tgEscape } from "@/lib/telegram";
import { isCron } from "@/lib/os/cron";

const SOURCE: Record<string, string> = {
  site: "Sayt", telegram: "Telegram", instagram: "Instagram", call: "Qo'ng'iroq", walk_in: "O'zi keldi", whatsapp: "WhatsApp", other: "Boshqa",
};

export async function GET(req: NextRequest) {
  if (!isCron(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const chatId = process.env.OS_ALERT_CHAT_ID || process.env.TELEGRAM_CHAT_ID;

  const { data, error } = await getSupabaseAdmin().rpc("os_take_overdue_leads", { p_minutes: 15 });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const leads = (data ?? []) as { name: string; phone: string | null; source: string; message: string | null; created_at: string }[];
  if (!leads.length || !chatId) return NextResponse.json({ sent: 0 });

  const lines = [`⏰ *${leads.length} ta lid 15 daqiqadan beri javobsiz*`, ""];
  for (const l of leads.slice(0, 15)) {
    const min = Math.floor((Date.now() - new Date(l.created_at).getTime()) / 60000);
    lines.push(`• ${tgEscape(l.name || "Ismsiz")}${l.phone ? ` +${l.phone}` : ""} — ${SOURCE[l.source] ?? l.source}, ${min} daq.`);
  }
  if (leads.length > 15) lines.push(`… va yana ${leads.length - 15} ta`);
  lines.push("", "OS → Lidlar → Javobsiz");
  await tgApi("sendMessage", { chat_id: chatId, text: lines.join("\n"), parse_mode: "Markdown" });
  return NextResponse.json({ sent: leads.length });
}
