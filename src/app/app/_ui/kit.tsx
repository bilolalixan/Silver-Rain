// Building blocks of Silver Rain OS screens (server-friendly, Tailwind only).
// Look: light grey page, white rounded panels, 1px soft borders, a blue accent,
// tinted status groups (blue / amber / pink / green / grey).
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./icons";

export type Tone = "blue" | "amber" | "pink" | "green" | "gray" | "violet";

export const TONE: Record<Tone, { bar: string; text: string; badge: string; tile: string; soft: string }> = {
  blue:   { bar: "bg-[#EAF2FE]", text: "text-[#2E7CF6]", badge: "bg-[#DCE9FE] text-[#2E7CF6]", tile: "bg-[#2E7CF6] text-white", soft: "bg-[#F3F8FF]" },
  amber:  { bar: "bg-[#FFF5E6]", text: "text-[#F59E0B]", badge: "bg-[#FFEBC9] text-[#D97706]", tile: "bg-[#F59E0B] text-white", soft: "bg-[#FFFBF3]" },
  pink:   { bar: "bg-[#FDECEF]", text: "text-[#E5484D]", badge: "bg-[#FBD9DF] text-[#E5484D]", tile: "bg-[#E5484D] text-white", soft: "bg-[#FFF6F7]" },
  green:  { bar: "bg-[#E9F8EF]", text: "text-[#16A34A]", badge: "bg-[#D3F1DE] text-[#15803D]", tile: "bg-[#16A34A] text-white", soft: "bg-[#F4FBF7]" },
  gray:   { bar: "bg-[#F2F3F5]", text: "text-[#6B7280]", badge: "bg-[#E6E8EC] text-[#4B5563]", tile: "bg-[#111318] text-white", soft: "bg-[#FAFAFB]" },
  violet: { bar: "bg-[#F1EEFE]", text: "text-[#7C5CFC]", badge: "bg-[#E4DDFE] text-[#6D4AE8]", tile: "bg-[#7C5CFC] text-white", soft: "bg-[#F8F6FF]" },
};

export type Tab = { href: string; label: string; icon: IconName; active?: boolean };

