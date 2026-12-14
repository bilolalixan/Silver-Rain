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

export async function createBooking(formData: FormData) {
  const me = await getMe();
  const db = await osDb();
  if (!me || !db) redirect("/app/login");

  const day = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const branchId = String(formData.get("branch") ?? "");
  const leadId = String(formData.get("lead") ?? "");
  const svc = String(formData.get("service") ?? "");
  const [kind, svcId] = svc.split(":");
  const staffIds = formData.getAll("staff").map(String).filter(Boolean);
  const view = String(formData.get("v") ?? "");
  const v = VIEWS.includes(view) ? view : "";
  const keep = {
    yangi: "1", v, tel: String(formData.get("phone") ?? ""), ism: String(formData.get("name") ?? ""), lead: leadId,
    room: String(formData.get("room") ?? ""), t: time, min: String(formData.get("minutes") ?? ""), br: branchId,
  };

  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{1,2}:\d{2}$/.test(time)) back(day, "Sana va vaqtni kiriting.", keep);
  if (!branchId) back(day, "Filialni tanlang.", keep);

  // Products picked on the form (packages, bar, cosmetics), each with a quantity.
  const picks = [1, 2, 3, 4].map((n) => ({ id: String(formData.get(`prod${n}`) ?? ""), qty: Number(formData.get(`qty${n}`) ?? 1) || 1 })).filter((x) => x.id);
  type Prod = { id: string; name: string; price: number; duration_min: number | null };
  let prods: Prod[] = [];
  if (picks.length) {
    const { data: pr } = await db.from("products").select("id, name, price, duration_min").in("id", picks.map((x) => x.id));
    prods = (pr ?? []) as Prod[];
  }
  let minutes = Number(formData.get("minutes") ?? 0);
  if (!minutes) minutes = prods.find((x) => x.id === picks[0]?.id)?.duration_min ?? 90;
  const label = picks.map((x) => prods.find((p) => p.id === x.id)?.name).filter(Boolean).join(", ");

  // No sum typed: take the price of the chosen service or package (times guests for a service).
  let total = picks.length ? 0 : parseSom(formData.get("total"));
  const guests = Number(formData.get("guests") ?? 1) || 1;
  if (!picks.length && !total && svcId) {
    const { data: row } = await db.from(kind === "p" ? "packages" : "services").select("price").eq("id", svcId).maybeSingle();
    const price = Number((row as { price: number | null } | null)?.price ?? 0);
    total = kind === "p" ? price : price * guests;
  }

  // Uzbekistan has no daylight saving time: always UTC+05:00.
  const startsAt = `${day}T${time.padStart(5, "0")}:00+05:00`;
  const { data: id, error } = await db.rpc("os_create_booking", {
    p_branch_id: branchId,
    p_phone: String(formData.get("phone") ?? ""),
    p_name: String(formData.get("name") ?? ""),
    p_starts_at: startsAt,
    p_minutes: minutes,
    p_room_id: String(formData.get("room") ?? "") || null,
    p_staff_ids: staffIds,
    p_service: String(formData.get("service_label") ?? "") || label || null,
    p_service_id: kind === "s" ? svcId : null,
    p_package_id: kind === "p" ? svcId : null,
    p_guests: guests,
    p_total: total,
    p_source: String(formData.get("source") ?? "call"),
    p_message: String(formData.get("message") ?? "") || null,
  });
  if (error || !id) back(day, osError(error), keep);

  if (leadId) await db.rpc("os_link_lead_booking", { p_lead_id: leadId, p_booking_id: id });
  for (const x of picks) {
    await db.rpc("os_add_booking_item", {
      p_booking_id: id, p_kind: null, p_title: "", p_qty: x.qty, p_price: 0, p_service_id: null, p_package_id: null, p_product_id: x.id,
    });
  }
  revalidatePath("/app/bronlar");
  back(day, "Bron saqlandi.", { v, b: String(id) });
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
  const { error } = await db.rpc("os_update_booking", {
    p_id: String(formData.get("id") ?? ""),
    p_starts_at: `${day}T${time.padStart(5, "0")}:00+05:00`,
    p_minutes: Number(formData.get("minutes") ?? 60),
    p_room_id: String(formData.get("room") ?? "") || null,
    p_staff_ids: formData.getAll("staff").map(String).filter(Boolean),
    p_guests: Number(formData.get("guests") ?? 1) || 1,
    p_message: String(formData.get("message") ?? ""),
    p_name: String(formData.get("name") ?? ""),
  });
  revalidatePath("/app/bronlar");
  if (!error) {
    const u = new URL(String(formData.get("back") ?? "/app/bronlar"), "https://os.local");
    u.searchParams.set("d", day);
    u.searchParams.set("m", "Bron yangilandi.");
    redirect(`/app/bronlar?${u.searchParams}`);
  }
  backTo(formData, NOT_YET(error) ? "Bronni o'zgartirish baza yangilangandan keyin ishlaydi." : osError(error));
}
