"use client";

import Link from "next/link";
import Image from "next/image";
import { Cormorant_Garamond } from "next/font/google";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SERVICES, PACKAGES, BLOG_POSTS, REVIEWS } from "@/lib/data";
import type { BlogPostData } from "@/lib/blogPosts";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { useBranches } from "@/lib/useBranches";
import { tr } from "@/lib/translations";
import { formatPrice } from "@/lib/utils";

// Editorial serif for headings; Cyrillic subset so Russian renders in the same face.
const serif = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500"],
  display: "swap",
});

type ContentMap = Record<string, { ru: string; uz: string; en: string }>;
type Copy = { ru: string; uz: string; en: string };

const IMG = "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/";
const DEFAULT_IMAGES = {
  hero: IMG + "2026-06-17%2015.16.22.jpg",
  intro: IMG + "DSC01848.JPG",
  intro2: IMG + "2026-06-17%2015.15.56.jpg",
  massage: IMG + "image%20304.png",
  peeling: IMG + "Facebook%20post%20-%203.png",
  rituals: IMG + "image%20306.png",
  packages: IMG + "5555.png",
  gift: IMG + "2026-06-17%2015.16.07.jpg",
  final: IMG + "2026-06-17%2015.15.40.jpg",
};

const C = {
  heroTitle: { ru: "Пространство тишины в центре Ташкента", uz: "Toshkent markazidagi sokinlik makoni", en: "A space of stillness in the heart of Tashkent" },
  heroText: {
    ru: "Балийский массаж, хаммам и спа-ритуалы Germaine de Capuccini в трёх филиалах Silver Rain.",
    uz: "Bali massaji, hammom va Germaine de Capuccini spa-ritiallari — Silver Rain'ning uchta filialida.",
    en: "Balinese massage, hammam and Germaine de Capuccini spa rituals across three Silver Rain branches.",
  },
  book: { ru: "Записаться", uz: "Yozilish", en: "Book a visit" },
  services: { ru: "Услуги", uz: "Xizmatlar", en: "Services" },
  packages: { ru: "Пакеты", uz: "Paketlar", en: "Packages" },
  branches: { ru: "Филиалы", uz: "Filiallar", en: "Branches" },
  gift: { ru: "Сертификаты", uz: "Sertifikatlar", en: "Gift cards" },
  statement: {
    ru: "Мы создали место, где можно ненадолго выключить город: тёплый свет, тишина, внимательные мастера и ритуалы, которые возвращают телу лёгкость.",
    uz: "Biz shaharni bir muddat o'chirib qo'yish mumkin bo'lgan joy yaratdik: iliq yorug'lik, sokinlik, e'tiborli ustalar va tanaga yengillik qaytaradigan ritiallar.",
    en: "We made a place where you can switch the city off for a while: warm light, quiet, attentive therapists and rituals that give the body its lightness back.",
  },
  aboutLabel: { ru: "О пространстве", uz: "Makon haqida", en: "About the space" },
  aboutText: {
    ru: "Восточные традиции ухода за телом и профессиональная европейская косметика. Каждый визит начинается с чайной церемонии и заканчивается отдыхом в лаунж-зоне.",
    uz: "Tana parvarishining sharqona an'analari va professional Yevropa kosmetikasi. Har bir tashrif choy marosimi bilan boshlanib, lounge-zonada dam olish bilan yakunlanadi.",
    en: "Eastern body-care traditions and professional European cosmetics. Every visit begins with a tea ceremony and ends with rest in the lounge.",
  },
  directionsLabel: { ru: "Направления", uz: "Yo'nalishlar", en: "What we do" },
  more: { ru: "Подробнее", uz: "Batafsil", en: "Learn more" },
  menuLabel: { ru: "Популярное", uz: "Ommabop", en: "Most loved" },
  allServices: { ru: "Всё меню", uz: "To'liq menyu", en: "Full menu" },
  giftLabel: { ru: "Подарочный сертификат", uz: "Sovg'a sertifikati", en: "Gift certificate" },
  giftTitle: { ru: "Подарите время для себя", uz: "O'zi uchun vaqt sovg'a qiling", en: "Give the gift of time" },
  giftText: {
    ru: "На любую услугу, ритуал или пакет. Красивое оформление и удобный срок действия.",
    uz: "Istalgan xizmat, ritual yoki paketga. Chiroyli bezak va qulay amal qilish muddati.",
    en: "For any service, ritual or package — beautifully presented, with a comfortable validity period.",
  },
  giftBtn: { ru: "Заказать сертификат", uz: "Sertifikat buyurtma qilish", en: "Order a certificate" },
  branchesLabel: { ru: "Три филиала", uz: "Uchta filial", en: "Three branches" },
  route: { ru: "Построить маршрут", uz: "Yo'nalish", en: "Get directions" },
  reviewsLabel: { ru: "Отзывы гостей", uz: "Mehmonlar fikri", en: "Guest reviews" },
  blogLabel: { ru: "Журнал", uz: "Jurnal", en: "Journal" },
  allPosts: { ru: "Все статьи", uz: "Barcha maqolalar", en: "All articles" },
  finalTitle: { ru: "Подарите себе тишину", uz: "O'zingizga sokinlik sovg'a qiling", en: "Treat yourself to stillness" },
  finalText: {
    ru: "Выберите удобное время — мы подготовим всё к вашему приходу.",
    uz: "Qulay vaqtni tanlang — kelishingizga hammasini tayyorlab qo'yamiz.",
    en: "Pick a time that suits you — we'll have everything ready when you arrive.",
  },
} satisfies Record<string, Copy>;

