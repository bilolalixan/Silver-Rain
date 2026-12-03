"use client";

// Silver Rain admin design kit: soft surfaces, rounded panels, pill buttons.
// Every admin page builds on these pieces so the panel looks and behaves the same everywhere.

import {
  createContext, useCallback, useContext, useEffect, useId, useRef, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes,
} from "react";
import Link from "next/link";
import { AlertTriangle, Check, ImageOff, Loader2, Search, Upload, X } from "lucide-react";
import { IMAGE_ACCEPT, useImageUpload } from "./upload";
import { cn } from "@/lib/utils";

/* ─── Layout ─────────────────────────────────────────────── */

export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[24px] bg-white border border-black/[0.04] shadow-[0_1px_2px_rgba(16,16,16,0.04),0_8px_24px_-12px_rgba(16,16,16,0.08)]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function PanelHeader({ icon, title, subtitle, action }: {
  icon?: ReactNode; title: ReactNode; subtitle?: ReactNode; action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {icon && <span className="text-neutral-500 shrink-0">{icon}</span>}
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-neutral-900 truncate">{title}</h2>
          {subtitle && <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: {
  title: string; subtitle?: ReactNode; actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6">
      <div>
        <h1 className="text-[26px] sm:text-[30px] leading-tight font-semibold tracking-tight text-neutral-900">{title}</h1>
        {subtitle && <p className="text-sm text-neutral-500 mt-1.5 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ─── Buttons ────────────────────────────────────────────── */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";

const BUTTON_STYLES: Record<ButtonVariant, string> = {
  primary: "bg-neutral-900 text-white hover:bg-neutral-800 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.6)]",
  secondary: "bg-white text-neutral-900 border border-black/[0.08] hover:bg-neutral-50",
  ghost: "text-neutral-600 hover:bg-black/[0.04] hover:text-neutral-900",
  danger: "bg-red-50 text-red-600 hover:bg-red-100",
  success: "bg-emerald-600 text-white hover:bg-emerald-700",
};

export function Button({
  variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant; size?: "sm" | "md"; loading?: boolean; icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors whitespace-nowrap",
        "disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20",
        size === "md" ? "h-10 px-5 text-sm" : "h-8 px-3.5 text-[13px]",
        BUTTON_STYLES[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

export function IconButton({ label, className, children, active, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string; active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
        "disabled:opacity-40 disabled:pointer-events-none",
        active
          ? "bg-neutral-900 text-white border-neutral-900"
          : "bg-white text-neutral-600 border-black/[0.08] hover:text-neutral-900 hover:bg-neutral-50",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ─── Status & small pieces ─────────────────────────────── */

const PILL_TONES = {
  dark: "bg-neutral-900 text-white",
  green: "bg-emerald-50 text-emerald-700",
  red: "bg-red-50 text-red-600",
  amber: "bg-amber-50 text-amber-700",
  gray: "bg-neutral-100 text-neutral-600",
  blue: "bg-sky-50 text-sky-700",
} as const;

export function Pill({ tone = "gray", children, className }: {
  tone?: keyof typeof PILL_TONES; children: ReactNode; className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium", PILL_TONES[tone], className)}>
      {children}
    </span>
  );
}

export const BOOKING_STATUS = {
  new: { label: "Yangi", tone: "dark" },
  confirmed: { label: "Tasdiqlangan", tone: "green" },
  cancelled: { label: "Bekor qilingan", tone: "red" },
} as const;

export function StatusPill({ status }: { status: string }) {
  const s = BOOKING_STATUS[status as keyof typeof BOOKING_STATUS] ?? BOOKING_STATUS.new;
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function Avatar({ name, src, size = 40, className }: { name?: string | null; src?: string | null; size?: number; className?: string }) {
  const initials = (name ?? "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
  const palette = ["bg-rose-100 text-rose-700", "bg-amber-100 text-amber-800", "bg-emerald-100 text-emerald-700", "bg-sky-100 text-sky-700", "bg-violet-100 text-violet-700", "bg-stone-200 text-stone-700"];
  const color = palette[(name ?? "").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length];
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold", !src && color, className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initials}
    </span>
  );
}

export function Thumb({ src, className }: { src?: string | null; className?: string }) {
  // Remember which URL failed, so a new URL (e.g. after an upload) is tried again.
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  return (
    <div className={cn("relative overflow-hidden bg-neutral-100", className)}>
      {src && src !== brokenSrc ? (
        <img src={src} alt="" className="h-full w-full object-cover" onError={() => setBrokenSrc(src)} />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-neutral-300"><ImageOff className="h-5 w-5" /></div>
      )}
    </div>
  );
}

export function Toggle({ checked, onChange, label, disabled }: {
  checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors disabled:opacity-50",
        checked ? "bg-neutral-900" : "bg-neutral-200",
      )}
    >
      <span className={cn("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[18px]" : "translate-x-0.5")} />
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[];
}) {
  return (
    <div className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-black/[0.04] p-1 [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors",
            value === o.value ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={cn("rounded-full px-1.5 text-[11px]", value === o.value ? "bg-neutral-900 text-white" : "bg-black/[0.06]")}>
              {o.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder = "Qidirish..." , className }: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <label className={cn("flex h-10 items-center gap-2 rounded-full bg-white border border-black/[0.06] px-4 text-sm", className)}>
      <Search className="h-4 w-4 text-neutral-400 shrink-0" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent outline-none placeholder:text-neutral-400"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label="Tozalash" className="text-neutral-400 hover:text-neutral-700">
          <X className="h-4 w-4" />
        </button>
      )}
    </label>
  );
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      {icon && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">{icon}</div>}
      <p className="text-[15px] font-semibold text-neutral-900">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-neutral-500">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-black/[0.05]", className)} />;
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} className="h-56 rounded-[24px]" />)}
    </div>
  );
}

export function QuickLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return <Link href={href} className={cn("text-[13px] font-medium text-neutral-500 hover:text-neutral-900", className)}>{children}</Link>;
}

/* ─── Form fields ───────────────────────────────────────── */

const inputBase =
  "w-full rounded-2xl border border-black/[0.08] bg-neutral-50/70 px-4 text-sm text-neutral-900 outline-none transition " +
  "placeholder:text-neutral-400 focus:border-neutral-900/30 focus:bg-white focus:ring-4 focus:ring-neutral-900/5";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <span className="block text-[13px] font-medium text-neutral-800">{label}</span>
      {children}
      {hint && <span className="block text-xs text-neutral-400">{hint}</span>}
    </div>
  );
}