/** Title with a coloured icon tile, a muted line under it, optional tabs and actions. */
export function PageHeader({
  title, sub, icon = "sparkle", tone = "blue", tabs, children,
}: { title: string; sub?: string; icon?: IconName; tone?: Tone; tabs?: Tab[]; children?: React.ReactNode }) {
  return (
    <div className="-mx-5 mb-6 border-b border-[#ECEEF1] px-5 md:-mx-8 md:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className={cn("grid size-9 place-items-center rounded-[10px]", TONE[tone].tile)}>
              <Icon name={icon} className="size-5" />
            </span>
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#0F1115]">{title}</h1>
          </div>
          {sub && <p className="mt-2 text-[15px] text-[#5B616B]">{sub}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {tabs && tabs.length > 0 ? (
        <nav className="mt-5 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href}
              className={cn("relative mb-[-1px] flex items-center gap-2 whitespace-nowrap px-1 pb-3 pt-1 text-[15px]",
                t.active ? "text-[#0F1115]" : "text-[#5B616B] hover:text-[#0F1115]")}>
              <span className={cn("flex items-center gap-2 rounded-lg px-3 py-1.5", t.active && "border border-[#E3E5E9] bg-white shadow-[0_1px_0_rgba(16,24,40,0.03)]")}>
                <Icon name={t.icon} className="size-[18px]" /> {t.label}
              </span>
              {t.active && <span className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-[#2E7CF6]" />}
            </Link>
          ))}
        </nav>
      ) : (
        <div className="h-6" />
      )}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-2xl border border-[#ECEEF1] bg-white p-5", className)}>{children}</div>;
}

export function SectionTitle({ children, count }: { children: React.ReactNode; count?: number }) {
  return (
    <h2 className="mb-3 flex items-center gap-2 text-[13px] font-medium text-[#8A8F98]">
      {children}{typeof count === "number" && <span className="rounded-md bg-[#F2F3F5] px-1.5 text-[12px] text-[#5B616B]">{count}</span>}
    </h2>
  );
}

export function Stat({ label, value, hint, icon = "trend", tone = "gray", warn }: {
  label: string; value: string | number; hint?: string; icon?: IconName; tone?: Tone; warn?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-[#ECEEF1] bg-white p-5 transition-colors hover:border-[#DADDE3]">
      <div className="flex items-center gap-2 text-[14px] text-[#5B616B]">
        <span className={cn("grid size-7 place-items-center rounded-lg", TONE[tone].bar, TONE[tone].text)}>
          <Icon name={icon} className="size-4" />
        </span>
        {label}
      </div>
      <div className={cn("mt-4 text-[30px] font-semibold tabular-nums tracking-[-0.02em]", warn ? "text-[#E5484D]" : "text-[#0F1115]")}>{value}</div>
      {hint && <div className="mt-1 text-[13px] text-[#8A8F98]">{hint}</div>}
    </div>
  );
}

/** A collapsible group with a tinted header bar, like "To Do 2". */
export function StatusGroup({
  title, icon, tone, count, open = true, children, empty,
}: { title: string; icon: IconName; tone: Tone; count: number; open?: boolean; children?: React.ReactNode; empty?: string }) {
  return (
    <details open={open} className="group mb-4 rounded-2xl border border-[#ECEEF1] bg-white p-2">
      <summary className={cn("flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3 [&::-webkit-details-marker]:hidden", TONE[tone].bar)}>
        <ChevronDown className="size-4 text-[#5B616B] -rotate-90 transition-transform group-open:rotate-0" />
        <Icon name={icon} className={cn("size-[18px]", TONE[tone].text)} />
        <span className="text-[16px] font-medium text-[#0F1115]">{title}</span>
        <span className={cn("rounded-md px-1.5 text-[13px] tabular-nums", TONE[tone].badge)}>{count}</span>
      </summary>
      <div className="mt-2">
        {count === 0 ? <p className="px-4 py-5 text-sm text-[#8A8F98]">{empty ?? "Bo'sh"}</p> : children}
      </div>
    </details>
  );
}

export type Column = { label: string; icon?: IconName; className?: string };

/** Light table: icon + label headers, thin borders, roomy rows. */
export function DataTable({ columns, children }: { columns: Column[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#ECEEF1]">
      <table className="w-full min-w-[720px] border-collapse text-[15px]">
        <thead>
          <tr className="border-b border-[#ECEEF1]">
            {columns.map((c, i) => (
              <th key={i} className={cn("border-r border-[#ECEEF1] px-4 py-3 text-left font-normal text-[#5B616B] last:border-r-0", c.className)}>
                <span className="flex items-center gap-2">{c.icon && <Icon name={c.icon} className="size-[17px] text-[#8A8F98]" />}{c.label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:first-child>td]:border-t-0">{children}</tbody>
      </table>
    </div>
  );
}

export function Td({ children, className, muted, wrap }: { children?: React.ReactNode; className?: string; muted?: boolean; wrap?: boolean }) {
  return (
    <td className={cn("border-r border-t border-[#ECEEF1] px-4 py-3.5 align-middle last:border-r-0",
      wrap ? "whitespace-normal" : "max-w-[280px] truncate",
      muted ? "text-[#5B616B]" : "text-[#0F1115]", className)}>
      {children}
    </td>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1.5 text-[14px]", className)}>
      <span className="text-[#5B616B]">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-10 w-full rounded-xl border border-[#E3E5E9] bg-white px-3 text-[15px] text-[#0F1115] outline-none transition-colors placeholder:text-[#A3A8B0] focus:border-[#2E7CF6] focus:ring-3 focus:ring-[#2E7CF6]/15";

export const btnCls = {
  primary: "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2E7CF6] px-4 text-[15px] font-medium text-white transition-colors hover:bg-[#1F6CE5]",
  ghost: "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#E3E5E9] bg-white px-4 text-[15px] text-[#0F1115] transition-colors hover:bg-[#F5F6F8]",
  danger: "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#F6CDD3] bg-[#FDECEF] px-4 text-[15px] text-[#C2333A] transition-colors hover:bg-[#FBDDE2]",
  small: "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#E3E5E9] bg-white px-2.5 text-[13px] text-[#0F1115] transition-colors hover:bg-[#F5F6F8]",
};

export function SubmitButton({ children, variant = "primary", className }: { children: React.ReactNode; variant?: keyof typeof btnCls; className?: string }) {
  return <button type="submit" className={cn(btnCls[variant], className)}>{children}</button>;
}

const ALIAS: Record<string, Tone> = { yellow: "amber", red: "pink" };

export function Badge({ tone = "gray", children }: { tone?: Tone | "yellow" | "red"; children: React.ReactNode }) {
  const t = TONE[ALIAS[tone] ?? (tone as Tone)] ?? TONE.gray;
  return <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-[13px]", t.badge)}>{children}</span>;
}

export function Notice({ tone = "gray", children }: { tone?: "gray" | "red" | "green"; children: React.ReactNode }) {
  const cls = tone === "red" ? "border-[#F6CDD3] bg-[#FDECEF] text-[#C2333A]"
    : tone === "green" ? "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D]"
    : "border-[#DCE9FE] bg-[#F3F8FF] text-[#1E5FCC]";
  return <div className={cn("mb-5 rounded-xl border px-4 py-3 text-[14px]", cls)}>{children}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-[#E3E5E9] p-8 text-center text-[14px] text-[#8A8F98]">{children}</div>;
}

/** A small white panel that opens from a button (forms, confirmations). */
export function Popover({ label, children, variant = "ghost", align = "right" }: {
  label: React.ReactNode; children: React.ReactNode; variant?: keyof typeof btnCls; align?: "left" | "right";
}) {
  return (
    <details className="relative">
      <summary className={cn(btnCls[variant], "cursor-pointer list-none [&::-webkit-details-marker]:hidden")}>{label}</summary>
      <div className={cn("absolute z-20 mt-2 w-72 rounded-2xl border border-[#ECEEF1] bg-white p-3 shadow-[0_12px_32px_rgba(16,24,40,0.12)]", align === "right" ? "right-0" : "left-0")}>
        {children}
      </div>
    </details>
  );
}

/** 1250000 → "1 250 000 so'm" */
export function som(n: number | null | undefined) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(n ?? 0)).replace(/ /g, " ") + " so'm";
}

/** Time in Tashkent, e.g. "18:30". */
export function hhmm(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

/** "14 dek, 18:30" in Tashkent. */
export function dayTime(iso: string | null | undefined) {
  if (!iso) return "—";
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit" }).format(d);
  return `${day}, ${hhmm(iso)}`;
}

/** Today's date in Tashkent as YYYY-MM-DD. */
export function todayTashkent() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
}
