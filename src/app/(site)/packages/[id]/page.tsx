import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PACKAGES } from "@/lib/data";
import { getPackages } from "@/lib/catalog";
import { formatPrice } from "@/lib/utils";
import PackageDetailContent from "./PackageDetailContent";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

export const revalidate = 30;

type Props = { params: Promise<{ id: string }> };

const TITLE_SUFFIX: Record<UrlLocale, string> = {
  ru: "спа-пакет Silver Rain",
  uz: "Silver Rain spa-paketi",
  en: "Silver Rain spa package",
};

const DESCRIPTION: Record<UrlLocale, (name: string, subtitle: string, count: number, price: string) => string> = {
  ru: (name, subtitle, count, price) => `${name} — ${subtitle}. В пакет входит ${count} процедур. Стоимость от ${price}. Silver Rain Health Center, Ташкент.`,
  uz: (name, subtitle, count, price) => `${name} — ${subtitle}. Paketga ${count} protsedura kiradi. Narxi ${price}dan boshlanadi. Silver Rain Health Center, Toshkent.`,
  en: (name, subtitle, count, price) => `${name} — ${subtitle}. The package includes ${count} treatments. Starting from ${price}. Silver Rain Health Center, Tashkent.`,
};

export async function generateStaticParams() {
  return PACKAGES.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pkg = (await getPackages()).find((p) => p.id === id);
  if (!pkg) return {};

  const locale = await getLocale();
  const description = DESCRIPTION[locale](pkg.name, pkg.subtitle, pkg.services.length, formatPrice(pkg.price));
  const { canonical, languages } = buildAlternates(`/packages/${pkg.id}`, locale);

  return {
    title: { absolute: `${pkg.name} — ${TITLE_SUFFIX[locale]}` },
    description,
    openGraph: {
      title: `${pkg.name} — Silver Rain Health Center`,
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
  const pkg = packages.find((p) => p.id === id);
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
      url: `https://silverrain.asia/packages/${pkg.id}`,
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
