"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Plane, Plus } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import { formatPrice } from "@/lib/utils";
import CurrencyConverter from "@/components/CurrencyConverter";
import { FadeUp, StaggerContainer, StaggerItem, TextReveal, ImageReveal } from "@/components/motion";
import { serviceSlug } from "@/lib/slugMap";

interface GeoLandingProps {
  country: string;
  countryCode: string;
  title: string;
  subtitle: string;
  description: string;
  heroImage: string;
  benefits: string[];
  faq: { q: string; a: string }[];
}


export default function GeoLanding({ country, title, subtitle, description, heroImage, benefits, faq }: GeoLandingProps) {
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const TOP = SERVICES.slice(0, 6);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const FEATURED = PACKAGES.find((p) => p.id === "prestige") ?? PACKAGES.find((p) => p.popular) ?? PACKAGES[0];
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Hero */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-6 pb-0">
        <ImageReveal className="relative overflow-hidden rounded-[8px] min-h-[70vh] flex items-end bg-[#E6E6E6]">
          <Image src={heroImage} alt={title} fill className="object-cover" priority sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/20 to-transparent" />
          <div className="relative z-10 w-full px-8 md:px-14 pb-12 md:pb-16">
            <FadeUp delay={0.5}>
              <div className="flex items-center gap-2 mb-4">
                <Plane size={12} className="text-white/50" />
                <span className="text-[10.5px] tracking-[0.07em] text-white/50">SPA-туризм · {country}</span>
              </div>
            </FadeUp>
            <TextReveal
              text={title}
              tag="h1"
              className="text-[36px] md:text-[58px] font-semibold text-white tracking-[-0.02em] leading-[1.08] mb-4 max-w-2xl"
              delay={0.6}
              stagger={0.06}
            />
            <FadeUp delay={0.85}>
            <p className="text-[16px] text-white/60 mb-8 max-w-xl leading-[1.7]">{subtitle}</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center gap-2 px-7 h-12 bg-sr-surface text-sr-text text-[14px] font-medium rounded-[8px] hover:bg-sr-bg transition-colors"
              >
                Записаться онлайн <ArrowRight size={14} />
              </Link>
              <a
                href="https://t.me/silverrainuz"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-7 h-12 border border-white/25 text-white text-[14px] rounded-[8px] hover:bg-white/10 transition-colors"
              >
                Написать в Telegram
              </a>
            </div>
            </FadeUp>
          </div>
        </ImageReveal>
      </div>

      {/* Description */}
      <section className="py-14 md:py-20">
        <FadeUp>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <p className="text-[15px] md:text-[17px] text-sr-text leading-[1.8] max-w-2xl">{description}</p>
          </div>
        </FadeUp>
      </section>

      {/* Benefits */}
      <section className="pb-16 md:pb-20">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <FadeUp>
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-2">Преимущества</p>
            <h2 className="text-[28px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em] mb-8">
              Почему выбирают нас?
            </h2>
          </FadeUp>
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {benefits.map((b) => (
              <StaggerItem key={b}>
              <div className="flex items-center gap-4 border border-sr-border rounded-[8px] px-5 py-4">
                <span className="shrink-0 w-7 h-7 rounded-full bg-sr-primary/8 flex items-center justify-center">
                  <Check size={13} className="text-sr-text" />
                </span>
                <span className="text-[13.5px] text-sr-text">{b}</span>
              </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Popular services */}
      <section className="py-16 md:py-20 border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/40 mb-2">Процедуры</p>
          <div className="flex items-end justify-between mb-10">
            <h2 className="text-[28px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em]">
              Популярные процедуры
            </h2>
            <Link href="/services" className="hidden sm:flex items-center gap-1 text-[13px] text-sr-text/50 hover:text-sr-text transition-colors">
              Все услуги <ArrowRight size={13} />
            </Link>
          </div>

          {/* Desktop 3-col list */}
          <div className="hidden sm:grid grid-cols-3 gap-x-8">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {TOP.filter((_, i) => i % 3 === col).map((s) => {
                  const hovered = hoveredSlug === s.slug;
                  return (
                    <Link
                      key={s.slug}
                      href={`/services/${serviceSlug(s.slug)}`}
                      className="group block border-t border-sr-border py-5"
                      onMouseEnter={() => setHoveredSlug(s.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] tracking-[0.05em] text-sr-text/35 mb-1">{s.category.ru}</p>
                          <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors leading-snug">
                            {s.title.ru}
                          </p>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-24 mt-2 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[12px] text-sr-text/45 leading-relaxed line-clamp-2 mb-1.5">{s.description.ru}</p>
                            <p className="text-[12.5px] font-semibold text-sr-text/70">от {formatPrice(s.price)}</p>
                          </div>
                        </div>
                        <ArrowRight
                          size={14}
                          className={`shrink-0 mt-0.5 transition-all duration-200 ${hovered ? "text-sr-primary translate-x-0.5" : "text-sr-text/25"}`}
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
            {TOP.map((s) => (
              <Link key={s.slug} href={`/services/${serviceSlug(s.slug)}`} className="flex items-center justify-between border-t border-sr-border py-4 group">
                <div>
                  <p className="text-[14px] font-medium text-sr-text">{s.title.ru}</p>
                  <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(s.price)}</p>
                </div>
                <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Package CTA */}
      <section className="py-16 md:py-20 border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="bg-sr-primary rounded-[8px] px-8 md:px-14 py-12 md:py-16 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <p className="text-[10.5px] tracking-[0.07em] text-white/35 mb-3">Специальный пакет</p>
              <h2 className="text-[30px] md:text-[40px] font-semibold text-white tracking-[-0.02em] leading-[1.1] mb-3">
                {FEATURED.name}
              </h2>
              <p className="text-[14px] text-white/45 mb-6 leading-[1.7]">{FEATURED.subtitle}</p>
              <p className="text-[38px] font-semibold text-white tracking-[-0.02em] mb-6">
                от {formatPrice(FEATURED.options[0].price)}
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 px-7 h-12 bg-sr-surface text-sr-text text-[14px] font-medium rounded-[8px] hover:bg-sr-bg transition-colors"
              >
                Забронировать пакет <ArrowRight size={14} />
              </Link>
            </div>
            <div className="space-y-2.5">
              {FEATURED.services.map((s, idx) => (
                <div key={idx} className="flex items-center gap-3 text-[13.5px] text-white/60">
                  <span className="shrink-0 w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                    <Check size={11} className="text-white/60" />
                  </span>
                  {s.ru}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Currency Converter */}
      <section className="py-16 md:py-20 border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <CurrencyConverter />
        </div>
      </section>

      {/* FAQ */}
      {faq.length > 0 && (
        <section className="py-16 md:py-20 border-t border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="max-w-3xl mx-auto mb-8">
              <p className="text-[11px] tracking-[0.06em] text-sr-text mb-2">FAQ</p>
              <h2 className="text-[28px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em]">
                Частые вопросы
              </h2>
            </div>
            <div className="max-w-3xl mx-auto space-y-2">
              {faq.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={item.q}
                    className={`border border-sr-border rounded-[8px] overflow-hidden transition-all duration-300 ${isOpen ? "border-sr-text/15" : ""}`}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="text-[15px] font-semibold text-sr-text leading-snug">{item.q}</span>
                      <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${isOpen ? "bg-sr-primary text-white rotate-45" : "bg-sr-primary/6 text-sr-text"}`}>
                        <Plus size={13} />
                      </span>
                    </button>
                    <div
                      className="overflow-hidden transition-all duration-300 ease-in-out"
                      style={{ maxHeight: isOpen ? "400px" : "0px", opacity: isOpen ? 1 : 0 }}
                    >
                      <p className="px-6 pb-6 text-[13.5px] text-sr-text leading-[1.8]">{item.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      <section className="py-16 md:py-20 border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 text-center">
          <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">Бесплатно</p>
          <h2 className="text-[30px] md:text-[44px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1] mb-4">
            Готовы приехать?
          </h2>
          <p className="text-[14px] text-sr-text max-w-md mx-auto leading-[1.75] mb-8">
            Запишитесь на онлайн-консультацию — подберём программу и поможем с организацией поездки.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-7 h-12 bg-sr-primary text-white text-[14px] font-medium rounded-[8px] hover:bg-[#333333] transition-colors"
            >
              Записаться онлайн <ArrowRight size={14} />
            </Link>
            <a
              href="https://t.me/silverrainuz"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 h-12 border border-sr-primary text-sr-text text-[14px] rounded-[8px] hover:bg-sr-primary/5 hover:border-sr-primary transition-all"
            >
              Написать в Telegram
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
