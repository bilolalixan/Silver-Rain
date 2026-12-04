import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/data";
import { getServices, getPackages } from "@/lib/catalog";
import { buildAlternates } from "@/lib/seo";

const BASE_URL = "https://silverrain.asia";
// Bump this date only when site-wide structure/content actually changes —
// using a fresh timestamp on every build makes lastmod meaningless to Google.
const SITE_LAST_UPDATED = new Date("2026-07-17");

// The `languages` map is the same regardless of which locale is passed in —
// only `canonical` (unused here) differs — so "ru" is just an arbitrary pivot.
const alt = (path: string) => buildAlternates(path, "ru").languages;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [SERVICES, PACKAGES] = await Promise.all([getServices(), getPackages()]);
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: SITE_LAST_UPDATED, changeFrequency: "weekly", priority: 1, alternates: { languages: alt("/") } },
    { url: `${BASE_URL}/services`, lastModified: SITE_LAST_UPDATED, changeFrequency: "weekly", priority: 0.9, alternates: { languages: alt("/services") } },
    { url: `${BASE_URL}/packages`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8, alternates: { languages: alt("/packages") } },
    { url: `${BASE_URL}/booking`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.9, alternates: { languages: alt("/booking") } },
    { url: `${BASE_URL}/blog`, lastModified: SITE_LAST_UPDATED, changeFrequency: "weekly", priority: 0.7, alternates: { languages: alt("/blog") } },
    { url: `${BASE_URL}/faq`, lastModified: new Date("2026-12-04"), changeFrequency: "monthly", priority: 0.8, alternates: { languages: alt("/faq") } },
    { url: `${BASE_URL}/about`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.6, alternates: { languages: alt("/about") } },
    { url: `${BASE_URL}/contact`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.6, alternates: { languages: alt("/contact") } },
    { url: `${BASE_URL}/privacy`, lastModified: SITE_LAST_UPDATED, changeFrequency: "yearly", priority: 0.3, alternates: { languages: alt("/privacy") } },
    { url: `${BASE_URL}/terms`, lastModified: SITE_LAST_UPDATED, changeFrequency: "yearly", priority: 0.3, alternates: { languages: alt("/terms") } },
    // Geo campaign pages: Russian-only, no locale variants.
    { url: `${BASE_URL}/for-kazakhstan`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/for-kyrgyzstan`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/for-azerbaijan`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/for-turkmenistan`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/for-tajikistan`, lastModified: SITE_LAST_UPDATED, changeFrequency: "monthly", priority: 0.8 },
  ];

  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${BASE_URL}/services/${s.slug}`,
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: "monthly",
    priority: 0.7,
    alternates: { languages: alt(`/services/${s.slug}`) },
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${BASE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.date),
    changeFrequency: "monthly",
    priority: 0.6,
    alternates: { languages: alt(`/blog/${p.slug}`) },
  }));

  const packageRoutes: MetadataRoute.Sitemap = PACKAGES.map((p) => ({
    url: `${BASE_URL}/packages/${p.id}`,
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: "monthly",
    priority: 0.7,
    alternates: { languages: alt(`/packages/${p.id}`) },
  }));

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes, ...packageRoutes];
}
