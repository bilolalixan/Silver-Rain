"use client";

import { FadeUp, StaggerContainer, StaggerItem, ScaleIn } from "@/components/motion";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { usePackages } from "@/lib/CatalogContext";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { useState } from "react";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"] as const;
type Branch = (typeof BRANCHES)[number];

const BRANCH_LABELS: Record<Branch, string> = {
  "Silver Rain": "Silver Rain",
  "Silver Rain Bali": "Silver Rain Bali",
  "Silver Rain Ayol": "Silver Rain Ayol",
};

export default function PackagesPage() {
  const PACKAGES = usePackages();
  const { lang } = useLang();
  const [activeBranch, setActiveBranch] = useState<Branch>("Silver Rain");

  const filtered = PACKAGES.filter((p) => p.branch === activeBranch);

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Header */}
      <section className="py-16 md:py-20 border-b border-sr-primary text-center">
        <FadeUp>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">{tr(TX.pkgLabel, lang)}</p>
            <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
              {tr(TX.pkgTitle, lang)}
            </h1>
            <p className="text-[15px] text-sr-text max-w-lg mx-auto leading-[1.75]">
              {tr(TX.pkgSubtitle, lang)}
            </p>
          </div>
        </FadeUp>
      </section>

      {/* Branch filter */}
      <section className="py-8 border-b border-sr-primary">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex justify-center gap-3 flex-wrap">
          {BRANCHES.map((branch) => (
            <button
              key={branch}
              onClick={() => setActiveBranch(branch)}
              className={`px-6 py-2.5 rounded-[8px] text-[13px] font-medium tracking-[0.01em] transition-all duration-200 ${
                activeBranch === branch
                  ? "bg-sr-primary text-white"
                  : "border border-sr-primary text-sr-text hover:bg-sr-primary/10"
              }`}
            >
              {BRANCH_LABELS[branch]}
            </button>
          ))}
        </div>
      </section>

      {/* Packages grid */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {filtered.map((pkg) => (
              <StaggerItem key={pkg.id}>
              <div
                className={`relative rounded-[8px] overflow-hidden flex flex-col transition-all duration-300 ${
                  pkg.popular
                    ? "bg-sr-primary shadow-[0_16px_48px_rgba(0,0,0,0.22)]"
                    : "bg-sr-surface hover:shadow-[0_8px_32px_rgba(0,0,0,0.10)]"
                }`}
              >
                {pkg.popular && (
                  <div className="text-center py-2.5 bg-white/8 border-b border-white/10">
                    <span className="text-[10px] tracking-[0.06em] text-white/55 font-medium">
                      {tr(TX.pkgPopular, lang)}
                    </span>
                  </div>
                )}
                <div className="p-7 md:p-8 flex flex-col flex-1">
                  <div className="mb-6">
                    <p className={`text-[10px] tracking-[0.06em] mb-2.5 ${pkg.popular ? "text-white/40" : "text-sr-text"}`}>
                      {pkg.subtitle}
                    </p>
                    <h2 className={`text-[28px] font-semibold tracking-[-0.01em] ${pkg.popular ? "text-white" : "text-sr-text"}`}>
                      {pkg.name}
                    </h2>
                  </div>

                  <ul className="space-y-2.5 mb-8 flex-1">
                    {pkg.services.map((s, idx) => (
                      <li key={idx} className={`flex items-start gap-3 text-[13px] leading-snug ${pkg.popular ? "text-white/65" : "text-sr-text"}`}>
                        <Check size={13} className={`shrink-0 mt-0.5 ${pkg.popular ? "text-white/35" : "text-sr-text"}`} />
                        {tr(s, lang)}
                      </li>
                    ))}
                  </ul>

                  <div className={`space-y-4 mb-7 pt-6 border-t ${pkg.popular ? "border-white/10" : "border-sr-primary"}`}>
                    {pkg.options.map((opt, idx) => (
                      <div key={idx}>
                        <p className={`text-[11px] mb-0.5 ${pkg.popular ? "text-white/35" : "text-sr-text"}`}>{tr(opt.label, lang)}</p>
                        <p className={`text-[24px] font-semibold tracking-[-0.01em] ${pkg.popular ? "text-white" : "text-sr-text"}`}>
                          {formatPrice(opt.price)}
                        </p>
                        {opt.extra > 0 && (
                          <p className={`text-[11px] mt-0.5 ${pkg.popular ? "text-white/25" : "text-sr-text"}`}>
                            {tr(pkg.extra, lang).split(":")[0]}: +{formatPrice(opt.extra)}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <Link
                    href="/booking"
                    className={`block w-full text-center py-3.5 text-[13.5px] font-medium rounded-[8px] transition-colors ${
                      pkg.popular
                        ? "bg-sr-surface text-sr-text hover:bg-sr-bg"
                        : "bg-sr-primary text-white hover:bg-[#333333]"
                    }`}
                  >
                    {tr(TX.pkgChoose, lang)}
                  </Link>
                </div>
              </div>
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
