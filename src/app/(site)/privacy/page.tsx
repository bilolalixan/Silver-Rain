"use client";

import { useLang } from "@/lib/LanguageContext";
import type { LangCode } from "@/lib/i18n";

type TR = Record<LangCode, string>;

function r(ru: string, en: string, uz: string): TR {
  return { ru, en, uz, kz: ru, ky: ru, tr: en, az: en, uk: ru, zh: en, es: en, tg: ru };
}

function tr(key: TR, lang: LangCode): string {
  return key[lang] ?? key.ru;
}

const UPDATED = r("Обновлено: 24 сентября 2026 г.", "Last updated: September 24, 2026", "Yangilangan: 2026-yil 24-sentabr");
const EYEBROW = r("Правовая информация", "Legal information", "Huquqiy ma'lumot");
const TITLE = r("Политика конфиденциальности", "Privacy Policy", "Maxfiylik siyosati");
const INTRO = r(
  "Silver Rain Health Center уважает вашу конфиденциальность. Настоящая Политика объясняет, какие данные мы собираем при посещении сайта silverrain.asia и его страниц, как мы их используем и как вы можете ими управлять.",
  "Silver Rain Health Center respects your privacy. This Policy explains what data we collect when you visit silverrain.asia and its pages, how we use it and how you can manage it.",
  "Silver Rain Health Center sizning maxfiyligingizni hurmat qiladi. Ushbu Siyosat silverrain.asia saytiga va uning sahifalariga tashrif buyurganingizda qanday ma'lumotlar to'planishini, ulardan qanday foydalanilishini va siz ularni qanday boshqarishingiz mumkinligini tushuntiradi."
);

