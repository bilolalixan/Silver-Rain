// Silver Rain OS: messages to the clients' Telegram bot → leads.
// Off until OS_INTAKE_LIVE=1 and OS_TG_INTAKE_SECRET are set and the bot's
// webhook is pointed here with that secret. It only saves leads; it never replies.
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { safeEqual } from "@/lib/adminSession";
import { intakeLive, mapTelegram } from "@/lib/os/intake";

export async function POST(req: NextRequest) {
  const secret = process.env.OS_TG_INTAKE_SECRET;
  if (!intakeLive() || !secret) return NextResponse.json({ error: "Test mode" }, { status: 503 });
  if (!safeEqual(req.headers.get("x-telegram-bot-api-secret-token") ?? "", secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const d = mapTelegram(body);
  if (!d) return NextResponse.json({ ok: true, saved: 0 });
  const { error } = await getSupabaseAdmin().rpc("os_add_lead", {
    p_name: d.name, p_phone: d.phone || null, p_source: d.source, p_message: d.message,
    p_branch_id: null, p_channel_ref: d.channel_ref, p_utm: {}, p_channel: d.channel,
  });
  if (error) console.error("OS telegram lead failed:", error.message);
  return NextResponse.json({ ok: true, saved: error ? 0 : 1 });
}
