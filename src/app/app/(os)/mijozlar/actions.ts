"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";

const MISSING_COL = (e: { code?: string } | null) => e?.code === "PGRST204" || e?.code === "42703";

/** Saves the client card; goes back to the page the form came from. */
export async function updateClient(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const id = String(formData.get("id") ?? "");
  const s = (k: string) => String(formData.get(k) ?? "").trim();
  const has = (k: string) => formData.has(k);

  // Fields that exist from the start.
  const base: Record<string, string | null> = {};
  if (has("notes")) base.notes = s("notes") || null;
  if (has("first") || has("last")) base.full_name = [s("first"), s("last")].filter(Boolean).join(" ");
  else if (has("full_name")) base.full_name = s("full_name");
  if (has("extra_phone")) base.extra_phone = s("extra_phone").replace(/\D/g, "") || null;
  if (has("birthday")) base.birthday = /^\d{4}-\d{2}-\d{2}$/.test(s("birthday")) ? s("birthday") : null;
  let phoneMsg = "";
  if (has("phone")) {
    const d = s("phone").replace(/\D/g, "");
    if (d.length >= 7) base.phone = d.length === 9 ? `998${d}` : d;
    else phoneMsg = " Telefon raqami noto'g'ri, eski raqam qoldi.";
  }

  // Fields of database update 07.
  const more: Record<string, string | number | boolean | null> = {};
  if (has("email")) more.email = s("email") || null;
  if (has("gender")) more.gender = ["male", "female"].includes(s("gender")) ? s("gender") : null;
  if (has("importance")) more.importance = ["a", "b", "c"].includes(s("importance")) ? s("importance") : null;
  if (has("card_number")) more.card_number = s("card_number") || null;
  if (has("discount")) more.discount = Math.min(100, Math.max(0, Number(s("discount").replace(",", ".")) || 0));
  if (has("category")) more.category = s("category") || null;
  if (has("card_form")) more.block_online = formData.get("block_online") === "on";
  const photo = s("photo");
  if (photo === "__remove") more.photo = null;
  else if (photo.startsWith("data:image/") && photo.length < 400000) more.photo = photo;

  let { error } = await db.from("clients").update({ ...base, ...more }).eq("id", id);
  let note = "";
  if (MISSING_COL(error) && Object.keys(more).length) {
    ({ error } = await db.from("clients").update(base).eq("id", id));
    note = " Email, jins, karta, chegirma va rasm baza yangilangandan keyin saqlanadi.";
  }
  revalidatePath("/app/mijozlar");
  revalidatePath("/app/bronlar");
  const ret = String(formData.get("back") ?? "");
  const target = ret.startsWith("/app/") && !ret.includes("//") ? ret : `/app/mijozlar?c=${id}`;
  const u = new URL(target, "https://os.local");
  const msg = !error ? "Mijoz ma'lumoti saqlandi." + note + phoneMsg
    : error.code === "23505" ? "Saqlanmadi: bu telefon yoki karta raqami boshqa mijozda bor."
    : error.code === "23514" ? "Saqlanmadi: chegirma 0–100 oralig'ida bo'lsin."
    : "Saqlanmadi: ruxsatingizni tekshiring.";
  u.searchParams.set("m", msg);
  redirect(`${u.pathname}?${u.searchParams}`);
}
