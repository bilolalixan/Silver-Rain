import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PACKAGES } from "@/lib/data";
import { getPackages } from "@/lib/catalog";
import PackageDetailContent from "./PackageDetailContent";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";
import { packageSlug, packageKey } from "@/lib/slugMap";

export const revalidate = 30;

type Props = { params: Promise<{ id: string }> };

const num = (n: number) => new Intl.NumberFormat("ru-RU").format(n).replace(/\u00a0/g, " ");

const TITLE: Record<UrlLocale, (name: string, price: number, branch: string) => string> = {
  ru: (n, p, b) => `${n} — от ${num(p)} сум | ${b}, Ташкент`,
  uz: (n, p, b) => `${n} — ${num(p)} so'mdan | ${b}, Toshkent`,
  en: (n, p, b) => `${n} — from ${num(p)} UZS | ${b}, Tashkent`,
};

const DESCRIPTION: Record<UrlLocale, (name: string, subtitle: string, count: number, price: number, duration: string, branch: string) => string> = {
  ru: (n, sub, c, p, d, b) => `${n}${sub ? ` — ${sub}` : ""}. ${c} процедур${d ? `, ${d}` : ""}, цена от ${num(p)} сум. Филиал ${b}, Ташкент. Запись онлайн, ежедневно 11:00–23:00.`,
  uz: (n, sub, c, p, d, b) => `${n}${sub ? ` — ${sub}` : ""}. ${c} ta protsedura${d ? `, ${d}` : ""}, narxi ${num(p)} so'mdan. ${b} filiali, Toshkent. Onlayn yozilish, har kuni 11:00–23:00.`,
  en: (n, sub, c, p, d, b) => `${n}${sub ? ` — ${sub}` : ""}. ${c} treatments${d ? `, ${d}` : ""}, from ${num(p)} UZS. ${b} branch, Tashkent. Book online, open daily 11:00–23:00.`,
};

export async function generateStaticParams() {
  return PACKAGES.map((p) => ({ id: packageSlug(p.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pkg = (await getPackages()).find((p) => p.id === packageKey(id));
  if (!pkg) return {};

  const locale = await getLocale();
  const duration = (pkg.duration[locale] || pkg.duration.ru || "").toLowerCase();
  const title = TITLE[locale](pkg.name, pkg.price, pkg.branch);
  const description = DESCRIPTION[locale](pkg.name, pkg.subtitle, pkg.services.length, pkg.price, duration, pkg.branch);
  const { canonical, languages } = buildAlternates(`/packages/${packageSlug(pkg.id)}`, locale);

  return {
    title: { absolute: title },
    description,
    openGraph: {
      title,
      description,
      url: canonical,
      images: [{ url: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=1200&q=80", width: 1200, height: 630, alt: pkg.name }],
    },
    alternates: { canonical, languages },
  };
}

export default async function PackageDetailPage({ params }: Props) {
  const { id } = await params;
  const packages = await getPackages();
  const pkg = packages.find((p) => p.id === packageKey(id));
  if (!pkg) notFound();

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: pkg.name,
    description: pkg.subtitle,
    offers: {
      "@type": "Offer",
      price: pkg.price,
      priceCurrency: "UZS",
      availability: "https://schema.org/InStock",
      url: `https://silverrain.asia/packages/${packageSlug(pkg.id)}`,
    },
    brand: { "@type": "Organization", name: "Silver Rain Health Center" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <PackageDetailContent pkg={pkg} others={packages.filter((p) => p.id !== pkg.id)} />
    </>
  );
}
