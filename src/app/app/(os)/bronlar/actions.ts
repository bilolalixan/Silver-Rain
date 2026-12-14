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

  // No sum typed: take the price of the chosen service or package (times guests for a service).
  let total = parseSom(formData.get("total"));
  const guests = Number(formData.get("guests") ?? 1) || 1;
  if (!total && svcId) {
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
    p_minutes: Number(formData.get("minutes") ?? 60),
    p_room_id: String(formData.get("room") ?? "") || null,
    p_staff_ids: staffIds,
    p_service: String(formData.get("service_label") ?? "") || null,
    p_service_id: kind === "s" ? svcId : null,
    p_package_id: kind === "p" ? svcId : null,
    p_guests: guests,
    p_total: total,
    p_source: String(formData.get("source") ?? "call"),
    p_message: String(formData.get("message") ?? "") || null,
  });
  if (error || !id) back(day, osError(error), keep);

  if (leadId) await db.rpc("os_link_lead_booking", { p_lead_id: leadId, p_booking_id: id });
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
