"use client";

import { FadeUp, StaggerContainer, StaggerItem, ScaleIn } from "@/components/motion";
import Link from "next/link";
import { Check, ArrowRight, Sparkles, Gift } from "lucide-react";
import { usePackages } from "@/lib/CatalogContext";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { useState } from "react";
import BranchTabs from "@/components/BranchTabs";
import { packageSlug } from "@/lib/slugMap";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"] as const;
type Branch = (typeof BRANCHES)[number];


export default function PackagesPage() {
  const PACKAGES = usePackages();
  const { lang } = useLang();
  const [activeBranch, setActiveBranch] = useState<Branch>("Silver Rain");

  const filtered = PACKAGES.filter((p) => p.branch === activeBranch);

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Header */}
      <section className="pt-16 md:pt-20 pb-10 md:pb-12 text-center">
        <FadeUp>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">{tr(TX.pkgLabel, lang)}</p>
            <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
              {tr(TX.pkgTitle, lang)}
            </h1>
            <p className="text-[15px] text-sr-text max-w-lg mx-auto leading-[1.75] mb-9">
              {tr(TX.pkgSubtitle, lang)}
            </p>
            <BranchTabs items={BRANCHES} active={activeBranch} onChange={setActiveBranch} />
          </div>
        </FadeUp>
      </section>

      {/* Packages grid */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <StaggerContainer className="max-w-[1200px] mx-auto border-t border-sr-border">
            {filtered.map((pkg, i) => (
              <StaggerItem key={pkg.id}>
                <article className="group grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 py-10 md:py-14 border-b border-sr-border">
                  {/* Name */}
                  <div className="md:col-span-4">
                    <div className="flex items-center gap-3 mb-5">
                      <span className="text-[12px] text-sr-text/40 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      {pkg.seasonal && (
                        <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-[8px] bg-sr-text text-sr-bg">
                          <Sparkles size={11} strokeWidth={1.75} /> {tr(TX.bkNewYearCat, lang)}
                        </span>
                      )}
                      {pkg.popular && (
                        <span className="text-[11px] px-2.5 py-1 rounded-[8px] bg-sr-primary text-white">
                          {tr(TX.pkgPopular, lang)}
                        </span>
                      )}
                    </div>
                    {pkg.subtitle && <p className="text-[12px] text-sr-text/50 mb-2">{pkg.subtitle}</p>}
                    <h2 className="text-[32px] md:text-[40px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05]">
                      {pkg.name}
                    </h2>
                    {tr(pkg.description, lang) && (
                      <p className="mt-3 text-[14px] text-sr-text/60 leading-[1.6] max-w-[300px]">{tr(pkg.description, lang)}</p>
                    )}
                    {pkg.seasonal && tr(pkg.extra, lang) && (
                      <p className="mt-3 inline-flex items-center gap-2 text-[13px] text-sr-text/75">
                        <Gift size={14} strokeWidth={1.75} /> {tr(pkg.extra, lang)}
                      </p>
                    )}
                    <Link
                      href={`/packages/${packageSlug(pkg.id)}`}
                      className="mt-5 inline-flex items-center gap-2 text-[13px] text-sr-text/60 hover:text-sr-text transition-colors"
                    >
                      {tr(TX.details, lang)} <ArrowRight size={13} />
                    </Link>
                  </div>

                  {/* What's included */}
                  <ul className="md:col-span-4 space-y-3 md:pt-9">
                    {pkg.services.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-[14px] leading-snug text-sr-text/80">
                        <Check size={14} className="shrink-0 mt-0.5 text-sr-text/50" />
                        {tr(s, lang)}
                      </li>
                    ))}
                  </ul>

                  {/* Prices */}
                  <div className="md:col-span-4 md:pt-9 flex flex-col">
                    <div className="divide-y divide-sr-border border-y border-sr-border">
                      {pkg.options.map((opt, idx) => (
                        <div key={idx} className="flex items-baseline justify-between gap-4 py-3.5">
                          <div>
                            <p className="text-[13px] text-sr-text/70">{tr(opt.label, lang)}</p>
                            {opt.extra > 0 && (
                              <p className="text-[11px] text-sr-text/45 mt-0.5">
                                {tr(TX.pkgExtraGuest, lang)}: +{formatPrice(opt.extra)}
                              </p>
                            )}
                          </div>
                          <p className="text-[20px] font-semibold text-sr-text tracking-[-0.01em] whitespace-nowrap">
                            {formatPrice(opt.price)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Link
                      href="/booking"
                      className="mt-6 block w-full text-center py-3.5 text-[13.5px] font-medium rounded-[8px] bg-sr-primary text-white hover:opacity-85 transition-opacity"
                    >
                      {tr(TX.pkgChoose, lang)}
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeUp delay={0.2}>
          <p className="text-center mt-10 text-[13px] text-sr-text">
            {tr(TX.pkgCustomCta, lang)}{" "}
            <Link href="/contact" className="text-sr-text underline underline-offset-4 hover:opacity-60 transition-opacity">
              {tr(TX.pkgCustomLink, lang)}
            </Link>
          </p>
          </FadeUp>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 md:py-20 bg-sr-bg">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <ScaleIn>
          <div className="bg-sr-primary rounded-[8px] px-10 md:px-16 py-14 text-center max-w-3xl mx-auto">
            <p className="text-[11px] tracking-[0.06em] text-white/35 mb-4">{tr(TX.pkgCtaLabel, lang)}</p>
            <h2 className="text-[28px] md:text-[36px] font-semibold text-white tracking-[-0.02em] leading-[1.1] mb-4">
              {tr(TX.pkgCtaTitle, lang)}
            </h2>
            <p className="text-[14px] text-white/45 mb-8 leading-[1.75] max-w-md mx-auto">
              {tr(TX.pkgCtaDesc, lang)}
            </p>
            <Link
              href="/services"
              className="inline-flex items-center gap-2.5 bg-sr-surface text-sr-text font-medium text-[14px] px-7 h-12 rounded-[8px] hover:bg-sr-bg transition-colors"
            >
              {tr(TX.allServices, lang)} <ArrowRight size={14} />
            </Link>
          </div>
          </ScaleIn>
        </div>
      </section>

    </div>
  );
}
