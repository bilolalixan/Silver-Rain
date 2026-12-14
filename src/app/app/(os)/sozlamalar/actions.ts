"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";

function back(msg: string, tab?: string): never {
  redirect(`/app/sozlamalar?m=${encodeURIComponent(msg)}${tab ? `&t=${tab}` : ""}`);
}

export async function addRoom(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) back("Xona nomini yozing.");
  const { error } = await db.from("rooms").insert({
    branch_id: String(formData.get("branch") ?? ""),
    name,
    kind: String(formData.get("kind") ?? "massage"),
    capacity: Number(formData.get("capacity") ?? 1) || 1,
    order_index: Number(formData.get("order") ?? 0) || 0,
  });
  revalidatePath("/app/sozlamalar");
  back(error ? "Saqlanmadi: ruxsat yoki ma'lumotni tekshiring." : `${name} qo'shildi.`);
}

export async function toggleRoom(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.from("rooms")
    .update({ active: formData.get("active") === "1" })
    .eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/app/sozlamalar");
  back(error ? "Saqlanmadi." : "Saqlandi.");
}

/** Several rooms at once: one name per line, in that order. */
export async function addRooms(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const branch = String(formData.get("branch") ?? "");
  const kind = String(formData.get("kind") ?? "massage");
  const names = String(formData.get("names") ?? "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 50);
  if (!branch || names.length === 0) back("Filialni tanlang va kamida bitta xona nomini yozing.");
  const { data: last } = await db.from("rooms").select("order_index").eq("branch_id", branch).order("order_index", { ascending: false }).limit(1);
  const start = Number((last as { order_index: number }[] | null)?.[0]?.order_index ?? 0) + 1;
  const { error } = await db.from("rooms").insert(names.map((name, i) => ({ branch_id: branch, name, kind, capacity: 1, order_index: start + i })));
  revalidatePath("/app/sozlamalar");
  revalidatePath("/app/bronlar");
  back(error ? "Saqlanmadi: ruxsat yoki ma'lumotni tekshiring." : `${names.length} ta xona qo'shildi.`);
}

/** New branch (owner only). It is created hidden on the public site until it is published there. */
export async function addBranch(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const name = String(formData.get("name") ?? "").trim();
  if (!name) back("Filial nomini yozing.", "filiallar");
  const { error } = await db.rpc("os_add_branch", {
    p_name: name,
    p_phone: String(formData.get("phone") ?? "").trim() || null,
    p_address: String(formData.get("address") ?? "").trim() || null,
  });
  revalidatePath("/app", "layout");
  if (error?.code === "PGRST202" || error?.code === "42883") back("Filial qo'shish baza yangilangandan keyin ishlaydi.", "filiallar");
  back(error ? (error.message.includes("forbidden") ? "Filialni faqat ega qo'sha oladi." : "Saqlanmadi.") : `${name} filiali qo'shildi.`, "filiallar");
}

// Zones of the system in use: 4 VIP zones, 1 King zone, 4 massage zones.
const STANDARD_ZONES: { name: string; kind: string }[] = [
  { name: "VIP-1", kind: "vip" }, { name: "VIP-2", kind: "vip" }, { name: "VIP-3", kind: "vip" }, { name: "VIP-4", kind: "vip" },
  { name: "King zone", kind: "vip" },
  { name: "Bali", kind: "massage" }, { name: "Java", kind: "massage" }, { name: "Sumba", kind: "massage" }, { name: "Flores", kind: "massage" },
];

/** One click: the standard zones for a branch, skipping names it already has. */
export async function seedZones(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const branch = String(formData.get("branch") ?? "");
  const ret = String(formData.get("back") ?? "");
  const { data } = await db.from("rooms").select("name, order_index").eq("branch_id", branch);
  const have = new Set(((data ?? []) as { name: string }[]).map((r) => r.name.toLowerCase()));
  const start = Math.max(0, ...((data ?? []) as { order_index: number }[]).map((r) => r.order_index)) + 1;
  const rows = STANDARD_ZONES.filter((z) => !have.has(z.name.toLowerCase())).map((z, i) => ({ branch_id: branch, name: z.name, kind: z.kind, capacity: z.kind === "vip" ? 4 : 2, order_index: start + i }));
  const { error } = rows.length ? await db.from("rooms").insert(rows) : { error: null };
  revalidatePath("/app/bronlar");
  revalidatePath("/app/sozlamalar");
  const msg = error ? "Saqlanmadi: xona qo'shishga ruxsatingizni tekshiring." : rows.length ? `${rows.length} ta zona qo'shildi.` : "Bu zonalar allaqachon bor.";
  if (ret.startsWith("/app/bronlar") && !ret.includes("//")) {
    const u = new URL(ret, "https://os.local");
    u.searchParams.set("m", msg);
    redirect(`${u.pathname}?${u.searchParams}`);
  }
  back(msg);
}

/** Payment policy of a branch: none, a deposit, or a card guarantee. */
export async function setPaymentPolicy(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_payment_policy", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_mode: String(formData.get("mode") ?? "none"),
    p_deposit: Number(String(formData.get("deposit") ?? "").replace(/[^\d]/g, "")) || 0,
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/sozlamalar");
  revalidatePath("/app/bronlar");
  const notYet = error?.code === "PGRST202" || error?.code === "42883";
  back(notYet ? "To'lov siyosati baza yangilangandan keyin saqlanadi." : error ? "Saqlanmadi: ruxsat yoki ma'lumotni tekshiring." : "To'lov siyosati saqlandi.", "tolov");
}

const NOT_YET = (e: { code?: string } | null) => e?.code === "PGRST202" || e?.code === "42883" || e?.code === "PGRST205" || e?.code === "42P01";

/** Reminder settings of a branch. Sending stays in dry-run mode. */
export async function setReminderSettings(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const on = (k: string) => formData.get(k) === "on";
  const n = (k: string, d: number) => Number(formData.get(k) ?? d) || d;
  const { error } = await db.rpc("os_set_reminder_settings", {
    p_branch_id: String(formData.get("branch") ?? ""), p_enabled: on("enabled"), p_confirm_on: on("confirm_on"), p_before_on: on("before_on"),
    p_before_hours: Math.min(72, Math.max(1, n("before_hours", 3))), p_noshow_on: on("noshow_on"), p_sub_on: on("sub_on"),
    p_sub_days_before: Math.min(60, Math.max(1, n("sub_days_before", 7))), p_sub_sessions_left: Math.min(20, Math.max(0, Number(formData.get("sub_sessions_left") ?? 1))),
  });
  revalidatePath("/app/sozlamalar");
  back(NOT_YET(error) ? "Eslatmalar baza yangilangandan (08) keyin saqlanadi." : error ? "Saqlanmadi: ruxsatingizni tekshiring." : "Eslatma sozlamalari saqlandi.", "eslatma");
}

export async function setReminderTemplate(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_reminder_template", {
    p_kind: String(formData.get("kind") ?? ""), p_locale: String(formData.get("locale") ?? ""), p_body: String(formData.get("body") ?? ""),
  });
  revalidatePath("/app/sozlamalar");
  back(NOT_YET(error) ? "Shablonlar baza yangilangandan (08) keyin saqlanadi." : error ? "Saqlanmadi: matn bo'sh yoki ruxsat yo'q." : "Shablon saqlandi.", "eslatma");
}

