"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, Clock, Phone } from "lucide-react";
import { SERVICES, PACKAGES, BLOG_POSTS } from "@/lib/data";
import type { BlogPostData } from "@/lib/blogPosts";
import ReviewsCarousel from "@/components/ReviewsCarousel";
import { FadeUp, StaggerContainer, StaggerItem } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { useBranches } from "@/lib/useBranches";
import { tr } from "@/lib/translations";
import { formatPrice, cn } from "@/lib/utils";

type ContentMap = Record<string, { ru: string; uz: string; en: string }>;
type Copy = { ru: string; uz: string; en: string };

const IMG = "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/";
const DEFAULT_IMAGES = {
  hero: IMG + "2026-06-17%2015.16.22.jpg",
  intro: IMG + "DSC01848.JPG",
  massage: IMG + "image%20304.png",
  peeling: IMG + "Facebook%20post%20-%203.png",
  rituals: IMG + "image%20306.png",
  packages: IMG + "5555.png",
  gift: IMG + "2026-06-17%2015.16.07.jpg",
  final: IMG + "2026-06-17%2015.15.40.jpg",
};

const C = {
  heroLabel: { ru: "Спа-центр · Ташкент", uz: "Spa-markaz · Toshkent", en: "Spa center · Tashkent" },
  heroSub: { ru: "Spa experience", uz: "Spa experience", en: "Spa experience" },
  heroText: {
    ru: "Балийский массаж, хаммам и спа-ритуалы Germaine de Capuccini — в трёх филиалах в центре города.",
    uz: "Bali massaji, hammom va Germaine de Capuccini spa-ritiallari — shahar markazidagi uchta filialda.",
    en: "Balinese massage, hammam and Germaine de Capuccini spa rituals — in three branches in the city centre.",
  },
  book: { ru: "Записаться", uz: "Yozilish", en: "Book now" },
  services: { ru: "Услуги", uz: "Xizmatlar", en: "Services" },
  packages: { ru: "Пакеты", uz: "Paketlar", en: "Packages" },
  branches: { ru: "Филиалы", uz: "Filiallar", en: "Branches" },
  introLabel: { ru: "О пространстве", uz: "Makon haqida", en: "The space" },
  introTitle: { ru: "Место, где время замедляется", uz: "Vaqt sekinlashadigan joy", en: "A place where time slows down" },
  introText: {
    ru: "Silver Rain — это тишина, тёплый свет и внимательные мастера. Мы соединили восточные традиции ухода за телом с профессиональной европейской косметикой, чтобы каждый визит становился маленьким путешествием.",
    uz: "Silver Rain — bu sokinlik, iliq yorug'lik va e'tiborli ustalar. Har bir tashrif kichik sayohatga aylanishi uchun tana parvarishining sharqona an'analarini professional Yevropa kosmetikasi bilan uyg'unlashtirdik.",
    en: "Silver Rain is quiet, warm light and attentive therapists. We blend Eastern body-care traditions with professional European cosmetics so that every visit feels like a short journey.",
  },
  whatsIncluded: { ru: "Что вас ждёт", uz: "Sizni nima kutmoqda", en: "What awaits you" },
  directions: { ru: "Направления", uz: "Yo'nalishlar", en: "Directions" },
  directionsTitle: { ru: "Выберите свой ритуал", uz: "O'z ritualingizni tanlang", en: "Choose your ritual" },
  more: { ru: "Подробнее", uz: "Batafsil", en: "Learn more" },
  menuLabel: { ru: "Меню", uz: "Menyu", en: "Menu" },
  menuTitle: { ru: "Популярное", uz: "Ommabop", en: "Most loved" },
  allServices: { ru: "Все услуги", uz: "Barcha xizmatlar", en: "All services" },
  giftLabel: { ru: "Подарочный сертификат", uz: "Sovg'a sertifikati", en: "Gift certificate" },
  giftTitle: { ru: "Подарите время для себя", uz: "O'zi uchun vaqt sovg'a qiling", en: "Give the gift of time" },
  giftText: {
    ru: "Сертификат на любую услугу, ритуал или пакет. Красивое оформление и срок действия, удобный получателю.",
    uz: "Istalgan xizmat, ritual yoki paketga sertifikat. Chiroyli bezak va oluvchiga qulay amal qilish muddati.",
    en: "A certificate for any service, ritual or package — beautifully presented, with a validity that suits the recipient.",
  },
  giftBtn: { ru: "Заказать сертификат", uz: "Sertifikat buyurtma qilish", en: "Order a certificate" },
  branchesLabel: { ru: "Где нас найти", uz: "Bizni qayerdan topish mumkin", en: "Find us" },
  branchesTitle: { ru: "Три филиала в Ташкенте", uz: "Toshkentda uchta filial", en: "Three branches in Tashkent" },
  route: { ru: "Маршрут", uz: "Yo'nalish", en: "Directions" },
  reviewsLabel: { ru: "Отзывы гостей", uz: "Mehmonlar fikri", en: "Guest reviews" },
  blogLabel: { ru: "Журнал", uz: "Jurnal", en: "Journal" },
  blogTitle: { ru: "Читайте о спа", uz: "Spa haqida o'qing", en: "Read about spa" },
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
  { ru: "Зона отдыха и чайная церемония", uz: "Dam olish zonasi va choy marosimi", en: "Relaxation lounge and tea ceremony" },
];

