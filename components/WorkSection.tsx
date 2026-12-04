"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "./FadeIn";
import { useProjectTransition } from "./ProjectTransition";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { useLocale } from "./LocaleProvider";
import { getContent } from "@/lib/content";
import { LoopingVideo } from "./LoopingVideo";
import { trackEvent } from "@/lib/analytics";

// Card image widths per span. Cards are full width under md, and the container stops
// growing at 1280px, which with lg:px-12 is a 1376px viewport.
const SIZES_SEVEN_COLS = "(min-width: 1376px) 737px, (min-width: 768px) 58vw, calc(100vw - 48px)";
const SIZES_FIVE_COLS = "(min-width: 1376px) 519px, (min-width: 768px) 42vw, calc(100vw - 48px)";
const SIZES_FULL = "(min-width: 1376px) 1280px, calc(100vw - 48px)";

// The grid repeats this pattern every five projects: 7/5, 5/7, then full width.
// Each entry's `sizes` must match its span.
const CARD_LAYOUT = [
  { span: "md:col-span-7", sizes: SIZES_SEVEN_COLS, delay: 0.1 },
  { span: "md:col-span-5", sizes: SIZES_FIVE_COLS, delay: 0.2 },
  { span: "md:col-span-5", sizes: SIZES_FIVE_COLS, delay: 0.1 },
  { span: "md:col-span-7", sizes: SIZES_SEVEN_COLS, delay: 0.2 },
  { span: "md:col-span-12", sizes: SIZES_FULL, delay: 0.1 },
];

export function WorkSection() {
  const locale = useLocale();
  const { overline, heading, subtitle } = getContent(locale).work;
  const projects = getProjects(locale);
  return (
    <section id="work" tabIndex={-1} className="px-6 py-24 outline-none lg:px-12 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <FadeIn>
          <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
            {overline}
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight md:text-5xl">
            {heading}
          </h2>
          {subtitle && (
            <p className="mt-3 font-sans text-sm text-muted">
              {subtitle}
            </p>
          )}
        </FadeIn>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-12">
          {projects.map((project, i) => {
            const { span, sizes, delay } = CARD_LAYOUT[i % CARD_LAYOUT.length];
            return (
              <FadeIn key={project.slug} className={span} delay={delay}>
                <ProjectCard project={project} sizes={sizes} />
              </FadeIn>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, sizes }: { project: Project; sizes: string }) {
  const locale = useLocale();
  const imageRef = useRef<HTMLDivElement>(null);
  const { navigateToProject, activeSlug } = useProjectTransition();
  const video = project.cardVideo ?? project.heroVideo;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    trackEvent("project_opened", { slug: project.slug, source: "work" });
    // Modified clicks (new tab, new window) keep the link's default behaviour
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (imageRef.current) {
      e.preventDefault();
      navigateToProject(project.slug, project.bgClass, imageRef.current);
    }
  };

  return (
    <Link href={`/${locale}/projects/${project.slug}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground" onClick={handleClick}>
      <div
        ref={imageRef}
        className={`relative ${project.aspectClass} ${project.bgClass} w-full overflow-hidden transition-transform duration-500 group-hover:scale-[1.02]`}
        style={activeSlug === project.slug ? { opacity: 0 } : undefined}
      >
        {video ? (
          <LoopingVideo
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
            poster={video.poster}
            webm={video.webm}
            mp4={video.mp4}
          />
        ) : project.heroImage ? (
          <Image
            src={project.heroImage}
            alt=""
            fill
            sizes={sizes}
            className="object-cover"
            {...(project.heroBlur ? { placeholder: "blur" as const, blurDataURL: project.heroBlur } : {})}
          />
        ) : null}
      </div>
      <div className="mt-4">
        <h3 className="font-display text-lg font-semibold tracking-tight">
          {project.title}
        </h3>
        <p className="mt-1 font-sans text-sm text-muted">{project.category}</p>
      </div>
    </Link>
  );
}
