// Building blocks of Silver Rain OS screens (server-friendly, Tailwind only).
// Look: light grey page, white rounded panels, 1px soft borders, a blue accent,
// tinted status groups (blue / amber / pink / green / grey).
import React from "react";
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

// Each branch keeps one colour everywhere in the OS.
export const BRANCH_BG = ["bg-[#2E7CF6]", "bg-[#E5484D]", "bg-[#16A34A]", "bg-[#F59E0B]", "bg-[#7C5CFC]"];

export type Tab = { href: string; label: string; icon: IconName; active?: boolean };

/** Title with a coloured icon tile, a muted line under it, optional tabs and actions. */
export function PageHeader({
  title, sub, icon = "sparkle", tone = "blue", tabs, children, mobileTitle = true, count,
}: { title: string; sub?: string; icon?: IconName; tone?: Tone; tabs?: Tab[]; children?: React.ReactNode; mobileTitle?: boolean; count?: string }) {
  return (
    <div className="-mx-4 mb-4 px-4 md:-mx-6 md:border-b md:border-[#ECEEF1] md:px-6">
      <div className="flex flex-wrap items-start justify-between gap-3 md:gap-4">
        <div className={cn("min-w-0", !mobileTitle && "max-md:hidden")}>
          <div className="flex items-center gap-3">
            <span className={cn("grid size-6 place-items-center rounded-md max-md:hidden", TONE[tone].tile)}>
              <Icon name={icon} className="size-3.5" />
            </span>
            <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.02em] text-[#0F1115] md:text-[19px] md:tracking-[-0.01em]">{title}</h1>
            {count && <span className="mt-2 text-[14px] text-[#8A8F98] md:hidden">{count}</span>}
          </div>
          {sub && <p className="mt-1 text-[13px] text-[#5B616B] max-md:hidden">{sub}</p>}
        </div>
        {children && <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">{children}</div>}
      </div>
      {tabs && tabs.length > 0 ? (
        <nav className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] after:block after:w-1 after:shrink-0 after:content-[''] md:mx-0 md:gap-0.5 md:px-0">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href}
              className={cn("relative flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[13px] md:mb-[-1px] md:px-0.5 md:pb-2",
                t.active ? "text-[#0F1115]" : "text-[#5B616B] hover:text-[#0F1115]")}>
              <span className={cn("flex items-center gap-1.5 rounded-full border px-4 py-2 md:rounded-md md:px-2 md:py-1",
                t.active ? "border-[#2E7CF6] bg-[#2E7CF6] text-white md:border-[#E3E5E9] md:bg-white md:text-[#0F1115]" : "border-transparent bg-[#EBECF0] md:border-transparent md:bg-transparent")}>
                <Icon name={t.icon} className="size-3.5" /> {t.label}
              </span>
              {t.active && <span className="absolute inset-x-1 bottom-0 hidden h-[2px] rounded-full bg-[#2E7CF6] md:block" />}
            </Link>
          ))}
        </nav>
      ) : (
        <div className="h-1 md:h-4" />
      )}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("min-w-0 rounded-xl border border-[#ECEEF1] bg-white p-4 max-md:rounded-2xl max-md:border-[#EDEEF2]", className)}>{children}</div>;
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
    <div className="min-w-0 rounded-xl border border-[#ECEEF1] bg-white px-3 py-2.5 transition-colors hover:border-[#DADDE3] sm:px-4 sm:py-3">
      <div className="flex items-start gap-2 text-[12px] leading-tight text-[#5B616B]">
        <span className={cn("grid size-5 shrink-0 place-items-center rounded-md", TONE[tone].bar, TONE[tone].text)}>
          <Icon name={icon} className="size-3" />
        </span>
        {label}
      </div>
      <div className={cn("mt-2 break-words text-[17px] font-semibold tabular-nums tracking-[-0.01em] sm:text-[20px]", warn ? "text-[#E5484D]" : "text-[#0F1115]")}>{value}</div>
      {hint && <div className="mt-0.5 text-[11px] leading-snug text-[#8A8F98] sm:text-[12px]">{hint}</div>}
    </div>
  );
}

