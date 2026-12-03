// Server-only Telegram notifications.

/** Escape characters that would break Telegram's legacy Markdown parser. */
export function tgEscape(value: string): string {
  return value.replace(/([_*`\[])/g, "\\$1");
}

/** Sends a message; returns true only if Telegram accepted it. */
export async function sendTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "Markdown" }),
    });
    if (!res.ok) console.error("Telegram notification rejected:", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("Telegram notification failed:", err);
    return false;
  }
}

/** Trims a form value and caps its length; returns "" for non-strings. */
export function cleanField(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
