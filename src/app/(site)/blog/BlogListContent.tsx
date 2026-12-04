"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { BlogPostData } from "@/lib/blogPosts";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { FadeUp, TextReveal } from "@/components/motion";
import { blogSlug } from "@/lib/slugMap";

export default function BlogListContent({ posts }: { posts: BlogPostData[] }) {
  const { lang } = useLang();
  const [active, setActive] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const categories = posts.reduce<typeof posts[0]["category"][]>((acc, p) => {
    if (!acc.find((c) => c.ru === p.category.ru)) acc.push(p.category);
    return acc;
  }, []);

  const filtered = active ? posts.filter((p) => p.category.ru === active) : posts;

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Header */}
      <section className="pt-16 pb-10 md:pt-20 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <FadeUp>
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text/40 mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-sr-primary/30 inline-block" />
              {tr(TX.blogPageLabel, lang)}
            </p>
          </FadeUp>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <TextReveal
              text={tr(TX.blogPageTitle, lang)}
              tag="h1"
              className="text-[44px] md:text-[62px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.06]"
              delay={0.05}
              stagger={0.07}
            />
            <p className="text-[14px] text-sr-text/55 max-w-[340px] leading-[1.75] mb-1">
              {tr(TX.blogPageSubtitle, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* Sticky filter bar */}
      <div className="sticky top-0 z-30 bg-sr-bg border-b border-sr-border py-3">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActive(null)}
              className={`shrink-0 px-5 h-9 rounded-[8px] text-[13px] transition-all duration-200 ${
                active === null
                  ? "bg-sr-text text-[#EDEDED] dark:text-[#111111] font-medium"
                  : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20 font-normal"
              }`}
            >
              {tr(TX.allLabel, lang)}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.ru}
                onClick={() => setActive(active === cat.ru ? null : cat.ru)}
                className={`shrink-0 px-5 h-9 rounded-[8px] text-[13px] transition-all duration-200 ${
                  active === cat.ru
                    ? "bg-sr-text text-[#EDEDED] dark:text-[#111111] font-medium"
                    : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20 font-normal"
                }`}
              >
                {tr(cat, lang)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Posts list */}
      <section className="py-10 md:py-14">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          <p className="text-[12px] text-sr-text/40 mb-8 tracking-wide">
            {filtered.length} {tr(TX.articlesCount, lang)}
          </p>

          {/* Desktop 3-col */}
          <div className="hidden sm:grid grid-cols-3 gap-x-8">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {filtered.filter((_, i) => i % 3 === col).map((post) => {
                  const hovered = hoveredSlug === post.slug;
                  return (
                    <Link
                      key={post.slug}
                      href={`/blog/${blogSlug(post.slug)}`}
                      className="group block border-t border-sr-border py-5"
                      onMouseEnter={() => setHoveredSlug(post.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] tracking-[0.05em] text-sr-text/35 mb-1.5">
                            {tr(post.category, lang)} · {tr(post.readTime, lang)}
                          </p>
                          <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors leading-snug">
                            {tr(post.title, lang)}
                          </p>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-24 mt-2 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[12px] text-sr-text/45 leading-relaxed line-clamp-2">
                              {tr(post.excerpt, lang)}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          size={14}
                          className={`shrink-0 mt-5 transition-all duration-200 ${hovered ? "text-sr-primary translate-x-0.5" : "text-sr-text/25"}`}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Mobile */}
          <div className="sm:hidden">
            {filtered.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${blogSlug(post.slug)}`}
                className="flex items-start justify-between border-t border-sr-border py-4 gap-3 group"
              >
                <div>
                  <p className="text-[10.5px] tracking-[0.05em] text-sr-text/35 mb-1">{tr(post.category, lang)}</p>
                  <p className="text-[14px] font-medium text-sr-text leading-snug">{tr(post.title, lang)}</p>
                  <p className="text-[11.5px] text-sr-text/40 mt-0.5">{tr(post.readTime, lang)}</p>
                </div>
                <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors mt-1 shrink-0" />
              </Link>
            ))}
          </div>

        </div>
      </section>

    </div>
  );
}