export function TextInput({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputBase, "h-11", className)} {...rest} />;
}

export function TextArea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputBase, "py-3 leading-relaxed resize-y min-h-[88px]", className)} {...rest} />;
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-neutral-400">{title}</h3>
        {description && <p className="text-xs text-neutral-400 mt-0.5">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export const LANGS = [
  { code: "ru", label: "Ruscha", short: "RU" },
  { code: "uz", label: "O'zbekcha", short: "UZ" },
  { code: "en", label: "Inglizcha", short: "EN" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];

/** One field translated into RU / UZ / EN, shown as tabs instead of three cramped columns. */
export function LangField({ label, hint, values, onChange, multiline, rows = 3, placeholder }: {
  label: string;
  hint?: string;
  values: Partial<Record<Lang, string | null | undefined>>;
  onChange: (lang: Lang, value: string) => void;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
}) {
  const [lang, setLang] = useState<Lang>("ru");
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-neutral-800">{label}</span>
        <div className="inline-flex rounded-full bg-black/[0.04] p-0.5">
          {LANGS.map((l) => {
            const filled = !!values[l.code]?.trim();
            return (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                title={l.label}
                className={cn(
                  "relative h-6 rounded-full px-2.5 text-[11px] font-semibold transition-colors",
                  lang === l.code ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-900",
                )}
              >
                {l.short}
                {!filled && <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>
      {multiline ? (
        <TextArea rows={rows} value={values[lang] ?? ""} placeholder={placeholder} onChange={(e) => onChange(lang, e.target.value)} />
      ) : (
        <TextInput value={values[lang] ?? ""} placeholder={placeholder} onChange={(e) => onChange(lang, e.target.value)} />
      )}
      {hint && <span className="block text-xs text-neutral-400">{hint}</span>}
    </div>
  );
}

/** Hidden file input + trigger. Calls onUploaded with the public URLs of the uploaded images. */
export function UploadButton({ onUploaded, multiple, children, variant = "secondary", size, className }: {
  onUploaded: (urls: string[]) => void; multiple?: boolean; children?: ReactNode;
  variant?: ButtonVariant; size?: "sm" | "md"; className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, busy } = useImageUpload();
  return (
    <>
      <input
        ref={input} type="file" accept={IMAGE_ACCEPT} multiple={multiple} hidden
        onChange={async (e) => {
          const urls = await upload(e.target.files);
          e.target.value = "";
          if (urls.length) onUploaded(urls);
        }}
      />
      <Button type="button" variant={variant} size={size} className={className} loading={busy}
        icon={<Upload className="h-4 w-4" />} onClick={() => input.current?.click()}>
        {busy ? "Yuklanmoqda…" : children ?? "Rasm yuklash"}
      </Button>
    </>
  );
}

export function ImageField({ label = "Rasm", hint, value, onChange, aspect = "aspect-[16/9]", compact }: {
  label?: string; hint?: string; value: string; onChange: (v: string) => void; aspect?: string; compact?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, busy } = useImageUpload();
  const [dragging, setDragging] = useState(false);
  const [showUrl, setShowUrl] = useState(false);

  async function take(files: FileList | File[] | null | undefined) {
    const [url] = await upload(files ? Array.from(files).slice(0, 1) : files);
    if (url) onChange(url);
  }
  const pick = () => input.current?.click();
  const fileInput = (
    <input ref={input} type="file" accept={IMAGE_ACCEPT} hidden
      onChange={async (e) => { await take(e.target.files); e.target.value = ""; }} />
  );

  if (compact) {
    return (
      <Field label={label} hint={hint ?? "Kompyuteringizdan rasm yuklang yoki havolasini qo'ying"}>
        {fileInput}
        <div className="flex items-center gap-3">
          <button type="button" onClick={pick} aria-label="Rasm yuklash" className="relative shrink-0">
            <Thumb src={value} className="h-14 w-20 rounded-xl" />
            {busy && <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/70"><Loader2 className="h-4 w-4 animate-spin" /></span>}
          </button>
          <TextInput value={value} placeholder="https://..." onChange={(e) => onChange(e.target.value)} />
          <Button type="button" variant="secondary" loading={busy} icon={<Upload className="h-4 w-4" />} onClick={pick} className="h-11 shrink-0">
            <span className="hidden sm:inline">Yuklash</span>
          </Button>
        </div>
      </Field>
    );
  }

  return (
    <Field label={label} hint={hint ?? "Rasmni bu yerga tashlang, tanlang yoki nusxalab (Ctrl+V) qo'ying"}>
      {fileInput}
      <div className="space-y-2">
        <div
          tabIndex={0}
          onPaste={(e) => { if (e.clipboardData.files.length) { e.preventDefault(); take(e.clipboardData.files); } }}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); take(e.dataTransfer.files); }}
          className={cn(
            "group relative overflow-hidden rounded-2xl outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-neutral-900/20",
            dragging && "ring-2 ring-neutral-900",
          )}
        >
          {value ? (
            <>
              <Thumb src={value} className={cn("w-full", aspect)} />
              <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-black/50 to-transparent p-3">
                <button type="button" onClick={pick} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-medium shadow-sm hover:bg-neutral-100">
                  <Upload className="h-4 w-4" /> Almashtirish
                </button>
                <button type="button" onClick={() => onChange("")} aria-label="Rasmni olib tashlash" className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm hover:bg-red-50 hover:text-red-600">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={pick}
              className={cn(
                "flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-black/[0.1] bg-neutral-50 px-4 text-center transition-colors hover:border-neutral-400 hover:bg-neutral-100",
                aspect,
              )}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-neutral-700 shadow-sm"><Upload className="h-5 w-5" /></span>
              <span className="text-sm font-medium text-neutral-800">Rasm yuklash</span>
              <span className="text-xs text-neutral-500">Bosing yoki rasmni shu yerga sudrab tashlang · JPG, PNG, WEBP</span>
            </button>
          )}
          {(busy || dragging) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/80 text-sm font-medium text-neutral-800 backdrop-blur-[2px]">
              {busy ? <><Loader2 className="h-6 w-6 animate-spin" /> Yuklanmoqda…</> : <><Upload className="h-6 w-6" /> Qo&apos;yib yuboring</>}
            </div>
          )}
        </div>
        {showUrl || (value && !value.includes("/storage/v1/object/public/")) ? (
          <TextInput value={value} placeholder="Yoki rasm havolasi: https://..." onChange={(e) => onChange(e.target.value)} />
        ) : (
          <button type="button" onClick={() => setShowUrl(true)} className="text-xs font-medium text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline">
            Havola (URL) orqali qo&apos;shish
          </button>
        )}
      </div>
    </Field>
  );
}

/* ─── Drawer (side editor) ──────────────────────────────── */

export function Drawer({ open, onClose, title, subtitle, children, footer, wide }: {
  open: boolean; onClose: () => void; title: string; subtitle?: string;
  children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-neutral-900/20 backdrop-blur-[2px] animate-in fade-in duration-200" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          "relative m-0 sm:m-3 flex h-full sm:h-[calc(100%-1.5rem)] w-full flex-col overflow-hidden bg-white sm:rounded-[28px] shadow-2xl",
          "animate-in slide-in-from-right-8 fade-in duration-200",
          wide ? "sm:max-w-3xl" : "sm:max-w-xl",
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/[0.05] px-6 py-5">
          <div>
            <h2 id={titleId} className="text-lg font-semibold text-neutral-900">{title}</h2>
            {subtitle && <p className="text-sm text-neutral-500 mt-0.5">{subtitle}</p>}
          </div>
          <IconButton label="Yopish" onClick={onClose}><X className="h-4 w-4" /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 border-t border-black/[0.05] bg-neutral-50/60 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/* ─── Toasts & confirm ──────────────────────────────────── */

type Toast = { id: number; text: string; tone: "ok" | "error" };
type ConfirmReq = { title: string; text?: string; confirmLabel?: string; danger?: boolean; resolve: (v: boolean) => void };

const FeedbackCtx = createContext<{
  toast: (text: string, tone?: Toast["tone"]) => void;
  confirm: (o: Omit<ConfirmReq, "resolve">) => Promise<boolean>;
} | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [req, setReq] = useState<ConfirmReq | null>(null);
  const seq = useRef(0);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = ++seq.current;
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 6000 : 2800);
  }, []);

  const confirm = useCallback((o: Omit<ConfirmReq, "resolve">) =>
    new Promise<boolean>((resolve) => setReq({ ...o, resolve })), []);

  function close(v: boolean) {
    req?.resolve(v);
    setReq(null);
  }

  return (
    <FeedbackCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 flex-col items-center gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2",
              t.tone === "ok" ? "bg-neutral-900 text-white" : "bg-red-600 text-white",
            )}
          >
            {t.tone === "ok" ? <Check className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            {t.text}
          </div>
        ))}
      </div>
      {req && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-neutral-900/25 backdrop-blur-[2px]" onClick={() => close(false)} />
          <div role="alertdialog" aria-modal="true" className="relative w-full max-w-sm rounded-[28px] bg-white p-6 shadow-2xl animate-in zoom-in-95 fade-in duration-150">
            <div className={cn("mb-4 flex h-11 w-11 items-center justify-center rounded-2xl", req.danger ? "bg-red-50 text-red-600" : "bg-neutral-100 text-neutral-700")}>
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-neutral-900">{req.title}</h3>
            {req.text && <p className="mt-1.5 text-sm text-neutral-500">{req.text}</p>}
            <div className="mt-6 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => close(false)}>Bekor qilish</Button>
              <Button variant={req.danger ? "danger" : "primary"} onClick={() => close(true)} autoFocus>
                {req.confirmLabel ?? "Tasdiqlash"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </FeedbackCtx.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackCtx);
  if (!ctx) throw new Error("useFeedback must be used inside FeedbackProvider");
  return ctx;
}

export { formatDate, timeAgo, formatPrice, matches } from "./format";
