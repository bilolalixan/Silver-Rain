"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import type { LangCode } from "@/lib/i18n";

type MultiLang = Record<LangCode, string>;

const SLIDES: {
  id: number;
  image: string;
  position: string;
  label: MultiLang;
  title: MultiLang;
  sub: MultiLang;
  btn1: { label: MultiLang; href: string };
  btn2: { label: MultiLang; href: string };
}[] = [
  {
    id: 1,
    image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=1400&q=75",
    position: "object-[70%_20%]",
    label: {
      ru: "Ташкент · Wellness & Spa",
      en: "Tashkent · Wellness & Spa",
      uz: "Toshkent · Wellness & Spa",
      kz: "Ташкент · Wellness & Spa",
      ky: "Ташкент · Wellness & Spa",
      tr: "Taşkent · Wellness & Spa",
      az: "Daşkənd · Wellness & Spa",
      uk: "Ташкент · Wellness & Spa",
      zh: "塔什干 · 健康水疗",
      es: "Tashkent · Wellness & Spa",
      tg: "Тошканд · Wellness & Spa",
    },
    title: {
      ru: "Обновите тело,\nразум и душу",
      en: "Renew Body,\nMind and Soul",
      uz: "Tana, aql va\nruhni yangilang",
      kz: "Тән, ақыл жана\nжанды жаңартыңыз",
      ky: "Дене, акыл жана\nжанды жаңыртыңыз",
      tr: "Beden, Zihin ve\nRuhu Yenile",
      az: "Bədəni, Zehni\nvə Ruhu Yenilə",
      uk: "Оновіть тіло,\nрозум і душу",
      zh: "焕新身心灵",
      es: "Renueva cuerpo,\nmente y alma",
      tg: "Ҷисм, ақл ва\nрӯҳро навсозӣ кунед",
    },
    sub: {
      ru: "Silver Rain — пространство спокойствия, созданное для восстановления тела и разума.",
      en: "Silver Rain — a haven of tranquility for restoring body and mind.",
      uz: "Silver Rain — tana va aqlni tiklash uchun yaratilgan tinchlik makoni.",
      kz: "Silver Rain — тән мен ақылды қалпына келтіруге арналған тыныштық кеңістігі.",
      ky: "Silver Rain — дене менен акылды калыбына келтирүүгө арналган тынчтык мейкиндиги.",
      tr: "Silver Rain — beden ve zihni yenilemek için yaratılmış bir huzur alanı.",
      az: "Silver Rain — bədən və zehni bərpa etmək üçün yaradılmış sakit məkan.",
      uk: "Silver Rain — простір спокою для відновлення тіла і розуму.",
      zh: "Silver Rain — 专为身心恢复而打造的宁静空间。",
      es: "Silver Rain — un espacio de tranquilidad creado para restaurar el cuerpo y la mente.",
      tg: "Silver Rain — фазои оромие, ки барои барқарорсозии ҷисм ва ақл офарида шудааст.",
    },
    btn1: {
      label: {
        ru: "Записаться онлайн", en: "Book Online", uz: "Onlayn yozilish",
        kz: "Онлайн жазылу", ky: "Онлайн жазылуу", tr: "Online Rezervasyon",
        az: "Onlayn Rezervasiya", uk: "Записатись онлайн",
        zh: "在线预约", es: "Reservar online", tg: "Сабти ном онлайн",
      },
      href: "/booking",
    },
    btn2: {
      label: {
        ru: "Все услуги", en: "All Services", uz: "Barcha xizmatlar",
        kz: "Барлық қызметтер", ky: "Бардык кызматтар", tr: "Tüm Hizmetler",
        az: "Bütün Xidmətlər", uk: "Всі послуги",
        zh: "所有服务", es: "Todos los servicios", tg: "Ҳамаи хизматҳо",
      },
      href: "/services",
    },
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1400&q=75",
    position: "object-center",
    label: {
      ru: "Летняя акция · до 31 августа",
      en: "Summer Promo · until Aug 31",
      uz: "Yozgi aksiya · 31 avgustgacha",
      kz: "Жазғы акция · 31 тамызға дейін",
      ky: "Жайкы акция · 31 августка чейин",
      tr: "Yaz Kampanyası · 31 Ağustos'a kadar",
      az: "Yay Aksiyası · 31 avqustadək",
      uk: "Літня акція · до 31 серпня",
      zh: "夏季促销 · 至8月31日",
      es: "Promo verano · hasta el 31 de agosto",
      tg: "Акцияи тобистона · то 31 август",
    },
    title: {
      ru: "Летний детокс:\n−20% на ритуалы",
      en: "Summer Detox:\n−20% on Rituals",
      uz: "Yozgi detoks:\n−20% rituallar",
      kz: "Жазғы детокс:\n−20% ритуалдарға",
      ky: "Жайкы детокс:\n−20% ритуалдарга",
      tr: "Yaz Detoksu:\n−20% Ritüellerde",
      az: "Yay Detoksu:\n−20% Rituallarda",
      uk: "Літній детокс:\n−20% на ритуали",
      zh: "夏季排毒：\n仪式立减20%",
      es: "Detox verano:\n−20% en rituales",
      tg: "Детокси тобистона:\n−20% дар ритуалҳо",
    },
    sub: {
      ru: "Только в июле и августе: скидка 20% на все СПА-ритуалы при бронировании онлайн.",
      en: "July and August only: 20% off all spa rituals when booking online.",
      uz: "Faqat iyul va avgust: onlayn bron qilganda barcha spa rituallarda 20% chegirma.",
      kz: "Тек шілде және тамызда: онлайн брондаған кезде барлық спа-ритуалдарға 20% жеңілдік.",
      ky: "Июль жана август гана: онлайн брондоодо бардык спа-ритуалдарга 20% арзандатуу.",
      tr: "Yalnızca Temmuz ve Ağustos: online rezervasyonda tüm spa ritüellerinde %20 indirim.",
      az: "Yalnız iyul və avqust: onlayn rezervasiyada bütün spa rituallarında 20% endirim.",
      uk: "Лише у липні та серпні: знижка 20% на всі СПА-ритуали при онлайн-бронюванні.",
      zh: "仅限七月和八月：在线预约所有水疗仪式享受8折优惠。",
      es: "Solo en julio y agosto: 20% de descuento en todos los rituales spa al reservar online.",
      tg: "Танҳо дар июл ва август: ҳангоми бронирование онлайн 20% тахфиф дар ҳамаи ритуалҳои СПА.",
    },
    btn1: {
      label: {
        ru: "Воспользоваться", en: "Claim Offer", uz: "Foydalanish",
        kz: "Пайдалану", ky: "Пайдалануу", tr: "Fırsatı Kullan",
        az: "İstifadə Et", uk: "Скористатись",
        zh: "立即使用", es: "Aprovechar", tg: "Истифода кардан",
      },
      href: "/booking",
    },
    btn2: {
      label: {
        ru: "Подробнее", en: "Learn More", uz: "Batafsil",
        kz: "Толығырақ", ky: "Кеңирээк", tr: "Detaylar",
        az: "Ətraflı", uk: "Докладніше",
        zh: "了解更多", es: "Más detalles", tg: "Муфассал",
      },
      href: "/services",
    },
  },
  {
    id: 3,
    image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=1400&q=75",
    position: "object-center",
    label: {
      ru: "Подбор программы",
      en: "Help Choosing",
      uz: "Dastur tanlash",
      kz: "Подбор программы",
      ky: "Подбор программы",
      tr: "Help Choosing",
      az: "Help Choosing",
      uk: "Подбор программы",
      zh: "Help Choosing",
      es: "Help Choosing",
      tg: "Подбор программы",
    },
    title: {
      ru: "Не знаете с чего\nначать?",
      en: "Not Sure\nWhere to Start?",
      uz: "Qayerdan\nboshlashni bilmayapsizmi?",
      kz: "Қайдан\nбастауды білмейсіз бе?",
      ky: "Кайдан\nбаштоону билбейсизби?",
      tr: "Nereden\nBaşlayacağınızı Bilmiyor musunuz?",
      az: "Haradan\nBaşlamağı Bilmirsiniz?",
      uk: "Не знаєте з чого\nпочати?",
      zh: "不知道从\n哪里开始？",
      es: "¿No sabe\npor dónde empezar?",
      tg: "Намедонед аз\nкуҷо оғоз кунед?",
    },
    sub: {
      ru: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      en: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
      uz: "Qo'ng'iroq qiling yoki yozing — administrator sizga mos massaj yoki SPA dasturini tanlashga yordam beradi.",
      kz: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      ky: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      uk: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      tg: "Позвоните или напишите нам — администратор поможет подобрать массаж или СПА-программу под ваш запрос.",
      tr: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
      az: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
      zh: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
      es: "Call or message us — our administrator will help you choose a massage or spa programme that suits you.",
    },
    btn1: {
      label: {
        ru: "Записаться на консультацию", en: "Book Consultation", uz: "Konsultatsiyaga yozilish",
        kz: "Кеңеске жазылу", ky: "Кеңешке жазылуу", tr: "Danışma Al",
        az: "Konsultasiyaya yazılın", uk: "Записатись на консультацію",
        zh: "预约咨询", es: "Reservar consulta", tg: "Барои маслиҳат сабти ном",
      },
      href: "/booking",
    },
    btn2: {
      label: {
        ru: "О нас", en: "About Us", uz: "Biz haqimizda",
        kz: "Біз туралы", ky: "Биз жөнүндө", tr: "Hakkımızda",
        az: "Haqqımızda", uk: "Про нас",
        zh: "关于我们", es: "Nosotros", tg: "Дар бораи мо",
      },
      href: "/about",
    },
  },
];

