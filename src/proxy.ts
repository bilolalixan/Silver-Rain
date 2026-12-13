import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { URL_LOCALES } from "@/lib/locale";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/adminSession";
import { refreshTokens, secondsLeft } from "@/lib/os/token";

// Same names as in src/lib/os/session.ts (kept here so the proxy imports no server code).
const OS_ACCESS = "os_at";
const OS_REFRESH = "os_rt";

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

// Silver Rain OS lives under /app. Only these requests touch staff cookies,
// so the public site's requests take the same path as before.
async function osProxy(req: NextRequest, pathname: string) {
  const noindex = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  };
  if (pathname === "/app/login") return noindex(NextResponse.next());

  const access = req.cookies.get(OS_ACCESS)?.value;
  const refresh = req.cookies.get(OS_REFRESH)?.value;
  if (secondsLeft(access) > 30) return noindex(NextResponse.next());

  // Access token missing or about to expire: try the refresh token once.
  const tokens = refresh ? await refreshTokens(refresh) : null;
  if (!tokens) {
    const res = NextResponse.redirect(new URL("/app/login", req.url));
    res.cookies.delete(OS_ACCESS);
    res.cookies.delete(OS_REFRESH);
    return noindex(res);
  }
  // Pass the new token to this request's server code, and save it in the browser.
  req.cookies.set(OS_ACCESS, tokens.access_token);
  req.cookies.set(OS_REFRESH, tokens.refresh_token);
  const res = NextResponse.next({ request: { headers: req.headers } });
  const base = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/" };
  res.cookies.set(OS_ACCESS, tokens.access_token, { ...base, maxAge: tokens.expires_in });
  res.cookies.set(OS_REFRESH, tokens.refresh_token, { ...base, maxAge: 60 * 60 * 24 * 30 });
  return noindex(res);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/app" || pathname.startsWith("/app/")) {
    return osProxy(req, pathname);
  }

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
