import { Analytics } from "@vercel/analytics/next";
import { NotFoundContent } from "@/components/NotFoundContent";
import type { NotFoundCopy } from "@/components/NotFoundContent";
import { getContent } from "@/lib/content";
import { fontVariables } from "@/lib/fonts";
import { THEME_SCRIPT } from "@/lib/document";
import { supportedLocales } from "@/lib/locales";
import type { Locale } from "@/lib/locales";
import "./globals.css";

export { viewport } from "@/lib/document";

// The 404 has no locale param, so it carries every locale's 404 copy and picks one from the URL
const copy = Object.fromEntries(
  supportedLocales.map((locale) => {
    const { meta, notFound } = getContent(locale);
    return [locale, { ...notFound, siteTitle: meta.title }];
  }),
) as Record<Locale, NotFoundCopy>;

// The root layouts sit under app/[locale] and app/9, so there is no root
// not-found.js to compose a 404 from; Next renders this standalone document.
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontVariables} antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <NotFoundContent copy={copy} />
        <Analytics />
      </body>
    </html>
  );
}
