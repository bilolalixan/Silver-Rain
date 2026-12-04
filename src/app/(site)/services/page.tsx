"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { FadeUp, TextReveal } from "@/components/motion";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"] as const;
type Branch = (typeof BRANCHES)[number];

export default function ServicesPage() {
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const { lang } = useLang();
  const [activeBranch, setActiveBranch] = useState<Branch>("Silver Rain");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const branchServices = SERVICES.filter((s) => {
    if (activeBranch === "Silver Rain Ayol") return s.branch === "Silver Rain Ayol";
    return !("branch" in s) || !s.branch || s.branch === activeBranch;
  });

  const categorySet = new Set<string>();
  const rawCategories = branchServices.reduce<(typeof branchServices)[0]["category"][]>((acc, s) => {
    if (!categorySet.has(s.category.ru)) { categorySet.add(s.category.ru); acc.push(s.category); }
    return acc;
  }, []);
  // Ayol filialida Eksklyuziv avval, Premium keyin
  const AYOL_ORDER = ["Эксклюзив программы", "Премиум программы"];
  const categories = activeBranch === "Silver Rain Ayol"
    ? [...rawCategories].sort((a, b) => {
        const ai = AYOL_ORDER.indexOf(a.ru);
        const bi = AYOL_ORDER.indexOf(b.ru);
        if (ai === -1 && bi === -1) return 0;
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      })
    : rawCategories;

  const filtered = activeCategory
    ? branchServices.filter((s) => s.category.ru === activeCategory)
    : branchServices;

  const showPackages = activeBranch !== "Silver Rain Ayol" && activeCategory === "packages";

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* ── Hero header ─────────────────────────────────────── */}
      <section className="pt-16 pb-10 md:pt-20 md:pb-12">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <FadeUp>
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]/35 inline-block" />
              {tr(TX.svcPageLabel, lang)}
            </p>
          </FadeUp>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <TextReveal
              text={tr(TX.svcPageTitle, lang)}
              tag="h1"
              className="text-[44px] md:text-[62px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.06]"
              delay={0.05}
              stagger={0.07}
            />
            <p className="text-[14px] text-sr-text max-w-[340px] leading-[1.75] mb-1">
              {tr(TX.svcPageSubtitle, lang)}
            </p>
          </div>
        </div>
      </section>

      {/* ── Branch filter ────────────────────────────────────── */}
      <div className="border-b border-sr-border py-4">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex gap-3 flex-wrap">
          {BRANCHES.map((branch) => (
            <button
              key={branch}
              onClick={() => { setActiveBranch(branch); setActiveCategory(null); }}
              className={`px-6 py-2.5 rounded-[8px] text-[13px] font-medium tracking-[0.01em] transition-all duration-200 ${
                activeBranch === branch
                  ? "bg-sr-primary text-white"
                  : "border border-sr-primary text-sr-text hover:bg-sr-primary/10"
              }`}
            >
              {branch}
            </button>
          ))}
        </div>
      </div>

      {/* ── Sticky category tabs ─────────────────────────────── */}
      <div className="sticky top-0 z-30 bg-sr-bg border-b border-sr-border py-3">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            <button
              onClick={() => setActiveCategory(null)}
              className={`shrink-0 px-5 h-9 rounded-[8px] text-[13px] font-medium transition-all duration-200 ${
                activeCategory === null
                  ? "bg-sr-text text-[#EDEDED] dark:text-[#111111] font-medium"
                  : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20 font-normal"
              }`}
            >
              {tr(TX.svcAll, lang)}
            </button>
            {activeBranch !== "Silver Rain Ayol" && (
              <button
                onClick={() => setActiveCategory(activeCategory === "packages" ? null : "packages")}
                className={`shrink-0 px-5 h-9 rounded-[8px] text-[13px] transition-all duration-200 ${
                  activeCategory === "packages"
                    ? "bg-sr-text text-[#EDEDED] dark:text-[#111111] font-medium"
                    : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20 font-normal"
                }`}
              >
                {tr(TX.navPackages, lang)}
              </button>
            )}
            {categories.map((cat) => (
              <button
                key={cat.ru}
                onClick={() => setActiveCategory(activeCategory === cat.ru ? null : cat.ru)}
                className={`shrink-0 px-5 h-9 rounded-[8px] text-[13px] transition-all duration-200 ${
                  activeCategory === cat.ru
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

      {/* ── Services list ────────────────────────────────────── */}
      <section className="py-10 md:py-14">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          <p className="text-[12px] text-sr-text/40 mb-8 tracking-wide">
            {showPackages ? PACKAGES.length : filtered.length} {showPackages ? tr(TX.packagesCount, lang) : tr(TX.svcPageLabel, lang).toLowerCase()}
          </p>

          {/* Packages list (Silver Rain only) */}
          {showPackages && (
            <>
              <div className="hidden sm:grid grid-cols-3 gap-x-8">
                {PACKAGES.filter((p) => p.branch === activeBranch).map((pkg) => {
                  const hovered = hoveredSlug === pkg.id;
                  return (
                    <Link
                      key={pkg.id}
                      href={`/packages/${pkg.id}`}
                      className="group block border-t border-sr-border py-5"
                      onMouseEnter={() => setHoveredSlug(pkg.id)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors leading-snug">
                              {pkg.name}
                            </p>
                            {pkg.popular && (
                              <span className="text-[10px] font-medium text-sr-primary border border-sr-primary rounded-[8px] px-2 py-0.5">Popular</span>
                            )}
                          </div>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-32 mt-2 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[12px] text-sr-text/45 leading-relaxed mb-1.5">{pkg.subtitle}</p>
                            <ul className="space-y-0.5 mb-1.5">
                              {pkg.services.slice(0, 3).map((s, i) => (
                                <li key={i} className="text-[11.5px] text-sr-text/50 flex items-center gap-1.5">
                                  <span className="w-1 h-1 rounded-full bg-sr-primary/40 shrink-0" />
                                  {typeof s === "string" ? s : (s as Record<string,string>)[lang] ?? (s as Record<string,string>)["ru"]}
                                </li>
                              ))}
                            </ul>
                            <p className="text-[12.5px] font-semibold text-sr-text/70">
                              {tr(TX.from, lang)} {formatPrice(pkg.price)}
                            </p>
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
              <div className="sm:hidden">
                {PACKAGES.filter((p) => p.branch === activeBranch).map((pkg) => (
                  <Link key={pkg.id} href={`/packages/${pkg.id}`} className="flex items-center justify-between border-t border-sr-border py-4 group">
                    <div>
                      <p className="text-[14px] font-medium text-sr-text">{pkg.name}</p>
                      <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(pkg.price)}</p>
                    </div>
                    <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors" />
                  </Link>
                ))}
              </div>
            </>
          )}

          {/* Services Desktop 3-col */}
          {!showPackages && <div className="hidden sm:grid grid-cols-3 gap-x-8">
            {[0, 1, 2].map((col) => (
              <div key={col}>
                {filtered.filter((_, i) => i % 3 === col).map((service) => {
                  const hovered = hoveredSlug === service.slug;
                  return (
                    <Link
                      key={service.slug}
                      href={`/services/${service.slug}`}
                      className="group block border-t border-sr-border py-5"
                      onMouseEnter={() => setHoveredSlug(service.slug)}
                      onMouseLeave={() => setHoveredSlug(null)}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors leading-snug">
                            {tr(service.title, lang)}
                          </p>
                          <div className={`overflow-hidden transition-all duration-300 ${hovered ? "max-h-24 mt-2 opacity-100" : "max-h-0 opacity-0"}`}>
                            <p className="text-[12px] text-sr-text/45 leading-relaxed line-clamp-2 mb-1.5">
                              {tr(service.description, lang)}
                            </p>
                            <p className="text-[12.5px] font-semibold text-sr-text/70">
                              {tr(TX.from, lang)} {formatPrice(service.price)}
                            </p>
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
          </div>}

          {/* Mobile single col */}
          {!showPackages && <div className="sm:hidden">
            {filtered.map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`} className="flex items-center justify-between border-t border-sr-border py-4 group">
                <div>
                  <p className="text-[14px] font-medium text-sr-text">{tr(service.title, lang)}</p>
                  <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(service.price)}</p>
                </div>
                <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary transition-colors" />
              </Link>
            ))}
          </div>}

        </div>
      </section>


    </div>
  );
}
