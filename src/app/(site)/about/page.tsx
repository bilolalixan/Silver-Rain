"use client";

import { useState, useCallback, useEffect } from "react";
import { FadeUp, TextReveal, StaggerContainer, StaggerItem } from "@/components/motion";
import BranchesSection from "./BranchesSection";
import TeamPhotoSwiper from "./TeamPhotoSwiper";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { STATS } from "@/lib/data";
import { useLang } from "@/lib/LanguageContext";
import { TX, tr } from "@/lib/translations";
import { useGalleryPhotos } from "@/lib/useGalleryPhotos";
import { supabase } from "@/lib/supabase";

type HeroContent = {
  image: string;
  label: string;
  title: string;
  desc: string;
  btn: string;
};

const HERO_DEFAULTS: Record<string, HeroContent> = {
  ru: {
    image: "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/2026-06-22%2019.22.37.jpg",
    label: "О НАС",
    title: "История Silver Rain",
    desc: "С 2011 года мы привносим в Ташкент подлинные балийские спа-традиции, даря гостям ощущение гармонии, восстановления и возвращения к себе.",
    btn: "Записаться",
  },
  uz: {
    image: "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/2026-06-22%2019.22.37.jpg",
    label: "BIZ HAQIMIZDA",
    title: "История Silver Rain",
    desc: "С 2011 года мы привносим в Ташкент подлинные балийские спа-традиции, даря гостям ощущение гармонии, восстановления и возвращения к себе.",
    btn: "Yozilish",
  },
  en: {
    image: "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/2026-06-22%2019.22.37.jpg",
    label: "ABOUT US",
    title: "История Silver Rain",
    desc: "С 2011 года мы привносим в Ташкент подлинные балийские спа-традиции, даря гостям ощущение гармонии, восстановления и возвращения к себе.",
    btn: "Book Now",
  },
};

function useAboutHero(lang: string): HeroContent {
  const [hero, setHero] = useState<HeroContent>(HERO_DEFAULTS[lang] ?? HERO_DEFAULTS.ru);

  useEffect(() => {
    const keys = ["about_hero_image", "about_hero_label", "about_hero_title", "about_hero_desc", "about_hero_btn"];
    supabase.from("site_content").select("*").in("key", keys).then(({ data }) => {
      if (!data || data.length === 0) return;
      const map: Record<string, Record<string, string>> = {};
      for (const row of data) map[row.key] = row;
      const l = lang as "ru" | "uz" | "en";
      const def = HERO_DEFAULTS[l] ?? HERO_DEFAULTS.ru;
      setHero({
        image: map.about_hero_image?.value_ru || def.image,
        label: map.about_hero_label?.[`value_${l}`] || def.label,
        title: map.about_hero_title?.[`value_${l}`] || def.title,
        desc: map.about_hero_desc?.[`value_${l}`] || def.desc,
        btn: map.about_hero_btn?.[`value_${l}`] || def.btn,
      });
    });
  }, [lang]);

  return hero;
}

// bento spans for index 0..5 (repeating pattern)
const SPANS = [
  "col-span-2 row-span-2",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
  "col-span-1 row-span-1",
];

const VALUES_MAP: Record<string, { title: string; desc: string }[]> = {
  ru: [
    { title: "Безопасность", desc: "Только сертифицированные препараты и оборудование европейского качества" },
    { title: "Качество",     desc: "Постоянное повышение квалификации и освоение новейших методик" },
    { title: "Забота",       desc: "Индивидуальный подход к каждому клиенту, внимание к деталям" },
    { title: "Результат",    desc: "Гарантируем видимый эффект уже после первой процедуры" },
  ],
  en: [
    { title: "Safety",   desc: "Only certified products and European-quality equipment" },
    { title: "Quality",  desc: "Continuous professional development and mastery of the latest techniques" },
    { title: "Care",     desc: "Individual approach to every client, attention to detail" },
    { title: "Results",  desc: "We guarantee visible results after the very first procedure" },
  ],
  uz: [
    { title: "Xavfsizlik", desc: "Faqat sertifikatlangan preparatlar va Yevropa sifatidagi uskunalar" },
    { title: "Sifat",      desc: "Malakani doimiy oshirish va eng yangi usullarni o'zlashtirish" },
    { title: "G'amxo'rlik",desc: "Har bir mijozga individual yondashuv, tafsilotlarga e'tibor" },
    { title: "Natija",     desc: "Birinchi protseduradan keyin ko'rinadigan natijani kafolatlaymiz" },
  ],
};

