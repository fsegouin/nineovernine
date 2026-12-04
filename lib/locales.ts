export type Locale = "en" | "fr";

export const defaultLocale: Locale = "en";
export const supportedLocales: Locale[] = ["en", "fr"];
export const openGraphLocales: Record<Locale, string> = { en: "en_US", fr: "fr_FR" };

export function isValidLocale(value: string): value is Locale {
  return supportedLocales.includes(value as Locale);
}