/** A collapsible group with a tinted header bar, like "To Do 2". */
export function StatusGroup({
  title, icon, tone, count, open = true, children, empty,
}: { title: string; icon: IconName; tone: Tone; count: number; open?: boolean; children?: React.ReactNode; empty?: string }) {
  return (
    <details open={open} className="group mb-3 rounded-xl border border-[#ECEEF1] bg-white p-1.5">
      <summary className={cn("flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-1.5 [&::-webkit-details-marker]:hidden", TONE[tone].bar)}>
        <ChevronDown className="size-3.5 text-[#5B616B] -rotate-90 transition-transform group-open:rotate-0" />
        <Icon name={icon} className={cn("size-3.5", TONE[tone].text)} />
        <span className="text-[13px] font-medium text-[#0F1115]">{title}</span>
        <span className={cn("rounded px-1.5 text-[11px] tabular-nums", TONE[tone].badge)}>{count}</span>
      </summary>
      <div className="mt-1.5">
        {count === 0 ? <p className="px-3 py-3 text-[12px] text-[#8A8F98]">{empty ?? "Bo'sh"}</p> : children}
      </div>
    </details>
  );
}

/** m: where the cell goes in the phone card (title, sub line, amount top-right, bottom row: meta / status / date; hide). */
export type MRole = "title" | "sub" | "amount" | "meta" | "status" | "date" | "hide";
export type Column = { label: string; icon?: IconName; className?: string; m?: MRole };

/** Light table: icon + label headers, thin borders, roomy rows.
 *  On a phone each row turns into a card: the first cell is its title and every other
 *  cell shows its column name on the left (labels are added to the Td cells here). */
