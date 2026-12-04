"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { PackageItem } from "@/lib/catalogMap";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { packageSlug } from "@/lib/slugMap";

type Lang = string;
function t(obj: Record<string, string> | string, lang: Lang): string {
  if (typeof obj === "string") return obj;
  return obj[lang] ?? obj["ru"];
}

export default function PackageDetailContent({ pkg, others }: { pkg: PackageItem; others: PackageItem[] }) {
  const { lang } = useLang();

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Back */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-8 pb-4">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[13px] text-sr-text/45 hover:text-sr-text transition-colors"
        >
          <ArrowLeft size={14} />
          {tr(TX.pkgAllBack, lang)}
        </Link>
      </div>

      {/* Hero text */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 pt-8 pb-16 md:pb-20">
        <div className="max-w-3xl">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-4">
            {pkg.subtitle} · Silver Rain
          </p>
          <h1 className="text-[48px] md:text-[68px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05] mb-6">
            {pkg.name}
          </h1>
        </div>
      </section>

      {/* Main content */}
      <section className="border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16 md:py-20 grid md:grid-cols-2 gap-16">

          {/* What's included */}
          <div>
            <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
              {tr(TX.pkgWhatsIncl, lang)}
            </p>
            <ul className="space-y-4">
              {pkg.services.map((s, i) => (
                <li key={i} className="flex items-start gap-3 border-b border-sr-border pb-4">
                  <span className="w-5 h-5 rounded-full border border-sr-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={10} className="text-sr-primary" />
                  </span>
                  <span className="text-[14px] text-sr-text leading-snug">{t(s as Record<string, string>, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Pricing */}
          <div>
            <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
              {tr(TX.pkgPricing, lang)}
            </p>
            <div className="space-y-3">
              {pkg.options.map((opt, i) => (
                <div key={i} className="flex items-center justify-between border border-sr-border rounded-[8px] px-6 py-5">
                  <div>
                    <p className="text-[14px] font-medium text-sr-text">{t(opt.label as Record<string, string>, lang)}</p>
                    {opt.extra > 0 && (
                      <p className="text-[12px] text-sr-text/40 mt-0.5">
                        {tr(TX.pkgExtraGuest, lang)}: +{formatPrice(opt.extra)}
                      </p>
                    )}
                  </div>
                  <p className="text-[17px] font-semibold text-sr-text shrink-0 ml-4">{formatPrice(opt.price)}</p>
                </div>
              ))}
            </div>

            <Link
              href="/booking"
              className="mt-8 inline-flex items-center gap-2.5 bg-sr-primary text-white font-medium text-[14px] px-8 h-12 rounded-[8px] hover:bg-[#333333] transition-colors w-full justify-center"
            >
              {tr(TX.pkgBookThis, lang)}
              <ArrowRight size={14} />
            </Link>
          </div>

        </div>
      </section>

      {/* Other packages */}
      <section className="border-t border-sr-border py-12 md:py-16">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
            {tr(TX.pkgOthers, lang)}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {others.map((p) => (
              <Link
                key={p.id}
                href={`/packages/${packageSlug(p.id)}`}
                className="group flex items-center justify-between border border-sr-border rounded-[8px] px-6 py-5 hover:border-sr-text/20 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
              >
                <div>
                  <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors">{p.name}</p>
                  <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(p.price)}</p>
                </div>
                <ArrowRight size={14} className="text-sr-text/25 group-hover:text-sr-primary group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
