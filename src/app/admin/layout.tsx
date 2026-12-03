"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, CalendarCheck, Sparkles, BookOpen,
  Package, LogOut, Image, Users, Star, FileText, GalleryHorizontal, MapPin, MessageSquare
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/bookings", label: "Bronlar", icon: CalendarCheck },
  { href: "/admin/feedback", label: "Fikrlar", icon: MessageSquare },
  { href: "/admin/hero", label: "Hero Slider", icon: Image },
  { href: "/admin/content", label: "Kontent", icon: FileText },
  { href: "/admin/services", label: "Xizmatlar", icon: Sparkles },
  { href: "/admin/blog", label: "Blog", icon: BookOpen },
  { href: "/admin/packages", label: "Paketlar", icon: Package },
  { href: "/admin/team", label: "Jamoa", icon: Users },
  { href: "/admin/reviews", label: "Sharhlar", icon: Star },
  { href: "/admin/gallery", label: "Galereya", icon: GalleryHorizontal },
  { href: "/admin/branches", label: "Filiallar", icon: MapPin },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin/login") return <>{children}</>;

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  }

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-56 border-r bg-card flex flex-col flex-shrink-0">
        <div className="px-6 py-5">
          <p className="text-sm font-semibold tracking-tight">Silver Rain</p>
          <p className="text-xs text-muted-foreground">Admin Panel</p>
        </div>

        <Separator />

        <nav className="flex-1 p-2 space-y-0.5 mt-2 overflow-y-auto">
          {navItems.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={active ? "secondary" : "ghost"}
                  className={cn("w-full justify-start gap-2 h-9", !active && "text-muted-foreground")}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </nav>

        <Separator />

        <div className="p-2 mb-2">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2 h-9 text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Chiqish
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
