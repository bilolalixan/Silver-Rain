"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, LogOut, MapPin, Package, Trash2, UserRound } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { S, pick, money } from "@/lib/store/i18n";
import { addAddress, makeDefault, removeAddress, signIn, signOut, updateName, useStore } from "@/lib/store/state";

const EASE = [0.16, 1, 0.3, 1] as const;
const input = "w-full h-14 px-4 rounded-[8px] bg-sr-text/[0.05] text-[16px] text-sr-text placeholder:text-sr-text/35 outline-none focus:bg-sr-text/[0.08] transition-colors";

function Login() {
  const { lang } = useLang();
  const router = useRouter();
  const [phone, setPhone] = useState("+998 ");
  const [stage, setStage] = useState<"phone" | "code">("phone");
  const [code, setCode] = useState("");
  const ok = phone.replace(/\D/g, "").length >= 12;

  const confirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 4) return;
    signIn(phone.trim());
    if (new URLSearchParams(window.location.search).get("next") === "checkout") router.push("/store/checkout");
  };

  return (
    <div className="max-w-[440px] mx-auto px-6 py-16 md:py-24">
      <h1 className="text-[34px] md:text-[42px] font-semibold text-sr-text tracking-[-0.02em]">{pick(S.login, lang)}</h1>
      <p className="mt-2 text-[15px] text-sr-text/60">{pick(S.loginLead, lang)}</p>
      <AnimatePresence mode="wait">
        {stage === "phone" ? (
          <motion.form key="p" onSubmit={(e) => { e.preventDefault(); if (ok) setStage("code"); }} className="mt-8" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }} transition={{ duration: 0.35, ease: EASE }}>
            <label className="block">
              <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.phone, lang)}</span>
              <input className={input} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoFocus />
            </label>
            <button type="submit" disabled={!ok} className="mt-4 w-full h-14 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium disabled:opacity-30 transition-opacity">{pick(S.getCode, lang)}</button>
          </motion.form>
        ) : (
          <motion.form key="c" onSubmit={confirm} className="mt-8" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35, ease: EASE }}>
            <p className="text-[14px] text-sr-text/70 mb-4">{pick(S.codeSent, lang)} <span className="text-sr-text font-medium">{phone}</span></p>
            <label className="block">
              <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.code, lang)}</span>
              <input className={`${input} tracking-[0.5em] text-center text-[22px]`} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 4))} inputMode="numeric" autoFocus placeholder="••••" />
            </label>
            <p className="mt-2 text-[12.5px] text-sr-text/45">{pick(S.demoCode, lang)}</p>
            <button type="submit" disabled={code.length !== 4} className="mt-4 w-full h-14 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium disabled:opacity-30 transition-opacity">{pick(S.confirm, lang)}</button>
            <button type="button" onClick={() => { setStage("phone"); setCode(""); }} className="mt-2 w-full h-11 text-[13.5px] text-sr-text/55 hover:text-sr-text">{pick(S.changePhone, lang)}</button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

type Tab = "orders" | "addresses" | "profile";