function t(obj: MultiLang, lang: LangCode) {
  return obj[lang] ?? obj["ru"];
}

type DbSlide = {
  id: string;
  image: string;
  label_ru: string;
  title_ru: string;
  subtitle_ru: string;
  title_uz: string;
  subtitle_uz: string;
  title_en: string;
  subtitle_en: string;
  order_index: number;
  active: boolean;
};

function fill(ru: string): MultiLang {
  return { ru, en: ru, uz: ru, kz: ru, ky: ru, tr: ru, az: ru, uk: ru, zh: ru, es: ru, tg: ru };
}

function optimizeImageUrl(url: string): string {
  return url;
}

function buildSlidesFromDb(slides: DbSlide[]): typeof SLIDES {
  return slides.map((s, i) => ({
    id: i + 1,
    image: optimizeImageUrl(s.image),
    position: "object-center",
    label: fill(s.label_ru),
    title: { ...fill(s.title_ru), uz: s.title_uz || s.title_ru, en: s.title_en || s.title_ru },
    sub: { ...fill(s.subtitle_ru), uz: s.subtitle_uz || s.subtitle_ru, en: s.subtitle_en || s.subtitle_ru },
    btn1: SLIDES[0].btn1,
    btn2: SLIDES[0].btn2,
  }));
}

