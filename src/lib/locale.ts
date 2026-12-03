import type { LangCode } from "./i18n";

export const URL_LOCALES = ["uz", "en"] as const;
export type UrlLocale = "ru" | (typeof URL_LOCALES)[number];

/** Client-side (safe during SSR too): parse locale straight from a pathname. */
export function detectLocaleFromPath(pathname: string): LangCode {
  for (const locale of URL_LOCALES) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) return locale;
  }
  return "ru";
}

/** Strip a leading /uz or /en segment, returning the bare (ru) path. */
export function stripLocale(pathname: string): string {
  for (const locale of URL_LOCALES) {
    if (pathname === `/${locale}`) return "/";
    if (pathname.startsWith(`/${locale}/`)) return pathname.slice(locale.length + 1);
  }
  return pathname;
}

/** Build the equivalent path under a different locale prefix. */
export function localizePath(pathname: string, target: UrlLocale): string {
  const bare = stripLocale(pathname);
  if (target === "ru") return bare;
  return bare === "/" ? `/${target}` : `/${target}${bare}`;
}
