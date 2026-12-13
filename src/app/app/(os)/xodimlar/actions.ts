"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { can, getMe, hasRole, type OsRole } from "@/lib/os/session";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const ROLES: OsRole[] = ["owner", "manager", "admin", "operator", "specialist", "accountant", "hr", "storekeeper"];
// Roles that only the owner may hand out.
const OWNER_ONLY: OsRole[] = ["owner", "manager", "accountant"];

function back(msg: string): never {
  redirect(`/app/xodimlar?m=${encodeURIComponent(msg)}`);
}

export async function addStaff(formData: FormData) {
  const me = await getMe();
  if (!can(me, "staff", "create")) back("Xodim qo'shishga ruxsatingiz yo'q.");

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const role = String(formData.get("role") ?? "") as OsRole;
  const branch = String(formData.get("branch") ?? "");
  const branchId = branch === "all" ? null : branch;

  if (!email || !fullName || password.length < 8) back("Ism, email va kamida 8 belgili parol kerak.");
  if (!ROLES.includes(role)) back("Rol tanlanmagan.");
  if (OWNER_ONLY.includes(role) && !hasRole(me, "owner")) back("Bu rolni faqat ega bera oladi.");
  if (!branchId && role !== "owner" && !hasRole(me, "owner")) back("Barcha filiallarga ruxsatni faqat ega bera oladi.");
  if (branchId && !me!.branches.some((b) => b.id === branchId)) back("Bu filialga ruxsatingiz yo'q.");

  const admin = getSupabaseAdmin();
  const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !created.user) back(error?.message?.includes("already") ? "Bu email bilan hisob bor." : "Hisob yaratilmadi.");

  const id = created.user.id;
  const { error: e1 } = await admin.from("staff").insert({ id, full_name: fullName, phone });
  const { error: e2 } = e1 ? { error: e1 } : await admin.from("staff_roles").insert({ staff_id: id, role, branch_id: branchId });
  if (e1 || e2) {
    await admin.auth.admin.deleteUser(id);
    back("Xodim saqlanmadi, qayta urinib ko'ring.");
  }
  revalidatePath("/app/xodimlar");
  back(`${fullName} qo'shildi.`);
}

export async function setActive(formData: FormData) {
  const me = await getMe();
  if (!can(me, "staff", "update")) back("Ruxsatingiz yo'q.");
  const id = String(formData.get("id") ?? "");
  const active = formData.get("active") === "1";
  if (id === me!.id) back("O'zingizni o'chira olmaysiz.");

  const admin = getSupabaseAdmin();
  // Only the owner may switch off an owner, manager or accountant.
  const { data: roles } = await admin.from("staff_roles").select("role").eq("staff_id", id);
  if ((roles ?? []).some((r) => OWNER_ONLY.includes(r.role as OsRole)) && !hasRole(me, "owner")) back("Buni faqat ega qila oladi.");

  await admin.from("staff").update({ active }).eq("id", id);
  revalidatePath("/app/xodimlar");
  back(active ? "Xodim qayta yoqildi." : "Xodim o'chirildi, endi tizimga kira olmaydi.");
}
