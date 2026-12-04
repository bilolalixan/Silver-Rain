"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data";
import type { BlogPostData } from "@/lib/blogPosts";
import ReviewsCarousel from "@/components/ReviewsCarousel";
import FaqSection from "@/components/FaqSection";
import ServicesCarousel from "@/components/ServicesCarousel";
import { buttonVariants } from "@/components/ui/button";
import { FadeUp, StaggerContainer, StaggerItem, TextReveal } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import HeroSlider from "@/components/HeroSlider";
import GiftCertificates from "@/components/GiftCertificates";

/** "20 000+ гостей" → big "20 000+", small "гостей"; text without a leading number stays whole. */
function splitStat(text: string): { big: string; small: string } {
  const m = text.match(/^([\d\s.,]+\+?)\s+(.+)$/);
  return m ? { big: m[1].trim(), small: m[2] } : { big: text, small: "" };
}

type ContentMap = Record<string, { ru: string; uz: string; en: string }>;

type DbSlide = {
  id: string;
  image: string;
  label_ru: string;
  title_ru: string;
  subtitle_ru: string;
  title_uz: string;
  subtitle_uz: string;
  title_en: string;
  subtitle_en: string;
  order_index: number;
  active: boolean;
};

export default function HomeContent({ content = {}, slides = [], posts = BLOG_POSTS }: { content?: ContentMap; slides?: DbSlide[]; posts?: BlogPostData[] }) {
  const { lang } = useLang();

  // Returns DB value if exists, otherwise falls back to translation
  function c(key: string, fallback: string): string {
    const row = content[key];
    if (!row) return fallback;
    const val = (row as Record<string, string>)[lang] || row.ru;
    return val || fallback;
  }

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <HeroSlider slides={slides} />

      {/* ─── SERVICES ─────────────────────────────────────────── */}
      <ServicesCarousel />

      {/* ─── GIFT CERTIFICATE ─────────────────────────────────── */}
      <GiftCertificates />

      {/* ─── WHY US ───────────────────────────────────────────── */}
      <section className="bg-sr-bg py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          {/* Header */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end mb-12 md:mb-14">
            <div className="lg:col-span-7">
              <FadeUp>
                <p className="text-[12px] text-sr-text/50 mb-4">{tr(TX.whyLabel, lang)}</p>
              </FadeUp>
              <TextReveal
                text={tr(TX.whyTitle, lang)}
                tag="h2"
                className="text-[36px] md:text-[56px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05] max-w-2xl"
                delay={0.1}
                stagger={0.05}
              />
            </div>
            <FadeUp className="lg:col-span-5">
              <p className="text-[15px] md:text-[16px] text-sr-text/65 leading-[1.75]">{tr(TX.whyLead, lang)}</p>
            </FadeUp>
          </div>

          {/* Numbers */}
          <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-14 md:mb-20">
            {[
              { big: `${c("bento_stat_number", "30")}${c("bento_stat_suffix", "+")}`, small: c("bento_spa_types", tr(TX.bentoSpaTypes, lang)) },
              splitStat(c("bento_masters", tr(TX.bentoMasters, lang))),
              splitStat(c("bento_sessions", tr(TX.bentoSessions, lang))),
              { big: "5.0", small: tr(TX.reviewsRating, lang), stars: true },
            ].map((s) => (
              <StaggerItem key={s.big + s.small}>
                <div className="h-full rounded-[8px] bg-sr-surface p-5 sm:p-6 md:p-8">
                  <p className="text-[34px] sm:text-[44px] md:text-[56px] font-semibold text-sr-text leading-none tracking-[-0.03em] whitespace-nowrap">{s.big}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                    {"stars" in s && (
                      <span className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={12} className="fill-sr-text text-sr-text" />)}
                      </span>
                    )}
                    <p className="text-[13px] md:text-[14px] text-sr-text/60 leading-snug">{s.small}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Three reasons, each with a photo */}
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
            {[
              {
                img: c("bento_image_1", "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80"),
                title: c("bento_caption", tr(TX.bentoMassageCaption, lang)),
                desc: tr(TX.whyF1Desc, lang),
                meta: `${c("bento_duration", "60–120 мин")} · ${c("bento_badge", tr(TX.bentoPremium, lang))}`,
              },
              {
                img: c("bento_image_2", "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80"),
                title: c("bento_atmosphere", tr(TX.bentoAtmosphere, lang)),
                desc: tr(TX.whyF2Desc, lang),
              },
              {
                img: c("bento_image_3", "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80"),
                title: c("bento_tailored", tr(TX.bentoTailored, lang)),
                desc: c("bento_tailored_desc", tr(TX.bentoTailoredDesc, lang)),
              },
            ].map((f) => (
              <StaggerItem key={f.img}>
                <div className="relative aspect-[16/10] md:aspect-[5/4] rounded-[8px] overflow-hidden bg-sr-surface">
                  <Image src={f.img} alt={f.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
                <h3 className="mt-6 text-[22px] md:text-[24px] font-semibold text-sr-text leading-tight tracking-[-0.01em]">{f.title}</h3>
                <p className="mt-2.5 text-[15px] text-sr-text/65 leading-[1.7]">{f.desc}</p>
                {f.meta && <p className="mt-3 text-[13px] text-sr-text/45">{f.meta}</p>}
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* Opening hours */}
          <FadeUp>
            <div className="relative mt-14 md:mt-20 rounded-[8px] overflow-hidden">
              <Image
                src={c("bento_image_4", "https://images.unsplash.com/photo-1552693673-1bf958298935?w=1600&q=80")}
                alt="Silver Rain SPA"
                fill
                className="object-cover"
                sizes="100vw"
              />
              <div className="absolute inset-0 bg-black/60" />
              <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6 px-7 py-10 md:px-12 md:py-14">
                <div>
                  <p className="text-[13px] text-white/60 mb-2">11:00–23:00</p>
                  <h3 className="text-[28px] md:text-[36px] font-semibold text-white tracking-[-0.02em] leading-tight">
                    {c("bento_free_title", tr(TX.bentoFreeTrial, lang))}
                  </h3>
                  <p className="mt-2 text-[15px] text-white/70 max-w-md leading-[1.6]">{c("bento_free_desc", tr(TX.bentoFreeTrialDesc, lang))}</p>
                </div>
                <Link
                  href="/booking"
                  className="inline-flex items-center justify-center gap-2.5 shrink-0 bg-white text-[#111111] font-medium text-[15px] px-8 h-[52px] rounded-[8px] hover:bg-white/90 transition-colors"
                >
                  {c("bento_free_btn", tr(TX.bookNow, lang))} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ─── BLOG ─────────────────────────────────────────────── */}
      <section className="bg-sr-bg py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          {/* Header */}
          <div className="text-center mb-12">
            <FadeUp>
              <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-sr-primary/4 inline-block" />
                {tr(TX.blogLabel, lang)}
              </p>
            </FadeUp>
            <TextReveal text={tr(TX.blogTitle, lang)} tag="h2"
              className="text-[36px] md:text-[52px] font-semibold text-sr-text tracking-[-0.02em] leading-tight"
              delay={0.1} stagger={0.08}
            />
          </div>

          {/* List */}
          <StaggerContainer className="space-y-3">
            {posts.slice(0, 4).map((post, i) => (
              <StaggerItem key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex items-center gap-6 md:gap-10 bg-transparent border border-sr-border hover:border-sr-text/20 hover:-translate-y-0.5 hover:shadow-sm rounded-[8px] px-6 md:px-10 py-6 md:py-7 transition-all duration-200"
              >
                {/* Index */}
                <span className="hidden md:block text-[13px] font-medium text-sr-text w-6 shrink-0 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>

                {/* Category tag */}
                <span className="hidden md:inline-flex shrink-0 text-[10.5px] tracking-[0.06em] text-sr-text/50 border border-sr-border rounded-[8px] px-3 py-1">
                  {tr(post.category, lang)}
                </span>

                {/* Title */}
                <h3 className="flex-1 text-[17px] md:text-[19px] font-semibold text-sr-text leading-snug group-hover:opacity-80 transition-opacity">
                  {tr(post.title, lang)}
                </h3>

                {/* Excerpt */}
                <p className="hidden lg:block text-[13px] text-sr-text leading-[1.6] max-w-[320px] line-clamp-2">
                  {tr(post.excerpt, lang)}
                </p>

                {/* Read + time */}
                <div className="flex items-center gap-4 shrink-0 ml-auto">
                  <span className="hidden md:block text-[12px] text-sr-text">{tr(post.readTime, lang)}</span>
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-sr-text/40 border border-sr-border rounded-[8px] px-4 py-1.5 group-hover:border-sr-text/40 group-hover:text-sr-text transition-all whitespace-nowrap">
                    {tr(TX.readMore, lang)} <ArrowRight size={13} />
                  </span>
                </div>
              </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>

          {/* All articles button */}
          <div className="flex justify-center mt-8">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-7 h-11 rounded-[8px] border border-sr-border text-[13px] text-sr-text/60 hover:text-sr-text hover:border-sr-text/30 transition-all duration-200"
            >
              {tr(TX.allArticles, lang)} <ArrowRight size={14} />
            </Link>
          </div>

        </div>
      </section>

      {/* ─── CTA DARK ─────────────────────────────────────────── */}
      <section className="bg-sr-primary py-20 md:py-28">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 text-center">
          <FadeUp>
            <p className="text-[10.5px] tracking-[0.06em] text-white/35 mb-7">
              {tr(TX.homeCtaLabel, lang)}
            </p>
          </FadeUp>
          <TextReveal text={tr(TX.homeCtaTitle, lang)}
            tag="h2"
            className="text-[36px] md:text-[54px] font-semibold text-white leading-[1.1] mb-5 max-w-xl mx-auto tracking-[-0.02em]"
            delay={0.1} stagger={0.07}
          />
          <FadeUp delay={0.45}>
            <p className="text-[15px] text-white/45 max-w-md mx-auto leading-[1.7] mb-10">
              {tr(TX.homeCtaDesc, lang)}
            </p>
            <Link href="/booking" className={buttonVariants({ variant: "light", size: "lg" })}>
              {tr(TX.homeCtaBtn, lang)} <ArrowRight size={14} className="opacity-70" />
            </Link>
          </FadeUp>
        </div>
      </section>

      {/* ─── REVIEWS ──────────────────────────────────────────── */}
      <ReviewsCarousel />

      {/* ─── FAQ ──────────────────────────────────────────────── */}
      <FaqSection content={content} />

      {/* ─── GEO STRIP ────────────────────────────────────────── */}
      <section className="bg-sr-surface border-t border-sr-border py-10">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 text-center">
          <p className="text-[11px] text-sr-text mb-5 tracking-[0.06em]">
            {tr(TX.geoStripLabel, lang)}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {([
              { href: "/for-kazakhstan",   key: "geoKazakhstan"   },
              { href: "/for-kyrgyzstan",   key: "geoKyrgyzstan"   },
              { href: "/for-azerbaijan",   key: "geoAzerbaijan"   },
              { href: "/for-turkmenistan", key: "geoTurkmenistan" },
              { href: "/for-tajikistan",   key: "geoTajikistan"   },
            ] as const).map((geo) => (
              <Link
                key={geo.href}
                href={geo.href}
                className="px-5 py-2 border border-sr-border bg-transparent text-[12.5px] text-sr-text/60 hover:text-sr-text hover:border-sr-text/25 transition-colors rounded-[8px]"
              >
                {tr(TX[geo.key], lang)}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
