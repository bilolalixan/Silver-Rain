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
const TITLE = r("Условия использования", "Terms of Use", "Foydalanish shartlari");
const INTRO = r(
  "Используя сайт silverrain.asia и записываясь на процедуры Silver Rain Health Center, вы соглашаетесь с настоящими условиями. Пожалуйста, ознакомьтесь с ними перед записью.",
  "By using the silverrain.asia website and booking treatments at Silver Rain Health Center, you agree to these terms. Please review them before booking.",
  "silverrain.asia saytidan foydalanish va Silver Rain Health Center protseduralariga yozilish orqali siz ushbu shartlarga rozilik bildirasiz. Iltimos, yozilishdan oldin ular bilan tanishib chiqing."
);

const SECTIONS: { heading: TR; body: TR }[] = [
  {
    heading: r("1. Общие положения", "1. General provisions", "1. Umumiy qoidalar"),
    body: r(
      "Настоящие условия регулируют использование сайта silverrain.asia и порядок оказания услуг Silver Rain Health Center — спа-центра в Ташкенте. Продолжая пользоваться сайтом, вы подтверждаете, что ознакомлены и согласны с этими условиями.",
      "These terms govern the use of the silverrain.asia website and the provision of services by Silver Rain Health Center, a spa center in Tashkent. By continuing to use the site, you confirm that you have read and agree to these terms.",
      "Ushbu shartlar silverrain.asia saytidan foydalanish va Toshkentdagi spa-markaz — Silver Rain Health Center xizmatlarini ko'rsatish tartibini tartibga soladi. Saytdan foydalanishni davom ettirib, siz ushbu shartlar bilan tanishganingizni va rozi ekanligingizni tasdiqlaysiz."
    ),
  },
  {
    heading: r("2. Запись на процедуры", "2. Booking treatments", "2. Protseduralarga yozilish"),
    body: r(
      "Запись осуществляется через форму на сайте, по телефону или через Telegram/WhatsApp. После отправки заявки наш администратор свяжется с вами для подтверждения даты, времени и филиала. Просим приходить на процедуру за 10–15 минут до назначенного времени.",
      "Bookings are made via the website form, by phone, or via Telegram/WhatsApp. After you submit a request, our administrator will contact you to confirm the date, time and branch. Please arrive 10–15 minutes before your scheduled time.",
      "Yozilish sayt formasi, telefon yoki Telegram/WhatsApp orqali amalga oshiriladi. So'rov yuborilgach, administratorimiz sana, vaqt va filialni tasdiqlash uchun siz bilan bog'lanadi. Iltimos, belgilangan vaqtdan 10–15 daqiqa oldin keling."
    ),
  },
  {
    heading: r("3. Отмена и перенос записи", "3. Cancellation and rescheduling", "3. Yozilishni bekor qilish va ko'chirish"),
    body: r(
      "Если вы не можете прийти в назначенное время, пожалуйста, предупредите нас не позднее чем за 3 часа — это позволит предложить освободившееся время другому гостю. Регулярные неявки без предупреждения могут повлиять на возможность записи в будущем.",
      "If you are unable to attend at the scheduled time, please let us know at least 3 hours in advance — this allows us to offer the slot to another guest. Repeated no-shows without notice may affect your ability to book in the future.",
      "Agar siz belgilangan vaqtda kela olmasangiz, iltimos, bizga kamida 3 soat oldin xabar bering — bu bo'shagan vaqtni boshqa mehmonga taklif qilish imkonini beradi. Ogohlantirishsiz doimiy kelmaslik kelajakda yozilish imkoniyatingizga ta'sir qilishi mumkin."
    ),
  },
  {
    heading: r("4. Оплата", "4. Payment", "4. To'lov"),
    body: r(
      "Оплата процедур и пакетов производится в филиале наличными или картой. Актуальные цены указаны на странице «Пакеты» и «Услуги» и могут изменяться — стоимость записи уточняется администратором на момент подтверждения.",
      "Payment for treatments and packages is made at the branch by cash or card. Current prices are listed on the Packages and Services pages and may change — the exact price is confirmed by the administrator at the time of booking confirmation.",
      "Protsedura va paketlar uchun to'lov filialda naqd pul yoki karta orqali amalga oshiriladi. Joriy narxlar \"Paketlar\" va \"Xizmatlar\" sahifalarida ko'rsatilgan va o'zgarishi mumkin — aniq narx administrator tomonidan yozilishni tasdiqlash vaqtida aniqlanadi."
    ),
  },
  {
    heading: r("5. Противопоказания", "5. Health considerations", "5. Salomatlik holatlari"),
    body: r(
      "Перед процедурой сообщите администратору о беременности, хронических заболеваниях, аллергии или недавних операциях — это поможет подобрать подходящий уход. Silver Rain Health Center является спа-центром и не оказывает медицинских услуг.",
      "Before your treatment, please inform the administrator of any pregnancy, chronic conditions, allergies or recent surgeries — this helps us tailor the treatment appropriately. Silver Rain Health Center is a spa center and does not provide medical services.",
      "Protseduradan oldin administratorga homiladorlik, surunkali kasalliklar, allergiya yoki yaqinda o'tkazilgan operatsiyalar haqida xabar bering — bu mos parvarishni tanlashga yordam beradi. Silver Rain Health Center spa-markaz bo'lib, tibbiy xizmatlar ko'rsatmaydi."
    ),
  },
  {
    heading: r("6. Использование сайта", "6. Use of the website", "6. Saytdan foydalanish"),
    body: r(
      "Все материалы сайта — тексты, изображения, логотип — принадлежат Silver Rain Health Center. Копирование и использование материалов сайта без письменного согласия не допускается.",
      "All materials on the site — text, images, logo — belong to Silver Rain Health Center. Copying or using site materials without written permission is not permitted.",
      "Saytdagi barcha materiallar — matnlar, tasvirlar, logotip — Silver Rain Health Center'ga tegishli. Sayt materiallarini yozma ruxsatsiz nusxalash va foydalanish taqiqlanadi."
    ),
  },
  {
    heading: r("7. Изменения условий", "7. Changes to these terms", "7. Shartlarga oid o'zgarishlar"),
    body: r(
      "Мы можем время от времени обновлять данные условия. Актуальная версия всегда доступна на этой странице с указанием даты последнего обновления.",
      "We may update these terms from time to time. The current version is always available on this page, with the date of the last update indicated.",
      "Biz ushbu shartlarni vaqti-vaqti bilan yangilashimiz mumkin. Joriy versiya har doim ushbu sahifada, oxirgi yangilanish sanasi bilan mavjud."
    ),
  },
  {
    heading: r("8. Контакты", "8. Contact us", "8. Kontaktlar"),
    body: r(
      "По всем вопросам обращайтесь: info@silverrain.asia, +998 55 518 00 77.",
      "For any questions, please contact: info@silverrain.asia, +998 55 518 00 77.",
      "Barcha savollar bo'yicha murojaat qiling: info@silverrain.asia, +998 55 518 00 77."
    ),
  },
];

export default function TermsPage() {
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
