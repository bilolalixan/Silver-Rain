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
        "relative flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] transition-colors",
        active ? "bg-[#E6F0FE] font-medium text-[#0F1115]" : "text-[#2B2F36] hover:bg-[#EEEFF2]",
      )}
    >
      {active && <span className="absolute -left-3 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-[#2E7CF6]" />}
      <Icon name={icon} className={cn("size-[18px]", active ? "text-[#2E7CF6]" : "text-[#5B616B]")} />
      {label}
    </Link>
  );
}

/** Back / forward arrows and the breadcrumb at the top of the panel. */
export function TopNav({ current }: { current?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const LABELS: Record<string, string> = {
    "/app": "Bosh sahifa", "/app/bronlar": "Bronlar", "/app/lidlar": "Lidlar", "/app/kassa": "Kassa",
    "/app/xodimlar": "Xodimlar", "/app/sozlamalar": "Sozlamalar",
  };
  const title = current ?? LABELS[pathname] ?? "";
  return (
    <div className="flex items-center gap-3 text-[15px]">
      <button type="button" onClick={() => router.back()} className="rounded-md p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Orqaga">
        <ChevronLeft className="size-[18px]" />
      </button>
      <button type="button" onClick={() => router.forward()} className="rounded-md p-1 text-[#5B616B] hover:bg-[#F1F2F4]" aria-label="Oldinga">
        <ChevronRight className="size-[18px]" />
      </button>
      <span className="text-[#8A8F98]">Silver Rain OS /</span>
      <span className="text-[#0F1115]">{title}</span>
    </div>
  );
}
