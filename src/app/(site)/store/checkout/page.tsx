"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Banknote, Check, MapPin, Plus, Store, Truck, UserRound } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { PICKUP_BRANCHES } from "@/lib/store/data";
import { addAddress, lineInfo, placeOrder, totals, useStore, type PayMethod } from "@/lib/store/state";
import ProductVisual from "@/components/store/ProductVisual";

function Step({ n, title, hint, children }: { n: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="grid gap-5 md:grid-cols-12 border-t border-sr-border py-8 md:py-10">
      <div className="md:col-span-4">
        <p className="text-[12px] text-sr-text/40 tabular-nums mb-2">{n}</p>
        <h2 className="text-[22px] md:text-[26px] font-semibold text-sr-text tracking-[-0.01em]">{title}</h2>
        {hint && <p className="mt-2 text-[13.5px] text-sr-text/55 leading-[1.6] max-w-[260px]">{hint}</p>}
      </div>
      <div className="md:col-span-8">{children}</div>
    </section>
  );
}

const input = "w-full h-14 px-4 rounded-[8px] bg-sr-text/[0.05] text-[16px] text-sr-text placeholder:text-sr-text/35 outline-none focus:bg-sr-text/[0.08] transition-colors";
const tile = (on: boolean) =>
  `relative text-left rounded-[8px] p-5 transition-colors ${on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"}`;

// Brand marks as text: logos are added once the merchant agreements are signed.
const PAY: { id: PayMethod; label: string; mark: string }[] = [
  { id: "payme", label: "Payme", mark: "payme" },
  { id: "click", label: "Click", mark: "click" },
  { id: "uzum", label: "Uzum Bank", mark: "uzum" },
  { id: "cash", label: "", mark: "" },
];

