"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";

/** Saves a client's name and note; goes back to the page the form came from. */
export async function updateClient(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const id = String(formData.get("id") ?? "");
  const patch: Record<string, string | null> = {};
  if (formData.has("notes")) patch.notes = String(formData.get("notes") ?? "").trim() || null;
  if (formData.has("full_name")) patch.full_name = String(formData.get("full_name") ?? "").trim() || null;
  const { error } = await db.from("clients").update(patch).eq("id", id);
  revalidatePath("/app/mijozlar");
  revalidatePath("/app/bronlar");
  const ret = String(formData.get("back") ?? "");
  const target = ret.startsWith("/app/") && !ret.includes("//") ? ret : `/app/mijozlar/${id}`;
  const u = new URL(target, "https://os.local");
  u.searchParams.set("m", error ? "Saqlanmadi: ruxsatingizni tekshiring." : "Mijoz ma'lumoti saqlandi.");
  redirect(`${u.pathname}?${u.searchParams}`);
}
