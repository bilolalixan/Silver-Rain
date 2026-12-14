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
