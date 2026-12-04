"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { FadeUp } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { ft } from "@/lib/faq";
import { FAQ_CATS, FAQ_FULL, catLabel, type FaqCat } from "@/lib/faqFull";

type Filter = "all" | FaqCat;

export default function FaqPage() {
  const { lang } = useLang();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<number>>(new Set());

  const items = useMemo(
    () => FAQ_FULL.map((f, i) => ({ id: i, cat: f.cat, q: ft(f.q, lang), a: ft(f.a, lang) })),
    [lang],
  );

  const needle = query.trim().toLowerCase();
  const visible = items.filter(
    (it) =>
      (filter === "all" || it.cat === filter) &&
      (!needle || it.q.toLowerCase().includes(needle) || it.a.toLowerCase().includes(needle)),
  );

  // Group the visible questions by category, keeping the category order.
  const groups = FAQ_CATS
    .map((c) => ({ cat: c.id, rows: visible.filter((it) => it.cat === c.id) }))
    .filter((g) => g.rows.length > 0);

  const toggle = (id: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const chip = (active: boolean) =>
    `shrink-0 h-9 px-4 rounded-[8px] text-[13px] transition-colors whitespace-nowrap ${
      active ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.06] text-sr-text/60 hover:text-sr-text"
    }`;

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">
      {/* Header */}
      <section className="pt-16 md:pt-20 pb-10 md:pb-12 text-center">
        <FadeUp>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">{tr(TX.faqLabel, lang)}</p>
            <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
              {tr(TX.faqTitle, lang)}
            </h1>
            <p className="text-[15px] text-sr-text/70 max-w-lg mx-auto leading-[1.75]">
              {tr(TX.faqPageLead, lang)}
            </p>
            <label className="relative block max-w-md mx-auto mt-8">
              <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-sr-text/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr(TX.faqSearch, lang)}
                className="w-full h-11 pl-10 pr-3 rounded-[8px] bg-sr-text/[0.06] text-[13px] text-sr-text placeholder:text-sr-text/40 outline-none focus:bg-sr-text/[0.09]"
              />
              </label>
          </div>
        </FadeUp>
      </section>

      {/* Filters */}
      <section className="sticky top-0 z-30 bg-sr-bg py-3">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 md:mx-0 md:px-0 md:flex-wrap md:justify-center">
            <button className={chip(filter === "all")} onClick={() => setFilter("all")}>
              {tr(TX.faqAll, lang)}
            </button>
            {FAQ_CATS.map((c) => (
              <button key={c.id} className={chip(filter === c.id)} onClick={() => setFilter(c.id)}>
                {catLabel(c.id, lang)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* List */}
      <section className="pt-6 pb-16 md:pb-24">
        <div className="max-w-[1200px] mx-auto px-6 md:px-10">
          {groups.length === 0 && (
            <div className="border-t border-sr-border py-14 text-center">
              <p className="text-[14px] text-sr-text/60 mb-5">{tr(TX.faqNoResults, lang)}</p>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center px-5 rounded-[8px] bg-sr-text text-sr-bg text-[13px] hover:opacity-85 transition-opacity"
              >
                {tr(TX.faqContactBtn, lang)}
              </Link>
            </div>
          )}

          {groups.map((g) => (
            <div key={g.cat} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-10 border-t border-sr-border pt-6 md:pt-8 pb-8 md:pb-10">
              <div className="md:col-span-4">
                <h2 className="text-[20px] md:text-[24px] font-semibold text-sr-text tracking-[-0.01em] md:sticky md:top-24">
                  {catLabel(g.cat, lang)}
                  <span className="ml-2 text-[13px] font-normal text-sr-text/40">{g.rows.length}</span>
                </h2>
              </div>
              <ul className="md:col-span-8 divide-y divide-sr-border">
                {g.rows.map((it) => {
                  const isOpen = open.has(it.id) || !!needle;
                  return (
                    <li key={it.id}>
                      <button
                        onClick={() => toggle(it.id)}
                        aria-expanded={isOpen}
                        className="w-full flex items-start justify-between gap-5 py-4 text-left group"
                      >
                        <h3 className="text-[15px] md:text-[16px] leading-snug text-sr-text font-medium">
                          {it.q}
                        </h3>
                        <span
                          className={`shrink-0 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center bg-sr-text/[0.06] text-sr-text/70 transition-transform duration-200 group-hover:bg-sr-text/[0.12] ${
                            isOpen ? "rotate-45" : ""
                          }`}
                        >
                          <Plus size={12} strokeWidth={2.25} />
                        </span>
                      </button>
                      {/* Answer stays in the DOM so it can be read and quoted even when collapsed. */}
                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="text-[14px] text-sr-text/70 leading-[1.75] pb-5 pr-10">{it.a}</p>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Contact CTA */}
          <div className="border-t border-sr-border pt-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div>
              <p className="text-[20px] font-semibold text-sr-text tracking-[-0.01em] mb-1">{tr(TX.faqContactQ, lang)}</p>
              <p className="text-[14px] text-sr-text/60">{tr(TX.faqContactDesc, lang)}</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/contact"
                className="inline-flex h-11 items-center px-5 rounded-[8px] bg-sr-text/[0.06] text-sr-text text-[13.5px] hover:bg-sr-text/[0.1] transition-colors"
              >
                {tr(TX.faqContactBtn, lang)}
              </Link>
              <Link
                href="/booking"
                className="inline-flex h-11 items-center px-5 rounded-[8px] bg-sr-text text-sr-bg text-[13.5px] hover:opacity-85 transition-opacity"
              >
                {tr(TX.bookNow, lang)}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
