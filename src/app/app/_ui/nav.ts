// Menu of Silver Rain OS. A section the role may not read is not shown at all.
export type NavItem = { href: string; label: string; module: string };

export const NAV: NavItem[] = [
  { href: "/app", label: "Bosh sahifa", module: "dashboard" },
  { href: "/app/bronlar", label: "Bronlar", module: "bookings" },
  { href: "/app/lidlar", label: "Lidlar", module: "leads" },
  { href: "/app/kassa", label: "Kassa", module: "cash" },
  { href: "/app/xodimlar", label: "Xodimlar", module: "staff" },
  { href: "/app/sozlamalar", label: "Sozlamalar", module: "settings" },
];
