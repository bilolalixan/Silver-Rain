// Channels for client reminders. Nothing here is called yet: reminders run in dry-run mode, and a sender
// is switched on only after the owner says so. Each adapter refuses to send unless OS_REMINDERS_LIVE is "1"
// and its own credentials are set.

export type Channel = "telegram" | "sms";
export type SendResult = { ok: true } | { ok: false; error: string };

function live() {
  return process.env.OS_REMINDERS_LIVE === "1";
}

/** Telegram: works only for clients who started the bot (their chat id is saved on the client). */
export async function sendTelegram(chatId: string, text: string): Promise<SendResult> {
  const token = process.env.OS_CLIENT_BOT_TOKEN;
  if (!live() || !token) return { ok: false, error: "not_live" };
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chatId, text }),
  });
  return r.ok ? { ok: true } : { ok: false, error: `telegram_${r.status}` };
}

/** SMS through Eskiz.uz (notify.eskiz.uz). Needs OS_ESKIZ_EMAIL, OS_ESKIZ_PASSWORD and an approved sender name. */
export async function sendSms(phone: string, text: string): Promise<SendResult> {
  const email = process.env.OS_ESKIZ_EMAIL, password = process.env.OS_ESKIZ_PASSWORD, from = process.env.OS_ESKIZ_FROM ?? "4546";
  if (!live() || !email || !password) return { ok: false, error: "not_live" };
  const auth = new FormData();
  auth.set("email", email); auth.set("password", password);
  const a = await fetch("https://notify.eskiz.uz/api/auth/login", { method: "POST", body: auth });
  const token = a.ok ? ((await a.json()) as { data?: { token?: string } }).data?.token : undefined;
  if (!token) return { ok: false, error: "eskiz_auth" };
  const body = new FormData();
  body.set("mobile_phone", phone.replace(/\D/g, "")); body.set("message", text); body.set("from", from);
  const r = await fetch("https://notify.eskiz.uz/api/message/sms/send", { method: "POST", headers: { authorization: `Bearer ${token}` }, body });
  return r.ok ? { ok: true } : { ok: false, error: `eskiz_${r.status}` };
}
