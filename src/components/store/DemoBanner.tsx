"use client";

import { Info } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick } from "@/lib/store/i18n";

export default function DemoBanner() {
  const { lang } = useLang();
  return (
    <div className="bg-sr-text/[0.05] border-b border-sr-border">
      <p className="max-w-[1400px] mx-auto px-6 md:px-10 py-2.5 flex items-center gap-2 text-[12.5px] text-sr-text/65">
        <Info size={13} className="shrink-0" /> {pick(S.demo, lang)}
      </p>
    </div>
  );
}
