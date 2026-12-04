"use client";

import BookingForm from "./BookingForm";
import { FadeUp } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

export default function BookingPage() {
  const { lang } = useLang();

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">
      {/* Header */}
      <section className="pt-16 md:pt-20 pb-10 md:pb-14 text-center">
        <FadeUp>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">{tr(TX.bkLabel, lang)}</p>
            <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
              {tr(TX.bkTitle, lang)}
            </h1>
            <p className="text-[15px] text-sr-text/70 max-w-lg mx-auto leading-[1.75]">{tr(TX.reply15, lang)}</p>
          </div>
        </FadeUp>
      </section>

      {/* Form */}
      <section className="pb-16 md:pb-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <BookingForm />
        </div>
      </section>
    </div>
  );
}
