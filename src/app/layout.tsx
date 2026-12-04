import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import "./globals.css";
import Analytics from "@/components/Analytics";
import { LanguageProvider } from "@/lib/LanguageContext";
import { ThemeProvider } from "@/lib/ThemeContext";
import { supabase } from "@/lib/supabase";
import { type UrlLocale } from "@/lib/locale";
import { getLocale } from "@/lib/getLocale";
import { buildAlternates } from "@/lib/seo";

const DEFAULT: Record<UrlLocale, { title: string; description: string }> = {
  ru: {
    title: "Silver Rain — СПА центр в Ташкенте | Массаж, Уход за телом",
    description: "Silver Rain — премиальный СПА центр в Ташкенте. Балийский, тайский и классический массаж, пилинги, СПА-ритуалы. 3 филиала, каждый день 11:00–23:00. Запись онлайн.",
  },
  uz: {
    title: "Silver Rain — Toshkentda SPA markazi | Massaj, Tana parvarishi",
    description: "Silver Rain — Toshkentdagi premium SPA markazi. Bali, Tay va klassik massaj, pilinglar, SPA rituallari. 3 filial, har kuni 11:00–23:00. Onlayn yozilish.",
  },
  en: {
    title: "Silver Rain — Spa Center in Tashkent | Massage, Body Care",
    description: "Silver Rain — a premium spa center in Tashkent. Balinese, Thai and classic massage, body peels, spa rituals. 3 branches, open daily 11:00–23:00. Book online.",
  },
};

const OG_LOCALE: Record<UrlLocale, string> = { ru: "ru_RU", uz: "uz_UZ", en: "en_US" };

const SHARED_DEFAULTS = {
  og_image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80",
  favicon: "/favicon-logo.svg",
  site_name: "Silver Rain Health Center",
};

const getSiteSettings = unstable_cache(
  async (locale: UrlLocale) => {
    const { data } = await supabase
      .from("site_content")
      .select("key,value_ru,value_uz,value_en")
      .in("key", ["meta_title", "meta_description", "og_image", "favicon_url", "site_name"]);
    const map: Record<string, string> = {};
    for (const row of data ?? []) {
      const value = locale === "uz" ? row.value_uz : locale === "en" ? row.value_en : row.value_ru;
      if (value) map[row.key] = value;
      else if (row.value_ru) map[row.key] = row.value_ru;
    }
    return map;
  },
  ["root-site-settings"],
  { revalidate: 30 }
);

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const s = await getSiteSettings(locale);
  const title = s.meta_title || DEFAULT[locale].title;
  const description = s.meta_description || DEFAULT[locale].description;
  const ogImage = s.og_image || SHARED_DEFAULTS.og_image;
  const siteName = s.site_name || SHARED_DEFAULTS.site_name;
  const favicon = s.favicon_url || SHARED_DEFAULTS.favicon;
  const { canonical, languages } = buildAlternates("/", locale);

  return {
    title: { default: title, template: `%s | ${siteName}` },
    description,
    keywords: ["СПА Ташкент", "спа центр Ташкент", "массаж Ташкент", "балийский массаж Ташкент", "Silver Rain спа", "тайский массаж Ташкент", "массаж для двоих Ташкент", "СПА сертификат Ташкент", "спа для женщин Ташкент", "SPA Tashkent"],
    icons: { icon: favicon, shortcut: favicon },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      url: canonical,
      siteName,
      title,
      description,
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
    robots: { index: true, follow: true },
    alternates: { canonical, languages },
    verification: {
      google: "JenWj9Lfk3rlMbimSwc-HuRg-9I4Ye0EagpdUqyFFeE",
    },
  };
}

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Silver Rain Health Center",
  url: "https://silverrain.asia",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: "https://silverrain.asia/services?q={search_term_string}" },
    "query-input": "required name=search_term_string",
  },
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "HealthAndBeautyBusiness",
  name: "Silver Rain Health Center",
  alternateName: "Silver Rain СПА Ташкент",
  url: "https://silverrain.asia",
  logo: "https://silverrain.asia/logo-colored.svg",
  image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80",
  description: "Премиальный СПА центр в Ташкенте. Балийский, тайский и классический массаж, пилинги и СПА-ритуалы. 3 филиала в Ташкенте, каждый день 11:00–23:00.",
  telephone: "+998555180077",
  address: {
    "@type": "PostalAddress",
    streetAddress: "ул. Амира Темура, 107Б (Yunusabad Residence)",
    addressLocality: "Ташкент",
    addressRegion: "Ташкент",
    addressCountry: "UZ",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 41.369545,
    longitude: 69.273415,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],
      opens: "11:00",
      closes: "23:00",
    },
  ],
  priceRange: "$$",
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    reviewCount: "500",
    bestRating: "5",
  },
  sameAs: [
    "https://t.me/silverrainuz",
    "https://www.instagram.com/silverrain.uz",
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <html lang={locale} className="h-full" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://wtcebvoezhfskdhfqewy.supabase.co" />
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://wtcebvoezhfskdhfqewy.supabase.co" />
        {/* No manual hero preload here: it fetched the raw Unsplash URL, not
            the Next.js-optimized one actually rendered, and applied to every
            page even though the hero only exists on the homepage. The
            fetchPriority="high" on HeroSlider's first Image now handles this
            correctly and only where the image is actually used. */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }} />
      </head>
      <body className="min-h-full flex flex-col bg-sr-bg text-sr-text">
        <LanguageProvider>
          <ThemeProvider>
            <Analytics />
            {children}
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
