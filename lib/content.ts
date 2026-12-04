// Server-only: a client import would put every locale's copy in the browser bundle.
// Client components take the slices they render as props.
import "server-only";
import en from "./content/en.json";
import fr from "./content/fr.json";
import { defaultLocale } from "./locales";
import type { Locale } from "./locales";

export type Content = typeof en;

const content: Record<Locale, Content> = { en, fr };

export function getContent(locale: Locale): Content {
  return content[locale] ?? content[defaultLocale];
}
