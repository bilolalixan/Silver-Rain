"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";
import { osError, parseSom } from "@/lib/os/errors";

function back(msg: string, tab?: string): never {
  redirect(`/app/ombor?m=${encodeURIComponent(msg)}${tab ? `&t=${tab}` : ""}`);
}

/** Incoming stock, a sale over the counter or a write-off. */
export async function stockMove(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const kind = String(formData.get("kind") ?? "incoming");
  const cost = parseSom(formData.get("cost"));
  const { error } = await db.rpc("os_stock_move", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_product_id: String(formData.get("product") ?? ""),
    p_qty: Number(formData.get("qty") ?? 0),
    p_kind: kind,
    p_note: String(formData.get("note") ?? "") || null,
    p_unit_cost: cost || null,
  });
  revalidatePath("/app/ombor");
  back(error ? osError(error) : kind === "incoming" ? "Kirim yozildi." : kind === "sale" ? "Sotuv yozildi." : "Hisobdan chiqarildi.");
}

/** Inventory: the counted amount becomes the stock. */
export async function countStock(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { data, error } = await db.rpc("os_inventory", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_product_id: String(formData.get("product") ?? ""),
    p_counted: Number(formData.get("counted") ?? -1),
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/ombor");
  const d = Number(data ?? 0);
  back(error ? osError(error) : d === 0 ? "Farq yo'q." : `Saqlandi, farq ${d > 0 ? "+" : ""}${d}.`, "inventar");
}
