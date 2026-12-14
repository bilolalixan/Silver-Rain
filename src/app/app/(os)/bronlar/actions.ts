"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getMe, osDb } from "@/lib/os/session";
import { osError, parseSom } from "@/lib/os/errors";

const VIEWS = ["day", "week", "list"];
function back(day: string, msg: string, extra?: Record<string, string>): never {
  const q = new URLSearchParams({ d: day, m: msg });
  for (const [k, v] of Object.entries(extra ?? {})) if (v) q.set(k, v);
  redirect(`/app/bronlar?${q}`);
}

const NOT_FOUND_FN = (e: { code?: string } | null) => e?.code === "PGRST202" || e?.code === "42883";
const shift = (day: string, n: number) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export async function createBooking(formData: FormData) {
  const me = await getMe();
  const db = await osDb();
  if (!me || !db) redirect("/app/login");

  const s = (k: string) => String(formData.get(k) ?? "").trim();
  const day = s("date");
  const time = s("time");
  const branchId = s("branch");
  const leadId = s("lead");
  const view = s("v");
  const v = VIEWS.includes(view) ? view : "";
  const phone = s("phone");
  const name = [s("first"), s("last")].filter(Boolean).join(" ") || s("name");
  const rooms = [s("room"), ...formData.getAll("room_extra").map(String)].filter(Boolean);
  const staffIds = formData.getAll("staff").map(String).filter(Boolean);
  const status = s("status") || "wait";
  const keep = { yangi: "1", v, tel: phone, ism: name, lead: leadId, room: rooms[0] ?? "", t: time, min: s("minutes"), br: branchId };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{1,2}:\d{2}$/.test(time)) back(day, "Sana va vaqtni kiriting.", keep);
  if (!branchId) back(day, "Filialni tanlang.", keep);

  // Packages and certificates picked on the form, each with a quantity.
  const ids = formData.getAll("prod").map(String);
  const qtys = formData.getAll("qty").map((x) => Number(x) || 1);
  const picks = ids.map((id, i) => ({ id, qty: Math.min(100, Math.max(1, qtys[i] ?? 1)) })).filter((x) => x.id).slice(0, 20);
  type Prod = { id: string; name: string; duration_min: number | null };
  let prods: Prod[] = [];
  if (picks.length) {
    const { data: pr } = await db.from("products").select("id, name, duration_min").in("id", picks.map((x) => x.id));
    prods = (pr ?? []) as Prod[];
  }
  let minutes = Number(formData.get("minutes") ?? 0);
  if (!minutes) minutes = prods.find((x) => x.id === picks[0]?.id)?.duration_min ?? 60;
  const label = s("service_label") || picks.map((x) => prods.find((p) => p.id === x.id)?.name).filter(Boolean).join(", ") || null;
  const buffer = 15 + Math.min(120, Math.max(0, Number(formData.get("break") ?? 0) || 0));
  const guests = Number(formData.get("guests") ?? 1) || 1;

  const repeat = formData.get("repeat_count") ? Math.min(12, Math.max(1, Number(formData.get("repeat_count")) || 1)) : 1;
  const step = [1, 7, 14].includes(Number(formData.get("repeat_step"))) ? Number(formData.get("repeat_step")) : 7;
  const series = repeat > 1 ? crypto.randomUUID() : null;

  const base = {
    p_branch_id: branchId, p_phone: phone, p_name: name, p_minutes: minutes,
    p_room_id: rooms[0] ?? null, p_staff_ids: staffIds, p_service: label, p_service_id: null, p_package_id: null,
    p_guests: guests, p_total: 0, p_source: s("source") || "call", p_message: s("message") || null, p_buffer_min: buffer,
  };
  const extra = {
    p_extra_room_ids: rooms.slice(1), p_responsible_id: s("responsible") || null, p_client_confirmed: status === "confirmed",
    p_email: s("email") || null, p_visitor_name: s("visitor_name") || null, p_visitor_phone: s("visitor_phone") || null,
    p_card_guarantee: formData.get("card_guarantee") === "on", p_remind: formData.get("remind") === "on", p_series_id: series,
  };

  const made: string[] = [];
  const skipped: string[] = [];
  for (let i = 0; i < repeat; i++) {
    const d = shift(day, i * step);
    // Uzbekistan has no daylight saving time: always UTC+05:00.
    const args = { ...base, p_starts_at: `${d}T${time.padStart(5, "0")}:00+05:00` };
    let { data: id, error } = await db.rpc("os_create_booking", { ...args, ...extra });
    if (NOT_FOUND_FN(error)) {
      // Database update 07 not applied yet: the old call, without the new fields.
      if (!phone) back(day, "Bo'sh bron baza yangilangandan keyin saqlanadi. Hozircha telefon raqamini kiriting.", keep);
      if (rooms.length > 1) back(day, "Bir nechta zona baza yangilangandan keyin saqlanadi. Hozircha bitta zona tanlang.", keep);
      ({ data: id, error } = await db.rpc("os_create_booking", args));
    }
    if (error || !id) {
      if (i === 0) back(day, osError(error), keep);
      skipped.push(d);
      continue;
    }
    made.push(String(id));
    if (status === "arrived" || status === "no_show") await db.rpc("os_set_booking_state", { p_id: id, p_state: status, p_note: null });
    for (const x of picks) {
      await db.rpc("os_add_booking_item", {
        p_booking_id: id, p_kind: null, p_title: "", p_qty: x.qty, p_price: 0, p_service_id: null, p_package_id: null, p_product_id: x.id,
      });
    }
  }
  if (leadId && made[0]) await db.rpc("os_link_lead_booking", { p_lead_id: leadId, p_booking_id: made[0] });
  revalidatePath("/app/bronlar");
  const msg = made.length > 1
    ? `${made.length} ta bron saqlandi.${skipped.length ? ` Band kunlar o'tkazib yuborildi: ${skipped.join(", ")}.` : ""}`
    : skipped.length ? `Bron saqlandi. Takroriy kunlar band: ${skipped.join(", ")}.` : "Bron saqlandi.";
  back(day, msg, { v, b: made[0] });
}

