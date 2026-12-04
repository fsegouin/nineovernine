import type { MetadataRoute } from "next";
import { supportedLocales } from "@/lib/locales";
import { projects } from "@/lib/projects";
import { siteUrl } from "@/lib/site";

// Every page exists once per locale, so each entry lists all of its
// translations as hreflang alternates.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "/about", ...projects.map((p) => `/projects/${p.slug}`)];

  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      supportedLocales.map((locale) => [locale, `${siteUrl}/${locale}${path}`])
    );
    return supportedLocales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
