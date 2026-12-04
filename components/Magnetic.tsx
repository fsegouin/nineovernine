"use client";

import { useRef } from "react";
import { motion, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const SPRING = { stiffness: 200, damping: 15, mass: 0.5 };

interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function Magnetic({
  children,
  strength = 0.3,
  className,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Motion values move the element without re-rendering it on every mousemove
  const x = useSpring(0, SPRING);
  const y = useSpring(0, SPRING);
  // useSpring ignores MotionConfig reducedMotion, so reduced motion jumps instead of springing
  const prefersReducedMotion = usePrefersReducedMotion();

  const moveTo = (nextX: number, nextY: number) => {
    if (prefersReducedMotion) {
      x.jump(nextX);
      y.jump(nextY);
    } else {
      x.set(nextX);
      y.set(nextY);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    moveTo(
      (e.clientX - (rect.left + rect.width / 2)) * strength,
      (e.clientY - (rect.top + rect.height / 2)) * strength,
    );
  };

  const handleMouseLeave = () => moveTo(0, 0);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x, y }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
