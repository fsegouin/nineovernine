"use client";

import { useEffect, useRef } from "react";

interface LoopingVideoProps extends Omit<React.VideoHTMLAttributes<HTMLVideoElement>, "children"> {
  webm?: string;
  mp4?: string;
  /** The visitor's choice from a pause control; when unset, playback follows their motion preference */
  playing?: boolean;
  /** Change it to run the play/pause sync again when `playing` is unchanged (a press after the browser blocked or paused the clip) */
  resync?: number;
}

/** Muted, looping, autoplaying video that stays paused for users who ask for reduced motion (WCAG 2.2.2). */
export function LoopingVideo({ webm, mp4, playing, resync, ...props }: LoopingVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Off-screen videos pause too, so a page of looping clips only decodes what is in view
    let onScreen = true;
    const sync = () => {
      if (!(playing ?? !mq.matches) || !onScreen) video.pause();
      // play() rejects when autoplay is blocked; the poster stays visible then
      else video.play().catch(() => {});
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    io.observe(video);
    sync();
    mq.addEventListener("change", sync);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", sync);
    };
  }, [playing, resync]);

  // No autoPlay attribute: the browser would start playback before hydration, ahead of
  // the reduced-motion check; sync() starts it once the effect has run. preload keeps
  // the buffering autoPlay gave, which the card transition needs to snapshot a frame.
  return (
    <video ref={ref} loop muted playsInline preload="auto" {...props}>
      {webm && <source src={webm} type="video/webm" />}
      {mp4 && <source src={mp4} type="video/mp4" />}
    </video>
  );
}
