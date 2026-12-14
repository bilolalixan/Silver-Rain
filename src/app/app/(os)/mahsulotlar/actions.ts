"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";
import { parseSom } from "@/lib/os/errors";

function back(msg: string, cat?: string): never {
  redirect(`/app/mahsulotlar?m=${encodeURIComponent(msg)}${cat ? `&c=${cat}` : ""}`);
}

function fields(formData: FormData) {
  const dur = Number(formData.get("duration") ?? 0);
  return {
    name: String(formData.get("name") ?? "").trim(),
    price: parseSom(formData.get("price")),
    unit: String(formData.get("unit") ?? "").trim() || "dona",
    duration_min: dur > 0 ? dur : null,
    track_stock: formData.get("track") === "1",
    min_qty: Math.max(0, Number(formData.get("min_qty") ?? 0) || 0),
    comment: String(formData.get("comment") ?? "").trim() || null,
    // Subscriptions only (database update 08): how many sessions and for how many days.
    ...(formData.has("sessions") ? { sessions: Number(formData.get("sessions")) > 0 ? Math.min(500, Number(formData.get("sessions"))) : null } : {}),
    ...(formData.has("valid_days") ? { valid_days: Number(formData.get("valid_days")) > 0 ? Math.min(3650, Number(formData.get("valid_days"))) : null } : {}),
  };
}

export async function addProduct(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const f = fields(formData);
  const cat = String(formData.get("category") ?? "");
  if (!f.name || !cat) back("Kategoriya va nomni kiriting.", cat);
  const { error } = await db.from("products").insert({ ...f, category_id: cat });
  revalidatePath("/app/mahsulotlar");
  back(error ? (error.code === "23505" ? "Bu nomli mahsulot shu kategoriyada bor." : "Saqlanmadi: ruxsatingizni tekshiring.") : `${f.name} qo'shildi.`, cat);
}

export async function updateProduct(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const f = fields(formData);
  if (!f.name) back("Nomni kiriting.");
  const { error } = await db.from("products").update(f).eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/app/mahsulotlar");
  back(error ? "Saqlanmadi: ruxsatingizni tekshiring." : `${f.name} saqlandi.`, String(formData.get("cat") ?? "") || undefined);
}

export async function toggleProduct(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.from("products").update({ active: formData.get("active") === "1" }).eq("id", String(formData.get("id") ?? ""));
  revalidatePath("/app/mahsulotlar");
  back(error ? "Saqlanmadi." : "Saqlandi.", String(formData.get("cat") ?? "") || undefined);
}