const FEATURES: Copy[] = [
  { ru: "Акватермальная зона: хаммам и сауна", uz: "Akvatermal zona: hammom va sauna", en: "Aquathermal zone: hammam and sauna" },
  { ru: "Балийский и авторские массажи", uz: "Bali va mualliflik massajlari", en: "Balinese and signature massages" },
  { ru: "Спа-ритуалы Germaine de Capuccini", uz: "Germaine de Capuccini spa-ritiallari", en: "Germaine de Capuccini spa rituals" },
  { ru: "Лаунж-зона и чайная церемония", uz: "Lounge-zona va choy marosimi", en: "Lounge and tea ceremony" },
];

const DIRECTIONS = [
  {
    key: "massage",
    href: "/services",
    title: { ru: "Массаж", uz: "Massaj", en: "Massage" },
    text: { ru: "Балийский, тайский, шиацу, стоун-терапия и ещё семь техник", uz: "Bali, tay, shiatsu, stoun-terapiya va yana yettita texnika", en: "Balinese, Thai, shiatsu, hot stone and seven more techniques" },
  },
  {
    key: "peeling",
    href: "/services",
    title: { ru: "Пилинг", uz: "Piling", en: "Peeling" },
    text: { ru: "Пенный пилинг в хаммаме, кофейный, цитрусовый и медовый", uz: "Hammomda ko'pikli, qahvali, sitrusli va asalli piling", en: "Hammam foam, coffee, citrus and honey peeling" },
  },
  {
    key: "rituals",
    href: "/services",
    title: { ru: "Ритуалы", uz: "Ritiallar", en: "Rituals" },
    text: { ru: "Спа-программы на два-три часа, для одного или для пары", uz: "Bir kishi yoki juftlik uchun ikki-uch soatlik spa-dasturlar", en: "Two to three hour spa programmes, for one or for two" },
  },
  {
    key: "packages",
    href: "/packages",
    title: { ru: "Пакеты", uz: "Paketlar", en: "Packages" },
    text: { ru: "Signature, Prestige и Imperial — целый день в спа", uz: "Signature, Prestige va Imperial — spada butun kun", en: "Signature, Prestige and Imperial — a whole day at the spa" },
  },
] as const;

const POPULAR = ["bali-massage", "hot-stone-massage", "foam-massage", "ritual-swiss-chocolate", "ritual-he-and-she"];
// Only reviews that mention services and packages still on the menu.
const PICKED_REVIEWS = ["Малика Р.", "Наталья В.", "Диана Ю."];

// Warm earth palette, scoped to this page.
const PAL = {
  bg: "#EEE8DF",
  paper: "#E4DACC",
  ink: "#2F251E",
  soft: "#6F6153",
  line: "rgba(47,37,30,0.18)",
  dark: "#2F251E",
};

