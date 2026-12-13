import type { Metadata } from "next";
import { ChevronsUpDown, LogOut, Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { can, currentBranchId, getMe, type OsMe } from "@/lib/os/session";
import { NAV_ADMIN, NAV_MAIN, type NavItem } from "../_ui/nav";
import { NavLink, TopNav } from "../_ui/NavLink";
import { pickBranch, signOut } from "../actions";
import { btnCls, initials } from "../_ui/kit";
import { Icon } from "../_ui/icons";
import { osFont } from "../_ui/font";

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

// Each branch gets its own colour in the menu, like the coloured spaces in the reference.
const BRANCH_TONES = ["bg-[#2E7CF6]", "bg-[#E5484D]", "bg-[#16A34A]", "bg-[#F59E0B]", "bg-[#7C5CFC]"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <div className="mb-2 px-3 text-[13px] text-[#8A8F98]">{title}</div>
      <nav className="flex flex-col gap-0.5">{children}</nav>
    </div>
  );
}

function Sidebar({ me, branchId, main, admin }: { me: OsMe; branchId: string | null; main: NavItem[]; admin: NavItem[] }) {
  const roles = [...new Set(me.roles.map((r) => ROLE_LABEL[r.role] ?? r.role))].join(", ");
  const current = me.branches.find((b) => b.id === branchId);
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
        <span className="grid size-9 place-items-center rounded-[10px] bg-[#111318] text-white">
          <Icon name="flower" className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold text-[#0F1115]">Silver Rain OS</div>
          <div className="truncate text-[13px] text-[#8A8F98]">{current?.name ?? (me.branches.length > 1 ? "Barcha filiallar" : me.branches[0]?.name ?? "Filial yo'q")}</div>
        </div>
        <ChevronsUpDown className="size-4 text-[#8A8F98]" />
      </div>

      <Section title="Asosiy">
        {main.map((n) => <NavLink key={n.href} href={n.href} label={n.label} icon={n.icon} />)}
      </Section>

      {me.branches.length > 1 && (
        <Section title="Filiallar">
          <form action={pickBranch}>
            <input type="hidden" name="branch" value="all" />
            <button className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] transition-colors",
              !branchId ? "bg-[#E6F0FE] font-medium text-[#0F1115]" : "text-[#2B2F36] hover:bg-[#EEEFF2]")}>
              <span className="grid size-[18px] place-items-center rounded-[5px] bg-[#111318] text-white"><Icon name="building" className="size-3" /></span>
              Barcha filiallar
            </button>
          </form>
          {me.branches.map((b, i) => (
            <form key={b.id} action={pickBranch}>
              <input type="hidden" name="branch" value={b.id} />
              <button className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] transition-colors",
                branchId === b.id ? "bg-[#E6F0FE] font-medium text-[#0F1115]" : "text-[#2B2F36] hover:bg-[#EEEFF2]")}>
                <span className={cn("grid size-[18px] place-items-center rounded-[5px] text-[11px] font-semibold text-white", BRANCH_TONES[i % BRANCH_TONES.length])}>
                  {b.name.replace(/^Silver Rain\s*/i, "").trim().charAt(0).toUpperCase() || "S"}
                </span>
                <span className="truncate">{b.name}</span>
              </button>
            </form>
          ))}
        </Section>
      )}

      {admin.length > 0 && (
        <Section title="Boshqaruv">
          {admin.map((n) => <NavLink key={n.href} href={n.href} label={n.label} icon={n.icon} />)}
        </Section>
      )}

      <div className="mt-auto flex items-center gap-3 border-t border-[#E9EAEE] px-2 pt-4">
        <span className="grid size-9 place-items-center rounded-full bg-[#DCE9FE] text-[13px] font-semibold text-[#2E7CF6]">{initials(me.full_name)}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14px] font-medium text-[#0F1115]">{me.full_name}</div>
          <div className="truncate text-[12px] text-[#8A8F98]">{roles}</div>
        </div>
        <form action={signOut}>
          <button className="rounded-lg p-2 text-[#5B616B] hover:bg-[#EEEFF2]" aria-label="Chiqish" title="Chiqish"><LogOut className="size-4" /></button>
        </form>
      </div>
    </div>
  );
}

export default async function OsLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();

  if (!me) {
    return (
      <main className={cn(osFont.className, "os-theme flex min-h-screen w-full items-center justify-center bg-[#ECEDF1] px-4")}>
        <div className="max-w-sm rounded-2xl border border-[#E3E5E9] bg-white p-8 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-xl bg-[#FDECEF] text-[#E5484D]"><Icon name="alert" className="size-6" /></span>
          <h1 className="mt-4 text-xl font-semibold text-[#0F1115]">Bu hisobga OS ruxsati berilmagan</h1>
          <p className="mt-2 text-[14px] text-[#5B616B]">Ega yoki menejerdan sizni xodimlar ro&apos;yxatiga qo&apos;shishini so&apos;rang.</p>
          <form action={signOut} className="mt-6"><button className={btnCls.ghost}>Chiqish</button></form>
        </div>
      </main>
    );
  }

  const branchId = await currentBranchId(me);
  const main = NAV_MAIN.filter((n) => can(me, n.module, "read"));
  const admin = NAV_ADMIN.filter((n) => can(me, n.module, "read"));

  return (
    <div className={cn(osFont.className, "os-theme flex min-h-screen w-full bg-[#ECEDF1] text-[#0F1115] antialiased")}>
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 overflow-y-auto bg-[#F8F8FA] px-4 py-5 md:block">
        <Sidebar me={me} branchId={branchId} main={main} admin={admin} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col p-0 md:py-2 md:pr-2">
        <div className="flex min-h-full flex-1 flex-col bg-white md:rounded-2xl md:border md:border-[#E3E5E9]">
          <header className="flex h-14 items-center gap-3 border-b border-[#ECEEF1] px-4 md:px-6">
            <details className="relative md:hidden">
              <summary className="cursor-pointer list-none rounded-lg border border-[#E3E5E9] p-2 [&::-webkit-details-marker]:hidden" aria-label="Menyu">
                <Menu className="size-4" />
              </summary>
              <div className="absolute left-0 top-11 z-30 h-[80vh] w-72 overflow-y-auto rounded-2xl border border-[#E3E5E9] bg-[#F8F8FA] p-4 shadow-[0_12px_32px_rgba(16,24,40,0.14)]">
                <Sidebar me={me} branchId={branchId} main={main} admin={admin} />
              </div>
            </details>
            <TopNav />
          </header>
          <main className="flex-1 px-5 pb-10 pt-7 md:px-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
