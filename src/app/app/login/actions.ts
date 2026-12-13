"use server";

import { redirect } from "next/navigation";
import { requestTokens, saveTokens } from "@/lib/os/session";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) redirect("/app/login?e=empty");

  const tokens = await requestTokens("password", { email, password });
  if (!tokens) redirect("/app/login?e=wrong");

  await saveTokens(tokens);
  redirect("/app");
}
