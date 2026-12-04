import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import HomeContent from "./HomeContent";
import { supabase } from "@/lib/supabase";
import { getBlogPosts } from "@/lib/blogPosts";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { FAQ, ft } from "@/lib/faq";

export const revalidate = 30;

const COPY: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Silver Rain Health Center — Массаж и СПА в Ташкенте",
    description: "Массаж и СПА в Ташкенте: балийский, тайский, классический массаж, пилинги и СПА-ритуалы. 3 филиала, каждый день 11:00–23:00. Онлайн-запись.",
  },
  uz: {
    title: "Silver Rain Health Center — Toshkentda massaj va SPA",
    description: "Toshkentda massaj va SPA: Bali, Tay, klassik massaj, pilinglar va SPA rituallari. 3 ta filial, har kuni 11:00–23:00. Onlayn yozilish.",
  },
  en: {
    title: "Silver Rain Health Center — Massage & Spa in Tashkent",
    description: "Massage and spa in Tashkent: Balinese, Thai and classic massage, body peels and spa rituals. 3 locations, open daily 11:00–23:00. Book online.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { canonical, languages } = buildAlternates("/", locale);
  return {
    title: { absolute: COPY[locale].title },
    description: COPY[locale].description,
    alternates: { canonical, languages },
  };
}


const getHomeData = unstable_cache(
  async () => {
    const [{ data }, { data: slides }] = await Promise.all([
      supabase.from("site_content").select("key,value_ru,value_uz,value_en"),
      supabase.from("hero_slides").select("*").eq("active", true).order("order_index"),
    ]);
    return { data, slides };
  },
  ["home-content"],
  { revalidate: 30 }
);

export default async function HomePage() {
  const locale = await getLocale();
  const [{ data, slides }, posts] = await Promise.all([
    getHomeData(),
    getBlogPosts(),
  ]);

  const content: Record<string, { ru: string; uz: string; en: string }> = {};
  for (const row of data ?? []) {
    content[row.key] = { ru: row.value_ru ?? "", uz: row.value_uz ?? "", en: row.value_en ?? "" };
  }

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item, i) => ({
      "@type": "Question",
      name: content[`faq${i + 1}_q`]?.[locale] || ft(item.q, locale),
      acceptedAnswer: {
        "@type": "Answer",
        text: content[`faq${i + 1}_a`]?.[locale] || ft(item.a, locale),
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <HomeContent content={content} slides={slides ?? []} posts={posts} />
    </>
  );
}
