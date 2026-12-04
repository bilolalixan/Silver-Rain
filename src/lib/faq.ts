import type { LangCode } from "./i18n";

type T = { ru: string; uz: string; en: string };
export type FaqItem = { q: T; a: T };

/** Pick the visitor's language; other languages fall back to Russian. */
export function ft(t: T, lang: LangCode | string): string {
  return (t as Record<string, string>)[lang] ?? t.ru;
}

/**
 * Home page FAQ. Written around what people search for
 * ("массаж Ташкент", "спа Ташкент", "балийский массаж"), and used
 * both for the on-page accordion and the FAQPage schema.
 */
export const FAQ: FaqItem[] = [
  {
    q: {
      ru: "Где сделать хороший массаж в Ташкенте?",
      uz: "Toshkentda yaxshi massajni qayerda qilish mumkin?",
      en: "Where can I get a good massage in Tashkent?",
    },
    a: {
      ru: "Silver Rain — сеть СПА-центров в Ташкенте с 2011 года. У нас 3 филиала: Silver Rain на ул. Амира Темура, 107Б (Yunusabad Residence), Silver Rain Bali на пр. Амира Темура, 95А и Silver Rain Ayol на ул. Буюк Ипак Йули, 294 (только для женщин). Более 20 мастеров и уже больше 20 000 гостей.",
      uz: "Silver Rain — 2011 yildan beri Toshkentdagi SPA markazlar tarmog'i. Bizda 3 ta filial bor: Silver Rain — Amir Temur ko'ch., 107B (Yunusabad Residence), Silver Rain Bali — Amir Temur shoh ko'ch., 95A va Silver Rain Ayol — Buyuk Ipak Yo'li ko'ch., 294 (faqat ayollar uchun). 20 dan ortiq usta va 20 000 dan ortiq mehmon.",
      en: "Silver Rain has been a spa chain in Tashkent since 2011. We have 3 locations: Silver Rain at Amir Temur St. 107B (Yunusabad Residence), Silver Rain Bali at Amir Temur Ave. 95A and Silver Rain Ayol at Buyuk Ipak Yuli St. 294 (women only). More than 20 therapists and over 20,000 guests so far.",
    },
  },
  {
    q: {
      ru: "Какие виды массажа есть в Silver Rain?",
      uz: "Silver Rain'da qanday massaj turlari bor?",
      en: "What kinds of massage do you offer?",
    },
    a: {
      ru: "Более 30 видов массажа и СПА-программ: балийский, тайский, классический, ароматерапевтический, кокосовый, шиацу, массаж горячими камнями, пенный, аутентичный и рефлексинг массаж, массаж плеч, а также пилинги тела и СПА-ритуалы Germaine de Capuccini.",
      uz: "30 dan ortiq massaj va SPA dasturlari: Bali, Tay, klassik, aromaterapiya, kokos, shiatsu, issiq toshlar bilan massaj, ko'pikli, autentik va refleksing massaj, yelka massaji, shuningdek tana pilinglari va Germaine de Capuccini SPA rituallari.",
      en: "More than 30 massage and spa programmes: Balinese, Thai, classic, aromatherapy, coconut, shiatsu, hot stone, foam, authentic and reflexing massage, shoulder massage, plus body peels and Germaine de Capuccini spa rituals.",
    },
  },
  {
    q: {
      ru: "Сколько стоит массаж в Ташкенте у вас?",
      uz: "Sizda massaj narxi qancha?",
      en: "How much does a massage cost?",
    },
    a: {
      ru: "Массаж стоит от 600 000 сум за сеанс, цена зависит от вида массажа и длительности (40, 60 или 90 минут). Точные цены на каждую услугу указаны на странице «Услуги». Для постоянного ухода выгоднее взять пакет.",
      uz: "Massaj narxi bir seans uchun 600 000 so'mdan boshlanadi, narx massaj turi va davomiyligiga (40, 60 yoki 90 daqiqa) bog'liq. Har bir xizmatning aniq narxi «Xizmatlar» sahifasida. Muntazam parvarish uchun paket olish foydaliroq.",
      en: "A massage starts from 600,000 UZS per session; the price depends on the type and length (40, 60 or 90 minutes). Exact prices for every service are on the Services page. For regular visits a package is better value.",
    },
  },
  {
    q: {
      ru: "Какой массаж выбрать, если вы у нас впервые?",
      uz: "Birinchi marta kelsangiz, qaysi massajni tanlash kerak?",
      en: "Which massage should I choose for my first visit?",
    },
    a: {
      ru: "Чтобы расслабиться и снять стресс, чаще всего выбирают балийский или ароматерапевтический массаж. При усталости в спине и шее подойдёт классический массаж или массаж плеч, для глубокой проработки мышц — тайский или шиацу. Если сомневаетесь, позвоните или напишите нам в Telegram — администратор поможет выбрать.",
      uz: "Dam olish va stressni ketkazish uchun ko'pincha Bali yoki aromaterapiya massaji tanlanadi. Bel va bo'yin charchoqqa klassik massaj yoki yelka massaji, mushaklarni chuqur ishlash uchun Tay yoki shiatsu mos keladi. Ikkilansangiz, qo'ng'iroq qiling yoki Telegram'da yozing — administrator tanlashga yordam beradi.",
      en: "To relax and relieve stress, most guests choose a Balinese or aromatherapy massage. For a tired back and neck, try a classic or shoulder massage; for deep muscle work, Thai or shiatsu. If you're unsure, call us or message us on Telegram and our administrator will help you choose.",
    },
  },
  {
    q: {
      ru: "Как записаться на массаж и какой у вас график работы?",
      uz: "Massajga qanday yozilish mumkin va ish vaqtingiz qanday?",
      en: "How do I book, and what are your opening hours?",
    },
    a: {
      ru: "Мы работаем каждый день с 11:00 до 23:00, без выходных. Записаться можно онлайн на сайте, по телефону +998 55 518 00 77 или в Telegram @silverrainuz. Лучше бронировать заранее, особенно на вечер и выходные.",
      uz: "Biz har kuni 11:00 dan 23:00 gacha, dam olish kunlarisiz ishlaymiz. Saytda onlayn, +998 55 518 00 77 telefoni orqali yoki Telegram @silverrainuz orqali yozilishingiz mumkin. Ayniqsa kechqurun va dam olish kunlari uchun oldindan band qilgan ma'qul.",
      en: "We are open every day from 11:00 to 23:00. Book online on this site, by phone at +998 55 518 00 77 or on Telegram @silverrainuz. It's best to book ahead, especially for evenings and weekends.",
    },
  },
  {
    q: {
      ru: "Есть ли СПА-программы для двоих?",
      uz: "Ikki kishi uchun SPA dasturlari bormi?",
      en: "Do you have spa programmes for couples?",
    },
    a: {
      ru: "Да. Для пар есть ритуал He & She — массаж и уход для двоих в одном кабинете. Также можно записаться вдвоём на любой массаж в одно время.",
      uz: "Ha. Juftliklar uchun He & She rituali bor — bitta xonada ikki kishi uchun massaj va parvarish. Shuningdek, istalgan massajga ikki kishi bir vaqtda yozilishingiz mumkin.",
      en: "Yes. Our He & She ritual is a massage and care programme for two in one room. You can also book any massage for two at the same time.",
    },
  },
  {
    q: {
      ru: "Можно ли подарить СПА-сертификат?",
      uz: "SPA sertifikatini sovg'a qilish mumkinmi?",
      en: "Can I buy a spa gift certificate?",
    },
    a: {
      ru: "Да, у нас есть подарочные сертификаты на конкретную услугу или на сумму. Это хороший подарок на день рождения, 8 Марта или годовщину. Оформить сертификат можно в любом филиале или через Telegram.",
      uz: "Ha, bizda ma'lum bir xizmat yoki summa uchun sovg'a sertifikatlari bor. Bu tug'ilgan kun, 8-mart yoki yubiley uchun yaxshi sovg'a. Sertifikatni istalgan filialda yoki Telegram orqali olishingiz mumkin.",
      en: "Yes, we offer gift certificates for a specific service or a set amount. They make a great birthday, March 8 or anniversary gift. You can get one at any branch or via Telegram.",
    },
  },
  {
    q: {
      ru: "Есть ли у вас женский СПА?",
      uz: "Ayollar uchun alohida SPA bormi?",
      en: "Do you have a women-only spa?",
    },
    a: {
      ru: "Да, филиал Silver Rain Ayol на ул. Буюк Ипак Йули, 294 работает только для женщин. Там есть массажи, СПА-ритуалы, уход за лицом, прессотерапия и программа MAMA & Me.",
      uz: "Ha, Buyuk Ipak Yo'li ko'ch., 294 dagi Silver Rain Ayol filiali faqat ayollar uchun. U yerda massajlar, SPA rituallari, yuz parvarishi, pressoterapiya va MAMA & Me dasturi bor.",
      en: "Yes, Silver Rain Ayol at Buyuk Ipak Yuli St. 294 is for women only. It offers massages, spa rituals, facials, pressotherapy and a MAMA & Me programme.",
    },
  },
];