export default function NevaHome({ content = {}, posts = BLOG_POSTS }: { content?: ContentMap; posts?: BlogPostData[] }) {
  const { lang } = useLang();
  const branches = useBranches();
  const L = (o: Copy) => (o as Record<string, string>)[lang] ?? o.ru;
  const img = (key: keyof typeof DEFAULT_IMAGES) => content[`neva_image_${key}`]?.ru || DEFAULT_IMAGES[key];

  const popular = POPULAR.map((slug) => SERVICES.find((s) => s.slug === slug)).filter(Boolean) as typeof SERVICES;
  const reviews = REVIEWS.filter((r) => PICKED_REVIEWS.includes(r.name));
  const h = serif.className;

  const btnDark = "inline-flex items-center gap-3 h-12 px-7 text-[14px] tracking-[0.02em] transition-colors";
  const label = "text-[13px] tracking-[0.02em]";

  return (
    <div style={{ background: PAL.bg, color: PAL.ink }}>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden">
        <Image src={img("hero")} alt="Silver Rain" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/10 to-black/70" />

        <div className="absolute inset-x-0 bottom-[96px] md:bottom-[120px] z-10">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12 text-white">
            <h1 className={`${h} font-light leading-[1.02] text-[46px] sm:text-[64px] md:text-[92px] max-w-[980px]`}>
              {L(C.heroTitle)}
            </h1>
            <p className="mt-6 max-w-[460px] text-[15px] leading-[1.7] text-white/80">{L(C.heroText)}</p>
          </div>
        </div>

        {/* full-width square bar */}
        <nav className="absolute z-10 bottom-0 inset-x-0 border-t border-white/25 bg-black/25 backdrop-blur-md">
          <div className="max-w-[1440px] mx-auto grid grid-cols-2 md:grid-cols-5 text-white">
            <Link href="/booking" className="col-span-2 md:col-span-1 h-14 md:h-[72px] flex items-center justify-between px-5 md:px-8 bg-white text-[#2F251E] text-[15px]">
              {L(C.book)} <ArrowRight size={18} />
            </Link>
            {[
              { href: "/services", label: L(C.services) },
              { href: "/packages", label: L(C.packages) },
              { href: "#gift-certificate", label: L(C.gift) },
              { href: "#branches", label: L(C.branches) },
            ].map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                className={`h-14 md:h-[72px] flex items-center justify-between px-5 md:px-8 text-[15px] text-white/90 hover:bg-white/10 transition-colors border-white/25 ${i % 2 === 0 ? "" : "border-l"} md:border-l ${i > 1 ? "hidden md:flex" : ""}`}
              >
                {l.label} <ArrowUpRight size={16} className="opacity-60" />
              </Link>
            ))}
          </div>
        </nav>
      </section>

      {/* ─── STATEMENT ───────────────────────────────────────── */}
      <section className="py-24 md:py-40">
        <FadeUp>
          <p className={`${h} max-w-[1120px] mx-auto px-4 md:px-12 text-center font-light leading-[1.25] text-[28px] md:text-[48px]`}>
            {L(C.statement)}
          </p>
        </FadeUp>
      </section>

      {/* ─── ABOUT: asymmetric image pair + features ─────────── */}
      <section className="pb-24 md:pb-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 grid md:grid-cols-12 gap-6 md:gap-8">
          <FadeUp className="md:col-span-5">
            <div className="relative aspect-[3/4]">
              <Image src={img("intro")} alt="" fill sizes="(max-width:768px) 100vw, 40vw" className="object-cover" />
            </div>
          </FadeUp>
          <div className="md:col-span-7 grid md:grid-cols-7 gap-6 md:gap-8 content-between">
            <FadeUp className="md:col-span-4 md:col-start-4">
              <div className="relative aspect-[4/5]">
                <Image src={img("intro2")} alt="" fill sizes="(max-width:768px) 100vw, 25vw" className="object-cover" />
              </div>
            </FadeUp>
            <FadeUp className="md:col-span-6 md:col-start-2">
              <p className={label} style={{ color: PAL.soft }}>{L(C.aboutLabel)}</p>
              <p className="mt-4 text-[16px] leading-[1.8]" style={{ color: PAL.soft }}>{L(C.aboutText)}</p>
              <ul className="mt-8 border-t" style={{ borderColor: PAL.line }}>
                {FEATURES.map((f, i) => (
                  <li key={f.ru} className="flex items-baseline gap-6 py-4 border-b" style={{ borderColor: PAL.line }}>
                    <span className="text-[12px] tabular-nums" style={{ color: PAL.soft }}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`${h} text-[22px] md:text-[24px]`}>{L(f)}</span>
                  </li>
                ))}
              </ul>
              <Link href="/booking" className={`${btnDark} mt-10 text-white hover:opacity-90`} style={{ background: PAL.dark }}>
                {L(C.book)} <ArrowRight size={18} />
              </Link>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ─── DIRECTIONS ──────────────────────────────────────── */}
      <section className="pb-24 md:pb-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12">
          <div className="flex items-end justify-between border-b pb-5 mb-10" style={{ borderColor: PAL.line }}>
            <h2 className={`${h} font-light text-[36px] md:text-[56px] leading-none`}>{L(C.directionsLabel)}</h2>
            <span className="text-[13px] tabular-nums" style={{ color: PAL.soft }}>04</span>
          </div>
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {DIRECTIONS.map((d, i) => (
              <StaggerItem key={d.key}>
                <Link href={d.href} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden mb-5">
                    <Image src={img(d.key)} alt={L(d.title)} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className={`${h} text-[30px] leading-none`}>{L(d.title)}</h3>
                    <span className="text-[12px] tabular-nums" style={{ color: PAL.soft }}>{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <p className="mt-3 text-[14px] leading-[1.65]" style={{ color: PAL.soft }}>{L(d.text)}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[14px] border-b pb-0.5" style={{ borderColor: PAL.ink }}>
                    {L(C.more)} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ─── POPULAR MENU ────────────────────────────────────── */}
      <section className="py-24 md:py-32" style={{ background: PAL.paper }}>
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 grid md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <h2 className={`${h} font-light text-[36px] md:text-[56px] leading-none`}>{L(C.menuLabel)}</h2>
            <Link href="/services" className="mt-8 inline-flex items-center gap-2 text-[14px] border-b pb-0.5" style={{ borderColor: PAL.ink }}>
              {L(C.allServices)} <ArrowRight size={15} />
            </Link>
          </div>
          <ul className="md:col-span-8 border-t" style={{ borderColor: PAL.line }}>
            {popular.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="group flex items-baseline gap-4 py-6 border-b" style={{ borderColor: PAL.line }}>
                  <span className={`${h} text-[24px] md:text-[30px] leading-tight group-hover:translate-x-1 transition-transform`}>{tr(s.title, lang)}</span>
                  <span className="hidden sm:block flex-1 border-b border-dotted translate-y-[-6px]" style={{ borderColor: PAL.line }} />
                  <span className="ml-auto sm:ml-0 text-right shrink-0">
                    <span className="block text-[15px] tabular-nums">{formatPrice(s.price)}</span>
                    <span className="block text-[12px] mt-1" style={{ color: PAL.soft }}>{tr(s.duration, lang)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ─── GIFT ────────────────────────────────────────────── */}
      <section id="gift-certificate" className="scroll-mt-16" style={{ background: PAL.dark, color: PAL.bg }}>
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[380px] md:min-h-[680px]">
            <Image src={img("gift")} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="flex items-center px-4 md:px-16 py-20 md:py-24">
            <FadeUp>
              <p className={label} style={{ opacity: 0.6 }}>{L(C.giftLabel)}</p>
              <h2 className={`${h} font-light leading-[1.05] text-[40px] md:text-[64px] mt-4 mb-6`}>{L(C.giftTitle)}</h2>
              <p className="text-[15px] leading-[1.8] opacity-70 max-w-[440px] mb-10">{L(C.giftText)}</p>
              <ul className="border-t mb-10 max-w-[440px]" style={{ borderColor: "rgba(238,232,223,0.2)" }}>
                {PACKAGES.filter((p) => p.branch === "Silver Rain").map((p) => (
                  <li key={p.id} className="flex justify-between py-3.5 border-b text-[15px]" style={{ borderColor: "rgba(238,232,223,0.2)" }}>
                    <span className={`${h} text-[22px]`}>{p.name.replace(" Package", "")}</span>
                    <span className="tabular-nums opacity-80">{formatPrice(p.price)}</span>
                  </li>
                ))}
              </ul>
              <Link href="/booking" className={`${btnDark} hover:opacity-90`} style={{ background: PAL.bg, color: PAL.ink }}>
                {L(C.giftBtn)} <ArrowRight size={18} />
              </Link>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ─── BRANCHES (rows) ─────────────────────────────────── */}
      <section id="branches" className="py-24 md:py-40 scroll-mt-16">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12">
          <div className="flex items-end justify-between border-b pb-5" style={{ borderColor: PAL.line }}>
            <h2 className={`${h} font-light text-[36px] md:text-[56px] leading-none`}>{L(C.branchesLabel)}</h2>
            <span className="text-[13px] tabular-nums" style={{ color: PAL.soft }}>{String(branches.length).padStart(2, "0")}</span>
          </div>
          {branches.map((b, i) => (
            <FadeUp key={b.id}>
              <div className="grid md:grid-cols-12 gap-6 md:gap-8 py-10 border-b" style={{ borderColor: PAL.line }}>
                <span className="md:col-span-1 text-[12px] tabular-nums pt-2" style={{ color: PAL.soft }}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={`${h} md:col-span-3 text-[32px] leading-none`}>{b.name}</h3>
                <div className="md:col-span-4 space-y-1.5 text-[15px] leading-[1.6]" style={{ color: PAL.soft }}>
                  <p>{tr(b.address, lang)}</p>
                  <p>{tr(b.hours, lang)}</p>
                  <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="block hover:opacity-70" style={{ color: PAL.ink }}>{b.phone}</a>
                  <a href={`https://yandex.uz/maps/?rtext=~${b.lat},${b.lng}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-3 border-b pb-0.5 text-[14px]" style={{ color: PAL.ink, borderColor: PAL.ink }}>
                    {L(C.route)} <ArrowUpRight size={14} />
                  </a>
                </div>
                <div className="md:col-span-4 relative aspect-[16/10]">
                  {b.photos?.[0] && <Image src={b.photos[0]} alt={b.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />}
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ─── REVIEWS ─────────────────────────────────────────── */}
      <section className="pb-24 md:pb-40">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12">
          <p className={`${label} mb-10`} style={{ color: PAL.soft }}>{L(C.reviewsLabel)}</p>
          <div className="grid md:grid-cols-3 gap-10 md:gap-12">
            {reviews.map((r) => (
              <FadeUp key={r.name}>
                <blockquote className="border-t pt-8" style={{ borderColor: PAL.line }}>
                  <p className={`${h} text-[24px] md:text-[26px] leading-[1.35]`}>«{r.text}»</p>
                  <footer className="mt-6 text-[14px]" style={{ color: PAL.soft }}>
                    {r.name} · {r.service}
                  </footer>
                </blockquote>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ─── JOURNAL ─────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="pb-24 md:pb-40">
          <div className="max-w-[1440px] mx-auto px-4 md:px-12">
            <div className="flex items-end justify-between border-b pb-5 mb-10" style={{ borderColor: PAL.line }}>
              <h2 className={`${h} font-light text-[36px] md:text-[56px] leading-none`}>{L(C.blogLabel)}</h2>
              <Link href="/blog" className="inline-flex items-center gap-2 text-[14px] border-b pb-0.5" style={{ borderColor: PAL.ink }}>
                {L(C.allPosts)} <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid md:grid-cols-3 gap-x-6 gap-y-12">
              {posts.slice(0, 3).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden mb-5" style={{ background: PAL.paper }}>
                    {post.image && <Image src={post.image} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]" />}
                  </div>
                  <p className="text-[13px] mb-2" style={{ color: PAL.soft }}>{tr(post.category, lang)}</p>
                  <h3 className={`${h} text-[24px] leading-[1.25] group-hover:opacity-70 transition-opacity`}>{tr(post.title, lang)}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── FINAL CTA ───────────────────────────────────────── */}
      <section className="relative h-[80vh] min-h-[520px] overflow-hidden">
        <Image src={img("final")} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 h-full max-w-[1440px] mx-auto px-4 md:px-12 flex flex-col justify-end pb-16 md:pb-24 text-white">
          <h2 className={`${h} font-light leading-[1.02] text-[48px] md:text-[96px] max-w-[900px]`}>{L(C.finalTitle)}</h2>
          <div className="mt-8 flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
            <Link href="/booking" className={`${btnDark} self-start bg-white text-[#2F251E] hover:opacity-90`}>
              {L(C.book)} <ArrowRight size={18} />
            </Link>
            <p className="text-[15px] text-white/75 max-w-[420px]">{L(C.finalText)}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
