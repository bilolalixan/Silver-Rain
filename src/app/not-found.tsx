"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppWidget from "@/components/WhatsAppWidget";
import CustomCursor from "@/components/CustomCursor";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

export default function NotFound() {
  const { lang } = useLang();

  return (
    <div className="sr-cursor-zone flex flex-col flex-1">
      <CustomCursor />
      <Header />
      <main className="flex-1 flex items-center justify-center pt-[68px] pb-24 px-6">
        <div className="max-w-[520px] mx-auto text-center">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-4">
            {tr(TX.notFoundEyebrow, lang)}
          </p>
          <h1 className="text-[96px] md:text-[140px] font-semibold text-sr-primary leading-none tracking-[-0.03em] mb-4">
            404
          </h1>
          <h2 className="text-[24px] md:text-[30px] font-semibold text-sr-text tracking-[-0.02em] mb-4">
            {tr(TX.notFoundTitle, lang)}
          </h2>
          <p className="text-[14px] text-sr-text/60 leading-[1.7] mb-9">
            {tr(TX.notFoundDesc, lang)}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 bg-sr-primary text-white font-medium text-[14px] px-7 h-12 rounded-full hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              {tr(TX.notFoundHome, lang)}
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sr-text/70 text-[14px] border border-sr-border px-7 h-12 rounded-full hover:bg-sr-border/30 hover:text-sr-text transition-all whitespace-nowrap"
            >
              {tr(TX.allServices, lang)} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
}
