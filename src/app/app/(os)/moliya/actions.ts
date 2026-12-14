"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { osDb } from "@/lib/os/session";
import { osError, parseSom } from "@/lib/os/errors";

type Err = { message?: string; code?: string } | null;
const missing = (e: Err) => !!e && ["PGRST202", "42883", "PGRST205", "42P01"].includes(e.code ?? "");
const NEEDS_10 = "Bu amal baza yangilanishi (10) qo'llangandan keyin ishlaydi.";
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

function back(f: FormData, msg: string): never {
  const ret = s(f, "ret");
  const url = new URL(ret.startsWith("/app/moliya") ? ret : "/app/moliya", "http://x");
  url.searchParams.set("m", msg);
  redirect(`${url.pathname}?${url.searchParams}`);
}
async function db() {
  const d = await osDb();
  if (!d) redirect("/app/login");
  return d;
}
const done = (f: FormData, error: Err, ok: string): never => {
  revalidatePath("/app/moliya");
  revalidatePath("/app/kassa");
  back(f, error ? (missing(error) ? NEEDS_10 : osError(error)) : ok);
};

export async function addExpense(f: FormData) {
  const d = await db();
  const base = {
    p_branch_id: s(f, "branch"), p_category_id: s(f, "category") || null, p_amount: parseSom(f.get("amount")),
    p_method: s(f, "method") || "cash", p_note: s(f, "note") || null, p_spent_on: s(f, "spent_on") || null,
  };
  const receipt = s(f, "receipt"), supplier = s(f, "supplier");
  let { error } = await d.rpc("os_add_expense2", { ...base, p_receipt: receipt || null, p_supplier_id: supplier || null });
  // Before update 10: the plain expense still saves, without the receipt and supplier.
  if (missing(error) && !receipt && !supplier) ({ error } = await d.rpc("os_add_expense", base));
  done(f, error, "Xarajat yozildi.");
}

export async function deleteExpense(f: FormData) {
  const { error } = await (await db()).rpc("os_delete_expense", { p_id: s(f, "id"), p_reason: s(f, "reason") });
  done(f, error, "Xarajat o'chirildi, sababi jurnalda saqlandi.");
}

export async function saveSupplier(f: FormData) {
  const { error } = await (await db()).rpc("os_save_supplier", {
    p_id: s(f, "id") || null, p_name: s(f, "name"), p_phone: s(f, "phone") || null, p_note: s(f, "note") || null, p_active: f.get("active") !== "0",
  });
  done(f, error, "Yetkazib beruvchi saqlandi.");
}

export async function addBill(f: FormData) {
  const { error } = await (await db()).rpc("os_add_supplier_bill", {
    p_supplier_id: s(f, "supplier"), p_branch_id: s(f, "branch"), p_amount: parseSom(f.get("amount")),
    p_category_id: s(f, "category") || null, p_issued_on: s(f, "issued_on") || null, p_due_on: s(f, "due_on") || null, p_note: s(f, "note") || null,
  });
  done(f, error, "Qarz yozildi.");
}

export async function payBill(f: FormData) {
  const { error } = await (await db()).rpc("os_pay_supplier_bill", {
    p_bill_id: s(f, "bill"), p_amount: parseSom(f.get("amount")), p_method: s(f, "method") || "transfer", p_note: s(f, "note") || null,
  });
  done(f, error, "To'lov yozildi va xarajatga qo'shildi.");
}

export async function saveRecurring(f: FormData) {
  const { error } = await (await db()).rpc("os_save_recurring_expense", {
    p_id: s(f, "id") || null, p_branch_id: s(f, "branch"), p_title: s(f, "title"), p_amount: parseSom(f.get("amount")),
    p_category_id: s(f, "category") || null, p_method: s(f, "method") || "transfer", p_day: Number(s(f, "day")) || 1,
    p_active: f.get("active") === "on", p_supplier_id: s(f, "supplier") || null,
  });
  done(f, error, "Har oylik xarajat saqlandi.");
}

export async function postRecurring(f: FormData) {
  const { data, error } = await (await db()).rpc("os_post_recurring_expenses", { p_branch_id: s(f, "branch") || null });
  done(f, error, `Bu oy uchun ${Number(data ?? 0)} ta xarajat yozildi. Naqd xarajatlar faqat smena ochiq bo'lsa yoziladi.`);
}

/** A client pays off what they owe on a past booking. */
export async function payClientDebt(f: FormData) {
  const { error } = await (await db()).rpc("os_take_payment", {
    p_branch_id: s(f, "branch"), p_amount: parseSom(f.get("amount")), p_method: s(f, "method") || "cash",
    p_booking_id: s(f, "booking"), p_is_refund: false, p_note: s(f, "note") || "Qarz to'lovi",
  });
  done(f, error, "To'lov yozildi.");
}
