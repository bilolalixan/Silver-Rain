import { headers } from "next/headers";
import type { UrlLocale } from "./locale";

/** Server-side only: read the locale resolved by proxy.ts from the request header. */
export async function getLocale(): Promise<UrlLocale> {
  const h = await headers();
  const locale = h.get("x-locale");
  return locale === "uz" || locale === "en" ? locale : "ru";
}
