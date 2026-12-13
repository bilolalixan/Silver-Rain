"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentBranchId, getMe, osDb } from "@/lib/os/session";
import { osError } from "@/lib/os/errors";

function back(msg: string, tab?: string): never {
  const q = new URLSearchParams({ m: msg });
  if (tab) q.set("t", tab);
  redirect(`/app/lidlar?${q}`);
}

export async function addLead(formData: FormData) {
  const me = await getMe();
  const db = await osDb();
  if (!me || !db) redirect("/app/login");
  const branch = String(formData.get("branch") ?? "") || (await currentBranchId(me));
  const { error } = await db.rpc("os_add_lead", {
    p_name: String(formData.get("name") ?? ""),
    p_phone: String(formData.get("phone") ?? ""),
    p_source: String(formData.get("source") ?? "call"),
    p_message: String(formData.get("message") ?? "") || null,
    p_branch_id: branch || null,
  });
  revalidatePath("/app/lidlar");
  back(error ? osError(error) : "Lid qo'shildi.");
}

export async function setLeadStatus(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_lead_status", {
    p_id: String(formData.get("id") ?? ""),
    p_status: String(formData.get("status") ?? ""),
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/lidlar");
  back(error ? osError(error) : "Saqlandi.", String(formData.get("tab") ?? "") || undefined);
}
