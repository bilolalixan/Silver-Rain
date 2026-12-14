import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Bell, Check, ChevronsUpDown, LogOut, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { can, currentBranchId, getMe, hasRole, osDb, OS_SEEN_COOKIE, type OsMe } from "@/lib/os/session";
import { NAV_ADMIN, NAV_MAIN, type NavItem } from "../_ui/nav";
import { NavLink, TopNav } from "../_ui/NavLink";
import { markSeen, pickBranch, signOut } from "../actions";
import { BRANCH_BG as BRANCH_TONES, btnCls, dayTime, initials } from "../_ui/kit";
import { Flyout } from "../_ui/Flyout";
import { MobileTabs, MoreTile } from "../_ui/MobileTabs";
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

type Note = { id: string; kind: "booking" | "lead" | "followup"; title: string; who: string; at: string; href: string; unread: boolean };

function branchLetter(name: string) {
  return name.replace(/^Silver Rain\s*/i, "").trim().charAt(0).toUpperCase() || "S";
}

/** Network name at the top of the menu; opens the branch list ("All branches", each branch, add). */
function BranchSwitcher({ me, branchId, pill }: { me: OsMe; branchId: string | null; pill?: boolean }) {
  const current = me.branches.find((b) => b.id === branchId);
  const idx = current ? me.branches.indexOf(current) : -1;
  const label = current?.name ?? (me.branches.length > 1 ? "Barcha filiallar" : me.branches[0]?.name ?? "Filial yo'q");
  const row = (active: boolean) => cn("flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px]", active ? "bg-[#E6F0FE] font-medium" : "hover:bg-[#F1F2F4]");
  return (
    <div className="min-w-0 flex-1">
    <Flyout label="Filialni tanlash" matchWidth className={cn(osFont.className, "p-1")}
      triggerClassName={pill ? "flex max-w-[220px] cursor-pointer items-center gap-2 rounded-full bg-white py-1 pl-1 pr-2.5 text-left ring-1 ring-[#E6E8EC]" : "flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-[#EEEFF2]"}
      trigger={<>
        <span className={cn("grid size-7 shrink-0 place-items-center text-white", pill ? "rounded-full" : "rounded-md", current ? BRANCH_TONES[idx % BRANCH_TONES.length] : "bg-[#111318]")}>
          {current ? <span className="text-[12px] font-semibold">{branchLetter(current.name)}</span> : <Icon name="flower" className="size-4" />}
        </span>
        {pill ? (
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-[#0F1115]">{label}</span>
        ) : (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-[#0F1115]">Silver Rain OS</span>
            <span className="block truncate text-[11px] text-[#8A8F98]">{label}</span>
          </span>
        )}
        <ChevronsUpDown className="size-3.5 shrink-0 text-[#8A8F98]" />
      </>}>
        {me.branches.length > 1 && (
          <form action={pickBranch}>
            <input type="hidden" name="branch" value="all" />
            <button className={row(!branchId)}>
              <span className="grid size-5 place-items-center rounded bg-[#111318] text-white"><Icon name="building" className="size-3" /></span>
              <span className="flex-1">Barcha filiallar</span>
              {!branchId && <Check className="size-3.5 text-[#2E7CF6]" />}
            </button>
          </form>
        )}
        {me.branches.map((b, i) => (
          <form key={b.id} action={pickBranch}>
            <input type="hidden" name="branch" value={b.id} />
            <button className={row(branchId === b.id)}>
              <span className={cn("grid size-5 place-items-center rounded text-[10px] font-semibold text-white", BRANCH_TONES[i % BRANCH_TONES.length])}>{branchLetter(b.name)}</span>
              <span className="flex-1 truncate">{b.name}</span>
              {branchId === b.id && <Check className="size-3.5 text-[#2E7CF6]" />}
            </button>
          </form>
        ))}
        {hasRole(me, "owner") && (
          <>
            <div className="my-1 border-t border-[#ECEEF1]" />
            <Link href="/app/sozlamalar?t=filiallar" className={row(false)}>
              <span className="grid size-5 place-items-center rounded border border-dashed border-[#C9CDD4] text-[#5B616B]"><Plus className="size-3" /></span>
              Filial qo&apos;shish
            </Link>
          </>
        )}
    </Flyout>
    </div>
  );
}

/** Bell with new bookings from the site and unanswered leads; "read all" is kept per device. */
function Notifications({ notes, triggerCls = "relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-[#5B616B] hover:bg-[#EEEFF2]" }: { notes: Note[]; triggerCls?: string }) {
  const unread = notes.filter((n) => n.unread).length;
  const groups = [
    { title: "Yangi bronlar", items: notes.filter((n) => n.kind === "booking") },
    { title: "Javobsiz lidlar", items: notes.filter((n) => n.kind === "lead") },
    { title: "Qayta aloqa vaqti o'tgan", items: notes.filter((n) => n.kind === "followup") },
  ];
  return (
    <Flyout label="Bildirishnomalar" width={340} className={cn(osFont.className, "p-3")}
      triggerClassName={triggerCls}
      trigger={<>
        <Bell className="size-4" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-[#E5484D] px-1 text-center text-[10px] font-semibold leading-4 text-white">{unread > 99 ? "99+" : unread}</span>}
      </>}>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[14px] font-semibold">Bildirishnomalar</span>
          {unread > 0 && (
            <form action={markSeen}><button className="text-[12px] text-[#2E7CF6] hover:underline">Hammasini o&apos;qish</button></form>
          )}
        </div>
        {groups.map((g) => (
          <div key={g.title} className="mb-2 last:mb-0">
            <div className="mb-1 flex items-center gap-1.5 text-[12px] text-[#5B616B]">
              {g.title}<span className="rounded bg-[#F2F3F5] px-1 text-[11px]">{g.items.length}</span>
            </div>
            {g.items.length === 0 && <p className="px-1 py-1 text-[12px] text-[#A3A8B0]">Yo&apos;q</p>}
            <div className="flex max-h-56 flex-col gap-0.5 overflow-y-auto">
              {g.items.slice(0, 15).map((n) => (
                <Link key={n.id} href={n.href} className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 text-[12px]", n.unread ? "bg-[#F3F8FF]" : "hover:bg-[#F5F6F8]")}>
                  <Icon name={n.kind === "booking" ? "calendar" : n.kind === "followup" ? "clock" : "inbox"} className="size-3.5 shrink-0 text-[#2E7CF6]" />
                  <span className="min-w-0 flex-1 truncate"><span className="font-medium">{n.title}</span> · {n.who}</span>
                  <span className="shrink-0 text-[11px] text-[#8A8F98]">{n.at}</span>
                  {n.unread && <span className="size-1.5 shrink-0 rounded-full bg-[#F59E0B]" />}
                </Link>
              ))}
            </div>
          </div>
        ))}
    </Flyout>
  );
}

function Sidebar({ me, branchId, main, admin, notes }: { me: OsMe; branchId: string | null; main: NavItem[]; admin: NavItem[]; notes: Note[] }) {
  const roles = [...new Set(me.roles.map((r) => ROLE_LABEL[r.role] ?? r.role))].join(", ");
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1">
        <BranchSwitcher me={me} branchId={branchId} />
        <Notifications notes={notes} />
      </div>

      <div className="mt-4">
        <div className="mb-1 px-2.5 text-[11px] text-[#8A8F98]">Asosiy</div>
        <nav className="flex flex-col gap-px">{main.map((n) => <NavLink key={n.href} href={n.href} label={n.label} icon={n.icon} />)}</nav>
      </div>
      {admin.length > 0 && (
        <div className="mt-4">
          <div className="mb-1 px-2.5 text-[11px] text-[#8A8F98]">Boshqaruv</div>
          <nav className="flex flex-col gap-px">{admin.map((n) => <NavLink key={n.href} href={n.href} label={n.label} icon={n.icon} />)}</nav>
        </div>
      )}

      <div className="mt-auto flex items-center gap-2 border-t border-[#E9EAEE] px-1 pt-3">
        <span className="grid size-7 place-items-center rounded-full bg-[#DCE9FE] text-[11px] font-semibold text-[#2E7CF6]">{initials(me.full_name)}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-medium text-[#0F1115]">{me.full_name}</div>
          <div className="truncate text-[11px] text-[#8A8F98]">{roles}</div>
        </div>
        <form action={signOut}>
          <button className="rounded-md p-1.5 text-[#5B616B] hover:bg-[#EEEFF2]" aria-label="Chiqish" title="Chiqish"><LogOut className="size-3.5" /></button>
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
        <div className="max-w-sm rounded-xl border border-[#E3E5E9] bg-white p-6 text-center">
          <span className="mx-auto grid size-9 place-items-center rounded-lg bg-[#FDECEF] text-[#E5484D]"><Icon name="alert" className="size-5" /></span>
          <h1 className="mt-3 text-[16px] font-semibold text-[#0F1115]">Bu hisobga OS ruxsati berilmagan</h1>
          <p className="mt-1.5 text-[13px] text-[#5B616B]">Ega yoki menejerdan sizni xodimlar ro&apos;yxatiga qo&apos;shishini so&apos;rang.</p>
          <form action={signOut} className="mt-4"><button className={btnCls.ghost}>Chiqish</button></form>
        </div>
      </main>
    );
  }

  const branchId = await currentBranchId(me);
  // Products and warehouse get their permissions with database update 06; the owner sees them before that.
  const sees = (m: string) => can(me, m, "read") || (hasRole(me, "owner") && (m === "products" || m === "warehouse"));
  const main = NAV_MAIN.filter((n) => sees(n.module));
  const admin = NAV_ADMIN.filter((n) => sees(n.module));
  // Phone tab bar: the four sections staff open most, the rest sit under "Ko'proq".
  const PRIORITY = ["/app", "/app/bronlar", "/app/mijozlar", "/app/lidlar", "/app/kassa"];
  const tabs = PRIORITY.map((h) => main.find((n) => n.href === h)).filter((n): n is NavItem => !!n).slice(0, 4)
    .map((n) => ({ href: n.href, icon: n.icon, label: n.href === "/app" ? "Asosiy" : n.label }));
  const more = [...main, ...admin].filter((n) => !tabs.some((t) => t.href === n.href));

  // Notifications: site booking requests and leads nobody has answered yet.
  const db = (await osDb())!;
  const seen = (await cookies()).get(OS_SEEN_COOKIE)?.value ?? "1970-01-01T00:00:00Z";
  let bq = db.from("bookings").select("id, name, starts_at, created_at").eq("state", "requested").order("created_at", { ascending: false }).limit(30);
  let lq = db.from("leads").select("id, name, created_at").eq("status", "new").is("first_response_at", null).order("created_at", { ascending: false }).limit(30);
  // Follow-ups whose time has passed (database update 09; before it the query just returns nothing).
  let fq = db.from("leads").select("id, name, next_action, next_action_at").in("status", ["new", "contacted", "offered"])
    .lt("next_action_at", new Date().toISOString()).order("next_action_at", { ascending: true }).limit(30);
  if (branchId) { bq = bq.eq("branch_id", branchId); lq = lq.or(`branch_id.eq.${branchId},branch_id.is.null`); fq = fq.or(`branch_id.eq.${branchId},branch_id.is.null`); }
  const [{ data: nb }, { data: nl }, { data: nf }] = await Promise.all([
    can(me, "bookings", "read") ? bq : Promise.resolve({ data: [] }),
    can(me, "leads", "read") ? lq : Promise.resolve({ data: [] }),
    can(me, "leads", "read") ? fq : Promise.resolve({ data: [] }),
  ]);
  const day = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date(iso)) : "");
  const notes: Note[] = [
    ...((nb ?? []) as { id: string; name: string; starts_at: string | null; created_at: string }[]).map((b) => ({
      id: b.id, kind: "booking" as const, title: "Yangi bron", who: b.name, at: dayTime(b.created_at),
      href: `/app/bronlar?${new URLSearchParams({ b: b.id, ...(b.starts_at ? { d: day(b.starts_at) } : {}) })}`, unread: b.created_at > seen,
    })),
    ...((nl ?? []) as { id: string; name: string; created_at: string }[]).map((l) => ({
      id: l.id, kind: "lead" as const, title: "Yangi lid", who: l.name || "Ismsiz", at: dayTime(l.created_at),
      href: "/app/lidlar?t=unanswered", unread: l.created_at > seen,
    })),
    ...((nf ?? []) as { id: string; name: string; next_action: string | null; next_action_at: string }[]).map((l) => ({
      id: `f-${l.id}`, kind: "followup" as const, title: l.next_action || "Qayta bog'lanish", who: l.name || "Ismsiz", at: dayTime(l.next_action_at),
      href: `/app/lidlar?t=queue&l=${l.id}`, unread: l.next_action_at > seen,
    })),
  ];

  return (
    <div className={cn(osFont.className, "os-theme flex min-h-screen w-full bg-[#ECEDF1] text-[13px] text-[#0F1115] antialiased")}>
      <aside className="sticky top-0 hidden h-screen w-[228px] shrink-0 overflow-y-auto bg-[#F8F8FA] px-3 py-3 md:block">
        <Sidebar me={me} branchId={branchId} main={main} admin={admin} notes={notes} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col md:py-1.5 md:pr-1.5">
        <div className="flex min-h-full flex-1 flex-col bg-white max-md:bg-[#F4F5F8] max-md:bg-[image:linear-gradient(165deg,#E2F4EE_0%,#E5EEFC_40%,rgba(244,245,248,0)_340px)] max-md:bg-no-repeat md:rounded-xl md:border md:border-[#E3E5E9]">
          <header className="sticky top-0 z-30 flex h-[52px] items-center gap-2 px-4 pt-[env(safe-area-inset-top)] backdrop-blur-md [box-sizing:content-box] max-md:bg-[#F4F5F8]/70 md:static md:border-b md:border-[#ECEEF1] md:[box-sizing:border-box] md:h-11 md:gap-2 md:rounded-t-xl md:bg-white md:px-5 md:pt-0 md:backdrop-blur-none">
            <div className="flex min-w-0 flex-1 items-center gap-2 md:hidden">
              <BranchSwitcher me={me} branchId={branchId} pill />
              <Link href="/app/mijozlar" aria-label="Mijoz qidirish" className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-[#2B2F36] ring-1 ring-[#E6E8EC]"><Search className="size-4" /></Link>
              <Notifications notes={notes} triggerCls="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#2B2F36] ring-1 ring-[#E6E8EC]" />
            </div>
            <div className="hidden min-w-0 flex-1 md:flex"><TopNav /></div>
          </header>
          <main className="min-w-0 flex-1 px-4 pb-[calc(112px+env(safe-area-inset-bottom))] pt-2 md:px-6 md:pb-8 md:pt-4">{children}</main>
        </div>
      </div>
      <Suspense fallback={null}>
        <MobileTabs tabs={tabs} moreActive={more.map((n) => n.href)} fab={can(me, "bookings", "create") ? "/app/bronlar?yangi=1" : null}>
          <div className="grid grid-cols-3 gap-2">
            {[...main, ...admin].map((n) => <MoreTile key={n.href} href={n.href} label={n.label} icon={n.icon} />)}
          </div>
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#E9EAEE] bg-white px-3 py-2.5">
            <span className="grid size-9 place-items-center rounded-full bg-[#DCE9FE] text-[12px] font-semibold text-[#2E7CF6]">{initials(me.full_name)}</span>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-medium">{me.full_name}</div>
              <div className="truncate text-[12px] text-[#8A8F98]">{[...new Set(me.roles.map((r) => ROLE_LABEL[r.role] ?? r.role))].join(", ")}</div>
            </div>
            <form action={signOut}>
              <button className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E3E5E9] px-3 text-[13px] text-[#C2333A]"><LogOut className="size-4" /> Chiqish</button>
            </form>
          </div>
        </MobileTabs>
      </Suspense>
    </div>
  );
}
