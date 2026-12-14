"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";
import { osError, parseSom } from "@/lib/os/errors";
import { som } from "../../_ui/kit";

function back(msg: string, ok = false): never {
  redirect(`/app/kassa?m=${encodeURIComponent(msg)}${ok ? "&ok=1" : ""}`);
}

async function db() {
  const d = await osDb();
  if (!d) redirect("/app/login");
  return d;
}

export async function openShift(formData: FormData) {
  const { error } = await (await db()).rpc("os_open_shift", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_opening_cash: parseSom(formData.get("opening")),
  });
  revalidatePath("/app/kassa");
  back(error ? osError(error) : "Smena ochildi.", !error);
}

export async function closeShift(formData: FormData) {
  const { data, error } = await (await db()).rpc("os_close_shift", {
    p_shift_id: String(formData.get("shift") ?? ""),
    p_counted_cash: parseSom(formData.get("counted")),
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/kassa");
  if (error) back(osError(error));
  const r = data as { expected: number; counted: number; difference: number };
  back(r.difference === 0 ? "Smena yopildi, kassa to'g'ri." : `Smena yopildi. Farq: ${som(r.difference)}.`, r.difference === 0);
}

export async function takePayment(formData: FormData) {
  const { error } = await (await db()).rpc("os_take_payment", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_amount: parseSom(formData.get("amount")),
    p_method: String(formData.get("method") ?? "cash"),
    p_booking_id: String(formData.get("booking") ?? "") || null,
    p_is_refund: formData.get("refund") === "1",
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/kassa");
  revalidatePath("/app/bronlar");
  // From the booking panel: go back to the same booking on the calendar.
  const ret = String(formData.get("back") ?? "");
  if (ret.startsWith("/app/bronlar?") && !ret.includes("//")) {
    const u = new URL(ret, "https://os.local");
    u.searchParams.set("m", error ? osError(error) : "To'lov yozildi.");
    redirect(`${u.pathname}?${u.searchParams}`);
  }
  back(error ? osError(error) : "To'lov yozildi.", !error);
}

export async function addExpense(formData: FormData) {
  const { error } = await (await db()).rpc("os_add_expense", {
    p_branch_id: String(formData.get("branch") ?? ""),
    p_category_id: String(formData.get("category") ?? "") || null,
    p_amount: parseSom(formData.get("amount")),
    p_method: String(formData.get("method") ?? "cash"),
    p_note: String(formData.get("note") ?? "") || null,
  });
  revalidatePath("/app/kassa");
  back(error ? osError(error) : "Xarajat yozildi.", !error);
}
