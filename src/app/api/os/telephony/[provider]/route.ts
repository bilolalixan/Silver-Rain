// Silver Rain OS: calls from the IP telephony provider → the calls journal.
// Off until OS_TELEPHONY_PROVIDER (e.g. "generic") and OS_TELEPHONY_SECRET are
// set. Header: Authorization: Bearer <OS_TELEPHONY_SECRET>.
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { safeEqual } from "@/lib/adminSession";
import { mapCall, PROVIDERS } from "@/lib/os/telephony";

export async function POST(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const secret = process.env.OS_TELEPHONY_SECRET;
  if (!secret || process.env.OS_TELEPHONY_PROVIDER !== provider || !PROVIDERS[provider]) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }
  if (!safeEqual((req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, ""), secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const call = mapCall(provider, body);
  if (!call) return NextResponse.json({ error: "Unrecognised call" }, { status: 422 });
  const { data, error } = await getSupabaseAdmin().rpc("os_ingest_call", {
    p_provider: call.provider, p_provider_call_id: call.provider_call_id, p_direction: call.direction, p_phone: call.phone,
    p_started_at: call.started_at, p_duration_sec: call.duration_sec, p_result: call.result,
    p_recording_url: call.recording_url, p_staff_phone: call.staff_phone, p_branch_id: null,
  });
  if (error) {
    console.error("OS call ingest failed:", error.message);
    return NextResponse.json({ error: "Could not save" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id: data });
}
