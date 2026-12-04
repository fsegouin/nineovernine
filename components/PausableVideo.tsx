"use client";

import { useState } from "react";
import { LoopingVideo } from "./LoopingVideo";

interface PausableVideoProps {
  /** Text alternative for the clip */
  label: string;
  pauseLabel: string;
  playLabel: string;
  className?: string;
  poster?: string;
  webm?: string;
  mp4?: string;
}

/** Looping video with a visible pause and play control (WCAG 2.2.2). */
export function PausableVideo({ label, pauseLabel, playLabel, ...video }: PausableVideoProps) {
  // null until the visitor uses the control; until then playback follows their motion preference
  const [choice, setChoice] = useState<boolean | null>(null);
  // Counts presses so each one re-runs LoopingVideo's sync even when `choice` is unchanged
  const [presses, setPresses] = useState(0);
  // Read from the element's own events: the browser can block autoplay or pause the clip,
  // and the control must offer the action that fits what is on screen
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="relative">
      {/* A video takes no role="img", and the control must sit outside the image it describes */}
      <div role="img" aria-label={label}>
        <LoopingVideo
          playing={choice ?? undefined}
          resync={presses}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          {...video}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          setChoice(!isPlaying);
          setPresses((n) => n + 1);
        }}
        aria-label={isPlaying ? pauseLabel : playLabel}
        className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur-md transition-colors hover:bg-background"
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-current">
          <path d={isPlaying ? "M4 3h3v10H4zM9 3h3v10H9z" : "M5 3l8 5-8 5z"} />
        </svg>
      </button>
    </div>
  );
}