export function DataTable({ columns, children, mIcon }: { columns: Column[]; children: React.ReactNode; mIcon?: IconName }) {
  const rich = columns.some((c) => c.m);
  const label = (row: React.ReactNode): React.ReactNode => {
    if (!React.isValidElement(row)) return row;
    if (row.type === React.Fragment) {
      const fp = row.props as { children?: React.ReactNode };
      return React.cloneElement(row, undefined, React.Children.map(fp.children, label));
    }
    if (row.type !== "tr") return row;
    let i = 0;
    const rp = row.props as { children?: React.ReactNode; className?: string };
    const cells = React.Children.map(rp.children, (cell) => {
      if (!React.isValidElement(cell)) return cell;
      const idx = i++;
      const col = columns[idx];
      const lab = col?.label ?? "";
      const first = !rich && idx === 0;
      if (cell.type === Td) return React.cloneElement(cell as React.ReactElement<TdProps>, { label: lab, first, m: col?.m });
      if (cell.type === "td") {
        const cp = cell.props as { className?: string; colSpan?: number };
        return React.cloneElement(cell as React.ReactElement<React.TdHTMLAttributes<HTMLTableCellElement> & { "data-label"?: string; "data-m"?: string }>,
          { "data-label": first || col?.m ? undefined : lab, "data-m": col?.m, className: cn(cp.className, first ? "os-td-first" : "os-td") });
      }
      return cell;
    }) ?? [];
    const single = cells.filter((c) => React.isValidElement(c)).length === 1;
    const extra = rich && !single ? [
      <td key="__m_icon" data-m="icon" className="hidden">{mIcon ? <Icon name={mIcon} className="size-[18px]" /> : null}</td>,
      <td key="__m_line" data-m="line" className="hidden" />,
    ] : [];
    return React.cloneElement(row as React.ReactElement<{ className?: string }>, { className: cn(rp.className, rich && !single && "os-rich") }, [...extra, ...cells]);
  };
  return (
    <div className="os-table overflow-x-auto rounded-lg border border-[#ECEEF1] max-md:overflow-visible max-md:rounded-none max-md:border-0">
      <table className="w-full border-collapse text-[13px] md:min-w-[720px]">
        <thead className="max-md:hidden">
          <tr className="border-b border-[#ECEEF1]">
            {columns.map((c, i) => (
              <th key={i} className={cn("border-r border-[#ECEEF1] px-3 py-1.5 text-left text-[12px] font-normal text-[#5B616B] last:border-r-0", c.className)}>
                <span className="flex items-center gap-2">{c.icon && <Icon name={c.icon} className="size-3.5 text-[#8A8F98]" />}{c.label}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr:first-child>td]:border-t-0">{React.Children.map(children, label)}</tbody>
      </table>
    </div>
  );
}

type TdProps = { children?: React.ReactNode; className?: string; muted?: boolean; wrap?: boolean; label?: string; first?: boolean; colSpan?: number; m?: MRole };

export function Td({ children, className, muted, wrap, label, first, colSpan, m }: TdProps) {
  return (
    <td colSpan={colSpan} data-label={first || m ? undefined : label || undefined} data-m={m}
      className={cn("border-r border-t border-[#ECEEF1] px-3 py-2 align-middle last:border-r-0",
      wrap ? "whitespace-normal" : "max-w-[280px] truncate",
      muted ? "text-[#5B616B]" : "text-[#0F1115]", first ? "os-td-first" : "os-td", className)}>
      {children}
    </td>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1 text-[12px]", className)}>
      <span className="text-[#5B616B]">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-8 w-full rounded-lg border border-[#E3E5E9] bg-white px-2.5 text-[13px] text-[#0F1115] outline-none transition-colors placeholder:text-[#A3A8B0] focus:border-[#2E7CF6] focus:ring-2 focus:ring-[#2E7CF6]/15";

export const btnCls = {
  primary: "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-[#2E7CF6] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#1F6CE5]",
  ghost: "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#E3E5E9] bg-white px-3 text-[13px] text-[#0F1115] transition-colors hover:bg-[#F5F6F8]",
  danger: "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#F6CDD3] bg-[#FDECEF] px-3 text-[13px] text-[#C2333A] transition-colors hover:bg-[#FBDDE2]",
  small: "inline-flex h-7 items-center justify-center gap-1 rounded-md border border-[#E3E5E9] bg-white px-2 text-[12px] text-[#0F1115] transition-colors hover:bg-[#F5F6F8]",
};

export function SubmitButton({ children, variant = "primary", className }: { children: React.ReactNode; variant?: keyof typeof btnCls; className?: string }) {
  return <button type="submit" className={cn(btnCls[variant], className)}>{children}</button>;
}

const ALIAS: Record<string, Tone> = { yellow: "amber", red: "pink" };

export function Badge({ tone = "gray", children }: { tone?: Tone | "yellow" | "red"; children: React.ReactNode }) {
  const t = TONE[ALIAS[tone] ?? (tone as Tone)] ?? TONE.gray;
  return <span className={cn("inline-flex items-center rounded px-1.5 py-px text-[11px] max-md:rounded-full max-md:px-2.5 max-md:py-0.5 max-md:text-[12px] max-md:ring-1 max-md:ring-current/15", t.badge)}>{children}</span>;
}

export function Notice({ tone = "gray", children }: { tone?: "gray" | "red" | "green"; children: React.ReactNode }) {
  const cls = tone === "red" ? "border-[#F6CDD3] bg-[#FDECEF] text-[#C2333A]"
    : tone === "green" ? "border-[#C9EDD6] bg-[#E9F8EF] text-[#15803D]"
    : "border-[#DCE9FE] bg-[#F3F8FF] text-[#1E5FCC]";
  return <div className={cn("mb-3 rounded-lg border px-3 py-2 text-[13px]", cls)}>{children}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed border-[#E3E5E9] p-6 text-center text-[13px] text-[#8A8F98]">{children}</div>;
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

/** A create/edit form that sits inline on desktop and, on a phone, opens as a sheet from the bottom
 *  behind a full-width button (no JavaScript: a <details> element; the form submits and reloads). */
export function MobileSheet({ label, title, children, desktop }: { label: string; title: string; children: React.ReactNode; desktop?: React.ReactNode }) {
  return (
    <>
      <div className="max-md:hidden">{desktop ?? children}</div>
      <details className="group md:hidden">
        <summary className="list-none [&::-webkit-details-marker]:hidden">
          <span className="flex h-12 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white text-[15px] font-medium text-[#2E7CF6] ring-1 ring-[#EDEEF2]">
            <Icon name="plus" className="size-[18px]" />{label}
          </span>
          <span className="fixed inset-0 z-[60] hidden bg-[#0F1115]/35 group-open:block" />
        </summary>
        <div className="fixed inset-x-0 bottom-0 z-[61] hidden max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_-12px_40px_rgba(16,24,40,0.18)] group-open:flex">
          <div className="relative flex shrink-0 items-center justify-center border-b border-[#F1F2F4] px-4 pb-3 pt-2.5">
            <span className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-[#D5D8DE]" />
            <span className="mt-2 text-[16px] font-semibold">{title}</span>
          </div>
          <div className="os-sheet min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(16px+env(safe-area-inset-bottom))] pt-4">{children}</div>
        </div>
      </details>
    </>
  );
}
