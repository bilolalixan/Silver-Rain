import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES, BLOG_POSTS } from "@/lib/data";
import { getServices } from "@/lib/catalog";
import ServiceDetailContent from "./ServiceDetailContent";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { serviceSlug, serviceKey } from "@/lib/slugMap";

export const revalidate = 30;

type Props = { params: Promise<{ slug: string }> };

const AYOL = "Silver Rain Ayol";

const num = (n: number) => new Intl.NumberFormat("ru-RU").format(n).replace(/\u00a0/g, " ");

// Unique title per service: the price separates same-named services, and
// women-only Ayol services say so (they share names with the main menu).
const TITLE: Record<UrlLocale, (name: string, price: number, ayol: boolean) => string> = {
  ru: (n, p, ayol) => ayol ? `${n} для женщин — ${num(p)} сум | Silver Rain Ayol` : `${n} в Ташкенте — от ${num(p)} сум | Silver Rain`,
  uz: (n, p, ayol) => ayol ? `${n} ayollar uchun — ${num(p)} so'm | Silver Rain Ayol` : `${n} Toshkentda — ${num(p)} so'mdan | Silver Rain`,
  en: (n, p, ayol) => ayol ? `${n} for women — ${num(p)} UZS | Silver Rain Ayol` : `${n} in Tashkent — from ${num(p)} UZS | Silver Rain`,
};

const TAIL: Record<UrlLocale, (price: number, duration: string, ayol: boolean) => string> = {
  ru: (p, d, ayol) => `Цена от ${num(p)} сум${d ? `, ${d}` : ""}. ${ayol ? "Женский СПА Silver Rain Ayol, ул. Буюк Ипак Йули, 294" : "Silver Rain, Ташкент, пр. Амира Темура"}. Ежедневно 11:00–23:00, запись онлайн.`,
  uz: (p, d, ayol) => `Narxi ${num(p)} so'mdan${d ? `, ${d}` : ""}. ${ayol ? "Silver Rain Ayol ayollar SPA'si, Buyuk Ipak Yo'li ko'ch., 294" : "Silver Rain, Toshkent, Amir Temur ko'chasi"}. Har kuni 11:00–23:00, onlayn yozilish.`,
  en: (p, d, ayol) => `From ${num(p)} UZS${d ? `, ${d}` : ""}. ${ayol ? "Silver Rain Ayol women-only spa, Buyuk Ipak Yuli St. 294" : "Silver Rain, Amir Temur Ave., Tashkent"}. Open daily 11:00–23:00, book online.`,
};

export async function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: serviceSlug(s.slug) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = (await getServices()).find((s) => s.slug === serviceKey(slug));
  if (!service) return {};
  const locale = await getLocale();
  const { canonical, languages } = buildAlternates(`/services/${slug}`, locale);
  const ayol = service.branch === AYOL;
  const name = service.title[locale] || service.title.ru;
  const lead = (service.description[locale] || service.description.ru).trim().replace(/([^.!?])$/, "$1.");
  const duration = (service.duration[locale] || service.duration.ru || "").toLowerCase();
  const title = TITLE[locale](name, service.price, ayol);
  const description = `${lead} ${TAIL[locale](service.price, duration, ayol)}`;
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, url: canonical, images: [{ url: service.image }] },
    alternates: { canonical, languages },
  };
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const services = await getServices();
  const service = services.find((s) => s.slug === serviceKey(slug));
  if (!service) notFound();

  const related = services
    .filter((s) => s.slug !== service.slug && (s.branch || "") === (service.branch || ""))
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
