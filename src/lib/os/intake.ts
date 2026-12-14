// Silver Rain OS: turning messages from Instagram and Telegram into leads.
// Pure mapping only: these functions read a webhook body and return lead
// drafts. They never call Instagram, Meta or Telegram and never reply to anyone.
import { createHmac, timingSafeEqual } from "crypto";

export type LeadDraft = {
  source: "instagram" | "telegram";
  channel: "dm" | "comment" | "message";
  channel_ref: string;   // who wrote, so the next message goes onto the same lead
  name: string;
  phone: string;         // digits found in the text, or ""
  message: string;
};

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown, max = 2000) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");

/** An Uzbek phone number written in the text ("+998 90 123 45 67", "90 123-45-67"), as digits. */
export function phoneFrom(text: string): string {
  const m = text.match(/(?:\+?998[\s\-()]*)?\(?\d{2}\)?[\s-]*\d{3}[\s-]*\d{2}[\s-]*\d{2}/);
  if (!m) return "";
  const d = m[0].replace(/\D/g, "");
  return d.length === 9 ? `998${d}` : d.length === 12 && d.startsWith("998") ? d : "";
}

/**
 * Instagram webhook (Meta Graph API, object "instagram"): direct messages
 * (entry[].messaging[]) and comments (entry[].changes[] with field "comments").
 * Our own messages (echoes) and messages sent by the account itself are skipped.
 */
export function mapInstagram(body: unknown): LeadDraft[] {
  const out: LeadDraft[] = [];
  for (const e of arr(obj(body).entry)) {
    const entry = obj(e);
    const own = str(entry.id);
    for (const m of arr(entry.messaging)) {
      const ev = obj(m);
      const msg = obj(ev.message);
      const from = str(obj(ev.sender).id);
      if (!from || from === own || msg.is_echo === true) continue;
      const text = str(msg.text) || (arr(msg.attachments).length ? "[rasm yoki fayl]" : "");
      if (!text) continue;
      out.push({ source: "instagram", channel: "dm", channel_ref: `ig:${from}`, name: "", phone: phoneFrom(text), message: text });
    }
    for (const c of arr(entry.changes)) {
      const ch = obj(c);
      if (str(ch.field) !== "comments") continue;
      const v = obj(ch.value);
      const from = obj(v.from);
      const id = str(from.id);
      const text = str(v.text);
      if (!id || id === own || !text) continue;
      out.push({
        source: "instagram", channel: "comment", channel_ref: `ig:${id}`, name: str(from.username, 100),
        phone: phoneFrom(text), message: `Izoh: ${text}`,
      });
    }
  }
  return out;
}

/** Telegram Bot API update: a message (or a business message) from a person, with text or a shared contact. */
export function mapTelegram(body: unknown): LeadDraft | null {
  const u = obj(body);
  const msg = obj(u.message ?? u.business_message);
  const from = obj(msg.from);
  const chat = obj(msg.chat);
  if (!Object.keys(msg).length || from.is_bot === true || str(chat.type) !== "private") return null;
  const contact = obj(msg.contact);
  const text = str(msg.text) || str(msg.caption);
  const shared = str(contact.phone_number).replace(/\D/g, "");
  const name = [str(from.first_name, 60), str(from.last_name, 60)].filter(Boolean).join(" ") || str(from.username, 60);
  if (!text && !shared) return null;
  if (text === "/start") return { source: "telegram", channel: "message", channel_ref: `tg:${str(chat.id)}`, name, phone: "", message: "Botni ochdi" };
  return {
    source: "telegram", channel: "message", channel_ref: `tg:${str(chat.id)}`, name,
    phone: shared.length >= 9 ? (shared.length === 9 ? `998${shared}` : shared) : phoneFrom(text),
    message: text || "Telefon raqamini yubordi",
  };
}

/** Meta signs each webhook body with the app secret (header X-Hub-Signature-256: "sha256=<hex>"). */
export function metaSignatureOk(raw: string, header: string | null, secret: string): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const want = createHmac("sha256", secret).update(raw).digest();
  const got = Buffer.from(header.slice(7), "hex");
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Intake writes leads only when OS_INTAKE_LIVE=1 is set on the server. */
export const intakeLive = () => process.env.OS_INTAKE_LIVE === "1";
