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
