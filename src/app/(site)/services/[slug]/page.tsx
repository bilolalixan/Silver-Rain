import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES, BLOG_POSTS } from "@/lib/data";
import { getServices } from "@/lib/catalog";
import ServiceDetailContent from "./ServiceDetailContent";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

export const revalidate = 30;

type Props = { params: Promise<{ slug: string }> };

const TITLE_SUFFIX: Record<UrlLocale, (title: string) => string> = {
  ru: (title) => `${title} в Ташкенте — Silver Rain Health Center`,
  uz: (title) => `${title} — Toshkentda, Silver Rain Health Center`,
  en: (title) => `${title} in Tashkent — Silver Rain Health Center`,
};

export async function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = (await getServices()).find((s) => s.slug === slug);
  if (!service) return {};
  const locale = await getLocale();
  const { canonical, languages } = buildAlternates(`/services/${slug}`, locale);
  return {
    title: { absolute: TITLE_SUFFIX[locale](service.title[locale] || service.title.ru) },
    description: service.description[locale] || service.description.ru,
    openGraph: { images: [{ url: service.image }] },
    alternates: { canonical, languages },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const related = services
    .filter((s) => s.slug !== slug && (s.branch || "") === (service.branch || ""))
    .slice(0, 3);

  const blogPosts = BLOG_POSTS.filter((p) => p.category.ru === service.category.ru).slice(0, 3).length > 0
    ? BLOG_POSTS.filter((p) => p.category.ru === service.category.ru).slice(0, 3)
    : BLOG_POSTS.slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title.ru,
    description: service.longDescription.ru || service.description.ru,
    provider: {
      "@type": "DaySpa",
      name: "Silver Rain Health Center",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ташкент",
        addressCountry: "UZ",
        streetAddress: "ул. Амира Темура, 107Б",
      },
    },
    offers: { "@type": "Offer", price: service.price, priceCurrency: "UZS" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ServiceDetailContent service={service} related={related} blogPosts={blogPosts} />
    </>
  );
}
