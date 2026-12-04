"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";

const LenisContext = createContext<React.RefObject<Lenis | null>>({ current: null });

export const useLenis = () => useContext(LenisContext);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Native scrolling for users who ask for reduced motion, including when they
    // turn it on mid-visit; callers fall back to native anchors and scrolling when
    // lenisRef.current is null.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | null = null;
    let rafId = 0;

    function raf(time: number) {
      lenis?.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    function stop() {
      cancelAnimationFrame(rafId);
      lenis?.destroy();
      lenis = null;
      lenisRef.current = null;
    }

    function sync() {
      if (mq.matches) {
        stop();
      } else if (!lenis) {
        lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenisRef.current = lenis;
        rafId = requestAnimationFrame(raf);
      }
    }

    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return (
    <LenisContext value={lenisRef}>
      {children}
    </LenisContext>
  );
}
