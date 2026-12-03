"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, Phone, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { BRANCHES as DEFAULT_BRANCHES } from "@/lib/data";
import { useBranches } from "@/lib/useBranches";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

type BranchData = typeof DEFAULT_BRANCHES[number];

function BranchCard({ branch, index }: { branch: BranchData; index: number }) {
  const [active, setActive] = useState(0);
  const { lang } = useLang();

  const prev = (e: React.MouseEvent) => {
    e.preventDefault();
    setActive((i) => (i - 1 + branch.photos.length) % branch.photos.length);
  };
  const next = (e: React.MouseEvent) => {
    e.preventDefault();
    setActive((i) => (i + 1) % branch.photos.length);
  };

  const mapsUrl = `https://yandex.uz/maps/?ll=${branch.lng},${branch.lat}&z=17&pt=${branch.lng},${branch.lat}`;

  return (
    <div className="group bg-transparent border border-sr-border rounded-2xl overflow-hidden hover:border-sr-text/20 transition-all duration-300">

      {/* Photo */}
      <div className="relative aspect-[3/2] overflow-hidden bg-[#EAE7E2]">
        <Image
          key={active}
          src={branch.photos[active]}
          alt={branch.name}
          fill
          className="object-cover transition-all duration-500 group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, 33vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        <div className="absolute top-3 left-3">
          <span className="text-[11px] font-medium text-white/60 tracking-[0.04em]">0{index + 1}</span>
        </div>

        <button onClick={prev} aria-label="Previous photo" className="absolute left-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/70">
          <ChevronLeft size={15} />
        </button>
        <button onClick={next} aria-label="Next photo" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/70">
          <ChevronRight size={15} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 px-4 pb-4 flex items-end justify-between">
          <h3 className="text-[17px] font-semibold text-white tracking-[-0.01em] leading-tight">{branch.name}</h3>
          <div className="flex gap-1.5 mb-0.5">
            {branch.photos.map((_, i) => (
              <button key={i} onClick={(e) => { e.preventDefault(); setActive(i); }}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === active ? "true" : undefined}
                className={`rounded-full transition-all duration-200 p-1.5 -m-1.5 ${i === active ? "w-4 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="px-4 py-4 flex flex-col gap-2.5">
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2.5 group/loc">
          <MapPin size={13} className="text-sr-text/35 shrink-0 mt-0.5" />
          <div>
            <span className="text-[12.5px] text-sr-text/55 leading-[1.55] group-hover/loc:text-sr-text transition-colors block">
              {tr(branch.address, lang)}
            </span>
            <span className="text-[11px] text-sr-text/35">{tr(branch.landmark, lang)}</span>
          </div>
        </a>

        <div className="flex items-center justify-between pt-2.5 border-t border-sr-border">
          <a href={`tel:${branch.phone.replace(/[\s-]/g, "")}`} className="flex items-center gap-2 text-[12.5px] text-sr-text/55 hover:text-sr-text transition-colors">
            <Phone size={12} className="text-sr-text/35" />
            {branch.phone}
          </a>
          <div className="flex items-center gap-1.5 text-[11.5px] text-sr-text/40">
            <Clock size={11} className="text-sr-text/30" />
            {tr(branch.hours, lang)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BranchesSection() {
  const { lang } = useLang();
  const BRANCHES = useBranches();
  return (
    <section className="py-16 md:py-20 border-t border-sr-border">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-3">
              {tr(TX.branchesLabel, lang)}
            </p>
            <h2 className="text-[26px] md:text-[32px] font-semibold text-sr-text tracking-[-0.02em]">
              {tr(TX.branchesTitle, lang)}
            </h2>
          </div>
          <span className="text-[13px] text-sr-text/40">{BRANCHES.length} {tr(TX.branchesCount, lang)}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BRANCHES.map((branch, i) => (
            <BranchCard key={branch.id} branch={branch} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
