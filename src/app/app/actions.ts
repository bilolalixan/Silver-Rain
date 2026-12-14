"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { clearTokens, OS_BRANCH_COOKIE, OS_SEEN_COOKIE, cookieOptions } from "@/lib/os/session";

export async function signOut() {
  await clearTokens();
  redirect("/app/login");
}

export async function pickBranch(formData: FormData) {
  const id = String(formData.get("branch") ?? "");
  const jar = await cookies();
  if (id && id !== "all") jar.set(OS_BRANCH_COOKIE, id, cookieOptions(60 * 60 * 24 * 365));
  else jar.delete(OS_BRANCH_COOKIE);
  revalidatePath("/app", "layout");
}

/** "Hammasini o'qish": everything that came before now counts as read on this device. */
export async function markSeen() {
  const jar = await cookies();
  jar.set(OS_SEEN_COOKIE, new Date().toISOString(), cookieOptions(60 * 60 * 24 * 365));
  revalidatePath("/app", "layout");
}
