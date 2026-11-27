"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Ordered list with a vertical rail that "draws" itself as you scroll past,
 * so the timeline explains its own direction. Only `scaleY` animates.
 */
export function Timeline({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  return (
    <ol ref={ref} className={cn("relative", className)}>
      <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-px bg-border" />
      <motion.span
        aria-hidden
        style={{ scaleY }}
        className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-accent via-accent-2 to-accent-3"
      />
      {children}
    </ol>
  );
}
