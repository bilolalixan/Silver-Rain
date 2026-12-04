"use client";

import { useState, useRef, useEffect } from "react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import type { ServiceItem, PackageItem } from "@/lib/catalogMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DatePicker from "@/components/DatePicker";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

function formatPrice(p: number) {
  return p.toLocaleString("ru-RU") + " сум";
}

const TIME_SLOTS = ["11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00"];

const fieldLabel = "text-[11px] tracking-[0.06em] text-sr-text mb-2 block font-medium";

const BOOKING_CONVERSION_LABEL = "AW-723116953/rfGXCKqXndIcEJnH59gC";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"] as const;
type Branch = (typeof BRANCHES)[number];

type HoveredItem =
  | { kind: "service"; item: ServiceItem }
  | { kind: "package"; item: PackageItem };

function ServiceSelect({ value, onChange, lang, branch }: { value: string; onChange: (v: string) => void; lang: string; branch: Branch }) {
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<HoveredItem | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const branchServices = SERVICES.filter(
    (s) => !("branch" in s) || !s.branch || s.branch === branch
  );
  const branchPackages = PACKAGES.filter((p) => p.branch === branch);

  const selectedService = branchServices.find(s => s.title.ru === value);
  const selectedPackage = branchPackages.find(p => p.name === value);
  const selectedLabel = selectedService
    ? tr(selectedService.title, lang as any)
    : selectedPackage
    ? selectedPackage.name
    : null;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between h-11 rounded-[8px] border border-sr-border bg-transparent px-4 text-[13.5px] text-sr-text transition-colors outline-none hover:border-sr-text/30"
      >
        <span className={selectedLabel ? "text-sr-text" : "text-sr-text/40"}>
          {selectedLabel ?? tr(TX.bkSelectService, lang as any)}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={`text-sr-text/40 transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="M6 9l6 6 6-6"/>
        </svg>
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-[8px] border border-sr-border bg-sr-bg shadow-[0_8px_24px_rgba(0,0,0,0.10)] overflow-hidden flex">
          {/* List */}
          <div className="flex-1 overflow-y-auto max-h-[300px] py-1.5">
            {/* Packages section */}
            {branchPackages.length > 0 && (
              <>
                <p className="px-4 pt-2 pb-1 text-[10px] tracking-[0.07em] text-sr-text/35 font-medium">
                  {tr({ ru: "Пакеты", uz: "Paketlar", en: "Packages" } as any, lang as any)}
                </p>
                {branchPackages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onMouseEnter={() => setHovered({ kind: "package", item: p })}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => { onChange(p.name); setOpen(false); setHovered(null); }}
                    className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors flex items-center justify-between gap-3
                      ${value === p.name
                        ? "text-sr-text font-medium bg-sr-primary/8"
                        : hovered?.kind === "package" && hovered.item.id === p.id
                          ? "text-sr-text bg-sr-border/60"
                          : "text-sr-text/70"}`}
                  >
                    <span>{p.name}</span>
                    {value === p.name && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                    )}
                  </button>
                ))}
                <div className="mx-4 my-1.5 border-t border-sr-border/50" />
              </>
            )}

            {/* Services section */}
            <p className="px-4 pt-1 pb-1 text-[10px] tracking-[0.07em] text-sr-text/35 font-medium">
              {tr({ ru: "Услуги", uz: "Xizmatlar", en: "Services" } as any, lang as any)}
            </p>
            {branchServices.map((s) => (
              <button
                key={s.slug}
                type="button"
                onMouseEnter={() => setHovered({ kind: "service", item: s })}
                onMouseLeave={() => setHovered(null)}
                onClick={() => { onChange(s.title.ru); setOpen(false); setHovered(null); }}
                className={`w-full text-left px-4 py-2.5 text-[13px] transition-colors flex items-center justify-between gap-3
                  ${value === s.title.ru
                    ? "text-sr-text font-medium bg-sr-primary/8"
                    : hovered?.kind === "service" && hovered.item.slug === s.slug
                      ? "text-sr-text bg-sr-border/60"
                      : "text-sr-text/70"}`}
              >
                <span>{tr(s.title, lang as any)}</span>
                {value === s.title.ru && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                )}
              </button>
            ))}
          </div>

          {/* Hover preview */}
          {hovered && (
            <div className="w-[220px] shrink-0 border-l border-sr-border bg-sr-bg p-4 flex flex-col gap-3">
              {hovered.kind === "service" ? (
                <>
                  <p className="text-[13px] font-semibold text-sr-text leading-snug">{tr(hovered.item.title, lang as any)}</p>
                  <p className="text-[11.5px] text-sr-text/55 leading-[1.6] flex-1">{tr(hovered.item.description, lang as any)}</p>
                  <div className="border-t border-sr-border pt-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] tracking-[0.05em] text-sr-text/35">{tr({ ru: "Цена", uz: "Narx", en: "Price" } as any, lang as any)}</span>
                      <span className="text-[13px] font-semibold text-sr-text">{formatPrice(hovered.item.price)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] tracking-[0.05em] text-sr-text/35">{tr({ ru: "Длительность", uz: "Davomiyligi", en: "Duration" } as any, lang as any)}</span>
                      <span className="text-[12px] text-sr-text/60">{tr(hovered.item.duration, lang as any)}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[13px] font-semibold text-sr-text leading-snug">{hovered.item.name}</p>
                  <p className="text-[11px] text-sr-text/40 mb-1">{hovered.item.subtitle}</p>
                  <ul className="flex-1 space-y-1">
                    {hovered.item.services.slice(0, 4).map((s, i) => (
                      <li key={i} className="text-[11.5px] text-sr-text/55 flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-sr-primary/40 shrink-0" />
                        {typeof s === "string" ? s : (s as Record<string,string>)[lang] ?? (s as Record<string,string>)["ru"]}
                      </li>
                    ))}
                  </ul>
                  <div className="border-t border-sr-border pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] tracking-[0.05em] text-sr-text/35">{tr({ ru: "От", uz: "Dan", en: "From" } as any, lang as any)}</span>
                      <span className="text-[13px] font-semibold text-sr-text">{formatPrice(hovered.item.price)}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

type RequestType = "booking" | "gift";

export default function BookingForm() {
  const { lang } = useLang();
  const [requestType, setRequestType] = useState<RequestType>("booking");
  const [branch, setBranch] = useState<Branch>("Silver Rain");
  const [form, setForm] = useState({
    name: "", phone: "", service: "", date: "", time: "", message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  // A gift card on the home page links here with ?type=gift&item=…&branch=…&note=…
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("type") !== "gift") return;
    const b = q.get("branch");
    /* eslint-disable react-hooks/set-state-in-effect -- one-time prefill from the URL after mount */
    setRequestType("gift");
    if (b && (BRANCHES as readonly string[]).includes(b)) setBranch(b as Branch);
    setForm((f) => ({ ...f, service: q.get("item") ?? "", message: q.get("note") ?? "" }));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const handleBranchChange = (b: Branch) => {
    setBranch(b);
    setForm((f) => ({ ...f, service: "" }));
  };

  const handleTypeChange = (t: RequestType) => {
    setRequestType(t);
    setForm((f) => ({ ...f, service: "", date: "", time: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const payload =
        requestType === "gift"
          ? { ...form, date: "", time: "", service: form.service ? `🎁 Сертификат: ${form.service}` : "🎁 Подарочный сертификат", branch }
          : { ...form, branch };
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("success");
        setForm({ name: "", phone: "", service: "", date: "", time: "", message: "" });
        window.gtag?.("event", "conversion", { send_to: BOOKING_CONVERSION_LABEL });
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-14 h-14 bg-sr-primary/8 rounded-full flex items-center justify-center mb-6">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111111" strokeWidth="2">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="text-[22px] font-semibold text-sr-text mb-3">{tr(TX.bkSuccess, lang)}</h2>
        <p className="text-[14px] text-sr-text max-w-sm leading-[1.7]">
          {tr(TX.bkSuccessDesc, lang)}
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-8 text-[13px] text-sr-text hover:text-sr-text underline underline-offset-4 transition-colors"
        >
          {tr(TX.bkAnotherReq, lang)}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Request type */}
      <div className="grid grid-cols-2 gap-2 items-stretch">
        {([
          { key: "booking", label: TX.bkTypeBooking },
          { key: "gift", label: TX.bkTypeGift },
        ] as const).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => handleTypeChange(t.key)}
            className={`min-h-11 py-2.5 px-2 rounded-[8px] text-[12.5px] sm:text-[13px] font-medium leading-snug text-center transition-all duration-150 ${
              requestType === t.key
                ? "bg-sr-primary text-white"
                : "border border-sr-border text-sr-text hover:border-sr-primary/50"
            }`}
          >
            {tr(t.label, lang)}
          </button>
        ))}
      </div>

      {/* Name + Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label className={fieldLabel}>{tr(TX.bkName, lang)} *</Label>
          <Input
            type="text"
            required
            placeholder={tr(TX.bkNamePh, lang)}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
        <div>
          <Label className={fieldLabel}>{tr(TX.bkPhone, lang)} *</Label>
          <Input
            type="tel"
            required
            placeholder="+998 __ ___-__-__"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </div>
      </div>

      {/* Branch */}
      <div>
        <Label className={fieldLabel}>{tr({ ru: "Филиал", uz: "Filial", en: "Branch" } as any, lang as any)}</Label>
        <div className="flex flex-wrap gap-2 mt-1">
          {BRANCHES.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => handleBranchChange(b)}
              className={`px-4 py-1.5 rounded-[8px] text-[12.5px] font-medium transition-all duration-150 ${
                branch === b
                  ? "bg-sr-primary text-white"
                  : "border border-sr-border text-sr-text hover:border-sr-primary/50"
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Service */}
      <div>
        <Label className={fieldLabel}>{tr(requestType === "gift" ? TX.bkGiftItemLabel : TX.bkService, lang)}</Label>
        <ServiceSelect value={form.service} onChange={(v) => set("service", v)} lang={lang} branch={branch} />
      </div>

      {/* Date + Time */}
      {requestType === "booking" && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <Label className={fieldLabel}>{tr(TX.bkDate, lang)}</Label>
          <DatePicker
            value={form.date}
            onChange={(v) => set("date", v)}
            min={new Date().toISOString().split("T")[0]}
          />
        </div>
        <div>
          <Label className={fieldLabel}>{tr(TX.bkTime, lang)}</Label>
          <Select value={form.time} onValueChange={(v) => set("time", v ?? "")}>
            <SelectTrigger>
              <SelectValue placeholder={tr(TX.bkSelectTime, lang)} />
            </SelectTrigger>
            <SelectContent>
              {TIME_SLOTS.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      )}

      {/* Message */}
      <div>
        <Label className={fieldLabel}>{tr(TX.bkMsg, lang)}</Label>
        <Textarea
          placeholder={tr(TX.bkMsgPh, lang)}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
        />
      </div>

      {status === "error" && (
        <p className="text-red-600 text-[13px] bg-red-50 border border-red-100 px-4 py-3 rounded-[8px]">
          {tr(TX.bkError, lang)}
        </p>
      )}

      <Button
        type="submit"
        disabled={status === "loading"}
        className="w-full"
        size="lg"
      >
        {status === "loading" ? tr(TX.bkSending, lang) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-75">
              <rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>
            </svg>
            {tr(requestType === "gift" ? TX.giftBtn : TX.bkOnlineBtn, lang)}
          </>
        )}
      </Button>

      <p className="text-[12px] text-sr-text text-center">
        {tr(TX.bkPrivacyNote, lang)}{" "}
        <a href="/privacy" className="text-sr-text hover:text-sr-text transition-colors underline underline-offset-3">
          {tr(TX.bkPrivacyLink, lang)}
        </a>
      </p>
    </form>
  );
}
