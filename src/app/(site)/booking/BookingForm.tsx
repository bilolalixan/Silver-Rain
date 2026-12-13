"use client";

import { useState, useEffect, useMemo } from "react";
import { Check, Phone, Clock, MapPin, CalendarDays, Gift, ArrowRight, Sparkles } from "lucide-react";
import { useServices, usePackages } from "@/lib/CatalogContext";
import { useBranches } from "@/lib/useBranches";
import DatePicker from "@/components/DatePicker";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { trackLead } from "@/lib/track";

const BOOKING_CONVERSION_LABEL = "AW-723116953/rfGXCKqXndIcEJnH59gC";

const BRANCHES = ["Silver Rain", "Silver Rain Bali", "Silver Rain Ayol"] as const;
type Branch = (typeof BRANCHES)[number];
/** Seasonal (New Year) packages can be bought at either of these branches. */
const SEASONAL_BRANCHES: readonly string[] = ["Silver Rain", "Silver Rain Bali"];
type RequestType = "booking" | "gift";

const TIME_SLOTS = ["11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
const DAYS_AHEAD = 14;

const price = (p: number) => p.toLocaleString("ru-RU").replace(/ /g, " ");
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** One catalogue row in the item list: a package or a single service. */
type Option = {
  id: string;          // package id or service slug
  value: string;
  label: string;
  meta: string;
  price: number;
  cat: string;
  guests: number[];    // group sizes it is sold for
  seasonal: boolean;
};

const PKG = "__packages";
const NY = "__newyear";

/** Guest count from a Russian price label: "2 чел (VIP zone)", "150 минут (2 гостя)", "1 человек". */
const guestsOf = (label: string) => {
  const m = label.match(/(\d+)\s*(?:чел|гост)/i);
  return m ? Number(m[1]) : null;
};

/**
 * Gift ideas by who the certificate is for. Seasonal packages join every tab
 * whose group size they fit; the rest are hand-picked packages and services
 * in the order they are recommended. A tab only appears when the chosen
 * branch has something for it.
 */
const RECIPIENTS = ["one", "two", "wife", "husband", "inlaws", "boss"] as const;
type Recipient = (typeof RECIPIENTS)[number];
const REC_LABEL = {
  one: TX.bkForOne, two: TX.bkForTwo, wife: TX.bkForWife,
  husband: TX.bkForHusband, inlaws: TX.bkForInlaws, boss: TX.bkForBoss,
};
const REC: Record<Recipient, { guests: number[]; ids: string[] }> = {
  one: {
    guests: [1],
    ids: ["bali-massage", "hot-stone-massage", "aromatherapy-massage", "ritual-bali", "ritual-asian-journey", "coffee-peeling",
      "calm-hour", "bali-traditional", "pure-relaxation",
      "ayol-care", "ayol-sense-one", "ayol-bali-massage", "ayol-lavender-touch", "ayol-24k-gold-facial"],
  },
  two: {
    guests: [2],
    ids: ["ritual-he-and-she", "ritual-asian-journey", "ritual-amazonian-discovery", "ritual-provence", "royal-couple", "bali-traditional", "pure-relaxation", "calm-hour",
      "mama-and-me", "ayol-mama-and-me", "ayol-care"],
  },
  wife: {
    guests: [1, 2],
    ids: ["ritual-pomegranate", "ritual-sacura", "ritual-swiss-chocolate", "ritual-provence", "aromatherapy-massage", "honey-peeling",
      "pure-relaxation", "bali-traditional",
      "ayol-queens-gold-ritual", "ayol-24k-gold-facial", "ayol-lavender-touch", "ayol-algae-sculpt", "ayol-rituals-of-bali", "ayol-care"],
  },
  husband: {
    guests: [1],
    ids: ["hot-stone-massage", "bali-massage", "thai-massage", "shiatsu-massage", "authentic-massage", "classic-massage",
      "ritual-amazonian-discovery", "calm-hour", "bali-traditional"],
  },
  inlaws: {
    guests: [2, 3],
    ids: ["prestige", "imperial", "signature", "royal-couple", "pure-relaxation", "bali-traditional",
      "ayol-gold-vip", "ayol-platinum-vip", "mama-and-me"],
  },
  boss: {
    guests: [1],
    ids: ["imperial", "prestige", "signature", "hot-stone-massage", "ritual-bali", "ritual-asian-journey", "pure-relaxation",
      "ayol-platinum-vip", "ayol-gold-vip", "ayol-queens-gold-ritual"],
  },
};

function recommend(options: Option[], r: Recipient): Option[] {
  const { guests, ids } = REC[r];
  const season = options.filter((o) => o.seasonal && o.guests.some((g) => guests.includes(g)));
  const picked = ids.map((id) => options.find((o) => o.id === id && !o.seasonal)).filter((o): o is Option => !!o);
  // Anything sold for exactly this group size joins after the hand-picked ones.
  if (r === "two") picked.push(...options.filter((o) => !o.seasonal && o.guests.includes(2)));
  // An Ayol programme exists both as a package and as a service: keep one row.
  const seen = new Set<string>();
  return [...season, ...picked].filter((o) => !seen.has(o.value.toLowerCase()) && !!seen.add(o.value.toLowerCase()));
}

const inputCls =
  "w-full h-14 rounded-[8px] bg-sr-text/[0.05] px-5 text-[16px] text-sr-text placeholder:text-sr-text/35 outline-none border border-transparent focus:border-sr-text/25 focus:bg-transparent transition-colors";

/* ── Step row: number + title on the left, controls on the right ─────────── */
function Step({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 border-t border-sr-border py-8 md:py-10">
      <div className="md:col-span-4">
        <p className="text-[12px] text-sr-text/40 mb-1.5 tabular-nums">{n}</p>
        <h2 className="text-[22px] md:text-[24px] font-semibold text-sr-text tracking-[-0.01em] leading-tight">{title}</h2>
        {hint && <p className="text-[13px] text-sr-text/50 leading-[1.6] mt-2 max-w-[260px]">{hint}</p>}
      </div>
      <div className="md:col-span-8 min-w-0">{children}</div>
    </div>
  );
}

export default function BookingForm() {
  const { lang } = useLang();
  const SERVICES = useServices();
  const PACKAGES = usePackages();
  const BRANCH_INFO = useBranches();

  const [requestType, setRequestType] = useState<RequestType>("booking");
  const [branch, setBranch] = useState<Branch>("Silver Rain");
  const [cat, setCat] = useState<string>("");
  const [form, setForm] = useState({ name: "", phone: "", service: "", date: "", time: "", message: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  // A gift card on the home page links here with ?type=gift&item=…&branch=…&note=…
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("type") !== "gift") return;
    const b = q.get("branch");
    /* eslint-disable react-hooks/set-state-in-effect -- one-time prefill from the URL after mount */
    setRequestType("gift");
    if (b && (BRANCHES as readonly string[]).includes(b)) setBranch(b as Branch);
    setForm((f) => ({ ...f, service: q.get("item") ?? "", message: q.get("note") ?? "" }));
    if (q.get("item")) setCat("all");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  /* ── Catalogue for the chosen branch ── */
  const options = useMemo<Option[]>(() => {
    const pk: Option[] = PACKAGES.filter((p) => p.branch === branch || (p.seasonal && SEASONAL_BRANCHES.includes(branch))).map((p) => {
      const g = p.options.map((o) => guestsOf(o.label.ru)).filter((n): n is number => !!n);
      return {
        id: p.id, value: p.name, label: p.name, meta: tr(p.duration, lang), price: p.price,
        cat: p.seasonal ? NY : PKG, guests: g.length ? g : [1], seasonal: p.seasonal,
      };
    });
    const sv: Option[] = SERVICES
      .filter((s) => (branch === "Silver Rain Ayol" ? s.branch === branch : !s.branch || s.branch === branch))
      .map((s) => {
        const g = s.pricing.map((o) => guestsOf(o.label.ru)).filter((n): n is number => !!n);
        return {
          id: s.slug, value: s.title.ru, label: tr(s.title, lang), meta: tr(s.duration, lang), price: s.price,
          cat: s.category.ru, guests: g.length ? g : [1], seasonal: false,
        };
      });
    // Seasonal offers lead the list while they are switched on.
    return [...pk.filter((o) => o.seasonal), ...pk.filter((o) => !o.seasonal), ...sv];
  }, [SERVICES, PACKAGES, branch, lang]);

  const hasSeason = options.some((o) => o.seasonal);
  const cats = useMemo(() => {
    const ny = hasSeason ? [{ id: NY, label: tr(TX.bkNewYearCat, lang) }] : [];
    const all = { id: "all", label: tr(TX.bkAllCats, lang) };
    // A gift: who is it for? Booking: what kind of treatment?
    if (requestType === "gift") {
      const recs = RECIPIENTS.filter((r) => recommend(options, r).length).map((r) => ({ id: r, label: tr(REC_LABEL[r], lang) }));
      return [...ny, ...recs, all];
    }
    const seen = new Map<string, string>();
    for (const s of SERVICES) {
      if (!(branch === "Silver Rain Ayol" ? s.branch === branch : !s.branch || s.branch === branch)) continue;
      if (!seen.has(s.category.ru)) seen.set(s.category.ru, tr(s.category, lang));
    }
    const list = [...seen.entries()].map(([id, label]) => ({ id, label }));
    if (options.some((o) => o.cat === PKG)) list.unshift({ id: PKG, label: tr(TX.bkPackagesCat, lang) });
    return [...ny, all, ...list];
  }, [SERVICES, branch, lang, options, requestType, hasSeason]);

  // A tab that no longer exists (other branch or request type) falls back to the first one.
  const activeCat = cats.some((c) => c.id === cat) ? cat : cats[0].id;
  const isRec = (RECIPIENTS as readonly string[]).includes(activeCat);
  const visible =
    activeCat === "all" ? options
      : isRec ? recommend(options, activeCat as Recipient)
        : options.filter((o) => o.cat === activeCat);
  const chosen = options.find((o) => o.value === form.service);

  /* ── Dates: the next two weeks as quick picks ── */
  const days = useMemo(() => {
    const locale = lang === "uz" ? "uz-Latn" : lang === "en" ? "en-GB" : "ru-RU";
    const wd = new Intl.DateTimeFormat(locale, { weekday: "short" });
    const mo = new Intl.DateTimeFormat(locale, { month: "short" });
    const out: { value: string; top: string; day: number; month: string }[] = [];
    const base = new Date();
    for (let i = 0; i < DAYS_AHEAD; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      out.push({
        value: iso(d),
        top: i === 0 ? tr(TX.bkToday, lang) : i === 1 ? tr(TX.bkTomorrow, lang) : wd.format(d),
        day: d.getDate(),
        month: mo.format(d).replace(".", ""),
      });
    }
    return out;
  }, [lang]);
  const today = days[0]?.value;
  const nowHour = new Date().getHours();
  const slotPast = (t: string) => form.date === today && parseInt(t, 10) <= nowHour;
  const otherDate = form.date && !days.some((d) => d.value === form.date);

  const branchInfo = BRANCH_INFO.find((b) => b.name === branch);

  const changeBranch = (b: Branch) => {
    setBranch(b);
    setCat("");
    setForm((f) => ({ ...f, service: "" }));
  };
  const changeType = (t: RequestType) => {
    setRequestType(t);
    setCat("");
    setForm((f) => ({ ...f, service: "", date: "", time: "" }));
  };
  const pickDate = (d: string) =>
    setForm((f) => ({ ...f, date: d, time: d === today && f.time && parseInt(f.time, 10) <= nowHour ? "" : f.time }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const payload =
        requestType === "gift"
          ? { ...form, date: "", time: "", service: form.service ? `🎁 Сертификат: ${form.service}` : "🎁 Подарочный сертификат", branch }
          : { ...form, branch };
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const gift = requestType === "gift";
        trackLead({
          contentName: chosen?.value || form.service || (gift ? "Подарочный сертификат" : "Онлайн-запись"),
          category: gift ? "gift_certificate" : "procedure",
          branch,
          value: chosen?.price,
        });
        setStatus("success");
        setForm({ name: "", phone: "", service: "", date: "", time: "", message: "" });
        window.gtag?.("event", "conversion", { send_to: BOOKING_CONVERSION_LABEL });
      } else setStatus("error");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="max-w-[1200px] mx-auto border-t border-sr-border py-20 md:py-28 text-center">
        <div className="w-16 h-16 bg-sr-text text-sr-bg rounded-full flex items-center justify-center mx-auto mb-7">
          <Check size={26} strokeWidth={2.25} />
        </div>
        <h2 className="text-[30px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em] mb-3">{tr(TX.bkSuccess, lang)}</h2>
        <p className="text-[15px] text-sr-text/60 max-w-sm mx-auto leading-[1.7]">{tr(TX.bkSuccessDesc, lang)}</p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-9 h-12 px-6 rounded-[8px] bg-sr-text/[0.06] text-[14px] text-sr-text hover:bg-sr-text/[0.1] transition-colors"
        >
          {tr(TX.bkAnotherReq, lang)}
        </button>
      </div>
    );
  }

  const fmtDate = (v: string) => {
    const [y, m, d] = v.split("-").map(Number);
    const locale = lang === "uz" ? "uz-Latn" : lang === "en" ? "en-GB" : "ru-RU";
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long" }).format(new Date(y, m - 1, d));
  };

  const submitBtn = (cls: string) => (
    <button
      type="submit"
      disabled={status === "loading"}
      className={`${cls} h-14 w-full items-center justify-center gap-2.5 rounded-[8px] bg-sr-text text-sr-bg text-[15px] font-medium hover:opacity-85 disabled:opacity-60 transition-opacity`}
    >
      {status === "loading" ? tr(TX.bkSending, lang) : (
        <>
          {tr(requestType === "gift" ? TX.giftBtn : TX.bkOnlineBtn, lang)}
          <ArrowRight size={16} />
        </>
      )}
    </button>
  );

  const privacy = (
    <p className="text-[12px] text-sr-text/50 leading-[1.6]">
      {tr(TX.bkPrivacyNote, lang)}{" "}
      <a href="/privacy" className="text-sr-text/80 underline underline-offset-3 hover:text-sr-text">
        {tr(TX.bkPrivacyLink, lang)}
      </a>
    </p>
  );

  const row = (label: string, value: string | null) => (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <span className="text-[13px] text-sr-text/50 shrink-0">{label}</span>
      <span className={`text-[14px] text-right ${value ? "text-sr-text font-medium" : "text-sr-text/35"}`}>
        {value ?? tr(TX.bkNotChosen, lang)}
      </span>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="max-w-[1200px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
      {/* ── Steps ── */}
      <div className="lg:col-span-8 border-b border-sr-border">
        <Step n="01" title={tr(TX.bkStepWhat, lang)}>
          <div className="grid grid-cols-2 gap-2">
            {([
              { key: "booking", label: TX.bkTypeBooking, Icon: CalendarDays },
              { key: "gift", label: TX.bkTypeGift, Icon: Gift },
            ] as const).map(({ key, label, Icon }) => {
              const on = requestType === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => changeType(key)}
                  aria-pressed={on}
                  className={`flex flex-col items-start gap-6 p-5 rounded-[8px] text-left transition-colors ${
                    on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"
                  }`}
                >
                  <Icon size={20} strokeWidth={1.75} className={on ? "" : "text-sr-text/60"} />
                  <span className="text-[15px] md:text-[16px] font-medium leading-snug">{tr(label, lang)}</span>
                </button>
              );
            })}
          </div>
        </Step>

        <Step n="02" title={tr(TX.bkBranch, lang)}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {BRANCHES.map((b) => {
              const on = branch === b;
              const info = BRANCH_INFO.find((x) => x.name === b);
              return (
                <button
                  key={b}
                  type="button"
                  onClick={() => changeBranch(b)}
                  aria-pressed={on}
                  className={`flex flex-col items-start justify-between gap-2 sm:gap-5 p-5 rounded-[8px] text-left transition-colors ${
                    on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"
                  }`}
                >
                  <span className="text-[16px] font-medium leading-snug whitespace-nowrap">{b}</span>
                  {info && (
                    <span className={`flex items-start gap-1.5 text-[12.5px] leading-[1.5] ${on ? "opacity-70" : "text-sr-text/50"}`}>
                      <MapPin size={13} className="shrink-0 mt-[2px]" />
                      {tr(info.landmark, lang) || tr(info.address, lang)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {branchInfo && (
            <p className="mt-4 text-[13.5px] text-sr-text/55 leading-[1.6]">{tr(branchInfo.address, lang)}</p>
          )}
        </Step>

        <Step
          n="03"
          title={tr(requestType === "gift" ? TX.bkGiftItemLabel : TX.bkService, lang)}
          hint={tr(TX.bkStepItemHint, lang)}
        >
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 md:mx-0 md:px-0 md:flex-wrap mb-4">
            {cats.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                aria-pressed={activeCat === c.id}
                className={`shrink-0 h-10 px-4 rounded-[8px] text-[13.5px] whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
                  activeCat === c.id ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.06] text-sr-text/65 hover:text-sr-text"
                }`}
              >
                {c.id === NY && <Sparkles size={13} strokeWidth={1.75} />}
                {c.label}
              </button>
            ))}
          </div>
          {isRec && <p className="text-[12.5px] text-sr-text/50 mb-3">{tr(TX.bkGiftRecHint, lang)}</p>}
          <ul className="max-h-[440px] overflow-y-auto border-y border-sr-border divide-y divide-sr-border [scrollbar-width:thin]">
            {visible.map((o) => {
              const on = form.service === o.value;
              return (
                <li key={`${o.cat}-${o.value}`}>
                  <button
                    type="button"
                    onClick={() => set("service", on ? "" : o.value)}
                    aria-pressed={on}
                    className={`w-full flex items-center gap-4 px-3 md:px-4 py-4 text-left rounded-[8px] transition-colors ${
                      on ? "bg-sr-text/[0.07]" : "hover:bg-sr-text/[0.04]"
                    }`}
                  >
                    <span
                      className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
                        on ? "bg-sr-text text-sr-bg" : "border border-sr-text/25"
                      }`}
                    >
                      {on && <Check size={12} strokeWidth={3} />}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] md:text-[16px] text-sr-text font-medium leading-snug">{o.label}</span>
                      {o.meta && <span className="block text-[12.5px] text-sr-text/45 mt-0.5">{o.meta}</span>}
                      {o.seasonal && (
                        <span className="mt-1.5 inline-flex items-center gap-1.5 text-[12px] text-sr-text/70">
                          <Gift size={12} strokeWidth={1.75} /> {tr(TX.bkNewYearGift, lang)}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-[14px] md:text-[15px] text-sr-text font-medium tabular-nums whitespace-nowrap">
                      {price(o.price)} <span className="text-sr-text/45 font-normal">сум</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Step>

        {requestType === "booking" && (
          <Step n="04" title={tr(TX.bkStepWhen, lang)} hint={tr(TX.bkStepWhenHint, lang)}>
            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 md:mx-0 md:px-0 pb-1">
              {days.map((d) => {
                const on = form.date === d.value;
                return (
                  <button
                    key={d.value}
                    type="button"
                    onClick={() => pickDate(on ? "" : d.value)}
                    aria-pressed={on}
                    className={`shrink-0 w-[76px] h-[84px] rounded-[8px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                      on ? "bg-sr-text text-sr-bg" : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"
                    }`}
                  >
                    <span className={`text-[11.5px] ${on ? "opacity-70" : "text-sr-text/50"}`}>{d.top}</span>
                    <span className="text-[22px] font-semibold leading-none tabular-nums">{d.day}</span>
                    <span className={`text-[11.5px] ${on ? "opacity-70" : "text-sr-text/50"}`}>{d.month}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3">
              <DatePicker
                value={otherDate ? form.date : ""}
                onChange={(v) => pickDate(v)}
                min={today}
                placeholder={tr(TX.bkOtherDate, lang)}
                className={`!h-11 !w-auto gap-3 !px-4 !border-0 !text-[13.5px] ${
                  otherDate ? "bg-sr-text !text-sr-bg [&_svg]:!text-sr-bg" : "bg-sr-text/[0.05] !text-sr-text/70 hover:bg-sr-text/[0.09]"
                }`}
              />
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 mt-6">
              {TIME_SLOTS.map((t) => {
                const on = form.time === t;
                const past = slotPast(t);
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={past}
                    onClick={() => set("time", on ? "" : t)}
                    aria-pressed={on}
                    className={`h-12 rounded-[8px] text-[15px] tabular-nums transition-colors ${
                      on
                        ? "bg-sr-text text-sr-bg font-medium"
                        : past
                          ? "bg-sr-text/[0.03] text-sr-text/20 line-through cursor-not-allowed"
                          : "bg-sr-text/[0.05] text-sr-text hover:bg-sr-text/[0.09]"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </Step>
        )}

        <Step
          n={requestType === "booking" ? "05" : "04"}
          title={tr(TX.bkStepContacts, lang)}
          hint={tr(TX.bkStepContactsHint, lang)}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-[13px] text-sr-text/55 mb-2">{tr(TX.bkName, lang)} *</span>
              <input
                type="text"
                required
                autoComplete="name"
                placeholder={tr(TX.bkNamePh, lang)}
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block">
              <span className="block text-[13px] text-sr-text/55 mb-2">{tr(TX.bkPhone, lang)} *</span>
              <input
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                placeholder="+998 __ ___-__-__"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                className={inputCls}
              />
            </label>
          </div>
          <label className="block mt-3">
            <span className="block text-[13px] text-sr-text/55 mb-2">{tr(TX.bkMsg, lang)}</span>
            <textarea
              rows={4}
              placeholder={tr(TX.bkMsgPh, lang)}
              value={form.message}
              onChange={(e) => set("message", e.target.value)}
              className={`${inputCls} h-auto py-4 resize-none leading-[1.6]`}
            />
          </label>

          {status === "error" && (
            <p className="mt-4 text-[13.5px] text-red-500 bg-red-500/10 px-4 py-3 rounded-[8px]">{tr(TX.bkError, lang)}</p>
          )}

          {/* Mobile / tablet submit (desktop uses the summary panel) */}
          <div className="lg:hidden mt-6 space-y-3">
            {submitBtn("flex")}
            {privacy}
          </div>
        </Step>
      </div>

      {/* ── Summary + other ways ── */}
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-24 space-y-8">
          <div className="border-t border-sr-border pt-8 md:pt-10">
            <h3 className="text-[22px] font-semibold text-sr-text tracking-[-0.01em] mb-3">{tr(TX.bkSummary, lang)}</h3>
            <div className="divide-y divide-sr-border border-y border-sr-border">
              {row(tr(TX.bkBranch, lang), branch)}
              {row(tr(requestType === "gift" ? TX.bkTypeGift : TX.bkService, lang), chosen?.label ?? (form.service || null))}
              {requestType === "booking" &&
                row(tr(TX.bkStepWhen, lang), form.date ? `${fmtDate(form.date)}${form.time ? `, ${form.time}` : ""}` : null)}
              {chosen && (
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <span className="text-[13px] text-sr-text/50">{tr(TX.bkPrice, lang)}</span>
                  <span className="text-[24px] font-semibold text-sr-text tracking-[-0.01em] tabular-nums whitespace-nowrap">
                    {price(chosen.price)} <span className="text-[14px] font-normal text-sr-text/50">сум</span>
                  </span>
                </div>
              )}
            </div>
            <div className="hidden lg:block mt-6 space-y-3">
              {submitBtn("flex")}
              {privacy}
            </div>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-sr-text mb-1">{tr(TX.bkWays, lang)}</h3>
            <div className="divide-y divide-sr-border">
              <a href="tel:+998555180077" className="group flex items-center gap-4 py-4">
                <span className="w-11 h-11 rounded-full bg-sr-text/[0.06] flex items-center justify-center shrink-0 group-hover:bg-sr-text group-hover:text-sr-bg transition-colors">
                  <Phone size={16} />
                </span>
                <span className="flex-1">
                  <span className="block text-[14.5px] text-sr-text font-medium">{tr(TX.bkCall, lang)}</span>
                  <span className="block text-[13px] text-sr-text/55">+998 55 518 00 77</span>
                </span>
                <ArrowRight size={15} className="text-sr-text/30 group-hover:text-sr-text transition-colors" />
              </a>
              <a href="https://t.me/silverrainuz" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4 py-4">
                <span className="w-11 h-11 rounded-full bg-sr-text/[0.06] flex items-center justify-center shrink-0 group-hover:bg-sr-text group-hover:text-sr-bg transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.94 4.3 18.7 19.6c-.24 1.07-.88 1.34-1.78.83l-4.93-3.63-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.02 9.14-8.26c.4-.35-.09-.55-.62-.2L6.2 13.2l-4.86-1.52c-1.06-.33-1.08-1.06.22-1.57L20.55 2.9c.88-.33 1.65.2 1.39 1.4z"/></svg>
                </span>
                <span className="flex-1">
                  <span className="block text-[14.5px] text-sr-text font-medium">Telegram</span>
                  <span className="block text-[13px] text-sr-text/55">@silverrainuz</span>
                </span>
                <ArrowRight size={15} className="text-sr-text/30 group-hover:text-sr-text transition-colors" />
              </a>
              <div className="flex items-center gap-4 py-4">
                <span className="w-11 h-11 rounded-full bg-sr-text/[0.06] flex items-center justify-center shrink-0">
                  <Clock size={16} />
                </span>
                <span className="flex-1">
                  <span className="block text-[14.5px] text-sr-text font-medium">{tr(TX.contactHours, lang)}</span>
                  <span className="block text-[13px] text-sr-text/55">{tr(TX.everyday, lang)}, 11:00–23:00</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </form>
  );
}
