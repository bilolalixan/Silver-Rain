"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, Plus, Truck, RotateCcw, Store } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { CATEGORIES, PRODUCTS, findProduct } from "@/lib/store/data";
import { addToCart } from "@/lib/store/state";
import ProductVisual from "@/components/store/ProductVisual";
import ProductCard from "@/components/store/ProductCard";
import QtyStepper from "@/components/store/QtyStepper";

const EASE = [0.16, 1, 0.3, 1] as const;
// Three angles of the same placeholder until real photos exist.
const SHADES = ["", "brightness(0.96)", "brightness(1.04) saturate(0.8)"];

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { lang } = useLang();
  const p = findProduct(slug);
  const [variantId, setVariantId] = useState(() => (p?.variants.find((x) => x.stock > 0) ?? p?.variants[0])?.id ?? "");
  const [qty, setQty] = useState(1);
  const [shot, setShot] = useState(0);
  const [open, setOpen] = useState<string | null>("description");
  const [added, setAdded] = useState(false);

  if (!p) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 text-center">
        <p className="text-[22px] font-semibold text-sr-text mb-5">{pick(S.nothing, lang)}</p>
        <Link href="/store" className="h-11 px-6 inline-flex items-center rounded-[8px] bg-sr-text text-sr-bg text-[14px]">{pick(S.toStore, lang)}</Link>
      </div>
    );
  }

  const variant = p.variants.find((x) => x.id === variantId) ?? p.variants[0];
  const out = variant.stock === 0;
  const category = CATEGORIES.find((c) => c.id === p.category)!;
  const related = PRODUCTS.filter((x) => x.slug !== p.slug && (x.category === p.category || x.category === "gifts")).slice(0, 4);

  const add = () => {
    addToCart(p.slug, variant.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };
  const buyNow = () => {
    addToCart(p.slug, variant.id, qty, false);
    router.push("/store/checkout");
  };

  const sections = [
    { id: "description", title: S.description, body: p.description },
    { id: "howto", title: S.howToUse, body: p.howTo },
    { id: "composition", title: S.composition, body: p.composition },
    { id: "delivery", title: S.deliveryInfo, body: S.deliveryInfoText },
  ];

  return (
    <>
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-6 pb-24 md:pb-28">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-[13px] text-sr-text/50 mb-6 md:mb-8">
          <Link href="/store" className="inline-flex items-center gap-1 hover:text-sr-text transition-colors">
            <ChevronLeft size={14} /> {pick(S.backToStore, lang)}
          </Link>
          <span>/</span>
          <span>{pick(category.name, lang)}</span>
        </nav>

        <div className="grid gap-8 lg:gap-14 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 self-start">
            <div className="grid gap-3 md:grid-cols-[84px_1fr]">
              <div className="order-2 md:order-1 flex md:flex-col gap-2">
                {SHADES.map((f, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setShot(i)}
                    aria-label={`${i + 1}`}
                    className={`w-[72px] md:w-[84px] rounded-[8px] overflow-hidden ring-offset-2 ring-offset-sr-bg transition-all ${shot === i ? "ring-2 ring-sr-text" : "opacity-70 hover:opacity-100"}`}
                    style={{ filter: f || undefined }}
                  >
                    <ProductVisual kind={p.visual} tone={p.tone} small className="aspect-square" />
                  </button>
                ))}
              </div>
              <div className="order-1 md:order-2 relative rounded-[8px] overflow-hidden group">
                <AnimatePresence mode="wait">
                  <motion.div key={shot} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45, ease: EASE }} style={{ filter: SHADES[shot] || undefined }}>
                    <ProductVisual kind={p.visual} tone={p.tone} className="aspect-[4/5] md:aspect-[5/5]" />
                  </motion.div>
                </AnimatePresence>
                {p.badge && (
                  <span className="absolute left-4 top-4 h-7 px-3 inline-flex items-center rounded-[8px] bg-white/85 text-[12px] text-[#111111]">
                    {pick(p.badge === "new" ? S.isNew : S.bestseller, lang)}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Info */}
          <motion.div className="lg:col-span-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}>
            <p className="text-[13px] text-sr-text/50 mb-3">{pick(category.name, lang)}</p>
            <h1 className="text-[32px] md:text-[42px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1]">{pick(p.name, lang)}</h1>
            <p className="mt-3 text-[15px] text-sr-text/60">{pick(p.short, lang)}</p>

            <div className="mt-6 flex items-baseline gap-3">
              <AnimatePresence mode="wait">
                <motion.p key={variant.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="text-[30px] font-semibold text-sr-text tabular-nums">
                  {money(variant.price, lang)}
                </motion.p>
              </AnimatePresence>
              {variant.oldPrice && <p className="text-[16px] text-sr-text/40 line-through">{money(variant.oldPrice, lang)}</p>}
            </div>

            {/* Variants */}
            {p.variants.length > 1 && p.variantKind && (
              <div className="mt-8 border-t border-sr-border pt-6">
                <p className="text-[13px] text-sr-text/55 mb-3">
                  {pick(p.variantKind, lang)}: <span className="text-sr-text">{pick(variant.label, lang)}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {p.variants.map((x) => {
                    const on = x.id === variant.id;
                    return (
                      <button
                        key={x.id}
                        type="button"
                        onClick={() => { setVariantId(x.id); setQty(1); }}
                        className={`relative min-w-[64px] h-12 px-4 rounded-[8px] text-[14px] transition-colors ${
                          on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"
                        } ${x.stock === 0 ? "line-through opacity-45" : ""}`}
                      >
                        {pick(x.label, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock */}
            <p className={`mt-6 inline-flex items-center gap-2 text-[13px] ${out ? "text-sr-text/50" : "text-sr-text/75"}`}>
              <span className={`w-2 h-2 rounded-full ${out ? "bg-sr-text/30" : variant.stock <= 3 ? "bg-amber-500" : "bg-emerald-500"}`} />
              {pick(out ? S.outOfStock : variant.stock <= 3 ? S.fewLeft : S.inStock, lang)}
            </p>

            {/* Buy */}
            <div className="mt-5 flex gap-2">
              <QtyStepper value={qty} onChange={(n) => setQty(Math.max(1, n))} max={Math.max(1, variant.stock)} />
              <button
                type="button"
                onClick={add}
                disabled={out}
                className="flex-1 h-12 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium inline-flex items-center justify-center gap-2 hover:opacity-85 transition-opacity disabled:opacity-30 disabled:pointer-events-none"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={added ? "ok" : "add"} className="inline-flex items-center gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                    {added ? <Check size={16} /> : <Plus size={16} />} {pick(added ? S.added : S.add, lang)}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
            <button type="button" onClick={buyNow} disabled={out} className="mt-2 w-full h-12 rounded-[8px] bg-sr-text/[0.06] text-sr-text text-[14.5px] hover:bg-sr-text/[0.1] transition-colors disabled:opacity-30 disabled:pointer-events-none">
              {pick(S.buyNow, lang)}
            </button>

            {/* Perks */}
            <ul className="mt-8 grid grid-cols-3 gap-2 text-[12px] text-sr-text/60 leading-snug">
              <li className="flex flex-col gap-2"><Truck size={16} className="text-sr-text/70" />{pick(S.courier, lang)}, {pick(S.courierHint, lang)}</li>
              <li className="flex flex-col gap-2"><Store size={16} className="text-sr-text/70" />{pick(S.pickupHint, lang)}</li>
              <li className="flex flex-col gap-2"><RotateCcw size={16} className="text-sr-text/70" />14 {lang === "en" ? "days to return" : lang === "uz" ? "kun ichida qaytarish" : "дней на возврат"}</li>
            </ul>

            {/* Accordion */}
            <ul className="mt-8 border-t border-sr-border divide-y divide-sr-border">
              {sections.map((s) => {
                const isOpen = open === s.id;
                return (
                  <li key={s.id}>
                    <button type="button" onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} className="group w-full flex items-center justify-between py-4 text-left">
                      <span className="text-[15px] font-medium text-sr-text">{pick(s.title, lang)}</span>
                      <Plus size={16} className={`text-sr-text/60 transition-transform duration-300 ${isOpen ? "rotate-45" : "group-hover:rotate-90"}`} />
                    </button>
                    <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <div className="overflow-hidden">
                        <p className="pb-5 text-[14px] text-sr-text/65 leading-[1.75]">{pick(s.body, lang)}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </div>

        {/* Related */}
        <section className="mt-20 md:mt-28 border-t border-sr-border pt-10">
          <h2 className="text-[26px] md:text-[34px] font-semibold text-sr-text tracking-[-0.02em] mb-8">{pick(S.related, lang)}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-6 gap-y-10">
            {related.map((x) => <ProductCard key={x.slug} p={x} />)}
          </div>
        </section>
      </div>

      {/* Mobile sticky buy bar */}
      <div data-store-bar className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-sr-bg/95 backdrop-blur border-t border-sr-border px-4 py-3 flex items-center gap-3">
        <div className="min-w-0">
          <p className="text-[12px] text-sr-text/55 truncate">{pick(p.name, lang)}</p>
          <p className="text-[16px] font-semibold text-sr-text tabular-nums">{money(variant.price * qty, lang)}</p>
        </div>
        <button type="button" onClick={add} disabled={out} className="ml-auto h-12 px-6 rounded-[8px] bg-sr-text text-sr-bg text-[14.5px] font-medium inline-flex items-center gap-2 disabled:opacity-30">
          {added ? <Check size={16} /> : <Plus size={16} />} {pick(added ? S.added : S.add, lang)}
        </button>
      </div>
    </>
  );
}
