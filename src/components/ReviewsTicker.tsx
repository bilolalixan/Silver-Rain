"use client";

import { Star } from "lucide-react";
import { useReviews } from "@/lib/CatalogContext";
import { useLang } from "@/lib/LanguageContext";
import { tr } from "@/lib/translations";

// Ikki marta takrorlab uzluksiz scroll ta'minlaymiz

export default function ReviewsTicker() {
  const REVIEWS = useReviews();
  const { lang } = useLang();
  const ITEMS = [...REVIEWS, ...REVIEWS];
  return (
    <div className="overflow-hidden mt-auto" style={{ maxHeight: "160px", maskImage: "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)" }}>
      <div
        className="flex flex-col gap-3"
        style={{
          animation: `ticker-up ${REVIEWS.length * 3.5}s linear infinite`,
        }}
      >
        {ITEMS.map((r, i) => (
          <div key={i} className="bg-white/10 rounded-[8px] px-4 py-3 shrink-0">
            <div className="flex items-center gap-1 mb-1">
              {Array.from({ length: r.rating }).map((_, j) => (
                <Star key={j} size={9} className="fill-white/60 text-white/60" />
              ))}
            </div>
            <p className="text-[12px] text-white/70 leading-[1.5] line-clamp-2">{tr(r.text, lang)}</p>
            <p className="text-[11px] text-white/40 mt-1.5 font-medium">{r.name}</p>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes ticker-up {
          0%   { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
      `}</style>
    </div>
  );
}
