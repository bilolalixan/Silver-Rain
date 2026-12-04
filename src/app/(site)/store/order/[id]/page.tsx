"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { PICKUP_BRANCHES } from "@/lib/store/data";
import { lineInfo, useStore } from "@/lib/store/state";
import ProductVisual from "@/components/store/ProductVisual";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLang();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <div className="py-24 text-center">
        <p className="text-[20px] font-semibold text-sr-text mb-5">{pick(S.orderNotFound, lang)}</p>
        <Link href="/store" className="h-11 px-6 inline-flex items-center rounded-[8px] bg-sr-text text-sr-bg text-[14px]">{pick(S.toStore, lang)}</Link>
      </div>
    );
  }

  const online = order.payment !== "cash";
  const steps = [
    { t: S.stNew, done: true },
    ...(online ? [{ t: order.status === "awaiting" ? S.stAwaiting : S.stPaid, done: order.status === "paid" }] : []),
    { t: S.stPacking, done: false },
    { t: order.method === "pickup" ? S.stPickupReady : S.stOnWay, done: false },
    { t: S.stDone, done: false },
  ];
  const branch = PICKUP_BRANCHES.find((b) => b.id === order.branchId);
  const payName = { payme: "Payme", click: "Click", uzum: "Uzum Bank", cash: pick(S.payCash, lang) }[order.payment];

  return (
    <div className="max-w-[920px] mx-auto px-6 md:px-10 py-12 md:py-20">
      <div className="text-center">
        <motion.span
          className="mx-auto w-16 h-16 rounded-full bg-sr-text text-sr-bg flex items-center justify-center"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}
        >
          <Check size={28} />
        </motion.span>
        <motion.h1 className="mt-6 text-[30px] md:text-[42px] font-semibold text-sr-text tracking-[-0.02em] leading-tight" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: EASE }}>
          {pick(S.orderThanks, lang)}
        </motion.h1>
        <motion.p className="mt-3 text-[15px] text-sr-text/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          {pick(S.order, lang)} №{order.id} · {pick(S.orderThanksHint, lang)}
        </motion.p>
      </div>

      {/* Status timeline */}
      <ol className="mt-12 grid grid-cols-2 md:grid-cols-5 gap-y-6 border-t border-sr-border pt-8">
        {steps.map((s, i) => (
          <motion.li key={i} className="flex md:flex-col md:items-start items-center gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.08 }}>
            <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] shrink-0 ${s.done ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.07] text-sr-text/50"}`}>
              {s.done ? <Check size={13} /> : i + 1}
            </span>
            <span className={`text-[13.5px] ${s.done ? "text-sr-text font-medium" : "text-sr-text/50"}`}>{pick(s.t, lang)}</span>
          </motion.li>
        ))}
      </ol>

      {/* Details */}
      <div className="mt-10 grid gap-10 md:grid-cols-2 border-t border-sr-border pt-8">
        <dl className="space-y-4 text-[14px]">
          <div><dt className="text-sr-text/50 mb-1">{pick(S.coStepContact, lang)}</dt><dd className="text-sr-text">{order.name}, {order.phone}</dd></div>
          <div>
            <dt className="text-sr-text/50 mb-1">{pick(S.coStepDelivery, lang)}</dt>
            <dd className="text-sr-text">
              {order.method === "pickup" ? `${pick(S.pickup, lang)}: ${branch?.name}, ${branch ? pick(branch.address, lang) : ""}` : `${pick(S.courier, lang)}: ${order.address} · ${pick(order.day === "today" ? S.today : S.tomorrow, lang)}`}
            </dd>
          </div>
          <div><dt className="text-sr-text/50 mb-1">{pick(S.payment, lang)}</dt><dd className="text-sr-text">{payName}</dd></div>
          {order.comment && <div><dt className="text-sr-text/50 mb-1">{pick(S.comment, lang)}</dt><dd className="text-sr-text">{order.comment}</dd></div>}
        </dl>
        <div>
          <ul className="divide-y divide-sr-border border-y border-sr-border">
            {order.lines.map((l) => {
              const info = lineInfo(l);
              if (!info) return null;
              return (
                <li key={l.slug + l.variantId} className="flex items-center gap-3 py-3">
                  <ProductVisual kind={info.product.visual} tone={info.product.tone} small className="w-12 h-14 rounded-[8px] shrink-0" />
                  <span className="flex-1 min-w-0 text-[13.5px] text-sr-text truncate">{pick(info.product.name, lang)} <span className="text-sr-text/50">× {l.qty}</span></span>
                  <span className="text-[13.5px] text-sr-text tabular-nums">{money(l.price * l.qty, lang)}</span>
                </li>
              );
            })}
          </ul>
          <div className="pt-4 space-y-1.5 text-[14px]">
            <div className="flex justify-between text-sr-text/65"><span>{pick(S.delivery, lang)}</span><span>{order.delivery ? money(order.delivery, lang) : pick(S.free, lang)}</span></div>
            <div className="flex justify-between items-baseline"><span className="text-sr-text">{pick(S.total, lang)}</span><span className="text-[22px] font-semibold text-sr-text tabular-nums">{money(order.total, lang)}</span></div>
          </div>
        </div>
      </div>

      <div className="mt-12 flex flex-col sm:flex-row gap-2 justify-center">
        <Link href="/store/account" className="h-12 px-6 inline-flex items-center justify-center rounded-[8px] bg-sr-text/[0.06] text-sr-text text-[14px] hover:bg-sr-text/[0.1] transition-colors">{pick(S.myOrders, lang)}</Link>
        <Link href="/store" className="h-12 px-6 inline-flex items-center justify-center rounded-[8px] bg-sr-text text-sr-bg text-[14px] hover:opacity-85 transition-opacity">{pick(S.continue, lang)}</Link>
      </div>
    </div>
  );
}
