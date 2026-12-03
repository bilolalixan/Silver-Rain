"use client";

import Link from "next/link";
import Image from "next/image";
import { BLOG_POSTS } from "@/lib/data";
import type { BlogPostData } from "@/lib/blogPosts";
import { FadeUp } from "@/components/motion";
import { useLang } from "@/lib/LanguageContext";
import { useBranches } from "@/lib/useBranches";
import { tr } from "@/lib/translations";

type ContentMap = Record<string, { ru: string; uz: string; en: string }>;
type Copy = { ru: string; uz: string; en: string };

// Real branch photos from Supabase storage; each can be overridden from
// site_content with the key `neva_image_<name>`.
const IMG = "https://wtcebvoezhfskdhfqewy.supabase.co/storage/v1/object/public/images/";
const DEFAULT_IMAGES = {
  hero: IMG + "2026-06-17%2015.16.22.jpg",
  exp1: IMG + "DSC01848.JPG",
  exp2: IMG + "DSC01803.JPG",
  wide1: IMG + "2026-06-17%2015.15.40.jpg",
  rit1: IMG + "2026-06-17%2015.16.07.jpg",
  rit2: IMG + "DSC01883.JPG",
  wide2: IMG + "2026-06-17%2015.16.48.jpg",
  br1: IMG + "2026-06-17%2015.15.56.jpg",
  br2: IMG + "DSC01857.JPG",
};

const C = {
  heroTitle: { ru: "Тепло. Пар. Тишина.", uz: "Iliqlik. Bug'. Sokinlik.", en: "Heat. Steam. Silence." },
  heroSub: { ru: "Ваш ритуал обновления", uz: "Yangilanish ritualingiz", en: "Your ritual of renewal" },
  book: { ru: "Записаться", uz: "Yozilish", en: "Book a session" },
  menu: { ru: "Меню услуг", uz: "Xizmatlar menyusi", en: "Menu" },
  location: { ru: "Филиалы", uz: "Filiallar", en: "Location" },

  expTitle: { ru: "Опыт Silver Rain", uz: "Silver Rain tajribasi", en: "The Silver Rain experience" },
  expText: {
    ru: "Silver Rain — спа-пространство в самом центре Ташкента, где минимализм встречается с глубиной, а каждая деталь, от тепла хаммама до мягкого света, приглашает замедлиться, выдохнуть и вернуться к себе. Место тихой красоты и спокойствия, созданное, чтобы восстановить баланс.",
    uz: "Silver Rain — Toshkentning qoq markazidagi spa-makon. Bu yerda minimalizm teranlik bilan uchrashadi, hammomning iliqligidan tortib yumshoq yorug'likkacha har bir detal sekinlashishga, nafas rostlashga va o'zingizga qaytishga chorlaydi. Muvozanatni tiklash uchun yaratilgan sokin go'zallik makoni.",
    en: "Silver Rain is a spa sanctuary in the heart of Tashkent, where minimalism meets depth and every detail — from the warmth of the hammam to the soft light — invites you to slow down, breathe and reconnect. A place of quiet beauty, designed to restore balance.",
  },
  explore: { ru: "Подробнее", uz: "Batafsil", en: "Explore" },

  wide1: { ru: "Пространство покоя в самом сердце города.", uz: "Shahar qalbidagi osoyishtalik makoni.", en: "A sanctuary of calm in the heart of the city." },

  ritTitle: { ru: "Массаж и ритуалы", uz: "Massaj va ritiallar", en: "Massage and rituals" },
  ritText: {
    ru: "Балийский массаж, стоун-терапия, пенный пилинг в хаммаме и многоэтапные ритуалы Germaine de Capuccini. Каждая процедура подобрана так, чтобы вернуть телу лёгкость, а мыслям — тишину.",
    uz: "Bali massaji, stoun-terapiya, hammomda ko'pikli piling va Germaine de Capuccini'ning ko'p bosqichli ritiallari. Har bir muolaja tanaga yengillik, fikrlarga esa sokinlik qaytarish uchun tanlangan.",
    en: "Balinese massage, hot stones, hammam foam peeling and multi-step Germaine de Capuccini rituals. Every treatment is chosen to return lightness to the body and quiet to the mind.",
  },

  wide2: { ru: "Подарите время для себя — или для близких.", uz: "O'zingizga yoki yaqinlaringizga vaqt sovg'a qiling.", en: "Give the gift of time — to yourself or someone close." },
  giftLink: { ru: "Подарочный сертификат", uz: "Sovg'a sertifikati", en: "Gift certificate" },

  brTitle: { ru: "Три филиала", uz: "Uchta filial", en: "Three branches" },
  route: { ru: "Маршрут", uz: "Yo'nalish", en: "Directions" },

  social: { ru: "Соцсети", uz: "Ijtimoiy tarmoqlar", en: "Social" },
  contact: { ru: "Контакты", uz: "Kontaktlar", en: "Contact" },
  address: { ru: "Адрес", uz: "Manzil", en: "Address" },
  hours: { ru: "Ежедневно", uz: "Har kuni", en: "Every day" },
} satisfies Record<string, Copy>;

