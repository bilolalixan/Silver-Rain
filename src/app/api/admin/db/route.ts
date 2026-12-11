import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

// Admin pages build Supabase-style queries in the browser (see lib/adminDb.ts);
// this route replays them on the server with the service-role key, after
// checking the admin session. Only listed tables and methods are allowed.

const TABLES = new Set([
  "blog_posts", "booking_events", "bookings", "branches", "feedback", "gallery_photos",
  "hero_slides", "packages", "reviews", "services", "site_content", "team_members",
]);
const ACTIONS = new Set(["select", "insert", "update", "delete", "upsert"]);
const MODIFIERS = new Set([
  "select", "eq", "neq", "gt", "gte", "lt", "lte", "in", "is", "like", "ilike",
  "match", "not", "or", "filter", "order", "limit", "range", "single", "maybeSingle",
]);

type Step = { m: string; a: unknown[] };

function isStepList(value: unknown): value is Step[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 20 &&
    value.every(
      (s) => s && typeof s === "object" && typeof (s as Step).m === "string" && Array.isArray((s as Step).a),
    )
  );
}

export async function POST(req: NextRequest) {
  if (!verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ data: null, count: null, error: { message: "Unauthorized" } }, { status: 401 });
  }

  let body: { table?: unknown; steps?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ data: null, count: null, error: { message: "Invalid JSON" } }, { status: 400 });
  }

  const { table, steps } = body;
  if (typeof table !== "string" || !TABLES.has(table) || !isStepList(steps)) {
    return NextResponse.json({ data: null, count: null, error: { message: "Invalid query" } }, { status: 400 });
  }
  if (!ACTIONS.has(steps[0].m) || steps.slice(1).some((s) => !MODIFIERS.has(s.m))) {
    return NextResponse.json({ data: null, count: null, error: { message: "Method not allowed" } }, { status: 400 });
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = getSupabaseAdmin().from(table);
    for (const { m, a } of steps) query = query[m](...a);
    const { data, error, count } = await query;
    return NextResponse.json({
      data: data ?? null,
      count: count ?? null,
      error: error ? { message: error.message, code: error.code } : null,
    });
  } catch (err) {
    console.error("admin db query failed:", err);
    return NextResponse.json({ data: null, count: null, error: { message: "Server error" } }, { status: 500 });
  }
}
