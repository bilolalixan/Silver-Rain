// Silver Rain OS: incoming leads from other apps (ChatPlace for Instagram, a
// Telegram bot, a landing page). Needs the header
//   Authorization: Bearer <OS_LEADS_WEBHOOK_SECRET>
// Body (JSON): { name?, phone?, source: "instagram" | "telegram" | "whatsapp" | "other",
//                message?, channel_ref?, branch? (branch slug or name), utm? }
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { safeEqual } from "@/lib/adminSession";
import { cleanField } from "@/lib/telegram";

const SOURCES = new Set(["instagram", "telegram", "whatsapp", "site", "other"]);

export async function POST(req: NextRequest) {
  const secret = process.env.OS_LEADS_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 503 });
  const auth = req.headers.get("authorization") ?? "";
  if (!safeEqual(auth.replace(/^Bearer\s+/i, ""), secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const source = SOURCES.has(String(body.source)) ? String(body.source) : "other";
  const name = cleanField(body.name, 100);
  const phone = cleanField(body.phone, 40);
  const message = cleanField(body.message, 2000);
  const channelRef = cleanField(body.channel_ref, 200);
  const branchKey = cleanField(body.branch, 100);
  if (!name && !phone && !channelRef) {
    return NextResponse.json({ error: "name, phone or channel_ref required" }, { status: 400 });
  }

  const db = getSupabaseAdmin();
  let branchId: string | null = null;
  if (branchKey) {
    const { data } = await db.from("branches").select("id, slug, name");
    const key = branchKey.toLowerCase();
    branchId = ((data ?? []) as { id: string; slug: string; name: string }[])
      .find((b) => b.slug?.toLowerCase() === key || b.name?.toLowerCase() === key)?.id ?? null;
  }
  const utm = body.utm && typeof body.utm === "object" ? body.utm : {};

  const { data, error } = await db.rpc("os_add_lead", {
    p_name: name, p_phone: phone, p_source: source, p_message: message || null,
    p_branch_id: branchId, p_channel_ref: channelRef || null, p_utm: utm,
  });
  if (error) {
    console.error("OS lead insert failed:", error.message);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id: data });
}
