"use client";

import BookingForm from "./BookingForm";
import { Phone, Clock } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

export default function BookingPage() {
  const { lang } = useLang();

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">

      {/* Header */}
      <section className="py-16 md:py-20 border-b border-sr-border text-center">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[11px] tracking-[0.06em] text-sr-text mb-4">{tr(TX.bkLabel, lang)}</p>
          <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
            {tr(TX.bkTitle, lang)}
          </h1>
          <p className="text-[15px] text-sr-text max-w-lg mx-auto leading-[1.75]">
            {tr(TX.reply15, lang)}
          </p>
        </div>
      </section>

      {/* Form + Sidebar */}
      <section className="py-14 md:py-16">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-14">

            {/* Form */}
            <div className="lg:col-span-2 bg-transparent border border-sr-border rounded-[8px] p-7 md:p-10">
              <BookingForm />
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Contact ways */}
              <div className="bg-transparent border border-sr-border rounded-[8px] p-6">
                <h3 className="text-[14px] font-semibold text-sr-text mb-5">{tr(TX.bkWays, lang)}</h3>
                <div className="space-y-3">
                  <a
                    href="tel:+998555180077"
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 bg-sr-bg rounded-[8px] flex items-center justify-center shrink-0">
                      <Phone size={15} className="text-sr-text" />
                    </div>
                    <div>
                      <div className="text-[13.5px] font-medium text-sr-text group-hover:opacity-70 transition-opacity">{tr(TX.bkCall, lang)}</div>
                      <div className="text-[12px] text-sr-text">+998 55 518 00 77</div>
                    </div>
                  </a>
                  <a
                    href="https://wa.me/998555180077"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 bg-sr-bg rounded-[8px] flex items-center justify-center shrink-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347"/></svg>
                    </div>
                    <div>
                      <div className="text-[13.5px] font-medium text-sr-text group-hover:opacity-70 transition-opacity">WhatsApp</div>
                      <div className="text-[12px] text-sr-text">{tr(TX.bkFastReply, lang)}</div>
                    </div>
                  </a>
                  <a
                    href="https://t.me/silverrain_uz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 bg-sr-bg rounded-[8px] flex items-center justify-center shrink-0">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="#229ED9"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.8 13.9l-2.97-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.832.66z"/></svg>
                    </div>
                    <div>
                      <div className="text-[13.5px] font-medium text-sr-text group-hover:opacity-70 transition-opacity">Telegram</div>
                      <div className="text-[12px] text-sr-text">@silverrain_uz</div>
                    </div>
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="bg-transparent border border-sr-border rounded-[8px] p-6">
                <div className="flex items-center gap-2.5 mb-4">
                  <Clock size={14} className="text-sr-text" />
                  <h3 className="text-[14px] font-semibold text-sr-text">{tr(TX.contactHours, lang)}</h3>
                </div>
                <div className="space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-[13px] text-sr-text">{tr(TX.everyday, lang)}</span>
                    <span className="text-[13px] font-medium text-sr-text">11:00–23:00</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
