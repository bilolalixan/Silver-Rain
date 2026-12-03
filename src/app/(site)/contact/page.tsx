"use client";

import dynamic from "next/dynamic";
import { MapPin, Phone, Mail, Clock, MessageCircle } from "lucide-react";
import { useBranches } from "@/lib/useBranches";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";

const YandexMap = dynamic(() => import("@/components/YandexMap"), { ssr: false });

export default function ContactPage() {
  const { lang } = useLang();
  const BRANCHES = useBranches();

  return (
    <div className="pt-[72px] bg-sr-bg min-h-screen">

      {/* Header */}
      <section className="py-20 text-center border-b border-sr-border">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <p className="text-[11px] tracking-[0.06em] text-sr-text/50 mb-5">{tr(TX.contactLabel, lang)}</p>
          <h1 className="text-[42px] md:text-[58px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-5">
            {tr(TX.contactTitle, lang)}
          </h1>
          <p className="text-[15px] text-sr-text/55 max-w-md mx-auto leading-[1.75]">
            У нас 3 филиала в Ташкенте — выберите ближайший к вам.
          </p>
        </div>
      </section>

      {/* Branches — one after another */}
      {BRANCHES.map((branch, idx) => (
        <section key={branch.id} className="border-b border-sr-border py-16 md:py-20">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">

            {/* Branch label */}
            <div className="mb-10">
              <span className="text-[11px] tracking-[0.06em] text-sr-text/35 uppercase">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <h2 className="text-[28px] md:text-[36px] font-semibold text-sr-text tracking-[-0.02em] mt-1">
                {branch.name}
              </h2>
            </div>

            {/* Grid: info left, map right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">

              {/* Info */}
              <div className="space-y-6">

                <div className="flex gap-4">
                  <div className="w-11 h-11 bg-transparent border border-sr-border rounded-2xl flex items-center justify-center shrink-0">
                    <MapPin size={16} className="text-sr-text/50" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium text-sr-text/40 tracking-[0.04em] uppercase mb-1">{tr(TX.contactAddress, lang)}</h3>
                    <a
                      href={`https://yandex.uz/maps/?ll=${branch.lng},${branch.lat}&z=17&pt=${branch.lng},${branch.lat}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14px] text-sr-text hover:opacity-60 transition-opacity block leading-snug"
                    >
                      {tr(branch.address, lang)}
                    </a>
                    <p className="text-[12px] text-sr-text/40 mt-0.5">{tr(branch.landmark, lang)}</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-11 h-11 bg-transparent border border-sr-border rounded-2xl flex items-center justify-center shrink-0">
                    <Phone size={16} className="text-sr-text/50" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium text-sr-text/40 tracking-[0.04em] uppercase mb-1">{tr(TX.contactPhone, lang)}</h3>
                    <a href={`tel:${branch.phone.replace(/[\s-]/g, "")}`}
                      className="text-[14px] text-sr-text hover:opacity-60 transition-opacity block">
                      {branch.phone}
                    </a>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="w-11 h-11 bg-transparent border border-sr-border rounded-2xl flex items-center justify-center shrink-0">
                    <Clock size={16} className="text-sr-text/50" />
                  </div>
                  <div>
                    <h3 className="text-[13px] font-medium text-sr-text/40 tracking-[0.04em] uppercase mb-1">{tr(TX.contactHours, lang)}</h3>
                    <p className="text-[14px] text-sr-text">{tr(branch.hours, lang)}</p>
                  </div>
                </div>

                {/* Messengers */}
                <div className="flex gap-3 pt-2">
                  <a href={branch.whatsapp} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 border border-sr-border text-[13px] text-sr-text/55 hover:text-sr-text hover:border-sr-text/25 transition-colors rounded-full">
                    <MessageCircle size={13} className="text-[#25D366]" /> WhatsApp
                  </a>
                  <a href={branch.telegram} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 border border-sr-border text-[13px] text-sr-text/55 hover:text-sr-text hover:border-sr-text/25 transition-colors rounded-full">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="#229ED9"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L7.8 13.9l-2.97-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.832.66z"/></svg>
                    Telegram
                  </a>
                </div>

              </div>

              {/* Map */}
              <div className="rounded-2xl overflow-hidden border border-sr-border" style={{ height: "340px" }}>
                <YandexMap lat={branch.lat} lng={branch.lng} />
              </div>

            </div>
          </div>
        </section>
      ))}

    </div>
  );
}
