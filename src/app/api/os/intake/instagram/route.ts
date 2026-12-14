// Silver Rain OS: Instagram direct messages and comments → leads.
// Off until OS_INTAKE_LIVE=1, OS_META_VERIFY_TOKEN and OS_META_APP_SECRET are
// set and the Meta app is pointed here. It only saves leads; it never replies.
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { safeEqual } from "@/lib/adminSession";
import { intakeLive, mapInstagram, metaSignatureOk } from "@/lib/os/intake";

// Meta checks the address once with a GET before sending anything.
export async function GET(req: NextRequest) {
  const token = process.env.OS_META_VERIFY_TOKEN;
  const p = req.nextUrl.searchParams;
  if (!intakeLive() || !token) return NextResponse.json({ error: "Test mode" }, { status: 503 });
  if (p.get("hub.mode") === "subscribe" && safeEqual(p.get("hub.verify_token") ?? "", token)) {
    return new NextResponse(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function POST(req: NextRequest) {
  const secret = process.env.OS_META_APP_SECRET;
  if (!intakeLive() || !secret) return NextResponse.json({ error: "Test mode" }, { status: 503 });
  const raw = await req.text();
  if (!metaSignatureOk(raw, req.headers.get("x-hub-signature-256"), secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const db = getSupabaseAdmin();
  let saved = 0;
  for (const d of mapInstagram(body).slice(0, 50)) {
    const { error } = await db.rpc("os_add_lead", {
      p_name: d.name, p_phone: d.phone || null, p_source: d.source, p_message: d.message,
      p_branch_id: null, p_channel_ref: d.channel_ref, p_utm: {}, p_channel: d.channel,
    });
    if (error) console.error("OS instagram lead failed:", error.message); else saved++;
  }
  return NextResponse.json({ ok: true, saved });
}