const SECTIONS: { heading: TR; body: TR }[] = [
  {
    heading: r("1. Какие данные мы собираем", "1. What data we collect", "1. Qanday ma'lumotlarni to'playmiz"),
    body: r(
      "Когда вы заполняете форму записи на сайте, оставляете отзыв или связываетесь с нами через WhatsApp/Telegram, мы получаем ваше имя, номер телефона и, при необходимости, адрес электронной почты. Также автоматически собираются технические данные о вашем визите: тип устройства, браузер, IP-адрес, просмотренные страницы и источник перехода на сайт.",
      "When you fill out the booking form on the site, leave a review, or contact us via WhatsApp/Telegram, we receive your name, phone number and, where relevant, your email address. We also automatically collect technical data about your visit: device type, browser, IP address, pages viewed, and the referral source.",
      "Siz saytdagi yozilish formasini to'ldirganingizda, sharh qoldirganingizda yoki biz bilan WhatsApp/Telegram orqali bog'langaningizda, biz sizning ismingizni, telefon raqamingizni va zarur bo'lsa elektron pochta manzilingizni olamiz. Shuningdek, tashrifingiz haqidagi texnik ma'lumotlar avtomatik yig'iladi: qurilma turi, brauzer, IP-manzil, ko'rilgan sahifalar va saytga o'tish manbai."
    ),
  },
  {
    heading: r("2. Как мы используем данные", "2. How we use your data", "2. Ma'lumotlardan qanday foydalanamiz"),
    body: r(
      "Мы используем предоставленные данные для обработки вашей записи на процедуры, связи с вами по вопросам визита, отправки напоминаний, а также для улучшения работы сайта и наших услуг. Мы не используем ваши персональные данные для целей, не связанных с работой Silver Rain Health Center.",
      "We use the data you provide to process your booking, contact you about your visit, send reminders, and improve the site and our services. We do not use your personal data for purposes unrelated to the operation of Silver Rain Health Center.",
      "Biz taqdim etilgan ma'lumotlardan sizning protseduraga yozilishingizni qayta ishlash, tashrifingiz bo'yicha siz bilan bog'lanish, eslatmalar yuborish, shuningdek sayt va xizmatlarimiz ishini yaxshilash uchun foydalanamiz. Biz shaxsiy ma'lumotlaringizdan Silver Rain Health Center faoliyati bilan bog'liq bo'lmagan maqsadlarda foydalanmaymiz."
    ),
  },
  {
    heading: r("3. Файлы cookie и аналитика", "3. Cookies and analytics", "3. Cookie fayllari va analitika"),
    body: r(
      "Сайт использует файлы cookie и сервисы веб-аналитики — Google Analytics, Google Ads, Яндекс.Метрику и Meta Pixel — чтобы понимать, как посетители используют сайт, и показывать релевантную рекламу. Эти сервисы могут собирать обезличенные данные о вашем поведении на сайте. Вы можете отключить cookie в настройках браузера — это не помешает вам пользоваться сайтом, но может ограничить некоторые функции.",
      "The site uses cookies and web analytics services — Google Analytics, Google Ads, Yandex.Metrika and Meta Pixel — to understand how visitors use the site and to show relevant advertising. These services may collect anonymised data about your behaviour on the site. You can disable cookies in your browser settings — this will not prevent you from using the site but may limit some features.",
      "Sayt tashrif buyuruvchilarning saytdan qanday foydalanishini tushunish va tegishli reklamalarni ko'rsatish uchun cookie fayllari va veb-analitika xizmatlaridan — Google Analytics, Google Ads, Yandex.Metrika va Meta Pixel — foydalanadi. Ushbu xizmatlar saytdagi xatti-harakatlaringiz haqida shaxssizlantirilgan ma'lumotlarni to'plashi mumkin. Siz brauzer sozlamalarida cookie fayllarini o'chirib qo'yishingiz mumkin — bu saytdan foydalanishingizga xalaqit bermaydi, lekin ba'zi funksiyalarni cheklashi mumkin."
    ),
  },
  {
    heading: r("4. Передача данных третьим лицам", "4. Sharing data with third parties", "4. Ma'lumotlarni uchinchi shaxslarga uzatish"),
    body: r(
      "Мы не продаём и не передаём ваши персональные данные третьим лицам в маркетинговых целях. Данные могут передаваться сервисам, которые технически обеспечивают работу сайта и приёма записей (хостинг, CRM, платёжные и аналитические сервисы), исключительно в объёме, необходимом для оказания услуг.",
      "We do not sell or share your personal data with third parties for marketing purposes. Data may be shared with services that technically support the site and booking process (hosting, CRM, payment and analytics providers), strictly to the extent necessary to provide the service.",
      "Biz shaxsiy ma'lumotlaringizni marketing maqsadlarida uchinchi shaxslarga sotmaymiz yoki bermaymiz. Ma'lumotlar saytning va yozilish jarayonining texnik ishlashini ta'minlaydigan xizmatlarga (hosting, CRM, to'lov va analitika provayderlari) faqat xizmat ko'rsatish uchun zarur bo'lgan darajada uzatilishi mumkin."
    ),
  },
  {
    heading: r("5. Хранение и защита данных", "5. Data storage and security", "5. Ma'lumotlarni saqlash va himoya qilish"),
    body: r(
      "Ваши данные хранятся на защищённых серверах с ограниченным доступом. Мы применяем разумные технические и организационные меры для защиты данных от несанкционированного доступа, изменения или утраты.",
      "Your data is stored on secure servers with restricted access. We apply reasonable technical and organisational measures to protect data from unauthorised access, alteration or loss.",
      "Ma'lumotlaringiz cheklangan kirish huquqiga ega himoyalangan serverlarda saqlanadi. Biz ma'lumotlarni ruxsatsiz kirish, o'zgartirish yoki yo'qotishdan himoya qilish uchun oqilona texnik va tashkiliy choralarni qo'llaymiz."
    ),
  },
  {
    heading: r("6. Ваши права", "6. Your rights", "6. Sizning huquqlaringiz"),
    body: r(
      "Вы вправе запросить доступ к своим персональным данным, их исправление или удаление. Для этого напишите нам на info@silverrain.asia или свяжитесь через Telegram/WhatsApp, указанные в разделе «Контакты».",
      "You have the right to request access to, correction of, or deletion of your personal data. To do so, email us at info@silverrain.asia or contact us via the Telegram/WhatsApp links in the Contact section.",
      "Siz shaxsiy ma'lumotlaringizga kirish, ularni tuzatish yoki o'chirishni so'rash huquqiga egasiz. Buning uchun info@silverrain.asia manziliga yozing yoki \"Kontaktlar\" bo'limidagi Telegram/WhatsApp orqali bog'laning."
    ),
  },
  {
    heading: r("7. Изменения политики", "7. Changes to this policy", "7. Siyosatga oid o'zgarishlar"),
    body: r(
      "Мы можем время от времени обновлять эту Политику. Актуальная версия всегда доступна на этой странице с указанием даты последнего обновления.",
      "We may update this Policy from time to time. The current version is always available on this page, with the date of the last update indicated.",
      "Biz ushbu Siyosatni vaqti-vaqti bilan yangilashimiz mumkin. Joriy versiya har doim ushbu sahifada, oxirgi yangilanish sanasi bilan mavjud."
    ),
  },
  {
    heading: r("8. Контакты", "8. Contact us", "8. Kontaktlar"),
    body: r(
      "По всем вопросам, связанным с обработкой персональных данных, обращайтесь: info@silverrain.asia, +998 55 518 00 77.",
      "For any questions related to the processing of personal data, please contact: info@silverrain.asia, +998 55 518 00 77.",
      "Shaxsiy ma'lumotlarni qayta ishlash bilan bog'liq barcha savollar bo'yicha murojaat qiling: info@silverrain.asia, +998 55 518 00 77."
    ),
  },
];

export default function PrivacyPage() {
  const { lang } = useLang();

  return (
    <div className="pt-[68px] bg-sr-bg min-h-screen">
      <div className="max-w-[720px] mx-auto px-6 md:px-10 py-16 md:py-20">
        <p className="text-[11px] tracking-[0.06em] text-sr-text/40 uppercase mb-4">{tr(EYEBROW, lang)}</p>
        <h1 className="text-[32px] md:text-[44px] font-semibold text-sr-text tracking-[-0.02em] leading-[1.12] mb-4">
          {tr(TITLE, lang)}
        </h1>
        <p className="text-[12px] text-sr-text/40 mb-8">{tr(UPDATED, lang)}</p>
        <p className="text-[15px] text-sr-text leading-[1.8] mb-12">{tr(INTRO, lang)}</p>

        <div className="space-y-9">
          {SECTIONS.map((s, i) => (
            <div key={i}>
              <h2 className="text-[17px] font-semibold text-sr-text tracking-[-0.01em] mb-3">{tr(s.heading, lang)}</h2>
              <p className="text-[14.5px] text-sr-text/75 leading-[1.85]">{tr(s.body, lang)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
