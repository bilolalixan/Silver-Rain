import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { cleanField, sendBookingMessage, sendTelegram, tgEscape } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = cleanField(body.name, 100);
  const phone = cleanField(body.phone, 40);
  const service = cleanField(body.service, 200);
  const date = cleanField(body.date, 40);
  const time = cleanField(body.time, 20);
  const message = cleanField(body.message, 2000);
  const branch = cleanField(body.branch, 100);

  if (!name || !phone || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "Name and phone required" }, { status: 400 });
  }

  // 1) Save to the database.
  let saved = false;
  let bookingId: string | null = null;
  try {
    const { data, error } = await getSupabaseAdmin().from("bookings").insert({
      name, phone,
      service: service || null, date: date || null, time: time || null,
      message: message || null, branch: branch || null, status: "new",
    }).select("id").single();
    if (error) console.error("Booking insert failed:", error.message);
    else {
      saved = true;
      bookingId = (data as { id?: string } | null)?.id ?? null;
    }
  } catch (err) {
    console.error("Booking insert failed:", err);
  }

  // 2) Notify staff on Telegram (also a backup if the database write failed).
  const text = [
    "🌟 *Yangi bron — Silver Rain Health Center*",
    saved ? "" : "⚠️ _Bazaga saqlanmadi — qo'lda kiriting_",
    "",
    `👤 *Ism:* ${tgEscape(name)}`,
    `📞 *Telefon:* ${tgEscape(phone)}`,
    branch ? `🏢 *Filial:* ${tgEscape(branch)}` : "",
    service ? `💆 *Xizmat:* ${tgEscape(service)}` : "",
    date ? `📅 *Sana:* ${tgEscape(date)}` : "",
    time ? `⏰ *Vaqt:* ${tgEscape(time)}` : "",
    message ? `💬 *Izoh:* ${tgEscape(message)}` : "",
    "",
    `🕐 ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}`,
  ]
    .filter(Boolean)
    .join("\n");
  // With a saved booking the message carries the Забронировано / Отменено /
  // Комментарий buttons; without one it goes out plain, as before.
  let notified: boolean;
  if (bookingId) {
    const messageId = await sendBookingMessage(text, bookingId);
    notified = messageId !== null;
    if (messageId !== null) {
      const { error } = await getSupabaseAdmin().from("bookings").update({ tg_message_id: messageId }).eq("id", bookingId);
      if (error) console.error("Saving Telegram message id failed:", error.message);
    }
  } else {
    notified = await sendTelegram(text);
  }

  // The booking counts as received if it reached either the database or staff.
  if (!saved && !notified) {
    return NextResponse.json({ error: "Booking could not be saved" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
