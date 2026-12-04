"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { FREE_FROM } from "@/lib/store/data";
import { closeCart, lineInfo, setQty, totals, useStore } from "@/lib/store/state";
import ProductVisual from "./ProductVisual";
import QtyStepper from "./QtyStepper";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function CartDrawer() {
  const { lang } = useLang();
  const { cart, drawer } = useStore();
  const t = totals(cart);
  const left = Math.max(0, FREE_FROM - t.subtotal);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeCart();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [drawer]);

  return (
    <AnimatePresence>
      {drawer && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            role="dialog"
            aria-label={pick(S.cart, lang)}
            className="absolute right-0 top-0 bottom-0 w-full sm:w-[440px] bg-sr-bg flex flex-col"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex items-center justify-between px-6 h-[68px] border-b border-sr-border">
              <p className="text-[18px] font-semibold text-sr-text">
                {pick(S.cart, lang)} {t.count > 0 && <span className="text-sr-text/40 font-normal">{t.count}</span>}
              </p>
              <button type="button" onClick={closeCart} aria-label="close" className="w-9 h-9 rounded-full inline-flex items-center justify-center text-sr-text/60 hover:text-sr-text hover:bg-sr-text/[0.06] transition-colors">
                <X size={18} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center px-8">
                <span className="w-16 h-16 rounded-full bg-sr-text/[0.05] flex items-center justify-center mb-5">
                  <ShoppingBag size={22} className="text-sr-text/50" />
                </span>
                <p className="text-[18px] font-semibold text-sr-text">{pick(S.cartEmpty, lang)}</p>
                <p className="mt-2 text-[14px] text-sr-text/55 max-w-[260px]">{pick(S.cartEmptyHint, lang)}</p>
                <Link href="/store" onClick={closeCart} className="mt-6 h-11 px-6 inline-flex items-center rounded-[8px] bg-sr-text text-sr-bg text-[14px] font-medium hover:opacity-85 transition-opacity">
                  {pick(S.toStore, lang)}
                </Link>
              </div>
            ) : (
              <>
                {/* Free delivery progress */}
                <div className="px-6 py-4 border-b border-sr-border">
                  <p className="text-[13px] text-sr-text/70">
                    {left > 0 ? <>{pick(S.freeLeft, lang)} <span className="font-semibold text-sr-text">{money(left, lang)}</span></> : pick(S.freeReached, lang)}
                  </p>
                  <div className="mt-2.5 h-1 rounded-full bg-sr-text/[0.08] overflow-hidden">
                    <motion.div className="h-full bg-sr-text rounded-full" initial={false} animate={{ width: `${Math.min(100, (t.subtotal / FREE_FROM) * 100)}%` }} transition={{ duration: 0.6, ease: EASE }} />
                  </div>
                </div>

                <ul className="flex-1 overflow-y-auto px-6 divide-y divide-sr-border">
                  <AnimatePresence initial={false}>
                    {cart.map((l) => {
                      const info = lineInfo(l);
                      if (!info) return null;
                      return (
                        <motion.li
                          key={l.slug + l.variantId}
                          layout
                          initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, height: 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          className="flex gap-4 py-5 overflow-hidden"
                        >
                          <Link href={`/store/${l.slug}`} onClick={closeCart} className="group shrink-0">
                            <ProductVisual kind={info.product.visual} tone={info.product.tone} small className="w-20 h-24 rounded-[8px]" />
                          </Link>
                          <div className="flex-1 min-w-0 flex flex-col">
                            <div className="flex items-start justify-between gap-3">
                              <Link href={`/store/${l.slug}`} onClick={closeCart} className="text-[14.5px] font-medium text-sr-text leading-snug hover:opacity-70 transition-opacity">
                                {pick(info.product.name, lang)}
                              </Link>
                              <button type="button" onClick={() => setQty(l.slug, l.variantId, 0)} aria-label={pick(S.remove, lang)} className="shrink-0 text-sr-text/35 hover:text-sr-text transition-colors">
                                <X size={15} />
                              </button>
                            </div>
                            {info.product.variants.length > 1 && <p className="mt-0.5 text-[12.5px] text-sr-text/50">{pick(info.variant.label, lang)}</p>}
                            <div className="mt-auto pt-3 flex items-center justify-between">
                              <QtyStepper size="sm" value={l.qty} max={info.variant.stock} onChange={(n) => setQty(l.slug, l.variantId, n)} />
                              <p className="text-[14.5px] font-semibold text-sr-text tabular-nums">{money(info.sum, lang)}</p>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>

                <div className="border-t border-sr-border px-6 pt-5 pb-6 space-y-2">
                  <div className="flex justify-between text-[14px] text-sr-text/65">
                    <span>{pick(S.subtotal, lang)}</span><span className="tabular-nums">{money(t.subtotal, lang)}</span>
                  </div>
                  <div className="flex justify-between text-[14px] text-sr-text/65">
                    <span>{pick(S.delivery, lang)}</span><span>{t.delivery ? money(t.delivery, lang) : pick(S.free, lang)}</span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2">
                    <span className="text-[15px] text-sr-text">{pick(S.total, lang)}</span>
                    <span className="text-[22px] font-semibold text-sr-text tabular-nums">{money(t.total, lang)}</span>
                  </div>
                  <Link href="/store/checkout" onClick={closeCart} className="mt-3 h-[52px] w-full inline-flex items-center justify-center rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium hover:opacity-85 transition-opacity">
                    {pick(S.checkout, lang)}
                  </Link>
                  <button type="button" onClick={closeCart} className="h-11 w-full text-[13.5px] text-sr-text/60 hover:text-sr-text transition-colors">
                    {pick(S.continue, lang)}
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
