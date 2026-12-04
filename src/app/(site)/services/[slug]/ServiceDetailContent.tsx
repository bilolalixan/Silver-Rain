"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import { BLOG_POSTS } from "@/lib/data";
import type { ServiceItem } from "@/lib/catalogMap";
import { formatPrice } from "@/lib/utils";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { serviceSlug } from "@/lib/slugMap";

type Service = ServiceItem;

type Props = {
  service: Service;
  related: Service[];
  blogPosts: typeof BLOG_POSTS;
};

export default function ServiceDetailContent({ service, related, blogPosts }: Props) {
  const { lang } = useLang();

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Back */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-8 pb-4">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[13px] text-sr-text/45 hover:text-sr-text transition-colors"
        >
          <ArrowLeft size={14} /> {tr(TX.sdBack, lang)}
        </Link>
      </div>

      {/* Hero text */}
      <section className="max-w-[1400px] mx-auto px-6 md:px-10 pt-8 pb-16 md:pb-20">
        <div className="max-w-3xl">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-4">
            {tr(service.category, lang)} · Silver Rain
          </p>
          <h1 className="text-[48px] md:text-[68px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05] mb-6">
            {tr(service.title, lang)}
          </h1>
          <p className="text-[16px] text-sr-text/55 leading-[1.8] max-w-xl">
            {tr(service.description, lang)}
          </p>
        </div>
      </section>

      {/* Main content */}
      <section className="border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-16 md:py-20 grid md:grid-cols-2 gap-16">

          {/* Left — benefits */}
          <div>
            <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
              {tr(TX.sdBenefits, lang)}
            </p>
            <ul className="space-y-4">
              {service.benefits.map((b, i) => (
                <li key={i} className="flex items-start gap-3 border-b border-sr-border pb-4">
                  <span className="w-5 h-5 rounded-full border border-sr-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={10} className="text-sr-primary" />
                  </span>
                  <span className="text-[14px] text-sr-text leading-snug">{tr(b, lang)}</span>
                </li>
              ))}
            </ul>

            {/* Areas */}
            {service.areas.length > 0 && (
              <div className="mt-10">
                <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-4">
                  {tr(TX.sdAreas, lang)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {service.areas.map((area, idx) => (
                    <span key={idx} className="px-4 py-2 border border-sr-border text-[13px] text-sr-text rounded-[8px]">
                      {tr(area, lang)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right — booking */}
          <div>
            <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
              {tr(TX.sdCost, lang)}
            </p>

            {/* Price card */}
            <div className="border border-sr-border rounded-[8px] px-6 py-5 mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] text-sr-text/60">
                <Clock size={13} />
                {tr(service.duration, lang)}
              </div>
              <p className="text-[22px] font-semibold text-sr-text tracking-[-0.02em]">
                {tr(TX.from, lang)} {formatPrice(service.price)}
              </p>
            </div>

            <Link
              href="/booking"
              className="block w-full text-center px-6 py-3.5 bg-sr-primary text-white text-[14px] font-medium rounded-[8px] hover:bg-[#333333] transition-colors mb-3"
            >
              {tr(TX.sdBook, lang)}
            </Link>
            <a
              href="https://t.me/silverrainuz"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center px-6 py-3.5 border border-sr-border text-sr-text text-[13.5px] hover:border-sr-text/30 transition-all rounded-[8px]"
            >
              {tr(TX.sdTelegram, lang)}
            </a>

            {/* Trust */}
            <div className="mt-8 pt-6 border-t border-sr-border space-y-3">
              {[tr(TX.sdFreeConsult, lang), tr(TX.sdCertified, lang), tr(TX.sdGuarantee, lang)].map((badge) => (
                <div key={badge} className="flex items-center gap-2.5 text-[13px] text-sr-text/60">
                  <Check size={12} className="text-sr-primary shrink-0" />
                  {badge}
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* About */}
      <section className="border-t border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-14 md:py-16 max-w-3xl">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
            {tr(TX.sdAbout, lang)}
          </p>
          <p className="text-[15px] text-sr-text leading-[1.85]">
            {tr(service.longDescription, lang)}
          </p>
        </div>
      </section>

      {/* Related */}
      <section className="border-t border-sr-border py-12 md:py-16">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/35 mb-6">
            {tr(TX.sdRelatedLabel, lang)}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {related.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${serviceSlug(s.slug)}`}
                className="group flex items-center justify-between border border-sr-border rounded-[8px] px-6 py-5 hover:border-sr-text/20 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200"
              >
                <div>
                  <p className="text-[15px] font-medium text-sr-text group-hover:text-sr-primary transition-colors">{tr(s.title, lang)}</p>
                  <p className="text-[12px] text-sr-text/40 mt-0.5">{formatPrice(s.price)}</p>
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
