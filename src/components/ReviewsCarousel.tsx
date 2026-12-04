"use client";

import { useState } from "react";
import Image from "next/image";
import { Star, ArrowLeft, ArrowRight } from "lucide-react";
import { useReviews } from "@/lib/CatalogContext";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

const AVATARS = [
  "photo-1544161515-4ab6ce6db874",
  "photo-1559599101-f09722fb4948",
  "photo-1531746020798-e6953c6e8e04",
  "photo-1506794778202-cad84cf45f1d",
];

export default function ReviewsCarousel() {
  const REVIEWS = useReviews();
  const { lang } = useLang();
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
  const next = () => setIndex((i) => (i + 1) % REVIEWS.length);

  const visible = [
    REVIEWS[index % REVIEWS.length],
    REVIEWS[(index + 1) % REVIEWS.length],
  ];

  return (
    <section className="bg-sr-bg py-20 md:py-28">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1fr] gap-6 lg:gap-8 lg:items-stretch">

          {/* LEFT — heading + arrows */}
          <div className="lg:pt-2 flex flex-col h-full">
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-5">{tr(TX.reviewsLabel, lang)}</p>
            <h2 className="text-[40px] md:text-[52px] lg:text-[56px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-auto">
              {tr(TX.reviewsTitle, lang)}
            </h2>
            {/* Arrows */}
            <div className="flex items-center gap-3 mt-8">
              <button
                onClick={prev}
                aria-label="prev"
                className="carousel-arrow w-11 h-11"
              >
                <ArrowLeft size={16} />
              </button>
              <button
                onClick={next}
                aria-label="next"
                className="carousel-arrow w-11 h-11"
              >
                <ArrowRight size={16} />
              </button>
              {/* Dot indicators */}
              <div className="flex items-center gap-1.5 ml-2">
                {REVIEWS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Review ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    className={`rounded-full transition-all p-1.5 -m-1.5 ${
                      i === index
                        ? "w-4 h-1.5 bg-sr-primary"
                        : "w-1.5 h-1.5 bg-[#111111]/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* MIDDLE — two cards */}
          <div className="flex flex-col gap-4">
            {visible.map((review, i) => (
              <div
                key={`${review.name}-${i}`}
                className="bg-transparent rounded-[8px] p-6 flex flex-col gap-4 border border-sr-border transition-all duration-300"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: review.rating }).map((_, j) => (
                    <Star key={j} size={12} className="fill-sr-primary/60 text-sr-text" />
                  ))}
                </div>
                <p className="text-[14px] text-sr-text leading-[1.7] flex-1">
                  {tr(review.text, lang)}
                </p>
                <div className="flex items-center gap-3 pt-3 border-t border-sr-border">
                  <div className="w-9 h-9 rounded-full bg-sr-surface/80 flex items-center justify-center text-sr-text font-semibold text-[12px] shrink-0">
                    {review.avatar}
                  </div>
                  <div>
                    <p className="text-sr-text text-[13px] font-semibold leading-none mb-0.5">{review.name}</p>
                    <p className="text-sr-text text-[11px]">{review.service}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* RIGHT — rating card */}
          <div className="rounded-[8px] border border-sr-border bg-transparent min-h-[420px] flex flex-col items-center justify-center gap-6 p-8">
            {/* Score */}
            <div className="flex flex-col items-center gap-3">
              <span className="text-[80px] font-semibold text-sr-text leading-none tracking-[-0.04em]">5.0</span>
              <div className="flex gap-1.5">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} size={18} className="fill-sr-primary text-sr-primary" />
                ))}
              </div>
              <p className="text-[11px] tracking-[0.08em] text-sr-text/40">
                {tr(TX.reviewsRating, lang)}
              </p>
            </div>

            {/* Divider */}
            <div className="w-12 h-px bg-sr-border" />

            {/* Stats */}
            <div className="flex flex-col items-center gap-1">
              <span className="text-[32px] font-semibold text-sr-text leading-none tracking-[-0.02em]">20 000+</span>
              <p className="text-[12px] text-sr-text/40">{tr(TX.reviewsGuests, lang)}</p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
