import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "О нас — Silver Rain Health Center, Ташкент",
    description: "Silver Rain — премиальный спа-центр с тремя филиалами в Ташкенте. Опытная команда специалистов, современное оборудование и атмосфера настоящего отдыха с 2018 года.",
    ogTitle: "О нас — Silver Rain Health Center",
    ogDescription: "Три филиала в Ташкенте, профессиональная команда и премиальный уход. Узнайте больше о Silver Rain.",
  },
  uz: {
    title: "Biz haqimizda — Silver Rain Health Center, Toshkent",
    description: "Silver Rain — Toshkentda uchta filiali bo'lgan premium spa-markaz. 2018 yildan beri tajribali mutaxassislar jamoasi, zamonaviy uskunalar va haqiqiy dam olish muhiti.",
    ogTitle: "Biz haqimizda — Silver Rain Health Center",
    ogDescription: "Toshkentda uchta filial, professional jamoa va premium parvarish. Silver Rain haqida ko'proq bilib oling.",
  },
  en: {
    title: "About Us — Silver Rain Health Center, Tashkent",
    description: "Silver Rain is a premium spa center with three branches in Tashkent. An experienced team, modern equipment, and a true relaxation atmosphere since 2018.",
    ogTitle: "About Us — Silver Rain Health Center",
    ogDescription: "Three branches in Tashkent, a professional team, and premium care. Learn more about Silver Rain.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/about", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "Silver Rain о нас", "спа центр Ташкент история", "команда Silver Rain",
      "филиалы Silver Rain", "премиальный спа Узбекистан",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=85", width: 1200, height: 630, alt: "Silver Rain Health Center интерьер" }],
    },
    alternates: { canonical, languages },
  };
}

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
