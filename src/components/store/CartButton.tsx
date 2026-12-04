"use client";

import { ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useLang } from "@/lib/LanguageContext";
import { S, pick } from "@/lib/store/i18n";
import { openCart, totals, useStore } from "@/lib/store/state";
import { cn } from "@/lib/utils";

/** Header cart icon: shown in the shop, or anywhere once something is in the cart. */
export default function CartButton({ overlay = false }: { overlay?: boolean }) {
  const { lang } = useLang();
  const { cart, lastAdded } = useStore();
  const pathname = usePathname();
  const count = totals(cart).count;
  const inStore = /^\/(uz\/|en\/)?store/.test(pathname);
  if (!inStore && count === 0) return null;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={pick(S.cart, lang)}
      className={cn("relative flex items-center justify-center w-9 h-9 rounded-full transition-all", overlay ? "text-white/80 hover:text-white" : "text-sr-text/60 hover:text-sr-text")}
    >
      <ShoppingBag size={17} />
      {count > 0 && (
        <span key={lastAdded} className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-sr-text text-sr-bg text-[10.5px] font-semibold flex items-center justify-center animate-[cartPop_0.45s_ease]">
          {count}
        </span>
      )}
    </button>
  );
}
