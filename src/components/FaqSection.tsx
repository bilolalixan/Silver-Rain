"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

type ContentMap = Record<string, { ru: string; uz: string; en: string }>;

function c(content: ContentMap, key: string, fallback: string, lang: string): string {
  const row = content[key];
  if (!row) return fallback;
  const val = (row as any)[lang] || row.ru;
  return val || fallback;
}

export default function FaqSection({ content = {} }: { content?: ContentMap }) {
  const { lang } = useLang();
  const [open, setOpen] = useState<number>(0);

  const FAQS = [
    { q: c(content, "faq1_q", tr(TX.faq1q, lang), lang), a: c(content, "faq1_a", tr(TX.faq1a, lang), lang) },
    { q: c(content, "faq2_q", tr(TX.faq2q, lang), lang), a: c(content, "faq2_a", tr(TX.faq2a, lang), lang) },
    { q: c(content, "faq3_q", tr(TX.faq3q, lang), lang), a: c(content, "faq3_a", tr(TX.faq3a, lang), lang) },
    { q: c(content, "faq4_q", tr(TX.faq4q, lang), lang), a: c(content, "faq4_a", tr(TX.faq4a, lang), lang) },
    { q: c(content, "faq5_q", tr(TX.faq5q, lang), lang), a: c(content, "faq5_a", tr(TX.faq5a, lang), lang) },
  ];

  return (
    <section className="bg-sr-bg py-20 md:py-28">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 lg:items-stretch">

          {/* LEFT — stretches to match right column height */}
          <div className="flex flex-col h-full">
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]/35 inline-block" />
              {tr(TX.faqLabel, lang)}
            </p>
            <h2 className="text-[38px] md:text-[48px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1] mb-8">
              {tr(TX.faqTitle, lang)}
            </h2>

            {/* Photo fills remaining height */}
            <div className="relative rounded-[8px] overflow-hidden flex-1 min-h-[220px]">
              <Image
                src={c(content, "faq_image", "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80", lang)}
                alt="Silver Rain консультация"
                fill
                className="object-cover object-top"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-white font-semibold text-[17px] leading-tight mb-1">
                    {tr(TX.faqContactQ, lang)}
                  </p>
                  <p className="text-white/55 text-[13px] leading-[1.5]">
                    {tr(TX.faqContactDesc, lang)}
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="shrink-0 inline-flex items-center gap-2 bg-white/20 border border-white/20 text-white text-[13px] rounded-[8px] px-4 py-2 hover:bg-white/30 transition-all whitespace-nowrap"
                >
                  <span className="text-white/50 text-[10px]">✦</span>
                  {tr(TX.faqContactBtn, lang)}
                </Link>
              </div>
            </div>
          </div>

          {/* RIGHT — accordion */}
          <div className="flex flex-col justify-start divide-y divide-[#111111]/8">
            {FAQS.map((faq, i) => {
              const isOpen = open === i;
              return (
                <div key={i}>
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-4 py-5 text-left group"
                  >
                    <span className={`text-[15px] md:text-[16px] leading-snug transition-colors ${
                      isOpen
                        ? "text-sr-text font-semibold"
                        : "text-sr-text group-hover:text-sr-text font-medium"
                    }`}>
                      {faq.q}
                    </span>
                    <span className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
                      isOpen
                        ? "border-sr-primary bg-sr-primary/6 text-sr-text"
                        : "border-sr-primary text-sr-text group-hover:border-sr-primary"
                    }`}>
                      {isOpen ? <X size={12} strokeWidth={2.5} /> : <Plus size={12} strokeWidth={2.5} />}
                    </span>
                  </button>
                  <div
                    className="overflow-hidden transition-all duration-300 ease-in-out"
                    style={{ maxHeight: isOpen ? "200px" : "0px" }}
                  >
                    <p className="text-[13.5px] text-sr-text leading-[1.8] pb-5 pr-10">
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}
