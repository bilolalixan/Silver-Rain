"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Lock, XCircle } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { setOrderStatus, useStore } from "@/lib/store/state";

const NAME = { payme: "Payme", click: "Click", uzum: "Uzum Bank", cash: "" } as const;

/** Stand-in for the provider's hosted payment page (Payme / Click / Uzum). */
export default function PayPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { lang } = useLang();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === id);
  const [stage, setStage] = useState<"form" | "processing" | "failed">("form");

  if (!order) {
    return <p className="py-24 text-center text-[18px] text-sr-text">{pick(S.orderNotFound, lang)}</p>;
  }

  const pay = () => {
    setStage("processing");
    setTimeout(() => {
      setOrderStatus(order.id, "paid");
      router.push(`/store/order/${order.id}`);
    }, 1400);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-12 md:py-20 flex justify-center">
      <motion.div className="w-full max-w-[440px]" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
        <div className="rounded-[8px] bg-sr-text/[0.04] p-7 md:p-8">
          <div className="flex items-center justify-between mb-8">
            <p className="text-[22px] font-bold text-sr-text tracking-tight">{NAME[order.payment]}</p>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-sr-text/50"><Lock size={12} /> demo</span>
          </div>

          {stage === "failed" ? (
            <div className="text-center py-4">
              <XCircle size={40} className="mx-auto text-sr-text/40 mb-4" />
              <p className="text-[20px] font-semibold text-sr-text">{pick(S.payFailed, lang)}</p>
              <p className="mt-2 text-[14px] text-sr-text/60">{pick(S.payFailedHint, lang)}</p>
              <button type="button" onClick={() => setStage("form")} className="mt-6 w-full h-12 rounded-[8px] bg-sr-text text-sr-bg text-[14.5px] font-medium">{pick(S.tryAgain, lang)}</button>
              <Link href={`/store/order/${order.id}`} className="mt-2 w-full h-12 rounded-[8px] inline-flex items-center justify-center text-[14px] text-sr-text/60 hover:text-sr-text">{pick(S.order, lang)} №{order.id}</Link>
            </div>
          ) : (
            <>
              <p className="text-[13px] text-sr-text/55">{pick(S.payTitle, lang)} №{order.id}</p>
              <p className="mt-1 text-[34px] font-semibold text-sr-text tabular-nums">{money(order.total, lang)}</p>

              <div className="mt-8 space-y-3">
                <div className="relative">
                  <CreditCard size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-sr-text/40" />
                  <input readOnly value="8600 •••• •••• 4242" className="w-full h-14 pl-11 pr-4 rounded-[8px] bg-sr-bg text-[16px] text-sr-text tabular-nums outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input readOnly value="12/29" className="h-14 px-4 rounded-[8px] bg-sr-bg text-[16px] text-sr-text tabular-nums outline-none" />
                  <input readOnly value="SMS: ••••" className="h-14 px-4 rounded-[8px] bg-sr-bg text-[16px] text-sr-text/50 outline-none" />
                </div>
              </div>

              <button type="button" onClick={pay} disabled={stage === "processing"} className="mt-6 w-full h-14 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium inline-flex items-center justify-center gap-2 disabled:opacity-80">
                {stage === "processing" ? (
                  <span className="w-5 h-5 rounded-full border-2 border-sr-bg/30 border-t-sr-bg animate-spin" />
                ) : (
                  <>{pick(S.payNow, lang)} {money(order.total, lang)}</>
                )}
              </button>
              <button type="button" onClick={() => setStage("failed")} disabled={stage === "processing"} className="mt-2 w-full h-12 text-[14px] text-sr-text/55 hover:text-sr-text transition-colors">
                {pick(S.payCancel, lang)}
              </button>
            </>
          )}
        </div>
        <p className="mt-4 text-[12.5px] text-sr-text/45 leading-[1.6] text-center">{pick(S.payDemo, lang)}</p>
      </motion.div>
    </div>
  );
}
