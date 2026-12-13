import type { Metadata } from "next";
import { can, currentBranchId, getMe } from "@/lib/os/session";
import { NAV } from "../_ui/nav";
import { NavLink } from "../_ui/NavLink";
import { pickBranch, signOut } from "../actions";
import { SubmitButton } from "../_ui/kit";

export const metadata: Metadata = {
  title: { default: "Silver Rain OS", template: "%s — Silver Rain OS" },
  robots: { index: false, follow: false },
};

// Staff data changes every minute: never cache these pages.
export const dynamic = "force-dynamic";

const ROLE_LABEL: Record<string, string> = {
  owner: "Ega", manager: "Menejer", admin: "Administrator", operator: "Operator",
  specialist: "Mutaxassis", accountant: "Buxgalter", hr: "HR", storekeeper: "Omborchi",
};

export default async function OsLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();

  if (!me) {
    return (
      <main className="os-theme flex min-h-screen w-full items-center justify-center bg-sr-bg px-4">
        <div className="max-w-sm rounded-2xl border border-sr-border bg-white p-8 text-center">
          <h1 className="text-xl font-light">Bu hisobga OS ruxsati berilmagan</h1>
          <p className="mt-2 text-sm text-sr-muted">Ega yoki menejerdan sizni xodimlar ro&apos;yxatiga qo&apos;shishini so&apos;rang.</p>
          <form action={signOut} className="mt-6"><SubmitButton variant="ghost">Chiqish</SubmitButton></form>
        </div>
      </main>
    );
  }

  const branchId = await currentBranchId(me);
  const items = NAV.filter((n) => can(me, n.module, "read"));
  const roles = [...new Set(me.roles.map((r) => ROLE_LABEL[r.role] ?? r.role))].join(", ");

  const menu = (
    <nav className="flex flex-col gap-1">
      {items.map((n) => <NavLink key={n.href} href={n.href}>{n.label}</NavLink>)}
    </nav>
  );

  return (
    <div className="os-theme flex min-h-screen w-full bg-sr-bg text-sr-text">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sr-border bg-white p-4 md:flex">
        <div className="mb-6 px-3">
          <div className="text-[10px] uppercase tracking-[0.25em] text-sr-muted">Silver Rain</div>
          <div className="text-lg font-light tracking-tight">OS</div>
        </div>
        {menu}
        <div className="mt-auto border-t border-sr-border px-3 pt-4">
          <div className="text-sm">{me.full_name}</div>
          <div className="text-xs text-sr-muted">{roles}</div>
          <form action={signOut} className="mt-3"><button className="text-xs text-sr-muted underline">Chiqish</button></form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-sr-border bg-white/90 px-4 backdrop-blur md:px-8">
          <details className="relative md:hidden">
            <summary className="cursor-pointer list-none rounded-lg border border-sr-border px-3 py-1.5 text-sm">Menyu</summary>
            <div className="absolute left-0 top-11 w-56 rounded-xl border border-sr-border bg-white p-2 shadow-lg">
              {menu}
              <form action={signOut} className="mt-2 border-t border-sr-border pt-2"><button className="px-3 text-xs text-sr-muted underline">Chiqish</button></form>
            </div>
          </details>
          {me.branches.length > 1 ? (
            <form action={pickBranch} className="flex items-center gap-2">
              <select name="branch" defaultValue={branchId ?? "all"} className="h-9 rounded-lg border border-sr-border bg-white px-2 text-sm">
                <option value="all">Barcha filiallar</option>
                {me.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <button className="h-9 rounded-lg border border-sr-border px-3 text-sm hover:bg-sr-hover">Tanlash</button>
            </form>
          ) : (
            <span className="text-sm text-sr-muted">{me.branches[0]?.name ?? "Filial biriktirilmagan"}</span>
          )}
        </header>
        <main className="flex-1 px-4 py-6 md:px-8">{children}</main>
      </div>
    </div>
  );
}
