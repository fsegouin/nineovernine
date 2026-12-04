import { getContent } from "./content";
import { defaultLocale } from "./locales";
import type { Locale } from "./locales";

export interface GalleryItem {
  type: "image" | "video";
  src?: string;
  blurDataURL?: string;
  mp4?: string;
  webm?: string;
  poster?: string;
  layout: "full" | "half";
  /** Text alternative; the localised "{title}, detail {n}" template stands in when absent */
  alt?: string;
  position?: "left" | "center" | "right";
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  year: string;
  description: string;
  aspectClass: string;
  bgClass: string;
  heroImage?: string;
  heroBlur?: string;
  /** Text alternative for the hero image or video; the title stands in when absent */
  heroAlt?: string;
  heroVideo?: { mp4: string; webm: string; poster?: string };
  cardVideo?: { mp4: string; webm: string; poster?: string };
  gallery?: GalleryItem[];
  role?: string;
  agency?: string;
  client?: string;
  credit?: string;
  clientUrl?: string;
}

/** What a project card renders. Server pages pass this to client components, so the
 * rest of a project (gallery, blur data) stays out of that page's payload. */
export type ProjectCardData = Pick<
  Project,
  "slug" | "title" | "category" | "aspectClass" | "bgClass" | "heroImage" | "heroBlur" | "heroVideo" | "cardVideo"
>;

export function toProjectCardData(project: Project): ProjectCardData {
  const { slug, title, category, aspectClass, bgClass, heroImage, heroBlur, heroVideo, cardVideo } = project;
  return { slug, title, category, aspectClass, bgClass, heroImage, heroBlur, heroVideo, cardVideo };
}

export function getProjects(locale: Locale = defaultLocale): Project[] {
  return getContent(locale).projects as Project[];
}

export function getProject(slug: string, locale: Locale = defaultLocale) {
  return getProjects(locale).find((p) => p.slug === slug);
}

export function getNextProject(slug: string, locale: Locale = defaultLocale) {
  const all = getProjects(locale);
  const index = all.findIndex((p) => p.slug === slug);
  return all[(index + 1) % all.length];
}

// Default English projects for generateStaticParams and OG images
export const projects = getProjects(defaultLocale);