export default function HeroSlider({ slides: dbSlides = [] }: { slides?: DbSlide[] }) {
  const { lang } = useLang();
  const [current, setCurrent] = useState(0);

  const SLIDES_ACTIVE = dbSlides.length > 0 ? buildSlidesFromDb(dbSlides) : SLIDES;

  // Scroll-linked exit: the photo slowly zooms while the text drifts up and fades.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % SLIDES_ACTIVE.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [SLIDES_ACTIVE.length]);

  return (
    <section ref={heroRef} className="bg-sr-bg">
      <div className="relative overflow-hidden h-[100svh] min-h-[560px] flex items-center">

        {/* Slides — horizontal slide transition */}
        <motion.div className="absolute inset-0" style={{ scale: imgScale, zIndex: 1 }}>
        <div
          className="absolute top-0 left-0 bottom-0 flex"
          style={{
            transform: `translateX(-${current * (100 / SLIDES_ACTIVE.length)}%)`,
            transition: "transform 0.7s cubic-bezier(0.76, 0, 0.24, 1)",
            width: `${SLIDES_ACTIVE.length * 100}%`,
            zIndex: 1,
          }}
        >
          {SLIDES_ACTIVE.map((s) => (
            <div key={s.id} className="relative flex-shrink-0" style={{ width: `${100 / SLIDES_ACTIVE.length}%` }}>
              <Image
                src={s.image}
                alt=""
                fill
                loading={s.id === 1 ? "eager" : "lazy"}
                fetchPriority={s.id === 1 ? "high" : "auto"}
                quality={75}
                sizes="100vw"
                className={`object-cover ${s.position}`}
              />
            </div>
          ))}
        </div>
        </motion.div>

        {/* Overlay */}

        {/* Content — slides with the track */}
        <motion.div className="absolute inset-0 pointer-events-none" style={{ y: textY, opacity: textOpacity, zIndex: 3 }}>
        <div
          className="absolute top-0 left-0 bottom-0 flex pointer-events-none"
          style={{
            transform: `translateX(-${current * (100 / SLIDES_ACTIVE.length)}%)`,
            transition: "transform 0.7s cubic-bezier(0.76, 0, 0.24, 1)",
            width: `${SLIDES_ACTIVE.length * 100}%`,
            zIndex: 3,
          }}
        >
          {SLIDES_ACTIVE.map((s) => (
          <div
            key={s.id}
            className="flex-shrink-0 flex items-end md:items-center pointer-events-auto"
            style={{ width: `${100 / SLIDES_ACTIVE.length}%` }}
          >
            <motion.div
              className="w-full px-6 md:px-14 py-10 md:py-16 flex flex-col items-center text-center pointer-events-auto gap-0"
              initial={false}
              animate={s.id - 1 === current ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: s.id - 1 === current ? 0.35 : 0 }}
            >
              <p className="text-[10px] md:text-[11px] tracking-[0.06em] text-white/45 mb-4 md:mb-7">
                {t(s.label, lang)}
              </p>
              <h1 className="text-[32px] md:text-[64px] lg:text-[78px] leading-[1.1] font-semibold text-white tracking-[-0.02em] mb-4 md:mb-5 whitespace-pre-line">
                {t(s.title, lang)}
              </h1>
              <p className="text-[13px] md:text-[17px] text-white/55 max-w-[440px] leading-[1.65] mb-7 md:mb-10">
                {t(s.sub, lang)}
              </p>
              <div className="flex flex-col md:flex-row items-center gap-2.5 md:gap-3 mb-8 md:mb-12 w-full max-w-xs md:w-auto md:max-w-none">
                <Link
                  href={s.btn1.href}
                  className="inline-flex w-full md:w-auto items-center justify-center gap-2 bg-white text-[#111111] font-medium text-[13px] md:text-[14px] px-7 md:px-8 h-12 md:h-13 rounded-[8px] hover:bg-white/90 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.25)] transition-all duration-300"
                >
                  {t(s.btn1.label, lang)}
                </Link>
                <Link
                  href={s.btn2.href}
                  className="group inline-flex w-full md:w-auto items-center justify-center gap-2 px-7 md:px-8 h-12 md:h-13 text-[13px] md:text-[14px] text-white/65 border border-white/20 rounded-[8px] hover:bg-white/10 hover:text-white transition-all"
                >
                  {t(s.btn2.label, lang)} <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>

            </motion.div>
          </div>
          ))}
        </div>
        </motion.div>

        {/* Dots */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2" style={{ zIndex: 10 }}>
          {SLIDES_ACTIVE.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
              className="p-2 -m-2"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  i === current ? "w-6 h-2 bg-white" : "w-2 h-2 bg-white/30 hover:bg-white/60"
                }`}
              />
            </button>
          ))}
        </div>

      </div>
    </section>
  );
}
