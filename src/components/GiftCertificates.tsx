"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import type { TR } from "@/lib/catalogMap";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { formatPrice } from "@/lib/utils";
import { motion } from "framer-motion";
import { FadeUp, StaggerContainer, itemVariants } from "@/components/motion";

const MLink = motion.create(Link);
import BranchTabs from "@/components/BranchTabs";

const TABS = ["ny", "1", "2", "3", "amount"] as const;
type Tab = (typeof TABS)[number];
const TAB_LABEL = { ny: TX.bkNewYearCat, "1": TX.giftFor1, "2": TX.giftFor2, "3": TX.giftFor3, amount: TX.giftForAmount };
const AMOUNTS = [500_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000];
const MAX_CARDS = 8;
// Most guests choose the Bali massage at Silver Rain, so it always leads.
const FEATURED = "bali-massage";
// Silver Rain first, then Bali; Ayol gets at most two cards.
const BRANCH_RANK: Record<string, number> = { "Silver Rain": 0, "Silver Rain Bali": 1, "Silver Rain Ayol": 2 };
const BRANCH_CAP = [4, 2, 2];
const rankOf = (o: Offer) => BRANCH_RANK[o.branch] ?? 0;
const isFeatured = (o: Offer) => o.key.startsWith(`s-${FEATURED}`);

/** Pick up to MAX_CARDS offers: featured first, Silver Rain and Bali over Ayol. */
function pick(offers: Offer[]): Offer[] {
  const order = [...offers].sort((a, b) =>
    Number(!!b.seasonal) - Number(!!a.seasonal) || Number(isFeatured(b)) - Number(isFeatured(a)) || rankOf(a) - rankOf(b) || a.price - b.price);
  const used = [0, 0, 0];
  const chosen = new Set<Offer>();
  // One card per package or service: its cheapest option for this group size.
  const items = new Set<string>();
  for (const o of [...order]) {
    if (items.has(o.item)) order.splice(order.indexOf(o), 1);
    else items.add(o.item);
  }
  for (const o of order) {
    if (chosen.size >= MAX_CARDS) break;
    const r = rankOf(o);
    if (used[r] < BRANCH_CAP[r]) { used[r]++; chosen.add(o); }
  }
  // Fill any free slots from Silver Rain and Bali (never more Ayol).
  for (const o of order) {
    if (chosen.size >= MAX_CARDS) break;
    if (!chosen.has(o) && rankOf(o) < 2) chosen.add(o);
  }
  return order.filter((o) => chosen.has(o));
}

type Offer = {
  key: string;
  item: string;      // value the booking form's service select understands
  name: string;
  branch: string;
  kicker: string | TR;
  option: TR;
  price: number;
  guests: number;
  seasonal?: boolean;
};

/** Guest count from a Russian price label: "2 чел (VIP zone)", "3 часа (3 гостя)", "1 человек". */
function guestsOf(label: string): number | null {
  const m = label.match(/(\d+)\s*(?:чел|гост)/i);
  return m ? Number(m[1]) : null;
}

function bookingHref(params: Record<string, string>) {
  return `/booking?${new URLSearchParams({ type: "gift", ...params }).toString()}`;
}