export default function CheckoutPage() {
  const { lang } = useLang();
  const router = useRouter();
  const { cart, user, addresses } = useStore();
  const [name, setName] = useState<string | null>(null);
  const [phone, setPhone] = useState<string | null>(null);
  const [method, setMethod] = useState<"courier" | "pickup">("courier");
  const [branch, setBranch] = useState(PICKUP_BRANCHES[0].id);
  const [addrId, setAddrId] = useState<string | null>(null); // null → default saved, "new" → form
  const [line, setLine] = useState("");
  const [apt, setApt] = useState("");
  const [entrance, setEntrance] = useState("");
  const [saveAddr, setSaveAddr] = useState(true);
  const [day, setDay] = useState<"today" | "tomorrow">("tomorrow");
  const [pay, setPay] = useState<PayMethod>("payme");
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const nameV = name ?? user?.name ?? "";
  const phoneV = phone ?? user?.phone ?? "+998 ";
  const savedDefault = addresses.find((a) => a.isDefault) ?? addresses[0];
  const chosenAddr = addrId === "new" ? null : addresses.find((a) => a.id === addrId) ?? savedDefault ?? null;
  const usingNew = !chosenAddr;
  const t = totals(cart, method);

  if (placing) return <div className="min-h-[60vh]" />;

  if (cart.length === 0) {
    return (
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-24 text-center">
        <p className="text-[24px] font-semibold text-sr-text">{pick(S.cartEmpty, lang)}</p>
        <p className="mt-2 text-[14px] text-sr-text/55">{pick(S.cartEmptyHint, lang)}</p>
        <Link href="/store" className="mt-6 h-11 px-6 inline-flex items-center rounded-[8px] bg-sr-text text-sr-bg text-[14px]">{pick(S.toStore, lang)}</Link>
      </div>
    );
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phoneV.replace(/\D/g, "");
    const addressText = method === "courier" ? (usingNew ? [line, apt, entrance].filter(Boolean).join(", ") : [chosenAddr!.line, chosenAddr!.apt, chosenAddr!.entrance].filter(Boolean).join(", ")) : "";
    if (!nameV.trim() || digits.length < 12 || (method === "courier" && !(usingNew ? line.trim() : chosenAddr))) {
      setError(pick(S.required, lang));
      return;
    }
    if (method === "courier" && usingNew && user && saveAddr) addAddress({ line, apt, entrance });
    setPlacing(true);
    const order = placeOrder({
      name: nameV.trim(), phone: phoneV, method, branchId: method === "pickup" ? branch : undefined,
      address: addressText || undefined, day, payment: pay, comment,
    });
    router.push(pay === "cash" ? `/store/order/${order.id}` : `/store/pay/${order.id}`);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-10 md:pt-14 pb-24">
      <h1 className="text-[36px] md:text-[52px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.05] mb-8 md:mb-10">{pick(S.checkout, lang)}</h1>

      <form onSubmit={submit} className="grid gap-10 lg:grid-cols-12" noValidate>
        <div className="lg:col-span-8">
          {/* 01 Contact */}
          <Step n="01" title={pick(S.coStepContact, lang)} hint={pick(S.coStepContactHint, lang)}>
            <div className="mb-4">
              {user ? (
                <p className="inline-flex items-center gap-2 text-[13.5px] text-sr-text/70"><UserRound size={14} /> {pick(S.coLoggedAs, lang)} <span className="text-sr-text font-medium">{user.phone}</span></p>
              ) : (
                <Link href="/store/account?next=checkout" className="inline-flex items-center gap-2 text-[13.5px] text-sr-text/70 hover:text-sr-text underline underline-offset-4 decoration-sr-text/25">
                  <UserRound size={14} /> {pick(S.coLogin, lang)}
                </Link>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.name, lang)} *</span>
                <input className={input} value={nameV} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </label>
              <label className="block">
                <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.phone, lang)} *</span>
                <input className={input} value={phoneV} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" />
              </label>
            </div>
          </Step>

          {/* 02 Delivery */}
          <Step n="02" title={pick(S.coStepDelivery, lang)}>
            <div className="grid gap-2 sm:grid-cols-2">
              {([
                { id: "courier", icon: Truck, title: S.courier, hint: t.subtotal >= 500_000 ? S.free : S.courierHint },
                { id: "pickup", icon: Store, title: S.pickup, hint: S.pickupHint },
              ] as const).map((m) => (
                <button key={m.id} type="button" onClick={() => setMethod(m.id)} aria-pressed={method === m.id} className={tile(method === m.id)}>
                  <m.icon size={20} className="mb-5 opacity-80" />
                  <p className="text-[16px] font-medium">{pick(m.title, lang)}</p>
                  <p className={`mt-1 text-[13px] ${method === m.id ? "opacity-65" : "text-sr-text/55"}`}>
                    {pick(m.hint, lang)}{m.id === "courier" && t.subtotal < 500_000 ? ` · ${money(30_000, lang)}` : ""}
                  </p>
                </button>
              ))}
            </div>

            {method === "courier" ? (
              <div className="mt-6">
                {addresses.length > 0 && (
                  <>
                    <p className="text-[13px] text-sr-text/60 mb-2">{pick(S.savedAddresses, lang)}</p>
                    <ul className="border-t border-sr-border mb-4">
                      {addresses.map((a) => {
                        const on = chosenAddr?.id === a.id;
                        return (
                          <li key={a.id}>
                            <button type="button" onClick={() => setAddrId(a.id)} className="w-full flex items-center gap-4 py-4 border-b border-sr-border text-left">
                              <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${on ? "bg-sr-text border-sr-text text-sr-bg" : "border-sr-text/30"}`}>{on && <Check size={12} />}</span>
                              <MapPin size={15} className="text-sr-text/45 shrink-0" />
                              <span className="text-[15px] text-sr-text">{[a.line, a.apt, a.entrance].filter(Boolean).join(", ")}</span>
                            </button>
                          </li>
                        );
                      })}
                      <li>
                        <button type="button" onClick={() => setAddrId("new")} className="w-full flex items-center gap-4 py-4 border-b border-sr-border text-left">
                          <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${usingNew ? "bg-sr-text border-sr-text text-sr-bg" : "border-sr-text/30"}`}>{usingNew && <Check size={12} />}</span>
                          <Plus size={15} className="text-sr-text/45 shrink-0" />
                          <span className="text-[15px] text-sr-text">{pick(S.newAddress, lang)}</span>
                        </button>
                      </li>
                    </ul>
                  </>
                )}
                {usingNew && (
                  <div className="grid gap-3 sm:grid-cols-4">
                    <label className="block sm:col-span-4">
                      <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.address, lang)} *</span>
                      <input className={input} value={line} onChange={(e) => setLine(e.target.value)} placeholder={pick(S.addressPh, lang)} autoComplete="street-address" />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.apartment, lang)}</span>
                      <input className={input} value={apt} onChange={(e) => setApt(e.target.value)} />
                    </label>
                    <label className="block sm:col-span-2">
                      <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.entrance, lang)}</span>
                      <input className={input} value={entrance} onChange={(e) => setEntrance(e.target.value)} />
                    </label>
                    {user && (
                      <label className="sm:col-span-4 inline-flex items-center gap-2.5 text-[13.5px] text-sr-text/70 cursor-pointer select-none">
                        <input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} className="w-4 h-4 accent-current" />
                        {pick(S.saveAddress, lang)}
                      </label>
                    )}
                  </div>
                )}
                <p className="text-[13px] text-sr-text/60 mt-6 mb-2">{pick(S.deliveryDay, lang)}</p>
                <div className="flex gap-2">
                  {(["today", "tomorrow"] as const).map((d) => (
                    <button key={d} type="button" onClick={() => setDay(d)} className={`h-12 px-6 rounded-[8px] text-[14px] transition-colors ${day === d ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"}`}>
                      {pick(d === "today" ? S.today : S.tomorrow, lang)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-6 grid gap-2 sm:grid-cols-3">
                {PICKUP_BRANCHES.map((b) => (
                  <button key={b.id} type="button" onClick={() => setBranch(b.id)} aria-pressed={branch === b.id} className={tile(branch === b.id)}>
                    <p className="text-[15.5px] font-medium">{b.name}</p>
                    <p className={`mt-3 flex items-start gap-1.5 text-[12.5px] leading-[1.5] ${branch === b.id ? "opacity-65" : "text-sr-text/55"}`}>
                      <MapPin size={13} className="shrink-0 mt-[2px]" /> {pick(b.address, lang)}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Step>

          {/* 03 Payment */}
          <Step n="03" title={pick(S.coStepPayment, lang)} hint={pick(S.coStepPaymentHint, lang)}>
            <div className="grid gap-2 sm:grid-cols-2">
              {PAY.map((m) => {
                const on = pay === m.id;
                return (
                  <button key={m.id} type="button" onClick={() => setPay(m.id)} aria-pressed={on} className={`${tile(on)} flex items-center gap-4`}>
                    <span className={`w-12 h-12 rounded-[8px] flex items-center justify-center shrink-0 text-[12px] font-bold tracking-tight ${on ? "bg-sr-bg text-sr-text" : "bg-sr-bg text-sr-text"}`}>
                      {m.id === "cash" ? <Banknote size={20} /> : m.mark}
                    </span>
                    <span>
                      <span className="block text-[15.5px] font-medium">{m.id === "cash" ? pick(S.payCash, lang) : m.label}</span>
                      {m.id !== "cash" && <span className={`block text-[12.5px] mt-0.5 ${on ? "opacity-65" : "text-sr-text/55"}`}>{pick(S.payOnline, lang)}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="block mt-6">
              <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.comment, lang)}</span>
              <textarea rows={3} className={`${input} h-auto py-4 resize-none`} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={pick(S.commentPh, lang)} />
            </label>
          </Step>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-24 border-t border-sr-border pt-8">
            <p className="text-[20px] font-semibold text-sr-text mb-4">{pick(S.yourOrder, lang)}</p>
            <ul className="divide-y divide-sr-border border-y border-sr-border">
              {cart.map((l) => {
                const info = lineInfo(l);
                if (!info) return null;
                return (
                  <li key={l.slug + l.variantId} className="flex items-center gap-3 py-3">
                    <span className="relative shrink-0">
                      <ProductVisual kind={info.product.visual} tone={info.product.tone} small className="w-14 h-16 rounded-[8px]" />
                      <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-sr-text text-sr-bg text-[11px] flex items-center justify-center">{l.qty}</span>
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13.5px] text-sr-text leading-snug truncate">{pick(info.product.name, lang)}</span>
                      {info.product.variants.length > 1 && <span className="block text-[12px] text-sr-text/50">{pick(info.variant.label, lang)}</span>}
                    </span>
                    <span className="text-[13.5px] text-sr-text tabular-nums">{money(info.sum, lang)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="py-4 space-y-2 text-[14px]">
              <div className="flex justify-between text-sr-text/65"><span>{pick(S.subtotal, lang)}</span><span className="tabular-nums">{money(t.subtotal, lang)}</span></div>
              <div className="flex justify-between text-sr-text/65"><span>{pick(S.delivery, lang)}</span><span>{t.delivery ? money(t.delivery, lang) : pick(S.free, lang)}</span></div>
            </div>
            <div className="flex justify-between items-baseline border-t border-sr-border pt-4">
              <span className="text-[15px] text-sr-text">{pick(S.total, lang)}</span>
              <span className="text-[28px] font-semibold text-sr-text tabular-nums">{money(t.total, lang)}</span>
            </div>
            {error && <p className="mt-4 text-[13.5px] text-red-600">{error}</p>}
            <button type="submit" className="mt-5 w-full h-14 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium hover:opacity-85 transition-opacity">
              {pick(pay === "cash" ? S.placeOrder : S.goPay, lang)}
            </button>
            <p className="mt-3 text-[12px] text-sr-text/45 leading-[1.6]">{pick(S.agree, lang)}</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
