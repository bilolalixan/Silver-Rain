"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data";
import { useServices, usePackages } from "@/lib/CatalogContext";
import type { BlogPostData } from "@/lib/blogPosts";
import ReviewsTicker from "@/components/ReviewsTicker";
import ReviewsCarousel from "@/components/ReviewsCarousel";
import FaqSection from "@/components/FaqSection";
import ServicesCarousel from "@/components/ServicesCarousel";
import { buttonVariants } from "@/components/ui/button";
import { FadeUp, StaggerContainer, StaggerItem, TextReveal, ParallaxImage, CountUp } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { formatPrice } from "@/lib/utils";
import HeroSlider from "@/components/HeroSlider";

const GIFT_PICKS = [
  { kind: "service" as const, slug: "bali-massage", who: TX.giftPickBaliWho },
  { kind: "service" as const, slug: "classic-massage", who: TX.giftPickDeepTissueWho },
  { kind: "service" as const, slug: "ritual-swiss-chocolate", who: TX.giftPickRitualWho },
  { kind: "package" as const, id: "prestige", who: TX.giftPickPackageWho },
];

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
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const { lang } = useLang();

  // Returns DB value if exists, otherwise falls back to translation
  function c(key: string, fallback: string): string {
    const row = content[key];
    if (!row) return fallback;
    const val = (row as any)[lang] || row.ru;
    return val || fallback;
  }

  return (
    <>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <HeroSlider slides={slides} />

      {/* ─── SERVICES ─────────────────────────────────────────── */}
      <ServicesCarousel />

      {/* ─── GIFT CERTIFICATE ─────────────────────────────────── */}
      <section id="gift-certificate" className="bg-sr-bg py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <FadeUp>
            <div className="bg-sr-primary rounded-[8px] px-8 md:px-14 py-12 md:py-16">
              <div className="max-w-2xl">
                <p className="text-[11px] tracking-[0.06em] text-white/40 mb-4">{tr(TX.giftLabel, lang)}</p>
                <h2 className="text-[30px] md:text-[42px] font-semibold text-white leading-[1.1] tracking-[-0.02em] mb-5">
                  {tr(TX.giftTitle, lang)}
                </h2>
                <p className="text-[14px] text-white/55 leading-[1.75] mb-7">
                  {tr(TX.giftDesc, lang)}
                </p>
                <div className="flex flex-wrap gap-2.5 mb-9">
                  {[TX.giftBullet1, TX.giftBullet2, TX.giftBullet3].map((b) => (
                    <span key={b.ru} className="text-[12px] text-white/70 border border-white/20 rounded-[8px] px-3.5 py-1.5">
                      {tr(b, lang)}
                    </span>
                  ))}
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <Link
                    href="/booking"
                    className="inline-flex items-center justify-center gap-2.5 bg-sr-surface text-sr-text font-medium text-[14px] px-7 h-12 rounded-[8px] hover:bg-sr-bg transition-colors whitespace-nowrap w-full sm:w-auto"
                  >
                    {tr(TX.giftBtn, lang)}
                  </Link>
                  <Link
                    href="/blog/spa-as-gift"
                    className="inline-flex items-center justify-center gap-2 text-white/60 text-[14px] border border-white/20 px-7 h-12 rounded-[8px] hover:bg-white/10 hover:text-white transition-all whitespace-nowrap w-full sm:w-auto"
                  >
                    {tr(TX.giftReadMore, lang)} <ArrowRight size={13} />
                  </Link>
                </div>
              </div>

              {/* Recommendation picks */}
              <div className="mt-12 pt-10 border-t border-white/15">
                <p className="text-[13px] font-medium text-white/70 mb-5">{tr(TX.giftPicksTitle, lang)}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {GIFT_PICKS.map((pick) => {
                    const item =
                      pick.kind === "service"
                        ? SERVICES.find((s) => s.slug === pick.slug)
                        : PACKAGES.find((p) => p.id === pick.id);
                    if (!item) return null;
                    const href = pick.kind === "service" ? `/services/${pick.slug}` : `/packages/${pick.id}`;
                    const name = "title" in item ? tr(item.title, lang) : item.name;
                    const categoryLabel = "category" in item ? tr(item.category, lang) : item.subtitle;
                    return (
                      <Link
                        key={href}
                        href={href}
                        className="group flex flex-col justify-between bg-white/5 hover:bg-white/10 border border-white/10 rounded-[8px] p-5 transition-colors"
                      >
                        <div>
                          <p className="text-[10px] tracking-[0.08em] text-white/40 mb-2">{categoryLabel}</p>
                          <h3 className="text-[15px] font-semibold text-white leading-snug mb-2.5">{name}</h3>
                          <p className="text-[11px] text-white/30 tracking-[0.04em] mb-1.5">{tr(TX.giftPickWho, lang)}</p>
                          <p className="text-[12.5px] text-white/60 leading-[1.6]">{tr(pick.who, lang)}</p>
                        </div>
                        <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/10">
                          <span className="text-[13px] font-medium text-white/80">{formatPrice(item.price)}</span>
                          <span className="inline-flex items-center gap-1 text-[12px] text-white/50 group-hover:text-white transition-colors">
                            {tr(TX.giftPickChoose, lang)} <ArrowRight size={12} />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ─── BENTO WHY US ─────────────────────────────────────── */}
      <section className="bg-sr-bg py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          {/* Header */}
          <div className="text-center mb-12">
            <FadeUp>
              <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-sr-primary/4 inline-block" />
                {tr(TX.whyLabel, lang)}
              </p>
            </FadeUp>
            <TextReveal
              text={tr(TX.whyTitle, lang)}
              tag="h2"
              className="text-[36px] md:text-[52px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1] max-w-xl mx-auto"
              delay={0.1}
              stagger={0.05}
            />
          </div>

          {/* Bento grid */}
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-3 auto-rows-auto">

            {/* Card 1 — Massage photo (tall, spans 2 rows) */}
            <StaggerItem className="md:row-span-2">
            <div className="relative rounded-[8px] overflow-hidden min-h-[360px] md:min-h-full bg-sr-surface/60">
              <Image
                src={c("bento_image_1", "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=800&q=80")}
                alt="Массаж в Silver Rain"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#111111]/80 to-transparent p-6">
                <p className="text-white font-semibold text-[17px] leading-tight mb-1">{c("bento_caption", tr(TX.bentoMassageCaption, lang))}</p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-white/60 text-[12px] flex items-center gap-1.5">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>
                    {c("bento_duration", "60–120 мин")}
                  </span>
                  <span className="text-white/60 text-[12px] flex items-center gap-1.5">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l2 7h7l-5.5 4 2 7L12 16l-5.5 4 2-7L3 9h7z"/></svg>
                    {c("bento_badge", tr(TX.bentoPremium, lang))}
                  </span>
                </div>
              </div>
            </div>
            </StaggerItem>

            {/* Card 2 — Atmosphere */}
            <StaggerItem className="h-full">
            <div className="relative rounded-[8px] overflow-hidden min-h-[200px] h-full bg-neutral-900">
              <Image
                src={c("bento_image_2", "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80")}
                alt="Атмосфера СПА"
                fill
                className="object-cover object-top opacity-60"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="relative z-10 p-7 flex items-end h-full min-h-[200px]">
                <h3 className="text-[22px] font-semibold text-white leading-tight max-w-[180px]">{c("bento_atmosphere", tr(TX.bentoAtmosphere, lang))}</h3>
              </div>
            </div>
            </StaggerItem>

            {/* Card 3 — Stats */}
            <StaggerItem className="h-full">
            <div className="rounded-[8px] bg-transparent border border-sr-border p-7 flex flex-col justify-between min-h-[200px] h-full">
              <div>
                <p className="text-[52px] font-semibold text-sr-text leading-none tracking-[-0.03em]">
                  <CountUp value={Number(c("bento_stat_number", "30"))} suffix={c("bento_stat_suffix", "+")} />
                </p>
                <p className="text-[13px] text-sr-text mt-1">{c("bento_spa_types", tr(TX.bentoSpaTypes, lang))}</p>
              </div>
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="text-[11.5px] text-sr-text border border-sr-primary rounded-[8px] px-3 py-1">{c("bento_sessions", tr(TX.bentoSessions, lang))}</span>
                <span className="text-[11.5px] text-sr-text border border-sr-primary rounded-[8px] px-3 py-1">{c("bento_masters", tr(TX.bentoMasters, lang))}</span>
              </div>
              <p className="text-[42px] font-semibold text-sr-text leading-none tracking-[-0.03em] mt-2 text-right">{c("bento_since", tr(TX.bentoSince, lang))}</p>
            </div>
            </StaggerItem>

            {/* Card 4 — Tailored */}
            <StaggerItem>
            <div className="rounded-[8px] bg-transparent border border-sr-border p-7 flex flex-col justify-between min-h-[200px] h-full">
              <div className="flex -space-x-2">
                {["photo-1544161515-4ab6ce6db874","photo-1559599101-f09722fb4948","photo-1531746020798-e6953c6e8e04"].map((id, i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-[#EBEBEB] overflow-hidden relative shrink-0">
                    <Image src={`https://images.unsplash.com/${id}?w=80&q=80`} alt="" fill className="object-cover" sizes="40px" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2 py-4">
                {[TX.tagRelax, TX.tagDetox, TX.tagAntiStress, TX.tagHammam, TX.tagFloating, TX.tagAroma].map((tag) => (
                  <span key={tag.ru} className="text-[11.5px] text-sr-text border border-sr-border bg-sr-bg rounded-[8px] px-3 py-1">{tr(tag, lang)}</span>
                ))}
              </div>
              <div>
                <h3 className="text-[20px] font-semibold text-sr-text leading-tight mb-1">{c("bento_tailored", tr(TX.bentoTailored, lang))}</h3>
                <p className="text-[13px] text-sr-text leading-[1.6]">{c("bento_tailored_desc", tr(TX.bentoTailoredDesc, lang))}</p>
              </div>
            </div>
            </StaggerItem>

            {/* Card 5 — 100% satisfaction + mini reviews */}
            <StaggerItem>
            <div className="rounded-[8px] bg-sr-primary p-7 text-white min-h-[200px] flex flex-col">
              <div className="flex items-center gap-1 mb-1">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={13} className="fill-white/70 text-white/70" />
                ))}
              </div>
              <p className="text-[52px] font-semibold leading-none tracking-[-0.03em] mt-1">
                <CountUp value={Number(c("bento_satisfaction_number", "100"))} suffix={c("bento_satisfaction_suffix", "%")} className="text-white" />
              </p>
              <p className="text-[12.5px] text-white/50 mt-1 mb-3">{c("bento_satisfaction_desc", tr(TX.bento99Desc, lang))}</p>
              <ReviewsTicker />
            </div>
            </StaggerItem>

            {/* Card 6 — Opening hours */}
            <StaggerItem>
            <div className="rounded-[8px] bg-transparent border border-sr-border p-7 flex flex-col items-center justify-center text-center min-h-[200px]">
              <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-transparent border border-sr-border text-[10px] font-semibold text-sr-text/50 mb-4 tracking-[0.12em]">
                {c("bento_free_badge", "11–23")}
              </span>
              <h3 className="text-[20px] font-semibold text-sr-text mb-1">{c("bento_free_title", tr(TX.bentoFreeTrial, lang))}</h3>
              <p className="text-[13px] text-sr-text mb-5">{c("bento_free_desc", tr(TX.bentoFreeTrialDesc, lang))}</p>
              <Link href="/booking" className={buttonVariants({ variant: "default", size: "sm" })}>
                {c("bento_free_btn", tr(TX.bookNow, lang))}
              </Link>
            </div>
            </StaggerItem>

            {/* Card 7a — Photo left */}
            <StaggerItem>
            <div className="relative rounded-[8px] overflow-hidden min-h-[220px] bg-sr-surface/60">
              <Image
                src={c("bento_image_3", "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80")}
                alt="Silver Rain SPA"
                fill
                className="object-cover object-top"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            </StaggerItem>

            {/* Card 7b — Photo right */}
            <StaggerItem>
            <div className="relative rounded-[8px] overflow-hidden min-h-[220px] bg-sr-surface/60">
              <Image
                src={c("bento_image_4", "https://images.unsplash.com/photo-1552693673-1bf958298935?w=800&q=80")}
                alt="Silver Rain SPA ritual"
                fill
                className="object-cover object-center"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
            </div>
            </StaggerItem>

          </StaggerContainer>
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