export default function GiftCertificates() {
  const { lang } = useLang();
  const services = useServices();
  const packages = usePackages();
  // New Year packages get their own first tab while they are switched on in the admin panel.
  const hasSeason = packages.some((p) => p.seasonal);
  const tabs: readonly Tab[] = hasSeason ? TABS : TABS.filter((t) => t !== "ny");
  const [picked, setTab] = useState<Tab | null>(null);
  const tab: Tab = picked && tabs.includes(picked) ? picked : hasSeason ? "ny" : "2";

  const offers = useMemo(() => {
    const list: Offer[] = [];
    for (const p of packages) {
      p.options.forEach((o, i) => {
        const g = guestsOf(o.label.ru);
        if (g) list.push({ key: `p-${p.id}-${i}`, item: p.name, name: p.name, branch: p.branch, kicker: p.subtitle, option: o.label, price: o.price, guests: g, seasonal: p.seasonal });
      });
    }
    for (const s of services) {
      const counted = s.pricing.filter((o) => guestsOf(o.label.ru));
      if (counted.length) {
        counted.forEach((o, i) => list.push({
          key: `s-${s.slug}-${i}`, item: s.title.ru, name: tr(s.title, lang), branch: s.branch || "Silver Rain",
          kicker: s.category, option: o.label, price: o.price, guests: guestsOf(o.label.ru)!,
        }));
      } else if (s.price > 0) {
        const base = { item: s.title.ru, name: tr(s.title, lang), branch: s.branch || "Silver Rain", kicker: s.category };
        list.push({ ...base, key: `s-${s.slug}`, option: s.duration, price: s.price, guests: 1 });
        // The featured massage is also offered for two: two sessions at the single price each.
        if (s.slug === FEATURED) {
          const first = s.pricing[0] ?? { label: s.duration, price: s.price };
          const two = Object.fromEntries(
            Object.entries(first.label).map(([l, d]) => [l, `${tr(TX.giftTwoGuests, l as keyof TR)} · ${d}`]),
          ) as TR;
          list.push({ ...base, key: `s-${s.slug}-x2`, option: two, price: first.price * 2, guests: 2 });
        }
      }
    }
    // An Ayol program exists both as a package and as a service: keep one card.
    const seen = new Set<string>();
    return list.filter((o) => {
      const k = `${o.item.toLowerCase()}|${o.price}|${o.guests}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [packages, services, lang]);

  const shown =
    tab === "amount" ? []
      : tab === "ny" ? offers.filter((o) => o.seasonal)
        : pick(offers.filter((o) => (tab === "3" ? o.guests >= 3 : o.guests === Number(tab))));

  const card = "group flex flex-col rounded-[8px] bg-sr-surface p-6 transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(0,0,0,0.12)]";
  const give = (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-sr-text/60 group-hover:text-sr-text transition-colors">
      {tr(TX.giftGive, lang)} <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
    </span>
  );

  return (
    <section id="gift-certificate" className="bg-sr-bg py-16 md:py-24">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        {/* Intro */}
        <FadeUp>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end mb-12">
            <div className="lg:col-span-8">
              <p className="text-[11px] tracking-[0.06em] text-sr-text/50 mb-4">{tr(TX.giftLabel, lang)}</p>
              <h2 className="text-[34px] md:text-[48px] font-semibold text-sr-text leading-[1.06] tracking-[-0.02em] mb-5">
                {tr(TX.giftTitle, lang)}
              </h2>
              <p className="text-[15px] text-sr-text/65 leading-[1.75] max-w-xl">{tr(TX.giftDesc, lang)}</p>
            </div>
            <div className="lg:col-span-4">
              <StaggerContainer stagger={0.12} delayChildren={0.2} className="space-y-2.5 mb-7">
                {[TX.giftBullet1, TX.giftBullet2, TX.giftBullet3].map((b) => (
                  <motion.div key={b.ru} variants={itemVariants.right} className="flex items-center gap-3 text-[14px] text-sr-text/80">
                    <Check size={14} className="text-sr-text/50 shrink-0" /> {tr(b, lang)}
                  </motion.div>
                ))}
              </StaggerContainer>
              <Link href="/blog/spa-gift-certificate-ideas" className="group inline-flex items-center gap-2 text-[14px] text-sr-text/60 hover:text-sr-text transition-colors">
                {tr(TX.giftReadMore, lang)} <ArrowRight size={13} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </FadeUp>

        {/* Who is it for */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
          <p className="text-[13px] text-sr-text/60">{tr(TX.giftForLabel, lang)}</p>
          <BranchTabs fill className="!mx-0" items={tabs} active={tab} onChange={setTab} label={(t) => tr(TAB_LABEL[t], lang)} />
        </div>

        <StaggerContainer key={tab} stagger={0.07} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tab === "amount" ? (
            <>
              {AMOUNTS.map((a) => (
                <MLink key={a} href={bookingHref({ note: `${tr(TX.giftAmountCard, "ru")}: ${formatPrice(a)}` })} variants={itemVariants.card} className={card}>
                  <p className="text-[12px] text-sr-text/50 mb-2">{tr(TX.giftAmountCard, lang)}</p>
                  <p className="text-[28px] font-semibold text-sr-text tracking-[-0.02em] leading-tight">{formatPrice(a)}</p>
                  <p className="text-[13px] text-sr-text/60 mt-2">{tr(TX.giftAmountDesc, lang)}</p>
                  <div className="mt-auto pt-8">{give}</div>
                </MLink>
              ))}
              <MLink href={bookingHref({})} variants={itemVariants.card} className={card}>
                <p className="text-[12px] text-sr-text/50 mb-2">{tr(TX.giftAmountCard, lang)}</p>
                <p className="text-[28px] font-semibold text-sr-text tracking-[-0.02em] leading-tight">{tr(TX.giftAmountOther, lang)}</p>
                <p className="text-[13px] text-sr-text/60 mt-2">{tr(TX.giftAmountOtherDesc, lang)}</p>
                <div className="mt-auto pt-8">{give}</div>
              </MLink>
            </>
          ) : (
            shown.map((o) => (
              <MLink
                key={o.key}
                variants={itemVariants.card}
                href={bookingHref({ item: o.item, branch: o.branch, note: `${o.name} — ${tr(o.option, "ru")}, ${formatPrice(o.price)}` })}
                className={card}
              >
                <p className="text-[12px] text-sr-text/50 mb-2">
                  {o.branch}{o.kicker ? ` · ${typeof o.kicker === "string" ? o.kicker : tr(o.kicker, lang)}` : ""}
                </p>
                <h3 className="text-[19px] font-semibold text-sr-text leading-snug tracking-[-0.01em]">{o.name}</h3>
                <p className="text-[13px] text-sr-text/60 mt-1.5">{tr(o.option, lang)}</p>
                <div className="mt-auto pt-6 md:pt-8 flex items-end justify-between gap-3">
                  <p className="text-[20px] font-semibold text-sr-text tracking-[-0.01em] whitespace-nowrap">{formatPrice(o.price)}</p>
                  {give}
                </div>
              </MLink>
            ))
          )}
        </StaggerContainer>

        <div className="mt-10 flex flex-col sm:flex-row gap-3">
          <Link
            href={bookingHref({})}
            className="inline-flex items-center justify-center bg-sr-primary text-white font-medium text-[14px] px-7 h-12 rounded-[8px] hover:opacity-90 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(0,0,0,0.18)] transition-all duration-300"
          >
            {tr(TX.giftBtn, lang)}
          </Link>
          {tab !== "amount" && (
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 text-sr-text/70 text-[14px] px-7 h-12 rounded-[8px] bg-sr-text/[0.06] hover:text-sr-text transition-colors"
            >
              {tr(TX.allServices, lang)} <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