/** Works out which reminders are due now and writes them to the log. Sends nothing. */
export async function runReminderDryRun(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { data, error } = await db.rpc("os_reminders_dry_run", { p_branch_id: String(formData.get("branch") ?? "") });
  revalidatePath("/app/sozlamalar");
  back(NOT_YET(error) ? "Eslatmalar baza yangilangandan (08) keyin ishlaydi." : error ? "Hisoblanmadi: ruxsatingizni tekshiring." : `Sinov tugadi: ${Number(data ?? 0)} ta eslatma jurnalga yozildi, hech kimga yuborilmadi.`, "eslatma");
}

/** Add or change a call script for operators. */
export async function setCallScript(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_call_script", {
    p_id: String(formData.get("id") ?? "") || null, p_title: String(formData.get("title") ?? ""),
    p_body: String(formData.get("body") ?? ""), p_kind: String(formData.get("kind") ?? "any"),
    p_active: formData.get("active") === "on", p_sort: Number(formData.get("sort")) || 0,
  });
  revalidatePath("/app/sozlamalar");
  revalidatePath("/app/lidlar");
  back(NOT_YET(error) ? "Skriptlar baza yangilangandan (09) keyin saqlanadi." : error ? "Saqlanmadi: nom va matn kerak yoki ruxsat yo'q." : "Skript saqlandi.", "lidlar");
}

/**
 * Test a webhook body: shows which lead or call it would make. Nothing is
 * saved and nothing is sent anywhere.
 */
export async function testIntake(formData: FormData) {
  if (!(await osDb())) redirect("/app/login");
  const { mapInstagram, mapTelegram } = await import("@/lib/os/intake");
  const { mapCall } = await import("@/lib/os/telephony");
  const kind = String(formData.get("kind") ?? "");
  let body: unknown;
  try { body = JSON.parse(String(formData.get("body") ?? "")); } catch { back("Sinov: JSON o'qilmadi. Matnni tekshiring.", "lidlar"); }
  const ph = (p: string) => (p ? `+${p}` : "telefon yo'q");
  let msg: string;
  if (kind === "instagram") {
    const list = mapInstagram(body);
    msg = list.length
      ? `Sinov: ${list.length} ta lid bo'lardi. ` + list.slice(0, 3).map((d) => `Instagram ${d.channel === "dm" ? "Direct" : "izoh"} · ${d.name || d.channel_ref} · ${ph(d.phone)} · "${d.message.slice(0, 60)}"`).join("; ")
      : "Sinov: bu xabardan lid chiqmaydi (o'zimizning xabar yoki matn yo'q).";
  } else if (kind === "telegram") {
    const d = mapTelegram(body);
    msg = d ? `Sinov: lid bo'lardi. Telegram · ${d.name || d.channel_ref} · ${ph(d.phone)} · "${d.message.slice(0, 80)}"` : "Sinov: bu yangilanishdan lid chiqmaydi (bot, guruh yoki matn yo'q).";
  } else {
    const c = mapCall(kind || "generic", body);
    msg = c ? `Sinov: qo'ng'iroq yozilardi. ${c.direction === "in" ? "Kiruvchi" : "Chiquvchi"} · +${c.phone} · ${c.result} · ${c.duration_sec} son${c.recording_url ? " · yozuv bor" : ""}` : "Sinov: bu formatdan qo'ng'iroq o'qilmadi.";
  }
  back(`${msg} Hech narsa saqlanmadi.`, "lidlar");
}
