/**
 * Public URL slugs.
 *
 * The database (and lib/data.ts) keep their original slugs and ids as
 * internal keys; only the address shown in the browser changes. Each entry
 * maps an internal key to its SEO-friendly public slug. Old URLs are 301
 * redirected to the new ones in next.config.ts, so existing links and
 * search results keep working.
 *
 * Keep this file free of "@/" imports: next.config.ts imports it.
 * A key with no entry is used as-is (e.g. a service added later in admin).
 */

export const SERVICE_SLUGS: Record<string, string> = {
  "bali-massage": "balinese-massage",
  "reflexing-massage": "foot-reflexology-massage",
  "foam-massage": "foam-peeling-hammam",
  "massage-course": "massage-course-10-sessions",
  "authentic-massage": "authentic-body-massage",
  "ayol-bali-massage": "ayol-balinese-massage",
  "ayol-24k-gold-facial": "ayol-24k-gold-facial-ritual",
  "ayol-care": "ayol-care-women-spa-program",
  "ayol-mama-and-me": "ayol-mama-and-me-spa-for-two",
};

export const PACKAGE_SLUGS: Record<string, string> = {
  "signature": "signature-spa-package",
  "prestige": "prestige-spa-package",
  "imperial": "imperial-spa-package",
  "calm-hour": "calm-hour-spa-package",
  "bali-traditional": "bali-traditional-spa-package",
  "pure-relaxation": "pure-relaxation-spa-package",
  "royal-couple": "royal-couple-retreat-spa-package",
  "ayol-care": "ayol-care-spa-package",
  "mama-and-me": "mama-and-me-spa-package",
  "ayol-silver-vip": "ayol-silver-vip-spa-package",
  "ayol-gold-vip": "ayol-gold-vip-spa-package",
  "ayol-platinum-vip": "ayol-platinum-vip-spa-package",
};

export const BLOG_SLUGS: Record<string, string> = {
  "massage-types": "balinese-vs-deep-tissue-massage",
  "aquathermal-zone-benefits": "aquathermal-zone-spa-benefits",
  "rituals-guide": "how-to-choose-spa-ritual",
  "medical-tourism-tashkent": "spa-tourism-tashkent",
  "pressotherapy-benefits": "pressotherapy-how-it-works",
  "mens-spa": "spa-for-men",
  "spa-as-gift": "spa-gift-certificate-ideas",
  "germaine-de-capuccini": "germaine-de-capuccini-cosmetics",
  "how-often-spa": "how-often-to-visit-spa",
};

const invert = (m: Record<string, string>) =>
  Object.fromEntries(Object.entries(m).map(([k, v]) => [v, k])) as Record<string, string>;

const SERVICE_KEYS = invert(SERVICE_SLUGS);
const PACKAGE_KEYS = invert(PACKAGE_SLUGS);
const BLOG_KEYS = invert(BLOG_SLUGS);

/** Internal key → public slug. */
export const serviceSlug = (key: string) => SERVICE_SLUGS[key] ?? key;
export const packageSlug = (id: string) => PACKAGE_SLUGS[id] ?? id;
export const blogSlug = (key: string) => BLOG_SLUGS[key] ?? key;

/** Public slug from the URL → internal key. */
export const serviceKey = (slug: string) => SERVICE_KEYS[slug] ?? slug;
export const packageKey = (slug: string) => PACKAGE_KEYS[slug] ?? slug;
export const blogKey = (slug: string) => BLOG_KEYS[slug] ?? slug;

/** Old → new pairs for 301 redirects (entries whose slug changed). */
export function slugRedirects(): { source: string; destination: string }[] {
  const out: { source: string; destination: string }[] = [];
  const add = (base: string, m: Record<string, string>) => {
    for (const [from, to] of Object.entries(m)) {
      if (from === to) continue;
      out.push({ source: `/${base}/${from}`, destination: `/${base}/${to}` });
      out.push({ source: `/:locale(uz|en)/${base}/${from}`, destination: `/:locale/${base}/${to}` });
    }
  };
  add("services", SERVICE_SLUGS);
  add("packages", PACKAGE_SLUGS);
  add("blog", BLOG_SLUGS);
  return out;
}
