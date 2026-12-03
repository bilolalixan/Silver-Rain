import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";
import { cleanField, sendTelegram, tgEscape } from "@/lib/telegram";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const name = cleanField(body.name, 100);
  const phone = cleanField(body.phone, 40);
  const message = cleanField(body.message, 2000);

  if (!name || !phone) {
    return NextResponse.json({ error: "Name and phone required" }, { status: 400 });
  }

  let saved = false;
  try {
    const { error } = await getSupabaseAdmin().from("feedback").insert({
      name, phone, message: message || null,
    });
    if (error) console.error("Feedback insert failed:", error.message);
    else saved = true;
  } catch (err) {
    console.error("Feedback insert failed:", err);
  }

  const text = [
    "💬 *Yangi fikr — Silver Rain Health Center*",
    saved ? "" : "⚠️ _Bazaga saqlanmadi_",
    "",
    `👤 *Ism:* ${tgEscape(name)}`,
    `📞 *Telefon:* ${tgEscape(phone)}`,
    message ? `📝 *Fikr:* ${tgEscape(message)}` : "",
    "",
    `🕐 ${new Date().toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}`,
  ]
    .filter(Boolean)
    .join("\n");
  const notified = await sendTelegram(text);

  if (!saved && !notified) {
    return NextResponse.json({ error: "Feedback could not be saved" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
