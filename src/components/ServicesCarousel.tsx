"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { serviceSlug } from "@/lib/slugMap";
import { motion } from "framer-motion";
import { FadeUp, StaggerContainer, TextReveal, itemVariants } from "@/components/motion";

const MLink = motion.create(Link);

export default function ServicesCarousel() {
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const { lang } = useLang();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  // only main branch (Silver Rain) services on home page
  const mainServices = useMemo(() =>
    SERVICES.filter((s) => !s.branch || s.branch === "Silver Rain"),
  []);

  // use ru as stable key so filter survives language change
  const categoryKeys = useMemo(() => {
    return Array.from(new Set(mainServices.map((s) => s.category.ru)));
  }, [mainServices]);

  const categoryLabel = (ruKey: string) => {
    const svc = mainServices.find((s) => s.category.ru === ruKey);
    return svc ? tr(svc.category, lang) : ruKey;
  };

  const filtered = useMemo(() => {
    if (activeCategory === "all") return mainServices;
    if (activeCategory === "packages") return [];
    return mainServices.filter((s) => s.category.ru === activeCategory);
  }, [activeCategory, mainServices]);

  const mainPackages = PACKAGES.filter((p) => p.branch === "Silver Rain");
  const showPackages = activeCategory === "packages";
  const showPackagesInAll = activeCategory === "all";

  const tabs = [
    { key: "all", label: tr(TX.allServices, lang) },
    ...categoryKeys.map((k) => ({ key: k, label: categoryLabel(k) })),
    { key: "packages", label: tr(TX.navPackages, lang) },
  ];

  return (
    <section className="bg-sr-bg pt-10 pb-20 md:pt-16 md:pb-28">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">

        {/* Header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <FadeUp>
              <p className="text-[10.5px] tracking-[0.06em] text-sr-text/40 mb-3">{tr(TX.carouselLabel, lang)}</p>
            </FadeUp>
            <TextReveal
              text={tr(TX.carouselTitle, lang)}
              tag="h2"
              className="text-[32px] md:text-[42px] font-semibold text-sr-text leading-tight tracking-[-0.02em]"
              delay={0.1}
            />
          </div>
          <Link href="/services" className="group hidden sm:flex items-center gap-1 text-[13px] text-sr-text/50 hover:text-sr-text transition-colors">
            {tr(TX.allServices, lang)} <ChevronRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Filter tabs */}
        <StaggerContainer stagger={0.05} className="flex items-center gap-2 flex-wrap mb-8">
          {tabs.map((tab) => {
            const active = activeCategory === tab.key;
            return (
              <motion.button
                variants={itemVariants.pop}
                whileTap={{ scale: 0.95 }}
                key={tab.key}
                onClick={() => setActiveCategory(tab.key)}
                className={`px-4 py-1.5 rounded-[8px] text-[12.5px] border transition-all duration-200 whitespace-nowrap ${
                  active
                    ? "bg-sr-text border-sr-text text-[#FAFAFA] dark:text-[#111111]"
                    : "bg-transparent border-sr-border text-sr-text/50 hover:text-sr-text hover:border-sr-text/30 hover:-translate-y-0.5"
                }`}
              >
                {tab.label}
              </motion.button>
            );
          })}
        </StaggerContainer>

        {/* Services list — 3 columns */}
        {!showPackages && (
          <StaggerContainer key={`grid-${activeCategory}`} stagger={0.04} className="hidden sm:grid grid-cols-3 gap-x-8">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {filtered
                  .filter((_, i) => i % 3 === col)
                  .map((service) => {
                    const hovered = hoveredSlug === service.slug;
                    return (
                      <MLink
                        key={service.slug}
                        variants={itemVariants.up}
                        href={`/services/${serviceSlug(service.slug)}`}
                        className="group relative block border-t border-sr-border py-4"
                        onMouseEnter={() => setHoveredSlug(service.slug)}
                        onMouseLeave={() => setHoveredSlug(null)}
                      >
                        <span aria-hidden className="pointer-events-none absolute left-0 -top-px h-px w-full origin-left scale-x-0 bg-sr-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-[14px] font-medium text-sr-text group-hover:text-sr-primary group-hover:translate-x-1 transition-all duration-300 leading-snug">
                              {tr(service.title, lang)}
                            </p>
                            <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-20 mt-1.5 opacity-100" : "max-h-0 opacity-0"}`}>
                              <p className="text-[11.5px] text-sr-text/45 leading-relaxed line-clamp-2 mb-1">
                                {tr(service.description, lang)}
                              </p>
                              <p className="text-[12px] font-semibold text-sr-text/70">
                                {tr(TX.from, lang)} {formatPrice(service.price)}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            size={14}
                            className={`shrink-0 mt-0.5 transition-all duration-200 ${hovered ? "text-sr-primary translate-x-0.5" : "text-sr-text/25"}`}
                          />
                        </div>
                      </MLink>
                    );
                  })}
              </div>
            ))}
          </StaggerContainer>
        )}

        {/* Packages list (standalone tab) */}
        {showPackages && (
          <StaggerContainer key={`pkg-${activeCategory}`} stagger={0.04} className="hidden sm:grid grid-cols-3 gap-x-8">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {mainPackages.filter((_, i) => i % 3 === col).map((pkg) => {
                  const hovered = hoveredSlug === pkg.id;
                  return (
                    <MLink
                      key={pkg.id}
                        variants={itemVariants.up}
                      href="/packages"
                      className="group relative block border-t border-sr-border py-4"
                      onMouseEnter={() => setHoveredSlug(pkg.id)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <span aria-hidden className="pointer-events-none absolute left-0 -top-px h-px w-full origin-left scale-x-0 bg-sr-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[14px] font-medium text-sr-text group-hover:text-sr-primary group-hover:translate-x-1 transition-all duration-300 leading-snug">
                              {pkg.name}
                            </p>
                            {pkg.popular && (
                              <span className="text-[9.5px] font-medium text-sr-primary border border-sr-primary rounded-[8px] px-2 py-0.5 shrink-0">Popular</span>
                            )}
                          </div>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-20 mt-1.5 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[11.5px] text-sr-text/45 leading-relaxed mb-1">{pkg.subtitle}</p>
                            <p className="text-[12px] font-semibold text-sr-text/70">
                              {tr(TX.from, lang)} {formatPrice(pkg.price)}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          size={14}
                          className={`shrink-0 mt-0.5 transition-all duration-200 ${hovered ? "text-sr-primary translate-x-0.5" : "text-sr-text/25"}`}
                        />
                      </div>
                    </MLink>
                  );
                })}
              </div>
            ))}
          </StaggerContainer>
        )}

        {/* Packages shown in "All" tab */}
        {showPackagesInAll && (
          <StaggerContainer key={`pk-${activeCategory}`} stagger={0.04} delayChildren={0.2} className="hidden sm:grid grid-cols-3 gap-x-8 mt-0">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {mainPackages.filter((_, i) => i % 3 === col).map((pkg) => {
                  const hovered = hoveredSlug === pkg.id;
                  return (
                    <MLink
                      key={pkg.id}
                        variants={itemVariants.up}
                      href="/packages"
                      className="group relative block border-t border-sr-border py-4"
                      onMouseEnter={() => setHoveredSlug(pkg.id)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <span aria-hidden className="pointer-events-none absolute left-0 -top-px h-px w-full origin-left scale-x-0 bg-sr-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[14px] font-medium text-sr-text group-hover:text-sr-primary group-hover:translate-x-1 transition-all duration-300 leading-snug">
                              {pkg.name}
                            </p>
                            {pkg.popular && (
                              <span className="text-[9.5px] font-medium text-sr-primary border border-sr-primary rounded-[8px] px-2 py-0.5 shrink-0">Popular</span>
                            )}
                          </div>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-20 mt-1.5 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[11.5px] text-sr-text/45 leading-relaxed mb-1">{pkg.subtitle}</p>
                            <p className="text-[12px] font-semibold text-sr-text/70">
                              {tr(TX.from, lang)} {formatPrice(pkg.price)}
                            </p>
                          </div>
                        </div>
                        <ArrowRight
                          size={14}
                          className={`shrink-0 mt-0.5 transition-all duration-200 ${hovered ? "text-sr-primary translate-x-0.5" : "text-sr-text/25"}`}
                        />
                      </div>
                    </MLink>
                  );
                })}
              </div>
            ))}
          </StaggerContainer>
        )}

        {/* Mobile */}
        <StaggerContainer key={`m-${activeCategory}`} stagger={0.03} className="sm:hidden">
          {!showPackages && filtered.map((service) => (
            <MLink key={service.slug}
                        variants={itemVariants.up} href={`/services/${serviceSlug(service.slug)}`} className="relative flex items-center justify-between border-t border-sr-border py-4 group"><span aria-hidden className="pointer-events-none absolute left-0 -top-px h-px w-full origin-left scale-x-0 bg-sr-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <div>
                <p className="text-[14px] font-medium text-sr-text">{tr(service.title, lang)}</p>
                <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(service.price)}</p>
              </div>
              <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors" />
            </MLink>
          ))}
          {(showPackages || showPackagesInAll) && mainPackages.map((pkg) => (
            <MLink key={pkg.id}
                        variants={itemVariants.up} href="/packages" className="relative flex items-center justify-between border-t border-sr-border py-4 group"><span aria-hidden className="pointer-events-none absolute left-0 -top-px h-px w-full origin-left scale-x-0 bg-sr-text transition-transform duration-500 ease-out group-hover:scale-x-100" />
              <div className="flex items-center gap-2">
                <p className="text-[14px] font-medium text-sr-text">{pkg.name}</p>
                {pkg.popular && (
                  <span className="text-[9.5px] font-medium text-sr-primary border border-sr-primary rounded-[8px] px-2 py-0.5 shrink-0">Popular</span>
                )}
              </div>
              <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors" />
            </MLink>
          ))}
        </StaggerContainer>

      </div>
    </section>
  );
}
