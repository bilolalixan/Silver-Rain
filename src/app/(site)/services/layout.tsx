import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Услуги и цены: массаж и СПА в Ташкенте | Silver Rain",
    description: "Более 30 процедур с ценами: балийский, тайский и классический массаж от 600 000 сум, пилинги тела, СПА-ритуалы для одного и для пары, женские программы Silver Rain Ayol. 3 филиала в Ташкенте.",
    ogTitle: "Наши услуги — Silver Rain Health Center",
    ogDescription: "Массаж, пилинги и СПА-ритуалы в Ташкенте: цены и описание каждой процедуры.",
  },
  uz: {
    title: "Xizmatlar va narxlar: Toshkentda massaj va SPA | Silver Rain",
    description: "30 dan ortiq protsedura narxlari bilan: bali, tay va klassik massaj 600 000 so'mdan, tana pilinglari, bir kishi va juftlik uchun SPA-rituallar, Silver Rain Ayol ayollar dasturlari. Toshkentda 3 ta filial.",
    ogTitle: "Xizmatlarimiz — Silver Rain Health Center",
    ogDescription: "Toshkentda massaj, piling va SPA-rituallar: har bir protsedura narxi va tavsifi.",
  },
  en: {
    title: "Services & prices: massage and spa in Tashkent | Silver Rain",
    description: "30+ treatments with prices: Balinese, Thai and classic massage from 600,000 UZS, body peels, spa rituals for one or for couples, and women-only programs at Silver Rain Ayol. 3 branches in Tashkent.",
    ogTitle: "Our Services — Silver Rain Health Center",
    ogDescription: "Massage, body peels and spa rituals in Tashkent: prices and details for every treatment.",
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
