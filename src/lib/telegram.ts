// Server-only Telegram helpers: staff notifications and the buttons under bookings.
import { createHash } from "node:crypto";

/** Escape characters that would break Telegram's legacy Markdown parser. */
export function tgEscape(value: string): string {
  return value.replace(/([_*`\[])/g, "\\$1");
}

/** Calls a Bot API method; returns the parsed `result`, or null on any failure. */
export async function tgApi<T = unknown>(method: string, payload: Record<string, unknown>): Promise<T | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`${process.env.TELEGRAM_API_BASE || "https://api.telegram.org"}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = (await res.json().catch(() => null)) as { ok?: boolean; result?: T; description?: string } | null;
    if (!res.ok || !json?.ok) {
      console.error(`Telegram ${method} rejected:`, res.status, json?.description);
      return null;
    }
    return (json.result ?? null) as T | null;
  } catch (err) {
    console.error(`Telegram ${method} failed:`, err);
    return null;
  }
}

/** Sends a message to the staff group; returns true only if Telegram accepted it. */
export async function sendTelegram(text: string): Promise<boolean> {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) return false;
  return (await tgApi("sendMessage", { chat_id: chatId, text, parse_mode: "Markdown" })) !== null;
}

/**
 * Sends a booking to the staff group with its action buttons.
 * Returns the group message id, or null if Telegram did not accept it.
 */
export async function sendBookingMessage(text: string, bookingId: string): Promise<number | null> {
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!chatId) return null;
  const msg = await tgApi<{ message_id: number }>("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
    reply_markup: bookingKeyboard(bookingId, "new"),
  });
  return msg?.message_id ?? null;
}

export type BookingStatus = "new" | "confirmed" | "cancelled";

/** Button rows for a booking in a given state. "bk:n" is a label that does nothing. */
export function bookingKeyboard(id: string, status: BookingStatus, by?: string | null, at?: string | Date | null) {
  const comment = [{ text: "💬 Комментарий", callback_data: `bk:m:${id}` }];
  const stamp = [by, at ? tashkentTime(at) : null].filter(Boolean).join(", ");
  if (status === "confirmed") {
    return { inline_keyboard: [[{ text: `✅ Забронировано${stamp ? ` — ${stamp}` : ""}`, callback_data: "bk:n" }], comment] };
  }
  if (status === "cancelled") {
    return {
      inline_keyboard: [
        [{ text: `❌ Отменено${stamp ? ` — ${stamp}` : ""}`, callback_data: "bk:n" }],
        [{ text: "↩️ Вернуть заявку", callback_data: `bk:r:${id}` }],
        comment,
      ],
    };
  }
  return {
    inline_keyboard: [
      [
        { text: "✅ Забронировано", callback_data: `bk:c:${id}` },
        { text: "❌ Отменено", callback_data: `bk:x:${id}` },
      ],
      comment,
    ],
  };
}

/** "14:32" in Tashkent time, with the date too when it is not today. */
export function tashkentTime(at: string | Date): string {
  const d = new Date(at);
  const tz = { timeZone: "Asia/Tashkent" } as const;
  const day = (x: Date) => x.toLocaleDateString("ru-RU", tz);
  const time = d.toLocaleTimeString("ru-RU", { ...tz, hour: "2-digit", minute: "2-digit" });
  return day(d) === day(new Date()) ? time : `${d.toLocaleDateString("ru-RU", { ...tz, day: "2-digit", month: "2-digit" })} ${time}`;
}

/**
 * The secret Telegram sends back with every webhook call. Derived from the bot
 * token, so it needs no extra setting and changes whenever the token does.
 */
export function webhookSecret(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  return createHash("sha256").update(`silver-rain-webhook:${token}`).digest("hex");
}

/** Trims a form value and caps its length; returns "" for non-strings. */
export function cleanField(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
