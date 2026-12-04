"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { type Product, minPrice, inStock } from "@/lib/store/data";
import { addToCart } from "@/lib/store/state";
import ProductVisual from "./ProductVisual";

export default function ProductCard({ p }: { p: Product }) {
  const { lang } = useLang();
  const [done, setDone] = useState(false);
  const available = inStock(p);
  const first = p.variants.find((x) => x.stock > 0) ?? p.variants[0];
  const many = p.variants.length > 1;
  const old = p.variants.find((x) => x.oldPrice)?.oldPrice;

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!available) return;
    addToCart(p.slug, first.id, 1, false);
    setDone(true);
    setTimeout(() => setDone(false), 1400);
  };

  return (
    <Link href={`/store/${p.slug}`} className="group block">
      <div className="relative rounded-[8px] overflow-hidden">
        <ProductVisual kind={p.visual} tone={p.tone} className={`aspect-[4/5] ${available ? "" : "opacity-60"}`} />
        {(p.badge || !available) && (
          <span className="absolute left-3 top-3 h-6 px-2.5 inline-flex items-center rounded-[8px] bg-white/85 text-[11.5px] text-[#111111]">
            {!available ? pick(S.outOfStock, lang) : pick(p.badge === "new" ? S.isNew : S.bestseller, lang)}
          </span>
        )}
        {available && (
          <button
            type="button"
            onClick={quickAdd}
            aria-label={pick(S.quickAdd, lang)}
            className={`absolute right-3 bottom-3 h-10 rounded-[8px] inline-flex items-center gap-2 px-3 text-[13px] font-medium shadow-[0_6px_20px_rgba(0,0,0,0.12)] transition-all duration-300
              md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:translate-y-0
              ${done ? "bg-[#111111] text-white" : "bg-white text-[#111111] hover:bg-[#111111] hover:text-white"}`}
          >
            {done ? <Check size={15} /> : <Plus size={15} />}
            <span className="hidden sm:inline">{pick(done ? S.added : S.add, lang)}</span>
          </button>
        )}
      </div>
      <div className="pt-4">
        <h3 className="text-[15.5px] font-medium text-sr-text leading-snug">{pick(p.name, lang)}</h3>
        <p className="mt-1 text-[13px] text-sr-text/55 leading-snug line-clamp-1">{pick(p.short, lang)}</p>
        <p className="mt-2.5 text-[15px] text-sr-text">
          {many && <span className="text-sr-text/55 text-[13px]">{lang === "uz" ? "" : `${pick(S.from, lang)} `}</span>}
          <span className="font-semibold">{money(minPrice(p), lang)}</span>
          {many && lang === "uz" && <span className="text-sr-text/55 text-[13px]"> {pick(S.from, lang)}</span>}
          {old && <span className="ml-2 text-[13px] text-sr-text/40 line-through">{money(old, lang)}</span>}
        </p>
      </div>
    </Link>
  );
}
