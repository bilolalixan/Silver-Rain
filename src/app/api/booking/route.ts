import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, service, date, time, message, branch } = body;

  if (!name || !phone) {
    return NextResponse.json({ error: "Name and phone required" }, { status: 400 });
  }

  // Save to Supabase
  await supabase.from("bookings").insert({
    name, phone, service: service || null,
    date: date || null, time: time || null,
    message: message || null, branch: branch || null, status: "new",
  });

  // Send Telegram notification
  const text = [
    "🌟 *Yangi bron — Silver Rain Health Center*",
    "",
    `👤 *Ism:* ${name}`,
    `📞 *Telefon:* ${phone}`,
    branch ? `🏢 *Filial:* ${branch}` : "",
    service ? `💆 *Xizmat:* ${service}` : "",
    date ? `📅 *Sana:* ${date}` : "",
    time ? `⏰ *Vaqt:* ${time}` : "",
    message ? `💬 *Izoh:* ${message}` : "",
    "",
    `🕐 ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}`,
  ]
    .filter(Boolean)
    .join("\n");

  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text,
          parse_mode: "Markdown",
        }),
      });
    } catch (err) {
      console.error("Telegram notification failed:", err);
    }
  }

  return NextResponse.json({ success: true });
}