const schema = {
  "@context": "https://schema.org",
  "@type": "DaySpa",
  name: "Silver Rain Health Center",
  description: "Премиальный спа-центр в Ташкенте",
  url: "https://silverrain.asia",
  telephone: "+998555180077",
  address: { "@type": "PostalAddress", streetAddress: "ул. Амира Темура, 107Б", addressLocality: "Ташкент", addressCountry: "UZ" },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"], opens: "09:00", closes: "21:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Sunday", opens: "10:00", closes: "18:00" },
  ],
  priceRange: "$$$$",
};

export default function AboutPage() {
  const { lang } = useLang();
  const hero = useAboutHero(lang);
  const VALUES = VALUES_MAP[lang] ?? VALUES_MAP.ru;

  const HISTORY_BLOCKS: Record<string, { year: string; text: string }[]> = {
    ru: [
      { year: "2011", text: "В 2011 году Ташкент ещё мало кто знал, что такое настоящий балийский ритуал расслабления. Мы стали первым спа в Узбекистане, который привёз искусство исцеления прямо с Бали — вместе с мастерами, выросшими в традиции, где забота о теле передаётся из поколения в поколение. Не имитация, не интерпретация — подлинная балийская техника в самом сердце Ташкента." },
      { year: "Философия", text: "Silver Rain строился на простой идее: визит в спа — это не процедура, а пауза. Момент, в котором городской ритм останавливается, а человек возвращается к себе — к собственному телу, дыханию и покою." },
      { year: "2023", text: "Спрос, доверие гостей и репутация безупречного сервиса привели к новому этапу. Открылся второй, флагманский филиал — масштабный, продуманный до деталей. Философия острова Бали обрела новый размах: больше залов, больше ритуалов, больше возможностей." },
      { year: "2025", text: "История продолжилась открытием третьего филиала — Ayol, пространства, созданного исключительно для женщин. Глубокое понимание того, что забота о себе требует особой атмосферы доверия, приватности и спокойствия." },
      { year: "Сегодня", text: "Silver Rain — три филиала, объединённых одной философией: подлинность ритуалов, мастерство рук и безусловное уважение к каждому гостю. Сегодня Silver Rain — это искусство восстановления." },
    ],
    en: [
      { year: "2011", text: "In 2011, few in Tashkent knew what a true Balinese relaxation ritual was. We became the first spa in Uzbekistan to bring the art of healing directly from Bali — together with masters raised in a tradition where body care is passed down through generations. Not an imitation, not an interpretation — authentic Balinese technique at the heart of Tashkent." },
      { year: "Philosophy", text: "Silver Rain was built on a simple idea: a spa visit is not a procedure, but a pause. A moment when the city's rhythm stops and a person returns to themselves — to their own body, breath, and peace." },
      { year: "2023", text: "Demand, guest trust, and a reputation for impeccable service led to a new chapter. A second, flagship branch opened — large-scale and meticulously designed. The Balinese philosophy found a new scope: more rooms, more rituals, more opportunities." },
      { year: "2025", text: "The story continued with the opening of a third branch — Ayol, a space created exclusively for women. A deep understanding that self-care requires a special atmosphere of trust, privacy, and tranquility." },
      { year: "Today", text: "Silver Rain — three branches united by one philosophy: authenticity of rituals, mastery of hands, and unconditional respect for every guest. Today, Silver Rain is the art of restoration." },
    ],
    uz: [
      { year: "2011", text: "2011 yilda Toshkentda haqiqiy balineziy dam olish rituali nima ekanligini kam odam bilardi. Biz O'zbekistondagi birinchi spa bo'ldik — Balidan to'g'ridan-to'g'ri davolash san'atini olib kelgan, avloddan avlodga o'tib kelgan an'anada tarbiyalangan ustalar bilan. Taqlid emas, talqin emas — Toshkent qalbida haqiqiy balineziy texnikasi." },
      { year: "Falsafa", text: "Silver Rain oddiy g'oyada qurilgan: spaga tashrif — bu protsedura emas, balki pauza. Shahar ritmi to'xtab, inson o'ziga — o'z tanasiga, nafasiga va osoyishtaligiga qaytadigan lahza." },
      { year: "2023", text: "Talab, mehmonlar ishonchi va benuqson xizmat obro'si yangi bosqichga olib keldi. Ikkinchi, flagman filial ochildi — keng miqyosli, tafsilotlargacha o'ylangan. Bali oroli falsafasi yangi miqyos kasb etdi: ko'proq zallar, ko'proq rituallar, ko'proq imkoniyatlar." },
      { year: "2025", text: "Tarix uchinchi filial — Ayol ochilishi bilan davom etdi, faqat ayollar uchun yaratilgan makon. O'zini parvarish qilish maxsus ishonch, maxfiylik va osoyishtalik muhitini talab qilishini chuqur tushunish." },
      { year: "Bugun", text: "Silver Rain — bitta falsafa bilan birlashtirilgan uchta filial: rituallarning haqiqiyligi, qo'l mahorati va har bir mehmon oldida so'zsiz hurmat. Bugun Silver Rain — bu tiklanish san'ati." },
    ],
  };
  const historyBlocks = HISTORY_BLOCKS[lang] ?? HISTORY_BLOCKS.ru;
  const historyQuote: Record<string, string> = {
    ru: "«Silver Rain — это искусство восстановления.»",
    en: "\"Silver Rain — the art of restoration.\"",
    uz: "«Silver Rain — bu tiklanish san'ati.»",
  };
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [activeBranch, setActiveBranch] = useState<string | null>(null);
  const GALLERY = useGalleryPhotos() ?? [];
  const BRANCHES = Array.from(new Set(GALLERY.map((p) => p.branch)));

  const filtered = activeBranch ? GALLERY.filter((p) => p.branch === activeBranch) : GALLERY;

  const openLightbox = useCallback((i: number) => setLightbox(i), []);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const prev = useCallback(() => setLightbox((i) => i === null ? null : (i - 1 + filtered.length) % filtered.length), [filtered.length]);
  const next = useCallback(() => setLightbox((i) => i === null ? null : (i + 1) % filtered.length), [filtered.length]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <div className="pt-[68px] bg-sr-bg min-h-screen">

        {/* Hero — full bleed */}
        <section className="relative h-[88vh] min-h-[560px] flex items-end overflow-hidden">
          <Image
            src={hero.image}
            alt="Silver Rain Health Center"
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
          <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 md:px-10 pb-14 md:pb-20">
            <FadeUp>
              <p className="text-[11px] tracking-[0.08em] text-white/50 uppercase mb-5">
                {hero.label}
              </p>
            </FadeUp>
            <FadeUp delay={0.15}>
              <h1 className="text-[52px] md:text-[80px] lg:text-[96px] font-semibold text-white tracking-[-0.03em] leading-[0.95] mb-7">
                {hero.title}
              </h1>
            </FadeUp>
            <FadeUp delay={0.4}>
              <p className="text-[14px] text-white/60 leading-[1.75] max-w-md mb-8">
                {hero.desc}
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2.5 bg-white text-sr-text font-medium text-[13.5px] px-7 h-11 rounded-full hover:bg-white/90 transition-colors"
              >
                {hero.btn} <ArrowRight size={14} />
              </Link>
            </FadeUp>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-b border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="grid grid-cols-2 md:grid-cols-4">
              {STATS.map((stat, i) => (
                <div
                  key={stat.value}
                  className={`py-8 md:py-10 flex flex-col gap-1 ${i !== 0 ? "border-l border-sr-border pl-8 md:pl-10" : ""}`}
                >
                  <p className="text-[42px] md:text-[52px] font-semibold text-sr-text tracking-[-0.03em] leading-none">{stat.value}</p>
                  <p className="text-[12.5px] text-sr-text/45 mt-1">{tr(stat.label, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Brand History */}
        <section className="py-16 md:py-28 border-b border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="grid md:grid-cols-[1fr_2fr] gap-12 md:gap-20">
              {/* Left — sticky label */}
              <FadeUp>
                <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-3">{tr(TX.aboutHistoryLabel, lang)}</p>
                <h2 className="text-[28px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.1]">
                  {tr(TX.aboutHistorySince, lang)}
                </h2>
                <div className="mt-8 h-px w-12 bg-sr-text/20" />
              </FadeUp>

              {/* Right — story blocks */}
              <div className="space-y-8">
                {historyBlocks.map((item, i) => (
                  <FadeUp key={i} delay={i * 0.06}>
                    <div className="flex gap-6 md:gap-10 border-t border-sr-border pt-6">
                      <span className="text-[11px] tracking-[0.05em] text-sr-text/35 uppercase shrink-0 w-20 pt-1">{item.year}</span>
                      <p className="text-[14.5px] text-sr-text/65 leading-[1.85]">{item.text}</p>
                    </div>
                  </FadeUp>
                ))}

                <FadeUp delay={0.35}>
                  <div className="mt-4 pt-8 border-t border-sr-border">
                    <p className="text-[22px] md:text-[28px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.2] italic">
                      {historyQuote[lang] ?? historyQuote.ru}
                    </p>
                  </div>
                </FadeUp>
              </div>
            </div>
          </div>
        </section>

        {/* Mission + Values */}
        <section className="py-16 md:py-24 border-b border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="grid md:grid-cols-2 gap-12 md:gap-20">
              {/* Left — text */}
              <FadeUp>
                <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-5">{tr(TX.aboutPrinciples, lang)}</p>
                <h2 className="text-[32px] md:text-[44px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.08] mb-6">
                  {tr(TX.aboutMission, lang)}
                </h2>
                <p className="text-[14px] text-sr-text/55 leading-[1.8] max-w-sm">
                  {tr(TX.aboutMissionText, lang)}
                </p>
              </FadeUp>

              {/* Right — values list */}
              <div>
                {VALUES.map((v, i) => (
                  <FadeUp key={v.title} delay={i * 0.07}>
                    <div className="flex items-start gap-5 border-t border-sr-border py-5">
                      <span className="shrink-0 w-6 h-6 rounded-full border border-sr-border flex items-center justify-center mt-0.5">
                        <Check size={11} className="text-sr-text/50" />
                      </span>
                      <div>
                        <p className="text-[15px] font-semibold text-sr-text mb-1">{v.title}</p>
                        <p className="text-[13px] text-sr-text/50 leading-[1.65]">{v.desc}</p>
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-16 md:py-24 border-b border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeUp>
              <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-3">{tr(TX.aboutSpecialists, lang)}</p>
              <h2 className="text-[28px] md:text-[38px] font-semibold text-sr-text tracking-[-0.02em] mb-10">
                {tr(TX.aboutTeam, lang)}
              </h2>
            </FadeUp>
          </div>
          <TeamPhotoSwiper />
        </section>

        {/* Bento Gallery */}
        <section className="py-16 md:py-20 border-b border-sr-border">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeUp>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div>
                  <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-2">{tr(TX.aboutInteriorLabel, lang)}</p>
                  <h2 className="text-[28px] md:text-[36px] font-semibold text-sr-text tracking-[-0.02em]">{tr(TX.aboutSpaceTitle, lang)}</h2>
                </div>
                {/* Branch filter tabs */}
                <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                  <button
                    onClick={() => { setActiveBranch(null); setLightbox(null); }}
                    className={`px-5 h-9 rounded-full text-[13px] transition-all duration-200 ${
                      activeBranch === null
                        ? "bg-sr-text text-[#FDFCF9] font-medium"
                        : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20"
                    }`}
                  >
                    {tr(TX.galleryAll, lang)}
                  </button>
                  {BRANCHES.map((b) => (
                    <button
                      key={b}
                      onClick={() => { setActiveBranch(b); setLightbox(null); }}
                      className={`shrink-0 whitespace-nowrap px-5 h-9 rounded-full text-[13px] transition-all duration-200 ${
                        activeBranch === b
                          ? "bg-sr-text text-[#FDFCF9] font-medium"
                          : "text-sr-text/55 border border-sr-border hover:text-sr-text hover:border-sr-text/20"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Bento grid — 3 cols × 3 rows */}
            <div className="grid grid-cols-3 grid-rows-3 gap-2.5 h-[520px] md:h-[620px]">
              {filtered.map((photo, i) => (
                <button
                  key={`${photo.branch}-${i}`}
                  onClick={() => openLightbox(i)}
                  className={`group relative overflow-hidden rounded-2xl bg-[#EAE7E2] ${SPANS[i] ?? "col-span-1 row-span-1"} cursor-zoom-in`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover group-hover:scale-[1.04] transition-transform duration-700"
                    sizes="(max-width: 768px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="inline-flex items-center gap-1.5 bg-black/50 text-white text-[11px] px-3 py-1.5 rounded-full backdrop-blur-sm">
                      <ZoomIn size={11} />
                      {photo.alt}
                    </span>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[12px] text-sr-text/30 mt-3 text-right">{filtered.length} {tr(TX.aboutPhotoCount, lang)}</p>
          </div>
        </section>

        {/* Lightbox */}
        {lightbox !== null && (
          <div
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={closeLightbox}
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            >
              <X size={18} />
            </button>

            {/* Counter */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 text-white/40 text-[12px] tracking-[0.05em] z-10">
              {lightbox + 1} / {filtered.length}
            </div>

            {/* Prev */}
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-4 md:left-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Image */}
            <div
              className="relative w-full h-full max-w-5xl max-h-[85vh] mx-16 md:mx-24"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={filtered[lightbox].src}
                alt={filtered[lightbox].alt}
                fill
                className="object-contain"
                sizes="90vw"
                priority
              />
            </div>

            {/* Next */}
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-4 md:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
            >
              <ChevronRight size={20} />
            </button>

            {/* Thumbnail strip */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {filtered.map((photo, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setLightbox(i); }}
                  className={`relative w-12 h-12 rounded-lg overflow-hidden transition-all duration-200 ${i === lightbox ? "ring-2 ring-white opacity-100" : "opacity-40 hover:opacity-70"}`}
                >
                  <Image src={photo.src} alt={photo.alt} fill className="object-cover" sizes="48px" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Branches */}
        <BranchesSection />

        {/* CTA */}
        <section className="py-16 md:py-20 bg-sr-bg">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="bg-sr-primary rounded-[2rem] px-10 md:px-16 py-14 text-center">
              <p className="text-[11px] tracking-[0.06em] text-white/35 mb-4">{tr(TX.free, lang)}</p>
              <h2 className="text-[28px] md:text-[40px] font-semibold text-white tracking-[-0.02em] leading-[1.1] mb-4">
                {tr(TX.aboutReadyTitle, lang)}
              </h2>
              <p className="text-[14px] text-white/45 max-w-md mx-auto leading-[1.75] mb-8">
                {tr(TX.aboutReadyDesc, lang)}
              </p>
              <Link
                href="/booking"
                className="inline-flex items-center gap-2.5 bg-sr-surface text-sr-text font-medium text-[14px] px-7 h-12 rounded-full hover:bg-sr-bg transition-colors"
              >
                {tr(TX.bookNow, lang)} <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
