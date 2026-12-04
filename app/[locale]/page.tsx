import { HeroSection } from "@/components/HeroSection";
import { ServicesSection } from "@/components/ServicesSection";
import { WorkSection } from "@/components/WorkSection";
import { PhilosophySection } from "@/components/PhilosophySection";
import { ContactSection } from "@/components/ContactSection";
import { getContent } from "@/lib/content";
import { isValidLocale } from "@/lib/locales";
import { getProjects, toProjectCardData } from "@/lib/projects";
import { notFound } from "next/navigation";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) notFound();
  const content = getContent(locale);

  return (
    <>
      <HeroSection hero={content.hero} />
      <ServicesSection locale={locale} />
      <WorkSection work={content.work} projects={getProjects(locale).map(toProjectCardData)} />
      <PhilosophySection locale={locale} />
      <ContactSection locale={locale} />
    </>
  );
}
