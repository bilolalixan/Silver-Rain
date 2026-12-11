import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";
import { tgApi, webhookSecret } from "@/lib/telegram";

// Connects the bot's buttons to this site (Telegram "webhook").
// GET shows the current state, POST points the bot at /api/telegram/webhook
// on the domain the admin is using right now.

type WebhookInfo = { url?: string; pending_update_count?: number; last_error_message?: string; last_error_date?: number };

function authed(req: NextRequest) {
  return verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value);
}

function hookUrl(req: NextRequest) {
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
  return `https://${host}/api/telegram/webhook`;
}

export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ configured: false });
  const info = await tgApi<WebhookInfo>("getWebhookInfo", {});
  return NextResponse.json({
    configured: true,
    connected: !!info?.url && info.url === hookUrl(req),
    url: info?.url ?? "",
    pending: info?.pending_update_count ?? 0,
    lastError: info?.last_error_message ?? null,
  });
}

export async function POST(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const secret = webhookSecret();
  if (!secret) return NextResponse.json({ error: "Bot sozlanmagan" }, { status: 400 });
  const url = hookUrl(req);
  if (!/^https:\/\/[a-z0-9.-]+\/api\/telegram\/webhook$/i.test(url) || url.includes("localhost")) {
    return NextResponse.json({ error: "Faqat sayt manzilidan ulash mumkin" }, { status: 400 });
  }
  const ok = await tgApi("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });
  return ok ? NextResponse.json({ ok: true, url }) : NextResponse.json({ error: "Telegram rad etdi" }, { status: 502 });
}
