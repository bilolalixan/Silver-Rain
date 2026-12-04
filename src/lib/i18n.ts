"use client";

export const LANGUAGES = [
  { code: "ru", label: "Русский",    flag: "🇷🇺" },
  { code: "en", label: "English",    flag: "🇬🇧" },
  { code: "uz", label: "O'zbek",     flag: "🇺🇿" },
  { code: "kz", label: "Қазақша",   flag: "🇰🇿" },
  { code: "ky", label: "Кыргызча",  flag: "🇰🇬" },
  { code: "tr", label: "Türkçe",    flag: "🇹🇷" },
  { code: "az", label: "Azərbaycan",flag: "🇦🇿" },
  { code: "uk", label: "Українська",flag: "🇺🇦" },
  { code: "zh", label: "中文",       flag: "🇨🇳" },
  { code: "es", label: "Español",   flag: "🇪🇸" },
  { code: "tg", label: "Тоҷикӣ",   flag: "🇹🇯" },
] as const;

export type LangCode = typeof LANGUAGES[number]["code"];

export const T = {
  nav: {
    home:     { ru: "Главная",   en: "Home",            uz: "Bosh sahifa",    kz: "Басты бет",   ky: "Башкы бет",    tr: "Ana Sayfa",   az: "Ana səhifə",  uk: "Головна",    zh: "首页",      es: "Inicio",    tg: "Саҳифаи асосӣ" },
    services: { ru: "Услуги",    en: "Services",        uz: "Xizmatlar",      kz: "Қызметтер",   ky: "Кызматтар",    tr: "Hizmetler",   az: "Xidmətlər",   uk: "Послуги",    zh: "服务",      es: "Servicios", tg: "Хизматҳо"       },
    packages: { ru: "Пакеты",    en: "Packages",        uz: "Paketlar",       kz: "Пакеттер",    ky: "Пакеттер",     tr: "Paketler",    az: "Paketlər",    uk: "Пакети",     zh: "套餐",      es: "Paquetes",  tg: "Пакетҳо"        },
    blog:     { ru: "Блог",      en: "Blog",            uz: "Blog",           kz: "Блог",        ky: "Блог",         tr: "Blog",        az: "Bloq",        uk: "Блог",       zh: "博客",      es: "Blog",      tg: "Блог"           },
    about:    { ru: "О нас",     en: "About",           uz: "Biz haqimizda",  kz: "Біз туралы",  ky: "Биз жөнүндө",  tr: "Hakkımızda",  az: "Haqqımızda",  uk: "Про нас",    zh: "关于我们",  es: "Nosotros",  tg: "Дар бораи мо"  },
    store:    { ru: "Магазин",   en: "Shop",            uz: "Do'kon",        kz: "Дүкен",       ky: "Дүкөн",        tr: "Mağaza",      az: "Mağaza",      uk: "Магазин",    zh: "商店",      es: "Tienda",    tg: "Мағоза"         },
    faq:      { ru: "FAQ",       en: "FAQ",             uz: "FAQ",            kz: "FAQ",         ky: "FAQ",          tr: "SSS",         az: "FAQ",         uk: "FAQ",        zh: "常见问题",  es: "FAQ",       tg: "FAQ"            },
    contact:  { ru: "Контакты",  en: "Contact",         uz: "Aloqa",          kz: "Байланыс",    ky: "Байланыш",     tr: "İletişim",    az: "Əlaqə",       uk: "Контакти",   zh: "联系我们",  es: "Contacto",  tg: "Тамос"          },
  },
  cta: {
    book:       { ru: "Записаться",           en: "Book Now",                  uz: "Yozilish",            kz: "Жазылу",              ky: "Жазылуу",              tr: "Rezervasyon",           az: "Rezervasiya",           uk: "Записатись",           zh: "预约",          es: "Reservar",          tg: "Сабти ном"           },
    bookOnline: { ru: "Записаться онлайн",    en: "Book Online",               uz: "Onlayn yozilish",     kz: "Онлайн жазылу",       ky: "Онлайн жазылуу",       tr: "Online Rezervasyon",    az: "Onlayn Rezervasiya",    uk: "Записатись онлайн",    zh: "在线预约",      es: "Reservar online",   tg: "Сабти ном онлайн"   },
    reply15:    { ru: "Ответим в течение 15 минут", en: "We'll reply within 15 minutes", uz: "15 daqiqa ichida javob beramiz", kz: "15 минут ішінде жауап береміз", ky: "15 мүнөт ичинде жооп беребиз", tr: "15 dakika içinde yanıt veririz", az: "15 dəqiqə ərzində cavab veririk", uk: "Відповімо протягом 15 хвилин", zh: "15分钟内回复", es: "Respondemos en 15 minutos", tg: "Дар тӯли 15 дақиқа ҷавоб медиҳем" },
  },
} as const;

export function t(key: { [L in LangCode]: string }, lang: LangCode): string {
  return key[lang] ?? key["ru"];
}
