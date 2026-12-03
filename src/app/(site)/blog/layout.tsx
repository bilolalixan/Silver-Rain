import type { Metadata } from "next";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const COPY: Record<UrlLocale, { title: string; description: string; ogTitle: string; ogDescription: string }> = {
  ru: {
    title: "Блог — статьи о здоровье, красоте и спа-процедурах",
    description: "Полезные статьи от специалистов Silver Rain: как выбрать массаж, чем отличаются ритуалы, польза криотерапии и многое другое. Читайте и будьте в курсе.",
    ogTitle: "Блог Silver Rain — статьи о здоровье и красоте",
    ogDescription: "Экспертные статьи о спа-процедурах, здоровье и уходе за собой от команды Silver Rain Health Center.",
  },
  uz: {
    title: "Blog — sog'liq, go'zallik va spa-protseduralar haqida maqolalar",
    description: "Silver Rain mutaxassislaridan foydali maqolalar: massajni qanday tanlash, rituallar farqi, kriyoterapiyaning foydasi va boshqalar. O'qing va xabardor bo'ling.",
    ogTitle: "Silver Rain blogi — sog'liq va go'zallik haqida maqolalar",
    ogDescription: "Silver Rain Health Center jamoasidan spa-protseduralar, sog'liq va o'z-o'ziga g'amxo'rlik haqida ekspert maqolalar.",
  },
  en: {
    title: "Blog — articles on health, beauty and spa treatments",
    description: "Useful articles from Silver Rain specialists: how to choose a massage, what makes rituals different, the benefits of cryotherapy and more. Read and stay informed.",
    ogTitle: "Silver Rain Blog — articles on health and beauty",
    ogDescription: "Expert articles on spa treatments, health and self-care from the Silver Rain Health Center team.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const c = COPY[locale];
  const { canonical, languages } = buildAlternates("/blog", locale);

  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: [
      "блог о массаже", "спа советы", "уход за кожей", "польза криотерапии",
      "статьи о здоровье Ташкент", "Silver Rain блог",
    ],
    openGraph: {
      title: c.ogTitle,
      description: c.ogDescription,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=1200&q=80", width: 1200, height: 630, alt: "Блог Silver Rain Health Center" }],
    },
    alternates: { canonical, languages },
  };
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
