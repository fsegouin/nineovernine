"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";

const BACK_LINK_DELAY_MS = 5000;

export default function NinePage() {
  // The Back link stays inert until it fades in, so keyboard focus never lands on an invisible link
  const [backShown, setBackShown] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setBackShown(true), BACK_LINK_DELAY_MS);
    return () => clearTimeout(id);
  }, []);

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-8 bg-background px-6">
      <motion.span
        className="font-display text-[12rem] font-bold leading-none sm:text-[16rem]"
        animate={{ rotate: [0, 180, 360] }}
        transition={{ duration: 6, ease: "linear", repeat: Infinity }}
      >
        9
      </motion.span>
      <motion.p
        className="text-center font-sans text-sm tracking-wide text-muted"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1.5 }}
      >
        Some things look different upside down.
      </motion.p>
      <motion.div
        inert={!backShown}
        initial={{ opacity: 0 }}
        animate={{ opacity: backShown ? 1 : 0 }}
        transition={{ duration: 1 }}
      >
        <Link
          href="/"
          className="text-xs tracking-[0.2em] uppercase text-muted transition-colors hover:text-foreground focus-visible:outline-offset-4"
        >
          Back
        </Link>
      </motion.div>
    </div>
  );
}
