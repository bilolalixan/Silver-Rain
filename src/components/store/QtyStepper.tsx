"use client";

import { Minus, Plus } from "lucide-react";

export default function QtyStepper({ value, onChange, max = 99, size = "md" }: { value: number; onChange: (n: number) => void; max?: number; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-12";
  const btn = `${w} ${h} inline-flex items-center justify-center text-sr-text/70 hover:text-sr-text hover:bg-sr-text/[0.06] transition-colors disabled:opacity-30 disabled:pointer-events-none`;
  return (
    <div className={`inline-flex items-center rounded-[8px] bg-sr-text/[0.05] ${h}`}>
      <button type="button" aria-label="−" className={`${btn} rounded-l-[8px]`} onClick={() => onChange(value - 1)}>
        <Minus size={size === "sm" ? 13 : 15} />
      </button>
      <span className={`min-w-8 text-center tabular-nums text-sr-text ${size === "sm" ? "text-[13px]" : "text-[15px] font-medium"}`}>{value}</span>
      <button type="button" aria-label="+" className={`${btn} rounded-r-[8px]`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={size === "sm" ? 13 : 15} />
      </button>
    </div>
  );
}
