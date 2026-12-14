"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentBranchId, getMe, osDb } from "@/lib/os/session";
import { osError } from "@/lib/os/errors";

type Err = { message?: string; code?: string } | null;
const missingFn = (e: Err) => !!e && (e.code === "PGRST202" || e.code === "42883" || /Could not find the function/i.test(e.message ?? ""));
const NEEDS_09 = "Bu amal baza yangilanishi (09) qo'llangandan keyin ishlaydi.";

/** Back to the page the form was on (only inside /app/lidlar), with a message. */
function back(formData: FormData, msg: string, extra: Record<string, string> = {}): never {
  const ret = String(formData.get("ret") ?? "");
  const url = new URL(ret.startsWith("/app/lidlar") ? ret : "/app/lidlar", "http://x");
  for (const [k, v] of Object.entries(extra)) if (v) url.searchParams.set(k, v); else url.searchParams.delete(k);
  url.searchParams.set("m", msg);
  redirect(`${url.pathname}?${url.searchParams}`);
}
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
/** "2026-12-15T10:00" typed in Tashkent → ISO time. */
const tashkent = (v: string) => (v ? new Date(`${v.length === 16 ? `${v}:00` : v}+05:00`).toISOString() : null);
const done = (f: FormData, error: Err, ok: string): never => {
  revalidatePath("/app/lidlar");
  back(f, error ? (missingFn(error) ? NEEDS_09 : osError(error)) : ok);
};

export async function addLead(formData: FormData) {
  const me = await getMe();
  const db = await osDb();
  if (!me || !db) redirect("/app/login");
  const branch = s(formData, "branch") || (await currentBranchId(me));
  const args: Record<string, unknown> = {
    p_name: s(formData, "name"), p_phone: s(formData, "phone"), p_source: s(formData, "source") || "call",
    p_message: s(formData, "message") || null, p_branch_id: branch || null,
  };
  const channel = s(formData, "channel");
  let { data, error } = await db.rpc("os_add_lead", channel ? { ...args, p_channel: channel } : args);
  if (missingFn(error) && channel) ({ data, error } = await db.rpc("os_add_lead", args));
  revalidatePath("/app/lidlar");
  if (error || !data) back(formData, osError(error));
  back(formData, "Lid saqlandi. Shu raqamdan ochiq lid bo'lsa, xabar unga qo'shildi.", { yangi: "", l: String(data) });
}

export async function setLeadStatus(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_set_lead_status", {
    p_id: s(formData, "id"), p_status: s(formData, "status"), p_note: s(formData, "note") || null,
  });
  revalidatePath("/app/lidlar");
  back(formData, error ? osError(error) : "Saqlandi.");
}

export async function updateLead(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_update_lead", {
    p_id: s(formData, "id"), p_name: s(formData, "name"), p_phone: s(formData, "phone") || null,
    p_branch_id: s(formData, "branch") || null, p_message: s(formData, "message") || null, p_channel: s(formData, "channel") || null,
  });
  done(formData, error, "Lid saqlandi.");
}

export async function assignLead(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_assign_lead", { p_id: s(formData, "id"), p_staff_id: s(formData, "staff") || null });
  done(formData, error, "Mas'ul saqlandi.");
}

export async function setFollowup(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const clear = formData.get("clear") === "1";
  const preset = s(formData, "preset");
  let at = clear ? null : tashkent(s(formData, "at"));
  if (!clear && preset) {
    const now = Date.now();
    if (preset === "1h") at = new Date(now + 3600_000).toISOString();
    else if (preset === "3h") at = new Date(now + 3 * 3600_000).toISOString();
    else {
      const days = preset === "3d" ? 3 : 1;
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date(now + days * 86400_000));
      at = new Date(`${day}T10:00:00+05:00`).toISOString();
    }
  }
  if (!clear && !at) back(formData, "Vaqtni tanlang.");
  const { error } = await db.rpc("os_set_lead_followup", { p_id: s(formData, "id"), p_at: at, p_what: s(formData, "what") || null });
  done(formData, error, clear ? "Keyingi qadam olib tashlandi." : "Keyingi qadam saqlandi.");
}

export async function addLeadNote(formData: FormData) {
  const db = await osDb();
  if (!db) redirect("/app/login");
  const { error } = await db.rpc("os_add_lead_note", { p_id: s(formData, "id"), p_body: s(formData, "body") });
  done(formData, error, "Izoh qo'shildi.");
}

export async function logCall(formData: FormData) {
  const me = await getMe();
  const db = await osDb();
  if (!me || !db) redirect("/app/login");
  const min = Number(s(formData, "min")) || 0, sec = Number(s(formData, "sec")) || 0;
  const { error } = await db.rpc("os_log_call", {
    p_phone: s(formData, "phone") || null, p_direction: s(formData, "direction") || "out",
    p_result: s(formData, "result") || "answered", p_duration_sec: Math.max(0, Math.round(min * 60 + sec)),
    p_note: s(formData, "note") || null, p_lead_id: s(formData, "lead") || null,
    p_next_at: tashkent(s(formData, "next")), p_branch_id: s(formData, "branch") || (await currentBranchId(me)) || null,
  });
  done(formData, error, "Qo'ng'iroq yozildi.");
}
