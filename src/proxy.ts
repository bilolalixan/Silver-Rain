import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { URL_LOCALES } from "@/lib/locale";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";

function withLocale(req: NextRequest, locale: string, pathnameOverride?: string) {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-locale", locale);

  if (pathnameOverride) {
    const url = req.nextUrl.clone();
    url.pathname = pathnameOverride;
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
  }
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    if (!verifySessionToken(req.cookies.get(ADMIN_COOKIE)?.value)) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  for (const locale of URL_LOCALES) {
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) {
      const stripped = pathname.slice(locale.length + 1) || "/";
      return withLocale(req, locale, stripped);
    }
  }

  return withLocale(req, "ru");
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)"],
};
