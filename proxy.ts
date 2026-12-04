import { NextRequest, NextResponse } from "next/server";
import { supportedLocales, defaultLocale, isValidLocale } from "./lib/locales";
import type { Locale } from "./lib/locales";

const STATIC_FILE_RE = /\.\w+$/;

function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;
  const preferred = acceptLanguage
    .split(",")
    .map((part) => {
      // RFC 9110 allows whitespace around ";" before the weight: "fr; q=0.8"
      const [range, ...params] = part.split(";").map((s) => s.trim());
      const weight = params.find((p) => p.toLowerCase().startsWith("q="));
      const q = weight === undefined ? 1 : Number(weight.slice(2));
      return { lang: range.split("-")[0].toLowerCase(), q: Number.isNaN(q) ? 0 : q };
    })
    // q=0 means "not acceptable"
    .filter(({ q }) => q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { lang } of preferred) {
    if (isValidLocale(lang)) return lang;
  }
  return defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip internal Next.js paths, static files, API routes, and the /9 easter egg
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/9" ||
    STATIC_FILE_RE.test(pathname)
  ) {
    return;
  }

  // Check if pathname already has a supported locale
  const hasLocale = supportedLocales.some(
    (l) => pathname.startsWith(`/${l}/`) || pathname === `/${l}`
  );
  if (hasLocale) return;

  // Determine preferred locale
  const preferred =
    request.cookies.get("NEXT_LOCALE")?.value ||
    negotiateLocale(request.headers.get("accept-language"));
  // An invalid cookie falls back to the default rather than being negotiated
  const locale = isValidLocale(preferred) ? preferred : defaultLocale;

  // Redirect to locale-prefixed URL
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|fonts|9$|projects/.*\\..+|.*\\..*).*)"],
};
