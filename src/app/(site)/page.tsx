import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import HomeContent from "./HomeContent";
import { supabase } from "@/lib/supabase";
import { getBlogPosts } from "@/lib/blogPosts";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { TX, tr } from "@/lib/translations";

export const revalidate = 30;

const COPY: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Silver Rain Health Center — Премиальный спа-центр в Ташкенте",
    description: "Лазерная эпиляция, мезотерапия, криотерапия, IV-терапия, массаж. Премиальный спа-центр в Ташкенте.",
  },
  uz: {
    title: "Silver Rain Health Center — Toshkentda premium spa-markaz",
    description: "Lazer epilyatsiyasi, mezoterapiya, kriyoterapiya, IV-terapiya, massaj. Toshkentda premium spa-markaz.",
  },
  en: {
    title: "Silver Rain Health Center — Premium Spa in Tashkent",
    description: "Laser hair removal, mesotherapy, cryotherapy, IV therapy, massage. A premium spa center in Tashkent.",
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

const FAQ_ITEMS = [
  { qKey: "faq1_q", aKey: "faq1_a", txQ: TX.faq1q, txA: TX.faq1a },
  { qKey: "faq2_q", aKey: "faq2_a", txQ: TX.faq2q, txA: TX.faq2a },
  { qKey: "faq3_q", aKey: "faq3_a", txQ: TX.faq3q, txA: TX.faq3a },
  { qKey: "faq4_q", aKey: "faq4_a", txQ: TX.faq4q, txA: TX.faq4a },
  { qKey: "faq5_q", aKey: "faq5_a", txQ: TX.faq5q, txA: TX.faq5a },
] as const;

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
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: content[item.qKey]?.[locale] || content[item.qKey]?.ru || tr(item.txQ, locale),
      acceptedAnswer: {
        "@type": "Answer",
        text: content[item.aKey]?.[locale] || content[item.aKey]?.ru || tr(item.txA, locale),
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
