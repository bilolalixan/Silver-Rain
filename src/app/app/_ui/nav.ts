import type { IconName } from "./icons";

// Menu of Silver Rain OS. A section the role may not read is not shown at all.
export type NavItem = { href: string; label: string; module: string; icon: IconName };

export const NAV_MAIN: NavItem[] = [
  { href: "/app", label: "Bosh sahifa", module: "dashboard", icon: "home" },
  { href: "/app/bronlar", label: "Bronlar", module: "bookings", icon: "calendar" },
  { href: "/app/lidlar", label: "Lidlar", module: "leads", icon: "inbox" },
  { href: "/app/mijozlar", label: "Mijozlar", module: "clients", icon: "users" },
  { href: "/app/kassa", label: "Kassa", module: "cash", icon: "wallet" },
  { href: "/app/moliya", label: "Moliya", module: "finance", icon: "coins" },
  { href: "/app/mahsulotlar", label: "Mahsulotlar", module: "products", icon: "tag" },
  { href: "/app/ombor", label: "Ombor", module: "warehouse", icon: "receipt" },
];

export const NAV_ADMIN: NavItem[] = [
  { href: "/app/xodimlar", label: "Xodimlar", module: "staff", icon: "user" },
  { href: "/app/sozlamalar", label: "Sozlamalar", module: "settings", icon: "settings" },
];
