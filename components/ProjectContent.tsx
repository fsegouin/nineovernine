"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import type { Project, ProjectCardData, GalleryItem } from "@/lib/projects";
import { useProjectTransition } from "@/components/ProjectTransition";
import { useLocale } from "./LocaleProvider";
import type { Content } from "@/lib/content";
import { EASE } from "@/lib/motion";
import { LoopingVideo } from "./LoopingVideo";
import { PausableVideo } from "./PausableVideo";
import { trackEvent } from "@/lib/analytics";

// handleBack waits this long for the exit animation before navigating
const EXIT_DURATION_S = 0.3;

export function ProjectContent({
  project,
  nextProject,
  labels,
}: {
  project: Project;
  nextProject: ProjectCardData;
  labels: Content["projectDetail"];
}) {
  const locale = useLocale();
  const { backLabel, yearLabel, roleLabel, agencyLabel, clientLabel, overviewLabel, nextLabel, visitLabel, newTabLabel, galleryAlt } = labels;
  const videoLabels = { pauseLabel: labels.pauseVideoLabel, playLabel: labels.playVideoLabel };
  const nextRef = useRef<HTMLDivElement>(null);
  const nextVideo = nextProject.cardVideo ?? nextProject.heroVideo;
  const [exiting, setExiting] = useState(false);
  const { navigateToProject, navigateBack, activeSlug, snapshot, clearSnapshot } = useProjectTransition();
  // Whether this page was reached without the card transition is fixed at mount;
  // activeSlug clears mid-crossfade and must not flip it.
  const [directLand] = useState(() => !activeSlug);

  const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Modified clicks (new tab, new window) keep the link's default behaviour
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setExiting(true);
    setTimeout(() => {
      navigateBack();
    }, EXIT_DURATION_S * 1000);
  };

  const handleNext = (e: React.MouseEvent<HTMLAnchorElement>) => {
    trackEvent("project_opened", { slug: nextProject.slug, source: "next" });
    // Modified clicks (new tab, new window) keep the link's default behaviour
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (nextRef.current) {
      e.preventDefault();
      navigateToProject(
        nextProject.slug,
        nextProject.bgClass,
        nextRef.current
      );
    }
  };

  return (
    <motion.div
      animate={exiting ? { opacity: 0, y: -20 } : {}}
      transition={{ duration: EXIT_DURATION_S, ease: EASE }}
    >
      <div className="relative mx-auto max-w-7xl px-6 pt-6 lg:px-12 lg:pt-12">
        <motion.div
          initial={directLand ? { clipPath: "inset(0 0 100% 0)" } : false}
          animate={directLand ? { clipPath: "inset(0 0 0% 0)" } : undefined}
          transition={directLand ? { duration: 0.8, ease: EASE } : undefined}
        >
          {project.heroVideo ? (
            <PausableVideo
              label={project.heroAlt ?? project.title}
              {...videoLabels}
              className="aspect-video w-full object-cover"
              poster={project.heroVideo.poster}
              webm={project.heroVideo.webm}
              mp4={project.heroVideo.mp4}
            />
          ) : project.heroImage ? (
            <div className="relative aspect-video w-full">
              <Image
                src={project.heroImage}
                alt={project.heroAlt ?? project.title}
                fill
                preload
                sizes="100vw"
                className="object-cover"
                {...(project.heroBlur ? { placeholder: "blur" as const, blurDataURL: project.heroBlur } : {})}
              />
            </div>
          ) : (
            <div className={`${project.bgClass} aspect-video w-full`} />
          )}
        </motion.div>

        {/* Crossfade overlay: card snapshot fades out to reveal hero */}
        {snapshot && !directLand && (
          <motion.img
            src={snapshot}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
            onAnimationComplete={clearSnapshot}
          />
        )}
      </div>

      {/* Content: enters from below after overlay settles */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: directLand ? 0.5 : 0.4, ease: EASE }}
      >
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-12 lg:py-24">
          <Link
            href={`/${locale}/#work`}
            onClick={handleBack}
            className="inline-block font-sans text-sm text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">&larr;</span> {backLabel}
          </Link>

          <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
                {project.category}
              </p>
              <h1 className="mt-4 font-display text-5xl font-bold tracking-tight md:text-6xl">
                {project.title}
              </h1>
            </div>
            <div className="lg:col-span-5">
              <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
                {yearLabel}
              </p>
              <p className="mt-2 font-display text-lg font-semibold">
                {project.year}
              </p>
              {project.role && <MetaItem label={roleLabel} value={project.role} />}
              {project.agency && <MetaItem label={agencyLabel} value={project.agency} />}
              {project.client && <MetaItem label={clientLabel} value={project.client} />}
              <p className="mt-8 font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
                {overviewLabel}
              </p>
              <p className="mt-2 font-sans text-base leading-relaxed text-muted">
                {project.description}
              </p>
            </div>
          </div>

          {project.gallery && project.gallery.length > 0 ? (
            <Gallery items={project.gallery} title={project.title} altTemplate={galleryAlt} videoLabels={videoLabels} />
          ) : (
            <div className="mt-24 space-y-6">
              <div className="aspect-video w-full bg-muted/10" />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="aspect-square bg-muted/10" />
                <div className="aspect-square bg-muted/10" />
              </div>
            </div>
          )}

          {(project.credit || project.clientUrl) && (
            <div className="mt-24 max-w-xs">
              <div className="mb-4 h-8 w-8 border border-border" />
              <div className="space-y-2">
                {project.credit && (
                  <p className="font-sans text-xs leading-relaxed text-muted italic">
                    {project.credit}
                  </p>
                )}
                {project.clientUrl && (
                  <a
                    href={project.clientUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackEvent("client_link_clicked", { slug: project.slug })}
                    className="inline-block font-sans text-xs text-muted underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
                  >
                    {visitLabel} <span aria-hidden="true">&rsaquo;</span>
                    <span className="sr-only"> {newTabLabel}</span>
                  </a>
                )}
              </div>
            </div>
          )}

          <div className="mt-24 border-t border-border pt-12">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
              {nextLabel}
            </p>
            <Link
              href={`/${locale}/projects/${nextProject.slug}`}
              onClick={handleNext}
              className="group mt-8 block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
            >
              <div
                ref={nextRef}
                className={`relative ${nextProject.bgClass} aspect-video w-full overflow-hidden transition-transform duration-500 group-hover:scale-[1.01]`}
              >
                {nextVideo ? (
                  <LoopingVideo
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full object-cover"
                    poster={nextVideo.poster}
                    webm={nextVideo.webm}
                    mp4={nextVideo.mp4}
                  />
                ) : nextProject.heroImage ? (
                  <Image
                    src={nextProject.heroImage}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                    {...(nextProject.heroBlur ? { placeholder: "blur" as const, blurDataURL: nextProject.heroBlur } : {})}
                  />
                ) : null}
              </div>
              <div className="mt-4">
                <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
                  {nextProject.title}
                </h2>
                <p className="mt-1 font-sans text-sm text-muted">
                  {nextProject.category}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