// Text styles taken from the reference: small, centred, generous line height.
const SMALL_TITLE = "text-[13px] font-medium tracking-[0.04em]";
const BODY = "text-[13px] leading-[1.75] tracking-[0.01em]";
const LINK = "text-[12.5px] tracking-[0.04em] border-b border-current pb-px hover:opacity-60 transition-opacity";

const BG = "#ECE9E3";
const INK = "#1E1B18";

export default function NevaHome({ content = {} }: { content?: ContentMap; posts?: BlogPostData[] }) {
  const { lang } = useLang();
  const branches = useBranches();
  const L = (o: Copy) => (o as Record<string, string>)[lang] ?? o.ru;
  const img = (key: keyof typeof DEFAULT_IMAGES) => content[`neva_image_${key}`]?.ru || DEFAULT_IMAGES[key];
  const main = branches[0];
  const whatsapp = main?.whatsapp ?? "https://wa.me/998555180077";

  return (
    <div style={{ background: BG, color: INK }}>
      {/* ─── HERO ─────────────────────────────────────────────── */}
      <section className="relative h-[100svh] min-h-[560px] overflow-hidden">
        <Image src={img("hero")} alt="Silver Rain" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/25" />

        <div className="absolute inset-x-0 top-[26%] z-10 text-center text-white px-6">
          <h1 className="text-[22px] md:text-[28px] font-medium tracking-[0.06em]">{L(C.heroTitle)}</h1>
          <p className="mt-3 text-[13px] md:text-[14px] tracking-[0.06em] text-white/85">{L(C.heroSub)}</p>
        </div>

        <nav className="absolute z-10 bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 flex items-center bg-black/45 backdrop-blur-sm text-white text-[12px] tracking-[0.04em] whitespace-nowrap">
          <Link href="/booking" className="px-4 md:px-6 py-2.5 hover:bg-white/10 transition-colors">{L(C.book)}</Link>
          <Link href="/services" className="px-4 md:px-6 py-2.5 hover:bg-white/10 transition-colors">{L(C.menu)}</Link>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="px-4 md:px-6 py-2.5 hover:bg-white/10 transition-colors">WhatsApp</a>
          <Link href="#branches" className="px-4 md:px-6 py-2.5 hover:bg-white/10 transition-colors">{L(C.location)}</Link>
        </nav>
      </section>

      {/* ─── EXPERIENCE: images left, text right ─────────────── */}
      <Split
        images={[img("exp1"), img("exp2")]}
        imagesSide="left"
        title={L(C.expTitle)}
        text={L(C.expText)}
        link={{ href: "/about", label: L(C.explore) }}
      />

      {/* ─── WIDE ────────────────────────────────────────────── */}
      <Wide src={img("wide1")} text={L(C.wide1)} />

      {/* ─── RITUALS: text left, images right ────────────────── */}
      <Split
        images={[img("rit1"), img("rit2")]}
        imagesSide="right"
        title={L(C.ritTitle)}
        text={L(C.ritText)}
        link={{ href: "/services", label: L(C.explore) }}
      />

      {/* ─── WIDE: gift ──────────────────────────────────────── */}
      <Wide src={img("wide2")} text={L(C.wide2)} link={{ href: "/booking", label: L(C.giftLink) }} />

      {/* ─── BRANCHES: images left, list right ───────────────── */}
      <section id="branches" className="scroll-mt-16 py-10 md:py-16">
        <div className="px-4 md:px-[2vw] grid md:grid-cols-[56fr_44fr] gap-10 md:gap-[4vw] items-center">
          <div className="grid grid-cols-2 gap-1.5">
            {[img("br1"), img("br2")].map((src) => (
              <div key={src} className="relative aspect-[3/4]">
                <Image src={src} alt="" fill sizes="(max-width:768px) 50vw, 28vw" className="object-cover" />
              </div>
            ))}
          </div>
          <FadeUp className="text-center max-w-[460px] mx-auto">
            <h2 className={SMALL_TITLE}>{L(C.brTitle)}</h2>
            <ul className="mt-6 space-y-6">
              {branches.map((b) => (
                <li key={b.id} className={BODY}>
                  <p className="font-medium">{b.name}</p>
                  <p className="opacity-75">{tr(b.address, lang)}</p>
                  <p className="opacity-75">{tr(b.hours, lang)} · <a href={`tel:${b.phone.replace(/\s/g, "")}`} className="hover:opacity-60">{b.phone}</a></p>
                  <a href={`https://yandex.uz/maps/?rtext=~${b.lat},${b.lng}`} target="_blank" rel="noopener noreferrer" className={`${LINK} inline-block mt-2`}>
                    {L(C.route)}
                  </a>
                </li>
              ))}
            </ul>
          </FadeUp>
        </div>
      </section>
      <div className="h-10 md:h-16" />
    </div>
  );
}

