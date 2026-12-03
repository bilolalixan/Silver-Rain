import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Наши услуги — массаж, уход за телом и лицом в Ташкенте",
    description: "14 процедур на выбор: балийский массаж, прессотерапия, ритуалы с камнями, швейцарский шоколад и другие. Профессиональный уход в Silver Rain Health Center, Ташкент.",
    ogTitle: "Наши услуги — Silver Rain Health Center",
    ogDescription: "Выберите процедуру, которая подходит именно вам. Массаж, ритуалы, аппаратные процедуры в Ташкенте.",
  },
  uz: {
    title: "Xizmatlarimiz — Toshkentda massaj, tana va yuz parvarishi",
    description: "Tanlash uchun 14 protsedura: Bali massaji, pressoterapiya, toshli rituallar, Shveytsariya shokoladi va boshqalar. Silver Rain Health Center'da professional parvarish, Toshkent.",
    ogTitle: "Xizmatlarimiz — Silver Rain Health Center",
    ogDescription: "Aynan sizga mos protsedurani tanlang. Toshkentda massaj, rituallar, apparat protseduralari.",
  },
  en: {
    title: "Our Services — massage, body and facial care in Tashkent",
    description: "14 treatments to choose from: Balinese massage, pressotherapy, stone rituals, Swiss chocolate and more. Professional care at Silver Rain Health Center, Tashkent.",
    ogTitle: "Our Services — Silver Rain Health Center",
    ogDescription: "Choose the treatment that's right for you. Massage, rituals, and equipment-based procedures in Tashkent.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/services", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "массаж Ташкент", "спа процедуры Ташкент", "балийский массаж", "прессотерапия",
      "ритуалы красоты", "уход за телом Ташкент", "Silver Rain услуги",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=1200&q=80", width: 1200, height: 630, alt: "Спа процедуры Silver Rain" }],
    },
    alternates: { canonical, languages },
  };
}

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
