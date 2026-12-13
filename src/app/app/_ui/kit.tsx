// Small, server-friendly building blocks for Silver Rain OS screens.
// Plain elements and Tailwind, following the site's monochrome tokens.
import { cn } from "@/lib/utils";

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-light tracking-tight text-sr-text">{title}</h1>
        {sub && <p className="mt-1 text-sm text-sr-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-2xl border border-sr-border bg-white p-5", className)}>{children}</div>;
}

export function Stat({ label, value, hint, tone }: { label: string; value: string | number; hint?: string; tone?: "warn" | "ok" }) {
  return (
    <Card>
      <div className="text-xs uppercase tracking-wide text-sr-muted">{label}</div>
      <div className={cn("mt-2 text-3xl font-extralight tabular-nums", tone === "warn" && "text-red-600", tone === "ok" && "text-emerald-700")}>
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-sr-muted">{hint}</div>}
    </Card>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("flex flex-col gap-1 text-sm", className)}>
      <span className="text-sr-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "h-10 rounded-lg border border-sr-border bg-white px-3 text-sm text-sr-text outline-none focus:border-sr-text";

export function SubmitButton({ children, variant = "primary", className }: { children: React.ReactNode; variant?: "primary" | "ghost" | "danger"; className?: string }) {
  return (
    <button
      type="submit"
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors",
        variant === "primary" && "bg-sr-text text-white hover:bg-black/80",
        variant === "ghost" && "border border-sr-border bg-white text-sr-text hover:bg-sr-hover",
        variant === "danger" && "border border-red-200 bg-red-50 text-red-700 hover:bg-red-100",
        className,
      )}
    >
      {children}
    </button>
  );
}

const TONES: Record<string, string> = {
  yellow: "bg-amber-50 text-amber-800 border-amber-200",
  green: "bg-emerald-50 text-emerald-800 border-emerald-200",
  blue: "bg-sky-50 text-sky-800 border-sky-200",
  red: "bg-red-50 text-red-700 border-red-200",
  gray: "bg-sr-hover text-sr-text-2 border-sr-border",
};

export function Badge({ tone = "gray", children }: { tone?: keyof typeof TONES | string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs", TONES[tone] ?? TONES.gray)}>{children}</span>;
}

export function Notice({ tone = "gray", children }: { tone?: "gray" | "red" | "green"; children: React.ReactNode }) {
  return (
    <div className={cn("mb-4 rounded-xl border px-4 py-3 text-sm", TONES[tone])}>{children}</div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-sr-border p-8 text-center text-sm text-sr-muted">{children}</div>;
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

/** Today's date in Tashkent as YYYY-MM-DD. */
export function todayTashkent() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());
}