export async function setBookingState(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const day = String(formData.get("d") ?? "");
  const { error } = await db.rpc("os_set_booking_state", {
    p_id: String(formData.get("id") ?? ""),
    p_state: String(formData.get("state") ?? ""),
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/bronlar");
  const v = String(formData.get("v") ?? "");
  const b = String(formData.get("b") ?? "");
  back(day, error ? osError(error) : "Holat yangilandi.", { v: VIEWS.includes(v) ? v : "", b });
}

/** Back to the booking panel the form came from. */
function backTo(formData: FormData, msg: string): never {
  const ret = String(formData.get("back") ?? "");
  const u = new URL(ret.startsWith("/app/bronlar?") && !ret.includes("//") ? ret : "/app/bronlar", "https://os.local");
  u.searchParams.set("m", msg);
  redirect(`${u.pathname}?${u.searchParams}`);
}
const NOT_YET = (e: { code?: string } | null) => e?.code === "PGRST202" || e?.code === "42883" || e?.code === "42P01" || e?.code === "PGRST205";

/** A line of the booking: package, extra guest, night surcharge, fine, discount. */
export async function addBookingItem(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const pick = String(formData.get("pick") ?? "");
  const [k, ref] = pick.split(":");
  let kind = String(formData.get("kind") ?? "other");
  let title = String(formData.get("title") ?? "").trim();
  let price = parseSom(formData.get("price"));
  if (ref && k === "x") {
    const { error } = await db.rpc("os_add_booking_item", {
      p_booking_id: String(formData.get("booking") ?? ""), p_kind: null, p_title: title, p_qty: Number(formData.get("qty") ?? 1) || 1,
      p_price: price, p_service_id: null, p_package_id: null, p_product_id: ref,
    });
    revalidatePath("/app/bronlar");
    backTo(formData, error ? osError(error) : "Qator qo'shildi, summa yangilandi.");
  }
  if (ref) {
    const { data } = await db.from(k === "p" ? "packages" : "services").select("name_uz, name_ru, price").eq("id", ref).maybeSingle();
    const row = data as { name_uz: string | null; name_ru: string; price: number | null } | null;
    if (row) {
      kind = k === "p" ? "package" : "service";
      title = title || row.name_uz || row.name_ru;
      price = price || Number(row.price ?? 0);
    }
  }
  if (!title) backTo(formData, "Qator nomini yozing yoki xizmatni tanlang.");
  const { error } = await db.rpc("os_add_booking_item", {
    p_booking_id: String(formData.get("booking") ?? ""), p_kind: kind, p_title: title,
    p_qty: Number(formData.get("qty") ?? 1) || 1, p_price: price,
    p_service_id: ref && k === "s" ? ref : null, p_package_id: ref && k === "p" ? ref : null, p_product_id: null,
  });
  revalidatePath("/app/bronlar");
  backTo(formData, NOT_YET(error) ? "Xizmat qatorlari baza yangilangandan keyin ishlaydi." : error ? osError(error) : "Qator qo'shildi, summa yangilandi.");
}

export async function removeBookingItem(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_remove_booking_item", { p_id: String(formData.get("id") ?? "") });
  revalidatePath("/app/bronlar");
  backTo(formData, error ? osError(error) : "Qator olib tashlandi, summa yangilandi.");
}

/** Move or change a booking: date, time, length, room, specialists, guests, name, note. */
export async function updateBooking(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const day = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{1,2}:\d{2}$/.test(time)) backTo(formData, "Sana va vaqtni kiriting.");
  // Zones: every ticked zone; the first is the main one.
  const rooms = formData.getAll("rooms").map(String).filter(Boolean);
  const args = {
    p_id: String(formData.get("id") ?? ""),
    p_starts_at: `${day}T${time.padStart(5, "0")}:00+05:00`,
    p_minutes: Number(formData.get("minutes") ?? 60),
    p_room_id: rooms[0] ?? null,
    p_staff_ids: formData.getAll("staff").map(String).filter(Boolean),
    p_guests: Number(formData.get("guests") ?? 1) || 1,
    p_message: String(formData.get("message") ?? ""),
    p_name: String(formData.get("name") ?? ""),
  };
  const phone = String(formData.get("phone") ?? "").trim();
  let { error } = await db.rpc("os_update_booking", { ...args, p_extra_room_ids: rooms.slice(1), p_phone: phone || null });
  if (NOT_FOUND_FN(error)) {
    if (phone) backTo(formData, "Bo'sh bronga mijoz qo'shish baza yangilangandan keyin ishlaydi.");
    if (rooms.length > 1) backTo(formData, "Bir nechta zona baza yangilangandan keyin saqlanadi. Hozircha bitta zona belgilang.");
    ({ error } = await db.rpc("os_update_booking", args));
  }
  revalidatePath("/app/bronlar");
  if (!error) {
    const u = new URL(String(formData.get("back") ?? "/app/bronlar"), "https://os.local");
    u.searchParams.set("d", day);
    u.searchParams.set("m", "Bron yangilandi.");
    redirect(`/app/bronlar?${u.searchParams}`);
  }
  backTo(formData, NOT_YET(error) ? "Bronni o'zgartirish baza yangilangandan keyin ishlaydi." : osError(error));
}

/** The client confirmed the visit (or the mark is taken off). */
export async function setClientConfirmed(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_client_confirmed", { p_id: String(formData.get("id") ?? ""), p_value: formData.get("value") === "1" });
  revalidatePath("/app/bronlar");
  backTo(formData, NOT_YET(error) ? "Mijoz tasdig'i baza yangilangandan keyin ishlaydi." : error ? osError(error) : "Holat yangilandi.");
}

/** Takes one session from the client's subscription for this booking, or gives it back. */
export async function takeSession(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_use_subscription", { p_subscription_id: String(formData.get("sub") ?? ""), p_booking_id: String(formData.get("booking") ?? "") });
  revalidatePath("/app/bronlar");
  backTo(formData, error ? osError(error) : "Seans abonementdan yechildi.");
}
export async function returnSession(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_unuse_subscription", { p_use_id: String(formData.get("use") ?? "") });
  revalidatePath("/app/bronlar");
  backTo(formData, error ? osError(error) : "Seans abonementga qaytarildi.");
}
