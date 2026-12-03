import type { UrlLocale } from "./locale";

const SITE_URL = "https://silverrain.asia";

/**
 * Canonical + hreflang alternates for a page, given its bare (ru) path
 * (e.g. "/", "/about", "/services/bali-massage") and the locale currently
 * being rendered.
 */
export function buildAlternates(path: string, locale: UrlLocale) {
  const bare = path === "/" ? "" : path;
  const ruUrl = `${SITE_URL}${bare}`;
  const uzUrl = `${SITE_URL}/uz${bare}`;
  const enUrl = `${SITE_URL}/en${bare}`;

  const canonical = locale === "uz" ? uzUrl : locale === "en" ? enUrl : ruUrl;

  return {
    canonical,
    languages: {
      ru: ruUrl,
      uz: uzUrl,
      en: enUrl,
      "x-default": ruUrl,
    },
  };
}