type VideoLabels = { pauseLabel: string; playLabel: string };

function Gallery({
  items,
  title,
  altTemplate,
  videoLabels,
}: {
  items: GalleryItem[];
  title: string;
  altTemplate: string;
  videoLabels: VideoLabels;
}) {
  const altFor = (n: number) => altTemplate.replace("{title}", () => title).replace("{n}", String(n));
  const halfPairs: GalleryItem[][] = [];
  let halfBuffer: GalleryItem[] = [];

  for (const item of items) {
    if (item.layout === "full") {
      if (halfBuffer.length > 0) {
        halfPairs.push(halfBuffer);
        halfBuffer = [];
      }
    } else {
      halfBuffer.push(item);
      if (halfBuffer.length === 2) {
        halfPairs.push(halfBuffer);
        halfBuffer = [];
      }
    }
  }
  if (halfBuffer.length > 0) halfPairs.push(halfBuffer);

  // Interleave: maintain original order by index
  const rows: React.ReactNode[] = [];
  let fullIdx = 0;
  let halfIdx = 0;
  let detailNum = 0;

  for (const item of items) {
    if (item.layout === "full") {
      detailNum++;
      rows.push(
        <GalleryMedia
          key={`full-${fullIdx}`}
          item={item}
          alt={item.alt ?? altFor(detailNum)}
          square={false}
          sizes="100vw"
          videoLabels={videoLabels}
        />
      );
      fullIdx++;
    } else if (item === halfPairs[halfIdx]?.[0]) {
      const pair = halfPairs[halfIdx];
      rows.push(
        <div key={`half-${halfIdx}`} className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {pair.map((pairItem, j) => (
            <GalleryMedia
              key={j}
              item={pairItem}
              alt={pairItem.alt ?? altFor(detailNum + j + 1)}
              square
              sizes="(min-width: 768px) 50vw, 100vw"
              videoLabels={videoLabels}
            />
          ))}
        </div>
      );
      detailNum += pair.length;
      halfIdx++;
    }
  }

  return <div className="mt-24 space-y-6">{rows}</div>;
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <>
      <p className="mt-6 font-sans text-xs font-medium uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-2 font-sans text-base">{value}</p>
    </>
  );
}

function GalleryMedia({
  item,
  alt,
  square,
  sizes,
  videoLabels,
}: {
  item: GalleryItem;
  alt: string;
  square: boolean;
  sizes: string;
  videoLabels: VideoLabels;
}) {
  const aspect = square ? "aspect-square" : "aspect-video";
  if (item.type === "video") {
    return (
      <PausableVideo
        label={alt}
        {...videoLabels}
        className={`${aspect} w-full object-cover bg-muted/10`}
        poster={item.poster}
        webm={item.webm}
        mp4={item.mp4}
      />
    );
  }

  const pos = item.position ?? "center";
  const posClass = pos === "left" ? "object-left" : pos === "right" ? "object-right" : "object-center";

  return (
    <div className={`relative ${aspect}`}>
      <Image
        src={item.src!}
        alt={alt}
        fill
        sizes={sizes}
        className={`object-cover ${posClass}`}
        {...(item.blurDataURL ? { placeholder: "blur" as const, blurDataURL: item.blurDataURL } : {})}
      />
    </div>
  );
}
