import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Онлайн запись — забронируйте процедуру в Silver Rain",
    description: "Запишитесь на массаж, ритуал или спа-процедуру онлайн. Выберите удобное время, услугу и филиал Silver Rain Health Center в Ташкенте. Быстро и без звонков.",
    ogTitle: "Онлайн запись — Silver Rain Health Center",
    ogDescription: "Запишитесь на спа-процедуру онлайн. Выберите услугу, время и филиал — это займёт 2 минуты.",
  },
  uz: {
    title: "Onlayn yozilish — Silver Rain'da protsedura band qiling",
    description: "Massaj, ritual yoki spa-protsedura uchun onlayn yoziling. Toshkentdagi Silver Rain Health Center'ning qulay vaqtini, xizmatini va filialini tanlang. Tez va qo'ng'iroqsiz.",
    ogTitle: "Onlayn yozilish — Silver Rain Health Center",
    ogDescription: "Spa-protsedura uchun onlayn yoziling. Xizmat, vaqt va filialni tanlang — bu 2 daqiqa vaqt oladi.",
  },
  en: {
    title: "Book Online — schedule a treatment at Silver Rain",
    description: "Book a massage, ritual or spa treatment online. Choose a convenient time, service and branch of Silver Rain Health Center in Tashkent. Fast, no calls needed.",
    ogTitle: "Book Online — Silver Rain Health Center",
    ogDescription: "Book a spa treatment online. Choose the service, time and branch — it takes 2 minutes.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/booking", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "запись на массаж Ташкент", "онлайн запись спа", "забронировать процедуру",
      "Silver Rain онлайн запись", "запись к косметологу Ташкент",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=1200&q=80", width: 1200, height: 630, alt: "Запись на процедуру Silver Rain" }],
    },
    alternates: { canonical, languages },
  };
}

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
