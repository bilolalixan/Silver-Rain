"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid, CalendarCheck, MessageSquareText, Images, Type, Sparkles, Package,
  Newspaper, Users, Star, GalleryHorizontalEnd, MapPin, LogOut, ExternalLink, Menu, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminDb } from "@/lib/adminDb";
import { FeedbackProvider } from "./_ui/kit";

type NavItem = { href: string; label: string; icon: typeof LayoutGrid; exact?: boolean; badge?: "bookings" };

const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Asosiy",
    items: [
      { href: "/admin", label: "Bosh panel", icon: LayoutGrid, exact: true },
      { href: "/admin/bookings", label: "Bronlar", icon: CalendarCheck, badge: "bookings" },
      { href: "/admin/feedback", label: "Mijozlar fikri", icon: MessageSquareText },
    ],
  },
  {
    title: "Sayt kontenti",
    items: [
      { href: "/admin/hero", label: "Bosh slayder", icon: Images },
      { href: "/admin/content", label: "Matnlar va SEO", icon: Type },
      { href: "/admin/services", label: "Xizmatlar", icon: Sparkles },
      { href: "/admin/packages", label: "Paketlar", icon: Package },
      { href: "/admin/blog", label: "Blog", icon: Newspaper },
    ],
  },
  {
    title: "Kompaniya",
    items: [
      { href: "/admin/branches", label: "Filiallar", icon: MapPin },
      { href: "/admin/team", label: "Jamoa", icon: Users },
      { href: "/admin/reviews", label: "Sharhlar", icon: Star },
      { href: "/admin/gallery", label: "Galereya", icon: GalleryHorizontalEnd },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // The mobile menu stays open only on the page where it was opened, so navigating closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const mobileOpen = menuPath === pathname;
  const setMobileOpen = (open: boolean) => setMenuPath(open ? pathname : null);
  const [newBookings, setNewBookings] = useState<number | null>(null);

  const isLogin = pathname === "/admin/login";

  // Keep the "new bookings" counter fresh while the panel is open.
  useEffect(() => {
    if (isLogin) return;
    let alive = true;
    const load = async () => {
      const { count } = await adminDb.from("bookings").select("id", { count: "exact", head: true }).eq("status", "new");
      if (alive) setNewBookings(count ?? 0);
    };
    load();
    const t = setInterval(load, 60_000);
    window.addEventListener("admin:bookings-changed", load);
    return () => {
      alive = false;
      clearInterval(t);
      window.removeEventListener("admin:bookings-changed", load);
    };
  }, [isLogin, pathname]);

  if (isLogin) return <FeedbackProvider>{children}</FeedbackProvider>;

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-3 px-3 pt-1 pb-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#430000] text-[15px] font-semibold text-white">SR</span>
        <span className="leading-tight">
          <span className="block text-[15px] font-semibold text-neutral-900">Silver Rain</span>
          <span className="block text-xs text-neutral-400">Boshqaruv paneli</span>
        </span>
      </Link>

      <nav className="flex-1 space-y-6 overflow-y-auto pr-1">
        {NAV.map((group) => (
          <div key={group.title}>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-400">{group.title}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                const badge = item.badge === "bookings" && newBookings ? newBookings : null;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex h-10 items-center gap-3 rounded-2xl px-3 text-sm font-medium transition-colors",
                      active ? "bg-neutral-900 text-white shadow-[0_6px_16px_-8px_rgba(0,0,0,0.5)]" : "text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-900",
                    )}
                  >
                    <item.icon className={cn("h-[18px] w-[18px]", active ? "text-white" : "text-neutral-400 group-hover:text-neutral-700")} />
                    <span className="flex-1">{item.label}</span>
                    {badge !== null && (
                      <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[11px] font-semibold leading-5", active ? "bg-white text-neutral-900" : "bg-[#430000] text-white")}>
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="space-y-0.5 border-t border-black/[0.05] pt-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex h-10 items-center gap-3 rounded-2xl px-3 text-sm font-medium text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-900"
        >
          <ExternalLink className="h-[18px] w-[18px] text-neutral-400" /> Saytni ochish
        </a>
        <button
          type="button"
          onClick={logout}
          className="flex h-10 w-full items-center gap-3 rounded-2xl px-3 text-sm font-medium text-neutral-600 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-[18px] w-[18px]" /> Chiqish
        </button>
      </div>
    </div>
  );

  return (
    <FeedbackProvider>
      <div className="min-h-screen bg-[#F1F1EE] bg-[radial-gradient(1200px_600px_at_100%_-10%,#E9EEF3_0%,transparent_60%),radial-gradient(900px_500px_at_-10%_110%,#F3ECE6_0%,transparent_55%)] text-neutral-900 antialiased">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-3 left-3 z-30 hidden w-[248px] rounded-[28px] border border-black/[0.04] bg-white/80 p-4 shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] backdrop-blur-xl lg:block">
          {sidebar}
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-black/[0.04] bg-white/80 px-4 py-3 backdrop-blur-xl lg:hidden">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#430000] text-sm font-semibold text-white">SR</span>
            <span className="text-[15px] font-semibold">Silver Rain</span>
          </Link>
          <button
            type="button"
            aria-label="Menyu"
            onClick={() => setMobileOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white"
          >
            <Menu className="h-5 w-5" />
            {!!newBookings && <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-[#430000] ring-2 ring-white" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-neutral-900/25 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
            <div className="absolute inset-y-2 left-2 w-[280px] rounded-[28px] bg-white p-4 shadow-2xl animate-in slide-in-from-left-8 duration-200">
              <button
                type="button"
                aria-label="Yopish"
                onClick={() => setMobileOpen(false)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08]"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebar}
            </div>
          </div>
        )}

        <main className="px-4 py-6 sm:px-6 lg:ml-[264px] lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </FeedbackProvider>
  );
}
