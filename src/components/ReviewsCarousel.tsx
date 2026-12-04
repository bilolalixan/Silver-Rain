"use client";

import { useState } from "react";
import { Star, ArrowLeft, ArrowRight } from "lucide-react";
import { useReviews } from "@/lib/CatalogContext";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { motion } from "framer-motion";
import { CountUpText, FadeUp, StaggerContainer, TextReveal } from "@/components/motion";

const blurItem = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } },
};

const PER_PAGE = 3;

function Stars({ n, size = 14 }: { n: number; size?: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: n }).map((_, j) => (
        <Star key={j} size={size} className="fill-sr-text text-sr-text" />
      ))}
    </div>
  );
}

export default function ReviewsCarousel() {
  const REVIEWS = useReviews();
  const { lang } = useLang();
  const [index, setIndex] = useState(0);
  const total = REVIEWS.length;
  if (!total) return null;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);
  const visible = Array.from({ length: Math.min(PER_PAGE, total) }, (_, k) => REVIEWS[(index + k) % total]);

  return (
    <section className="bg-sr-bg py-16 md:py-24">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">

        {/* Header: title on the left, rating summary on the right */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 mb-10 md:mb-14">
          <div>
            <FadeUp>
              <p className="text-[12px] text-sr-text/50 mb-4">{tr(TX.reviewsLabel, lang)}</p>
            </FadeUp>
            <TextReveal
              text={tr(TX.reviewsTitle, lang)}
              tag="h2"
              className="text-[36px] md:text-[56px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05] max-w-xl"
              delay={0.1}
            />
          </div>

          <FadeUp delay={0.2} className="flex items-end gap-10 md:gap-14">
            <div>
              <p className="text-[48px] md:text-[64px] font-semibold text-sr-text leading-none tracking-[-0.03em]"><CountUpText text="5.0" /></p>
              <div className="mt-3"><Stars n={5} /></div>
              <p className="mt-2 text-[13px] text-sr-text/55">{tr(TX.reviewsRating, lang)}</p>
            </div>
            <div>
              <p className="text-[32px] md:text-[40px] font-semibold text-sr-text leading-none tracking-[-0.02em] whitespace-nowrap"><CountUpText text="20 000+" duration={2} /></p>
              <p className="mt-2 text-[13px] text-sr-text/55">{tr(TX.reviewsGuests, lang)}</p>
            </div>
          </FadeUp>
        </div>

        {/* Reviews: three side by side on desktop, one on phones */}
        <StaggerContainer key={index} stagger={0.1} className="grid grid-cols-1 md:grid-cols-3 gap-x-10 border-t border-sr-border">
          {visible.map((review, k) => (
            <motion.figure
              variants={blurItem}
              key={`${review.name}-${(index + k) % total}`}
              className={`group/rev flex flex-col pt-8 md:pt-10 ${k > 0 ? "hidden md:flex" : ""}`}
            >
              <Stars n={review.rating} size={13} />
              <blockquote className="mt-5 text-[17px] md:text-[18px] text-sr-text/85 leading-[1.65] flex-1">
                {tr(review.text, lang)}
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-sr-surface transition-colors duration-300 group-hover/rev:bg-sr-text group-hover/rev:text-sr-bg flex items-center justify-center text-sr-text font-semibold text-[13px] shrink-0">
                  {review.avatar}
                </span>
                <span>
                  <span className="block text-[15px] font-semibold text-sr-text leading-tight">{review.name}</span>
                  <span className="block text-[13px] text-sr-text/50 mt-0.5">{review.service}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </StaggerContainer>

        {/* Navigation */}
        {total > 1 && (
          <div className="flex items-center gap-4 mt-10 md:mt-12">
            <button onClick={prev} aria-label="prev" className="w-12 h-12 rounded-full inline-flex items-center justify-center bg-sr-text/[0.07] text-sr-text hover:bg-sr-text hover:text-sr-bg hover:scale-110 active:scale-95 transition-all duration-300">
              <ArrowLeft size={17} />
            </button>
            <button onClick={next} aria-label="next" className="w-12 h-12 rounded-full inline-flex items-center justify-center bg-sr-text/[0.07] text-sr-text hover:bg-sr-text hover:text-sr-bg hover:scale-110 active:scale-95 transition-all duration-300">
              <ArrowRight size={17} />
            </button>
            <span className="ml-2 text-[13px] text-sr-text/50 tabular-nums">
              {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
