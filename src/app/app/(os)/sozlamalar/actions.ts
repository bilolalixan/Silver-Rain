"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";

function back(msg: string): never {
  redirect(`/app/sozlamalar?m=${encodeURIComponent(msg)}`);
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
