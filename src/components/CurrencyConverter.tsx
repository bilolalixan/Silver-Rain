"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowLeftRight, ChevronDown } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import type { ServiceItem } from "@/lib/catalogMap";

const CURRENCIES = [
  { code: "UZS", label: "Сум",    symbol: "сум", flag: "🇺🇿", rate: 1 },
  { code: "KZT", label: "Тенге",  symbol: "₸",   flag: "🇰🇿", rate: 0.036 },
  { code: "USD", label: "Доллар", symbol: "$",    flag: "🇺🇸", rate: 0.000078 },
  { code: "RUB", label: "Рубль",  symbol: "₽",    flag: "🇷🇺", rate: 0.0072 },
  { code: "EUR", label: "Евро",   symbol: "€",    flag: "🇪🇺", rate: 0.000072 },
  { code: "AZN", label: "Манат",  symbol: "₼",    flag: "🇦🇿", rate: 0.000133 },
  { code: "KGS", label: "Сом",    symbol: "с",    flag: "🇰🇬", rate: 0.0068 },
  { code: "TJS", label: "Сомони", symbol: "SM",   flag: "🇹🇯", rate: 0.00085 },
  { code: "TMT", label: "Манат",  symbol: "T",    flag: "🇹🇲", rate: 0.000273 },
];

function CurrencySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = CURRENCIES.find((c) => c.code === value)!;

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 h-11 px-3 rounded-[8px] border border-sr-border bg-transparent text-[13px] text-sr-text whitespace-nowrap hover:border-sr-text/25 transition-colors"
      >
        <span className="text-[16px] leading-none">{selected.flag}</span>
        <span className="font-medium">{selected.code}</span>
        <ChevronDown size={12} className={`text-sr-text/40 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+6px)] left-0 z-50 bg-sr-bg rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.08)] border border-sr-border py-1.5 min-w-[160px]">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => { onChange(c.code); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-left text-[13px] transition-colors hover:bg-sr-border/40 ${c.code === value ? "text-sr-text font-semibold" : "text-sr-text/65"}`}
            >
              <span className="text-[16px] leading-none">{c.flag}</span>
              <span>{c.code}</span>
              <span className="ml-auto text-sr-text/35 text-[12px]">{c.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function fmt(value: number, symbol: string, code: string) {
  if (code === "UZS") return new Intl.NumberFormat("ru-RU").format(Math.round(value)) + " " + symbol;
  if (value >= 1000) return symbol + new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value);
  return symbol + new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export default function CurrencyConverter() {
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const [amountRaw, setAmountRaw] = useState("650000");
  const [fromCode, setFromCode] = useState("UZS");
  const [toCode, setToCode] = useState("KZT");
  const [pkgOpen, setPkgOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("");
  const pkgRef = useRef<HTMLDivElement>(null);
  const svcRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (pkgRef.current && !pkgRef.current.contains(e.target as Node)) setPkgOpen(false);
      if (svcRef.current && !svcRef.current.contains(e.target as Node)) setSvcOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const from = CURRENCIES.find((c) => c.code === fromCode)!;
  const to   = CURRENCIES.find((c) => c.code === toCode)!;
  const amount  = parseFloat(amountRaw.replace(/\s/g, "")) || 0;
  const inUZS   = amount / from.rate;
  const converted = inUZS * to.rate;

  function swap() {
    const newAmount = String(Math.round(converted));
    setFromCode(toCode);
    setToCode(fromCode);
    setAmountRaw(newAmount);
    setActivePreset("");
  }

  return (
    <div className="bg-transparent border border-sr-border rounded-[8px] p-6 md:p-8">
      <p className="text-[11px] tracking-[0.06em] text-sr-text/40 mb-1.5">Конвертер валют</p>
      <h3 className="text-[20px] font-semibold text-sr-text tracking-[-0.01em] mb-6">
        Узнайте стоимость в своей валюте
      </h3>

      {/* Quick select */}
      <div className="mb-5">
        <p className="text-[11px] text-sr-text/40 mb-2.5">Быстрый выбор:</p>
        <div className="flex flex-wrap gap-2">

          {/* Services dropdown */}
          <div ref={svcRef} className="relative">
            <button
              onClick={() => { setSvcOpen((v) => !v); setPkgOpen(false); }}
              className={`flex items-center gap-1.5 text-[12px] px-3.5 py-1.5 rounded-[8px] border transition-all ${
                activePreset.endsWith("-svc")
                  ? "bg-sr-primary text-white border-sr-primary"
                  : "border-sr-border text-sr-text/60 hover:border-sr-text/25 hover:text-sr-text"
              }`}
            >
              Услуги
              <ChevronDown size={11} className={`transition-transform duration-200 ${svcOpen ? "rotate-180" : ""}`} />
            </button>

            {svcOpen && (() => {
              const grouped = SERVICES.reduce<Record<string, ServiceItem[]>>((acc, svc) => {
                const cat = svc.category.ru;
                if (!acc[cat]) acc[cat] = [];
                acc[cat].push(svc);
                return acc;
              }, {});
              return (
                <div className="absolute top-[calc(100%+6px)] left-0 z-50 bg-sr-bg border border-sr-border rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.08)] py-2 min-w-[280px] max-h-[360px] overflow-y-auto">
                  {Object.entries(grouped).map(([cat, svcs]) => (
                    <div key={cat}>
                      <p className="text-[10px] tracking-[0.06em] text-sr-text/35 px-4 pt-3 pb-1.5">{cat}</p>
                      {svcs.map((svc) => (
                        <button
                          key={svc.slug}
                          onClick={() => {
                            setAmountRaw(String(svc.price));
                            setFromCode("UZS");
                            setActivePreset(`${svc.price}-svc`);
                            setSvcOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-4 px-4 py-2 text-left hover:bg-sr-border/40 transition-colors ${
                            activePreset === `${svc.price}-svc` && amountRaw === String(svc.price) ? "text-sr-text" : "text-sr-text/70"
                          }`}
                        >
                          <span className="text-[13px]">{svc.title.ru}</span>
                          <span className="text-[12px] font-medium text-sr-text/50 shrink-0">
                            {new Intl.NumberFormat("ru-RU").format(svc.price)} сум
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Packages dropdown */}
          <div ref={pkgRef} className="relative">
            <button
              onClick={() => { setPkgOpen((v) => !v); setSvcOpen(false); }}
              className={`flex items-center gap-1.5 text-[12px] px-3.5 py-1.5 rounded-[8px] border transition-all ${
                activePreset.endsWith("-pkg")
                  ? "bg-sr-primary text-white border-sr-primary"
                  : "border-sr-border text-sr-text/60 hover:border-sr-text/25 hover:text-sr-text"
              }`}
            >
              Пакеты
              <ChevronDown size={11} className={`transition-transform duration-200 ${pkgOpen ? "rotate-180" : ""}`} />
            </button>

            {pkgOpen && (
              <div className="absolute top-[calc(100%+6px)] left-0 z-50 bg-sr-bg border border-sr-border rounded-[8px] shadow-[0_8px_32px_rgba(0,0,0,0.08)] py-2 min-w-[260px]">
                {PACKAGES.map((pkg) => (
                  <div key={pkg.id}>
                    <p className="text-[10px] tracking-[0.06em] text-sr-text/35 px-4 pt-3 pb-1.5">
                      {pkg.name}
                      {pkg.popular && <span className="ml-1.5 bg-sr-primary text-white text-[9px] px-1.5 py-0.5 rounded-[8px]">Хит</span>}
                    </p>
                    {pkg.options.map((opt, i) => (
                      <button
                        key={i}
                        onClick={() => { setAmountRaw(String(opt.price)); setFromCode("UZS"); setActivePreset(`${opt.price}-pkg`); setPkgOpen(false); }}
                        className={`w-full flex items-center justify-between gap-4 px-4 py-2 text-left hover:bg-sr-border/40 transition-colors ${
                          activePreset === `${opt.price}-pkg` && amountRaw === String(opt.price) ? "text-sr-text" : "text-sr-text/70"
                        }`}
                      >
                        <span className="text-[13px]">{opt.label.ru}</span>
                        <span className="text-[12px] font-medium text-sr-text/50 shrink-0">
                          {new Intl.NumberFormat("ru-RU").format(opt.price)} сум
                        </span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Converter inputs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
        <div className="flex-1">
          <label className="text-[11px] tracking-[0.05em] text-sr-text/40 mb-1.5 block">Сумма</label>
          <div className="flex gap-2">
            <CurrencySelect value={fromCode} onChange={setFromCode} />
            <input
              type="text"
              value={amountRaw}
              onChange={(e) => { setAmountRaw(e.target.value.replace(/[^0-9.]/g, "")); setActivePreset(""); }}
              className="flex-1 h-11 rounded-[8px] border border-sr-border bg-transparent px-4 text-[14px] text-sr-text outline-none focus:border-sr-text/30 min-w-0 placeholder:text-sr-text/25"
              placeholder="0"
            />
          </div>
        </div>

        <button
          onClick={swap}
          className="self-end sm:self-auto h-11 w-11 shrink-0 rounded-full border border-sr-border flex items-center justify-center text-sr-text/50 hover:border-sr-text/25 hover:text-sr-text transition-all"
        >
          <ArrowLeftRight size={15} />
        </button>

        <div className="flex-1">
          <label className="text-[11px] tracking-[0.05em] text-sr-text/40 mb-1.5 block">Результат</label>
          <div className="flex gap-2">
            <CurrencySelect value={toCode} onChange={setToCode} />
            <div className="flex-1 h-11 rounded-[8px] border border-sr-border bg-sr-border/30 px-4 flex items-center text-[14px] font-semibold text-sr-text min-w-0">
              {amount > 0 ? fmt(converted, to.symbol, to.code) : "—"}
            </div>
          </div>
        </div>
      </div>

      {/* All currencies */}
      {amount > 0 && (
        <div className="mt-5 pt-5 border-t border-sr-border">
          <p className="text-[11px] text-sr-text/40 mb-3">Во всех валютах:</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {CURRENCIES.filter((c) => c.code !== fromCode).map((c) => {
              const val = inUZS * c.rate;
              return (
                <div key={c.code} className="border border-sr-border rounded-[8px] px-3.5 py-2.5">
                  <p className="text-[10.5px] text-sr-text/40 mb-0.5">{c.flag} {c.label}</p>
                  <p className="text-[13px] font-semibold text-sr-text">{fmt(val, c.symbol, c.code)}</p>
                </div>
              );
            })}
          </div>
          <p className="text-[10.5px] text-sr-text/30 mt-3">
            * Курсы приблизительные. Актуальный курс уточняйте у администратора.
          </p>
        </div>
      )}
    </div>
  );
}