export default function AccountPage() {
  const { lang } = useLang();
  const { user, orders, addresses } = useStore();
  const [tab, setTab] = useState<Tab>("orders");
  const [line, setLine] = useState("");
  const [apt, setApt] = useState("");
  const [entrance, setEntrance] = useState("");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  if (!user) return <Login />;

  const statusLabel = (s: string, pay: string) => (s === "paid" ? S.stPaid : s === "awaiting" ? S.stAwaiting : pay === "cash" ? S.stNew : S.stNew);
  const date = (n: number) => new Intl.DateTimeFormat(lang === "uz" ? "uz-Latn" : lang === "en" ? "en-GB" : "ru-RU", { day: "numeric", month: "long" }).format(n);

  const tabs: { id: Tab; label: string; icon: typeof Package }[] = [
    { id: "orders", label: pick(S.myOrders, lang), icon: Package },
    { id: "addresses", label: pick(S.addresses, lang), icon: MapPin },
    { id: "profile", label: pick(S.profile, lang), icon: UserRound },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 pt-12 md:pt-16 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[13px] text-sr-text/50 mb-2">{user.phone}</p>
          <h1 className="text-[36px] md:text-[48px] font-semibold text-sr-text tracking-[-0.02em] leading-tight">{user.name || pick(S.account, lang)}</h1>
        </div>
        <button type="button" onClick={signOut} className="self-start md:self-auto inline-flex items-center gap-2 text-[13.5px] text-sr-text/55 hover:text-sr-text transition-colors">
          <LogOut size={14} /> {pick(S.logout, lang)}
        </button>
      </div>

      <div className="flex gap-1.5 border-b border-sr-border overflow-x-auto [scrollbar-width:none]">
        {tabs.map((x) => (
          <button key={x.id} type="button" onClick={() => setTab(x.id)} className={`relative h-12 px-4 inline-flex items-center gap-2 text-[14px] whitespace-nowrap transition-colors ${tab === x.id ? "text-sr-text font-medium" : "text-sr-text/50 hover:text-sr-text"}`}>
            <x.icon size={15} /> {x.label}
            {tab === x.id && <motion.span layoutId="acc-tab" className="absolute left-0 right-0 -bottom-px h-0.5 bg-sr-text" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          {tab === "orders" && (
            orders.length === 0 ? (
              <div className="py-20 text-center">
                <p className="text-[18px] font-semibold text-sr-text">{pick(S.noOrders, lang)}</p>
                <Link href="/store" className="mt-5 h-11 px-6 inline-flex items-center rounded-[8px] bg-sr-text text-sr-bg text-[14px]">{pick(S.toStore, lang)}</Link>
              </div>
            ) : (
              <ul>
                {orders.map((o) => (
                  <li key={o.id}>
                    <Link href={`/store/order/${o.id}`} className="group grid grid-cols-2 md:grid-cols-12 items-center gap-3 py-6 border-b border-sr-border">
                      <span className="md:col-span-3">
                        <span className="block text-[16px] font-medium text-sr-text">{pick(S.order, lang)} №{o.id}</span>
                        <span className="block text-[13px] text-sr-text/50 mt-0.5">{date(o.createdAt)} · {o.lines.reduce((a, l) => a + l.qty, 0)} {pick(S.items2, lang)}</span>
                      </span>
                      <span className="md:col-span-4 text-[13.5px] text-sr-text/60 hidden md:block truncate">{o.method === "pickup" ? pick(S.pickup, lang) : o.address}</span>
                      <span className="md:col-span-2 justify-self-end md:justify-self-start">
                        <span className={`inline-flex h-7 px-3 items-center rounded-[8px] text-[12.5px] ${o.status === "awaiting" ? "bg-amber-500/15 text-amber-700 dark:text-amber-400" : "bg-sr-text/[0.06] text-sr-text"}`}>{pick(statusLabel(o.status, o.payment), lang)}</span>
                      </span>
                      <span className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 col-span-2">
                        <span className="text-[16px] font-semibold text-sr-text tabular-nums">{money(o.total, lang)}</span>
                        <ArrowRight size={16} className="text-sr-text/35 group-hover:text-sr-text group-hover:translate-x-1 transition-all" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )
          )}

          {tab === "addresses" && (
            <div className="max-w-[720px]">
              {addresses.length === 0 && !adding && <p className="py-10 text-[15px] text-sr-text/55">{pick(S.noAddresses, lang)}</p>}
              <ul>
                {addresses.map((a) => (
                  <li key={a.id} className="flex items-center gap-4 py-5 border-b border-sr-border">
                    <MapPin size={16} className="text-sr-text/45 shrink-0" />
                    <span className="flex-1 text-[15px] text-sr-text">{[a.line, a.apt, a.entrance].filter(Boolean).join(", ")}</span>
                    {a.isDefault ? (
                      <span className="text-[12.5px] text-sr-text/55 inline-flex items-center gap-1"><Check size={13} /> {pick(S.isDefault, lang)}</span>
                    ) : (
                      <button type="button" onClick={() => makeDefault(a.id)} className="text-[12.5px] text-sr-text/55 hover:text-sr-text">{pick(S.makeDefault, lang)}</button>
                    )}
                    <button type="button" onClick={() => removeAddress(a.id)} aria-label={pick(S.remove, lang)} className="text-sr-text/35 hover:text-sr-text"><Trash2 size={15} /></button>
                  </li>
                ))}
              </ul>
              {adding ? (
                <form
                  onSubmit={(e) => { e.preventDefault(); if (!line.trim()) return; addAddress({ line, apt, entrance }); setLine(""); setApt(""); setEntrance(""); setAdding(false); }}
                  className="mt-6 grid gap-3 sm:grid-cols-2"
                >
                  <input className={`${input} sm:col-span-2`} value={line} onChange={(e) => setLine(e.target.value)} placeholder={pick(S.addressPh, lang)} autoFocus />
                  <input className={input} value={apt} onChange={(e) => setApt(e.target.value)} placeholder={pick(S.apartment, lang)} />
                  <input className={input} value={entrance} onChange={(e) => setEntrance(e.target.value)} placeholder={pick(S.entrance, lang)} />
                  <div className="sm:col-span-2 flex gap-2">
                    <button type="submit" className="h-12 px-6 rounded-[8px] bg-sr-text text-sr-bg text-[14px] font-medium">{pick(S.save, lang)}</button>
                    <button type="button" onClick={() => setAdding(false)} className="h-12 px-5 text-[14px] text-sr-text/55 hover:text-sr-text">{pick(S.payCancel, lang)}</button>
                  </div>
                </form>
              ) : (
                <button type="button" onClick={() => setAdding(true)} className="mt-6 h-12 px-5 rounded-[8px] bg-sr-text/[0.06] text-sr-text text-[14px] hover:bg-sr-text/[0.1] transition-colors">+ {pick(S.addAddress, lang)}</button>
              )}
            </div>
          )}

          {tab === "profile" && (
            <form onSubmit={(e) => { e.preventDefault(); updateName((name ?? user.name).trim()); setSaved(true); setTimeout(() => setSaved(false), 1500); }} className="max-w-[440px] pt-8 space-y-4">
              <label className="block">
                <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.name, lang)}</span>
                <input className={input} value={name ?? user.name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="block">
                <span className="block text-[13px] text-sr-text/60 mb-2">{pick(S.phone, lang)}</span>
                <input className={`${input} opacity-60`} value={user.phone} readOnly />
              </label>
              <button type="submit" className="h-12 px-6 rounded-[8px] bg-sr-text text-sr-bg text-[14px] font-medium inline-flex items-center gap-2">
                {saved && <Check size={15} />} {pick(saved ? S.saved : S.save, lang)}
              </button>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
