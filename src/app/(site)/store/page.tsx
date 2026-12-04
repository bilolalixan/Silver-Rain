"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick } from "@/lib/store/i18n";
import { CATEGORIES, PRODUCTS, minPrice, type CategoryId } from "@/lib/store/data";
import ProductCard from "@/components/store/ProductCard";

type Sort = "popular" | "cheap" | "expensive" | "new";

export default function StorePage() {
  const { lang } = useLang();
  const [cat, setCat] = useState<"all" | CategoryId>("all");
  const [sort, setSort] = useState<Sort>("popular");
  const [q, setQ] = useState("");

  const needle = q.trim().toLowerCase();
  const list = useMemo(() => {
    const rows = PRODUCTS.filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (!needle || [p.name, p.short].some((x) => pick(x, lang).toLowerCase().includes(needle))),
    );
    const by: Record<Sort, (a: typeof rows[0], b: typeof rows[0]) => number> = {
      popular: (a, b) => b.popularity - a.popularity,
      cheap: (a, b) => minPrice(a) - minPrice(b),
      expensive: (a, b) => minPrice(b) - minPrice(a),
      new: (a, b) => b.added - a.added,
    };
    return [...rows].sort(by[sort]);
  }, [cat, sort, needle, lang]);

  const chip = (on: boolean) =>
    `shrink-0 h-10 px-4 rounded-[8px] text-[13.5px] transition-colors whitespace-nowrap ${
      on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text/65 hover:text-sr-text hover:bg-sr-text/[0.09]"
    }`;
  const count = (id: "all" | CategoryId) => (id === "all" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === id).length);

  return (
    <>
      {/* Header */}
      <section className="pt-12 md:pt-16 pb-8 md:pb-10">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 grid gap-6 lg:grid-cols-12 lg:items-end">
          <motion.div className="lg:col-span-7" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            <p className="text-[12px] text-sr-text/50 mb-4">{pick(S.storeLabel, lang)}</p>
            <h1 className="text-[40px] md:text-[60px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05]">{pick(S.storeTitle, lang)}</h1>
          </motion.div>
          <motion.p className="lg:col-span-5 text-[15px] md:text-[16px] text-sr-text/65 leading-[1.75]" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}>
            {pick(S.storeLead, lang)}
          </motion.p>
        </div>
      </section>

      {/* Filters */}
      <section className="sticky top-0 z-30 bg-sr-bg/95 backdrop-blur border-b border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-3 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 lg:mx-0 lg:px-0 flex-1">
            {(["all", ...CATEGORIES.map((c) => c.id)] as const).map((id) => (
              <button key={id} type="button" className={chip(cat === id)} onClick={() => setCat(id)}>
                {id === "all" ? pick(S.all, lang) : pick(CATEGORIES.find((c) => c.id === id)!.name, lang)}
                <span className="ml-1.5 opacity-50 tabular-nums">{count(id)}</span>
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <label className="relative flex-1 lg:w-64">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sr-text/40" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={pick(S.search, lang)}
                className="w-full h-10 pl-9 pr-8 rounded-[8px] bg-sr-text/[0.05] text-[13.5px] text-sr-text placeholder:text-sr-text/40 outline-none focus:bg-sr-text/[0.08]"
              />
              {q && (
                <button type="button" onClick={() => setQ("")} aria-label="clear" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-sr-text/40 hover:text-sr-text">
                  <X size={14} />
                </button>
              )}
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              aria-label={pick(S.sort, lang)}
              className="h-10 px-3 rounded-[8px] bg-sr-text/[0.05] text-[13.5px] text-sr-text outline-none cursor-pointer"
            >
              <option value="popular">{pick(S.sortPopular, lang)}</option>
              <option value="new">{pick(S.sortNew, lang)}</option>
              <option value="cheap">{pick(S.sortCheap, lang)}</option>
              <option value="expensive">{pick(S.sortExpensive, lang)}</option>
            </select>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="pt-8 pb-20 md:pb-28">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[13px] text-sr-text/50 mb-6">{list.length} {pick(S.items, lang)}</p>
          {list.length === 0 ? (
            <div className="border-t border-sr-border py-20 text-center">
              <p className="text-[18px] font-semibold text-sr-text mb-4">{pick(S.nothing, lang)}</p>
              <button type="button" onClick={() => { setQ(""); setCat("all"); }} className="h-10 px-5 rounded-[8px] bg-sr-text text-sr-bg text-[13.5px]">
                {pick(S.reset, lang)}
              </button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10 md:gap-y-14">
              <AnimatePresence mode="popLayout">
                {list.map((p, i) => (
                  <motion.div
                    key={p.slug}
                    layout
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 8) * 0.04 }}
                  >
                    <ProductCard p={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </>
  );
}