function Split({
  images,
  imagesSide,
  title,
  text,
  link,
}: {
  images: string[];
  imagesSide: "left" | "right";
  title: string;
  text: string;
  link: { href: string; label: string };
}) {
  const pics = (
    <div className="grid grid-cols-2 gap-1.5">
      {images.map((src) => (
        <div key={src} className="relative aspect-[3/4]">
          <Image src={src} alt="" fill sizes="(max-width:768px) 50vw, 28vw" className="object-cover" />
        </div>
      ))}
    </div>
  );
  const copy = (
    <FadeUp className="text-center max-w-[460px] mx-auto">
      <h2 className={SMALL_TITLE}>{title}</h2>
      <p className={`${BODY} mt-5`}>{text}</p>
      <Link href={link.href} className={`${LINK} inline-block mt-6`}>{link.label}</Link>
    </FadeUp>
  );
  return (
    <section className="py-10 md:py-16">
      <div className="px-4 md:px-[2vw] grid md:grid-cols-[56fr_44fr] gap-10 md:gap-[4vw] items-center">
        {imagesSide === "left" ? (
          <>
            {pics}
            {copy}
          </>
        ) : (
          <>
            <div className="order-2 md:order-1">{copy}</div>
            <div className="order-1 md:order-2">{pics}</div>
          </>
        )}
      </div>
    </section>
  );
}

function Wide({ src, text, link }: { src: string; text: string; link?: { href: string; label: string } }) {
  return (
    <section className="relative h-[62vh] md:h-[78vh] min-h-[380px] overflow-hidden">
      <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-black/30" />
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-6">
        <p className="text-[18px] md:text-[24px] tracking-[0.04em] max-w-[760px]">{text}</p>
        {link && (
          <Link href={link.href} className={`${LINK} mt-5 text-white`}>{link.label}</Link>
        )}
      </div>
    </section>
  );
}