const DIRECTIONS = [
  {
    key: "massage",
    href: "/services",
    title: { ru: "Массаж", uz: "Massaj", en: "Massage" },
    text: { ru: "Балийский, тайский, шиацу, стоун-терапия и ещё 7 техник", uz: "Bali, tay, shiatsu, stoun-terapiya va yana 7 ta texnika", en: "Balinese, Thai, shiatsu, hot stone and 7 more techniques" },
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
    text: { ru: "Многоэтапные спа-программы на 2–3 часа, для одного или пары", uz: "Bir kishi yoki juftlik uchun 2–3 soatlik ko'p bosqichli spa-dasturlar", en: "Multi-step 2–3 hour spa programmes for one or for couples" },
  },
  {
    key: "packages",
    href: "/packages",
    title: { ru: "Пакеты", uz: "Paketlar", en: "Packages" },
    text: { ru: "Signature, Prestige и Imperial — день в спа целиком", uz: "Signature, Prestige va Imperial — spada butun kun", en: "Signature, Prestige and Imperial — a whole day at the spa" },
  },
] as const;

const POPULAR = ["bali-massage", "hot-stone-massage", "foam-massage", "ritual-swiss-chocolate", "ritual-he-and-she"];

export default function NevaHome({ content = {}, posts = BLOG_POSTS }: { content?: ContentMap; posts?: BlogPostData[] }) {
  const { lang } = useLang();
  const branches = useBranches();
  const L = (o: Copy) => (o as Record<string, string>)[lang] ?? o.ru;
  const img = (key: keyof typeof DEFAULT_IMAGES) => {
    const row = content[`neva_image_${key}`];
    return row?.ru || DEFAULT_IMAGES[key];
  };

  const popular = POPULAR.map((slug) => SERVICES.find((s) => s.slug === slug)).filter(Boolean) as typeof SERVICES;
  const whatsapp = branches[0]?.whatsapp ?? "https://wa.me/998555180077";

  return (
    <div className="bg-sr-bg text-sr-text">
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <section className="relative h-[100svh] min-h-[620px] w-full overflow-hidden">
        <Image src={img("hero")} alt="Silver Rain" fill priority sizes="100vw" className="object-cover scale-[1.02]" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/60" />

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
          <p className="text-[11px] md:text-[12px] uppercase tracking-[0.35em] text-white/75 mb-6">{L(C.heroLabel)}</p>
          <h1 className="text-white font-light uppercase leading-[0.95] tracking-[0.12em] text-[44px] sm:text-[64px] md:text-[96px]">
            Silver Rain
          </h1>
          <p className="mt-3 text-white/90 font-light uppercase tracking-[0.45em] text-[13px] md:text-[18px]">{L(C.heroSub)}</p>
          <p className="mt-8 max-w-[520px] text-[14px] md:text-[15px] leading-[1.75] text-white/75">{L(C.heroText)}</p>
        </div>

        {/* bottom pill bar */}
        <div className="absolute z-10 bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] md:w-auto">
          <div className="flex items-center gap-1 p-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 overflow-x-auto no-scrollbar">
            <Link href="/booking" className="shrink-0 h-11 px-6 inline-flex items-center rounded-full bg-white text-[#2a1a12] text-[13px] font-medium uppercase tracking-[0.12em]">
              {L(C.book)}
            </Link>
            {[
              { href: "/services", label: L(C.services) },
              { href: "/packages", label: L(C.packages) },
              { href: "#branches", label: L(C.branches) },
              { href: whatsapp, label: "WhatsApp", external: true },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="shrink-0 h-11 px-5 inline-flex items-center rounded-full text-white/90 hover:bg-white/15 text-[12.5px] uppercase tracking-[0.12em] transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── INTRO SPLIT ──────────────────────────────────────── */}
      <section className="py-20 md:py-32">
        <div className="max-w-[1320px] mx-auto px-4 md:px-10 grid md:grid-cols-2 gap-10 md:gap-20 items-center">
          <FadeUp>
            <div className="relative aspect-[4/5] rounded-[28px] overflow-hidden">
              <Image src={img("intro")} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
            </div>
          </FadeUp>
          <FadeUp>
            <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-5">{L(C.introLabel)}</p>
            <h2 className="font-light uppercase tracking-[0.06em] leading-[1.1] text-[30px] md:text-[46px] mb-7">{L(C.introTitle)}</h2>
            <p className="text-[15px] leading-[1.8] text-sr-text/70 max-w-[520px] mb-10">{L(C.introText)}</p>

            <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-3">{L(C.whatsIncluded)}</p>
            <ul className="border-t border-sr-text/15 mb-10">
              {FEATURES.map((f, i) => (
                <li key={f.ru} className="flex items-baseline gap-5 py-4 border-b border-sr-text/15">
                  <span className="text-[11px] tabular-nums text-sr-text/40">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[15px] md:text-[16px]">{L(f)}</span>
                </li>
              ))}
            </ul>
            <Link href="/booking" className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-sr-primary text-white text-[13px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity">
              {L(C.book)} <ArrowUpRight size={16} />
            </Link>
          </FadeUp>
        </div>
      </section>

      {/* ─── DIRECTIONS (tall cards) ─────────────────────────── */}
      <section className="pb-20 md:pb-32">
        <div className="max-w-[1320px] mx-auto px-4 md:px-10">
          <FadeUp>
            <div className="text-center mb-12 md:mb-16">
              <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-4">{L(C.directions)}</p>
              <h2 className="font-light uppercase tracking-[0.08em] text-[28px] md:text-[44px]">{L(C.directionsTitle)}</h2>
            </div>
          </FadeUp>
          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
            {DIRECTIONS.map((d) => (
              <StaggerItem key={d.key}>
                <Link href={d.href} className="group relative block aspect-[3/4.4] rounded-[24px] overflow-hidden">
                  <Image src={img(d.key)} alt={L(d.title)} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <h3 className="uppercase font-light tracking-[0.14em] text-[22px] mb-2">{L(d.title)}</h3>
                    <p className="text-[13px] leading-[1.6] text-white/75 mb-5">{L(d.text)}</p>
                    <span className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/50 text-[11.5px] uppercase tracking-[0.14em] group-hover:bg-white group-hover:text-[#2a1a12] transition-colors">
                      {L(C.more)} <ArrowUpRight size={14} />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ─── POPULAR (menu list) ─────────────────────────────── */}
      <section className="py-20 md:py-28 bg-sr-surface">
        <div className="max-w-[1100px] mx-auto px-4 md:px-10">
          <FadeUp>
            <div className="flex items-end justify-between gap-6 mb-10 md:mb-14">
              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-4">{L(C.menuLabel)}</p>
                <h2 className="font-light uppercase tracking-[0.08em] text-[28px] md:text-[44px]">{L(C.menuTitle)}</h2>
              </div>
              <Link href="/services" className="hidden sm:inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-sr-text/25 text-[12px] uppercase tracking-[0.14em] hover:bg-sr-text hover:text-sr-bg transition-colors">
                {L(C.allServices)} <ArrowUpRight size={14} />
              </Link>
            </div>
          </FadeUp>
          <ul className="border-t border-sr-text/15">
            {popular.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="group grid grid-cols-[1fr_auto] md:grid-cols-[1fr_180px_200px_24px] items-center gap-x-6 gap-y-1 py-6 border-b border-sr-text/15">
                  <span className="text-[18px] md:text-[22px] font-light group-hover:translate-x-1 transition-transform">{tr(s.title, lang)}</span>
                  <span className="text-[12px] uppercase tracking-[0.12em] text-sr-text/50 md:order-none order-3">{tr(s.category, lang)} · {tr(s.duration, lang)}</span>
                  <span className="text-[15px] md:text-right tabular-nums row-start-1 col-start-2 md:row-auto md:col-auto">{formatPrice(s.price)}</span>
                  <ArrowUpRight size={18} className="hidden md:block text-sr-text/40 group-hover:text-sr-text transition-colors" />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/services" className="sm:hidden mt-8 inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-sr-text/25 text-[12px] uppercase tracking-[0.14em]">
            {L(C.allServices)} <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* ─── GIFT ────────────────────────────────────────────── */}
      <section id="gift-certificate" className="bg-sr-primary text-white">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[360px] md:min-h-[620px]">
            <Image src={img("gift")} alt="" fill sizes="(max-width:768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="flex items-center px-6 md:px-16 py-16 md:py-24">
            <FadeUp>
              <p className="text-[11px] uppercase tracking-[0.3em] text-white/55 mb-5">{L(C.giftLabel)}</p>
              <h2 className="font-light uppercase tracking-[0.06em] leading-[1.1] text-[30px] md:text-[46px] mb-6">{L(C.giftTitle)}</h2>
              <p className="text-[15px] leading-[1.8] text-white/70 max-w-[460px] mb-8">{L(C.giftText)}</p>
              <div className="flex flex-wrap gap-2 mb-10">
                {PACKAGES.filter((p) => p.branch === "Silver Rain").map((p) => (
                  <span key={p.id} className="text-[12px] uppercase tracking-[0.12em] border border-white/30 rounded-full px-4 py-2">
                    {p.name.replace(" Package", "")} · {formatPrice(p.price)}
                  </span>
                ))}
              </div>
              <Link href="/booking" className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-white text-[#2a1a12] text-[13px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity">
                {L(C.giftBtn)} <ArrowUpRight size={16} />
              </Link>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ─── BRANCHES ────────────────────────────────────────── */}
      <section id="branches" className="py-20 md:py-32 scroll-mt-20">
        <div className="max-w-[1320px] mx-auto px-4 md:px-10">
          <FadeUp>
            <div className="text-center mb-12 md:mb-16">
              <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-4">{L(C.branchesLabel)}</p>
              <h2 className="font-light uppercase tracking-[0.08em] text-[28px] md:text-[44px]">{L(C.branchesTitle)}</h2>
            </div>
          </FadeUp>
          <StaggerContainer className={cn("grid gap-5", branches.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2")}>
            {branches.map((b) => (
              <StaggerItem key={b.id}>
                <div className="rounded-[24px] overflow-hidden bg-sr-surface border border-sr-border h-full flex flex-col">
                  <div className="relative aspect-[4/3]">
                    {b.photos?.[0] && <Image src={b.photos[0]} alt={b.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="uppercase font-light tracking-[0.12em] text-[20px] mb-4">{b.name}</h3>
                    <div className="space-y-2.5 text-[13.5px] text-sr-text/70 mb-6">
                      <p className="flex gap-2.5"><MapPin size={15} className="shrink-0 mt-0.5" />{tr(b.address, lang)}</p>
                      <p className="flex gap-2.5"><Clock size={15} className="shrink-0 mt-0.5" />{tr(b.hours, lang)}</p>
                      <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="flex gap-2.5 hover:text-sr-text"><Phone size={15} className="shrink-0 mt-0.5" />{b.phone}</a>
                    </div>
                    <div className="mt-auto flex gap-2">
                      <a
                        href={`https://yandex.uz/maps/?rtext=~${b.lat},${b.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 h-10 inline-flex items-center justify-center rounded-full border border-sr-text/25 text-[11.5px] uppercase tracking-[0.14em] hover:bg-sr-text hover:text-sr-bg transition-colors"
                      >
                        {L(C.route)}
                      </a>
                      <Link href="/booking" className="flex-1 h-10 inline-flex items-center justify-center rounded-full bg-sr-primary text-white text-[11.5px] uppercase tracking-[0.14em] hover:opacity-90">
                        {L(C.book)}
                      </Link>
                    </div>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* ─── REVIEWS ─────────────────────────────────────────── */}
      <ReviewsCarousel />

      {/* ─── JOURNAL ─────────────────────────────────────────── */}
      {posts.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="max-w-[1320px] mx-auto px-4 md:px-10">
            <FadeUp>
              <div className="flex items-end justify-between gap-6 mb-10 md:mb-14">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.3em] text-sr-text/55 mb-4">{L(C.blogLabel)}</p>
                  <h2 className="font-light uppercase tracking-[0.08em] text-[28px] md:text-[44px]">{L(C.blogTitle)}</h2>
                </div>
                <Link href="/blog" className="hidden sm:inline-flex items-center gap-1.5 h-10 px-5 rounded-full border border-sr-text/25 text-[12px] uppercase tracking-[0.14em] hover:bg-sr-text hover:text-sr-bg transition-colors">
                  {L(C.allPosts)} <ArrowUpRight size={14} />
                </Link>
              </div>
            </FadeUp>
            <div className="grid md:grid-cols-3 gap-5">
              {posts.slice(0, 3).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                  <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden mb-4 bg-sr-surface">
                    {post.image && <Image src={post.image} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />}
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-sr-text/50 mb-2">{tr(post.category, lang)}</p>
                  <h3 className="text-[18px] leading-[1.35] font-light group-hover:opacity-70 transition-opacity">{tr(post.title, lang)}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── FINAL CTA ───────────────────────────────────────── */}
      <section className="relative h-[70vh] min-h-[460px] overflow-hidden">
        <Image src={img("final")} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 text-white">
          <h2 className="font-light uppercase tracking-[0.1em] leading-[1.1] text-[32px] md:text-[58px] max-w-[900px] mb-6">{L(C.finalTitle)}</h2>
          <p className="text-[15px] text-white/75 max-w-[460px] mb-9">{L(C.finalText)}</p>
          <Link href="/booking" className="inline-flex items-center gap-2 h-12 px-8 rounded-full bg-white text-[#2a1a12] text-[13px] uppercase tracking-[0.14em] hover:opacity-90 transition-opacity">
            {L(C.book)} <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
