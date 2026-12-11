import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { type BookingStatus, bookingKeyboard, tgApi, webhookSecret } from "@/lib/telegram";

// Telegram calls this for button presses and replies in the staff group.
// Rules for the buttons under a booking:
//   new       → Забронировано (final) or Отменено
//   cancelled → Вернуть заявку (back to new)
//   confirmed → no further status change from Telegram
// Comments: press Комментарий and reply to the bot's prompt, or reply to the
// booking message itself.

type TgUser = { id: number; first_name?: string; last_name?: string; username?: string };
type TgMessage = {
  message_id: number;
  chat: { id: number };
  from?: TgUser;
  text?: string;
  reply_to_message?: { message_id: number; from?: { is_bot?: boolean }; text?: string };
};
type TgUpdate = {
  callback_query?: { id: string; from: TgUser; data?: string; message?: TgMessage };
  message?: TgMessage;
};

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const COMMENT_TAG = new RegExp(`ID: (${UUID})`, "i");

function sameSecret(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function who(u: TgUser): string {
  const name = [u.first_name, u.last_name].filter(Boolean).join(" ").trim();
  return (name || (u.username ? `@${u.username}` : `id ${u.id}`)).slice(0, 80);
}

function htmlEscape(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function POST(req: NextRequest) {
  const secret = webhookSecret();
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!secret || !sameSecret(got, secret)) return NextResponse.json({ ok: false }, { status: 401 });

  let update: TgUpdate;
  try {
    update = await req.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const groupId = String(process.env.TELEGRAM_CHAT_ID ?? "");
  try {
    if (update.callback_query) await onButton(update.callback_query, groupId);
    else if (update.message) await onMessage(update.message, groupId);
  } catch (err) {
    console.error("Telegram webhook failed:", err);
  }
  // Always 200, so Telegram does not resend the same update.
  return NextResponse.json({ ok: true });
}

async function onButton(q: NonNullable<TgUpdate["callback_query"]>, groupId: string) {
  const answer = (text?: string) => tgApi("answerCallbackQuery", { callback_query_id: q.id, text, show_alert: false });
  const msg = q.message;
  if (!msg || String(msg.chat.id) !== groupId) return answer();

  const m = new RegExp(`^bk:([cxrm]):(${UUID})$`, "i").exec(q.data ?? "");
  if (!m) return answer(); // label buttons ("bk:n") do nothing
  const [, action, id] = m;
  const author = who(q.from);
  const db = getSupabaseAdmin();

  if (action === "m") {
    const { data: b } = await db.from("bookings").select("name, service").eq("id", id).maybeSingle();
    if (!b) return answer("Заявка не найдена");
    const mention = `<a href="tg://user?id=${q.from.id}">${htmlEscape(author)}</a>`;
    await tgApi("sendMessage", {
      chat_id: groupId,
      parse_mode: "HTML",
      reply_to_message_id: msg.message_id,
      text:
        `💬 ${mention}, напишите комментарий к заявке <b>${htmlEscape(b.name ?? "")}</b>` +
        (b.service ? ` (${htmlEscape(b.service)})` : "") +
        ` — ответьте на это сообщение.\n<i>ID: ${id}</i>`,
      reply_markup: { force_reply: true, selective: true, input_field_placeholder: "Комментарий…" },
    });
    return answer("Ответьте на сообщение бота комментарием");
  }

  // Each change only applies from the state it is allowed from, so two people
  // pressing at once cannot both win, and Забронировано cannot be undone here.
  const from: Record<string, BookingStatus> = { c: "new", x: "new", r: "cancelled" };
  const to: Record<string, BookingStatus> = { c: "confirmed", x: "cancelled", r: "new" };
  const now = new Date().toISOString();
  const { data: rows, error } = await db
    .from("bookings")
    .update({ status: to[action], status_by: author, status_at: now })
    .eq("id", id)
    .eq("status", from[action])
    .select("id, status, status_by, status_at");
  if (error) {
    console.error("Booking status update failed:", error.message);
    return answer("Ошибка, попробуйте ещё раз");
  }

  const row = rows?.[0] as { status: BookingStatus; status_by: string | null; status_at: string | null } | undefined;
  if (!row) {
    // Someone changed it first: show the real state.
    const { data: cur } = await db.from("bookings").select("status, status_by, status_at").eq("id", id).maybeSingle();
    if (cur) {
      await tgApi("editMessageReplyMarkup", {
        chat_id: groupId, message_id: msg.message_id,
        reply_markup: bookingKeyboard(id, cur.status as BookingStatus, cur.status_by, cur.status_at),
      });
    }
    return answer(cur?.status === "confirmed" ? "Заявка уже забронирована" : "Статус уже изменён");
  }

  await db.from("booking_events").insert({ booking_id: id, kind: "status", status: row.status, author, source: "telegram" });
  await tgApi("editMessageReplyMarkup", {
    chat_id: groupId, message_id: msg.message_id,
    reply_markup: bookingKeyboard(id, row.status, row.status_by, row.status_at),
  });
  return answer(row.status === "confirmed" ? "Забронировано" : row.status === "cancelled" ? "Отменено" : "Заявка возвращена");
}

async function onMessage(msg: TgMessage, groupId: string) {
  if (String(msg.chat.id) !== groupId || !msg.text || !msg.from || !msg.reply_to_message?.from?.is_bot) return;
  const body = msg.text.trim().slice(0, 2000);
  if (!body || body.startsWith("/")) return;
  const db = getSupabaseAdmin();

  // A reply to the bot's "напишите комментарий" prompt, or to the booking itself.
  let bookingId = COMMENT_TAG.exec(msg.reply_to_message.text ?? "")?.[1] ?? null;
  if (!bookingId) {
    const { data } = await db.from("bookings").select("id").eq("tg_message_id", msg.reply_to_message.message_id).maybeSingle();
    bookingId = (data as { id?: string } | null)?.id ?? null;
  }
  if (!bookingId) return;

  const { error } = await db.from("booking_events").insert({
    booking_id: bookingId, kind: "comment", body, author: who(msg.from), source: "telegram",
  });
  await tgApi("sendMessage", {
    chat_id: groupId,
    reply_to_message_id: msg.message_id,
    text: error ? "⚠️ Комментарий не сохранён, попробуйте ещё раз" : "✅ Комментарий сохранён в админ-панели",
  });
}
