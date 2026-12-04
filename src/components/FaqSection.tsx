"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { FAQ, ft } from "@/lib/faq";
import { motion } from "framer-motion";
import { FadeUp, ImageReveal, ParallaxImage, StaggerContainer, TextReveal, itemVariants } from "@/components/motion";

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

  const FAQS = FAQ.map((f, i) => ({
    q: c(content, `faq${i + 1}_q`, ft(f.q, lang), lang),
    a: c(content, `faq${i + 1}_a`, ft(f.a, lang), lang),
  }));

  return (
    <section className="bg-sr-bg py-20 md:py-28">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 lg:items-stretch">

          {/* LEFT — stretches to match right column height */}
          <div className="flex flex-col h-full">
            <FadeUp>
            <p className="inline-flex items-center gap-2 text-[11px] tracking-[0.06em] text-sr-text mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]/35 inline-block" />
              {tr(TX.faqLabel, lang)}
            </p>
            </FadeUp>
            <TextReveal
              text={tr(TX.faqTitle, lang)}
              tag="h2"
              className="text-[38px] md:text-[48px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1] mb-8"
              delay={0.1}
            />

            {/* Photo fills remaining height */}
            <ImageReveal className="group/img relative rounded-[8px] overflow-hidden flex-1 min-h-[220px]">
              <ParallaxImage className="absolute inset-0" strength={30}>
              <Image
                src={c(content, "faq_image", "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80", lang)}
                alt="Silver Rain СПА Ташкент"
                fill
                className="object-cover object-top transition-transform duration-[1200ms] ease-out group-hover/img:scale-105"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              </ParallaxImage>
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
                  className="shrink-0 inline-flex items-center gap-2 bg-white/20 border border-white/20 text-white text-[13px] rounded-[8px] px-4 py-2 hover:bg-white hover:text-[#111111] transition-all duration-300 whitespace-nowrap"
                >
                  <span className="text-white/50 text-[10px]">✦</span>
                  {tr(TX.faqContactBtn, lang)}
                </Link>
              </div>
            </ImageReveal>
          </div>

          {/* RIGHT — accordion */}
          <StaggerContainer stagger={0.07} delayChildren={0.15} className="flex flex-col justify-start divide-y divide-[#111111]/8">
            {FAQS.map((faq, i) => {
              const isOpen = open === i;
              return (
                <motion.div key={i} variants={itemVariants.right}>
                  <button
                    onClick={() => setOpen(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between gap-4 py-5 text-left group transition-[padding] duration-300 hover:pl-2"
                  >
                    <span className={`text-[15px] md:text-[16px] leading-snug transition-colors ${
                      isOpen
                        ? "text-sr-text font-semibold"
                        : "text-sr-text group-hover:text-sr-text font-medium"
                    }`}>
                      {faq.q}
                    </span>
                    <span className={`shrink-0 w-7 h-7 rounded-full border flex items-center justify-center transition-all duration-300 group-hover:rotate-90 group-hover:bg-sr-text group-hover:text-sr-bg ${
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
                </motion.div>
              );
            })}
          </StaggerContainer>

        </div>
      </div>
    </section>
  );
}
