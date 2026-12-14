"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";

export function NavLink({ href, label, icon }: { href: string; label: string; icon: IconName }) {
  const pathname = usePathname();
  const active = href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      className={cn(
        "relative flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] transition-colors",
        active ? "bg-[#E6F0FE] font-medium text-[#0F1115]" : "text-[#2B2F36] hover:bg-[#EEEFF2]",
      )}
    >
      {active && <span className="absolute -left-3 top-1 bottom-1 w-[3px] rounded-r-full bg-[#2E7CF6]" />}
      <Icon name={icon} className={cn("size-4", active ? "text-[#2E7CF6]" : "text-[#5B616B]")} />
      {label}
    </Link>
  );
}

/** Back / forward arrows and the breadcrumb at the top of the panel. */
export function TopNav({ current }: { current?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const LABELS: Record<string, string> = {
    "/app": "Bosh sahifa", "/app/bronlar": "Bronlar", "/app/lidlar": "Lidlar", "/app/mijozlar": "Mijozlar", "/app/kassa": "Kassa", "/app/mahsulotlar": "Mahsulotlar", "/app/ombor": "Ombor",
    "/app/xodimlar": "Xodimlar", "/app/sozlamalar": "Sozlamalar", "/app/moliya": "Moliya",
  };
  const key = Object.keys(LABELS).filter((k) => (k === "/app" ? pathname === "/app" : pathname.startsWith(k))).sort((a, b) => b.length - a.length)[0];
  const title = current ?? (key ? LABELS[key] : "");
  return (
    <div className="flex min-w-0 items-center gap-1 text-[13px] md:gap-2">
      <button type="button" onClick={() => router.back()} className="rounded-md p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Orqaga">
        <ChevronLeft className="size-4" />
      </button>
      <button type="button" onClick={() => router.forward()} className="rounded-md p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Oldinga">
        <ChevronRight className="size-4" />
      </button>
      <span className="hidden text-[#8A8F98] sm:inline">Silver Rain OS /</span>
      <span className="truncate font-medium text-[#0F1115] sm:font-normal">{title}</span>
    </div>
  );
}
