"use client";

import { useRef } from "react";
import { motion, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * The line's tip and the activation line are both pinned to 55% of the
 * viewport, so an entry lights up exactly as the drawn line reaches its dot.
 */
const TIP = "55%";
const ACTIVATION_MARGIN = "100000px 0px -45% 0px"; // Everything above the tip counts as "reached".

/** Rail position: 7px on phones, after the year column from `md` up. */
const RAIL_X = "left-[7px] md:left-[6.5rem]";

/**
 * Ordered list with a vertical rail that draws itself as you scroll, a glowing
 * playhead riding its tip, and dots that light up once the line passes them.
 * Only `scaleY` / `translateY` / `opacity` animate.
 */
export function Timeline({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${TIP}`, `end ${TIP}`] });
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  // The playhead's box is exactly as tall as the rail, so 100% of its own height = the rail.
  const playheadY = useTransform(progress, (value) => `${value * 100}%`);
  const playheadOpacity = useTransform(progress, [0, 0.01, 0.99, 1], [0, 1, 1, 0]);

  return (
    <ol ref={ref} className={cn("relative", className)}>
      <span aria-hidden className={cn("absolute top-2 bottom-2 w-px bg-border", RAIL_X)} />
      <motion.span
        aria-hidden
        style={{ scaleY: progress }}
        className={cn(
          "absolute top-2 bottom-2 w-px origin-top bg-gradient-to-b from-grad-1 via-grad-2 to-grad-3",
          RAIL_X,
        )}
      />
      <span aria-hidden className={cn("pointer-events-none absolute top-2 bottom-2 w-px", RAIL_X)}>
        <motion.span style={{ y: playheadY, opacity: playheadOpacity }} className="absolute inset-x-0 top-0 h-full">
          <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_25%,transparent),0_0_18px_2px_var(--accent)]" />
        </motion.span>
      </span>
      {children}
    </ol>
  );
}

/** One entry: reveals on scroll and lights its dot once the line reaches it. */
export function TimelineItem({
  label,
  isCurrent,
  delay = 0,
  children,
}: {
  /** Shown left of the rail from `md` up, e.g. the start year. */
  label: string;
  isCurrent: boolean;
  delay?: number;
  children: React.ReactNode;
}) {
  const dotRef = useRef<HTMLSpanElement>(null);
  const isReached = useInView(dotRef, { margin: ACTIVATION_MARGIN });

  return (
    <motion.li
      className="relative pl-10 md:pl-[9rem]"
      initial={{ opacity: 0, x: 16, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay, ease: [0.23, 1, 0.32, 1] }}
      data-reached={isReached || undefined}
    >
      <span
        aria-hidden
        className="absolute top-6 left-0 hidden w-[5rem] text-right font-mono text-sm text-subtle transition-colors duration-300 ease-out md:block in-data-reached:text-fg"
      >
        {label}
      </span>

      <span
        ref={dotRef}
        aria-hidden
        className="absolute top-7 left-0 grid size-[15px] place-items-center md:left-[calc(6.5rem-7px)]"
      >
        {isCurrent && isReached && (
          <span className="absolute size-full animate-ping rounded-full bg-accent/50" />
        )}
        <span className="relative size-[15px] scale-[0.8] rounded-full border-2 border-border bg-bg shadow-[0_0_0_4px_var(--bg)] transition-[scale,border-color,box-shadow] duration-300 ease-out in-data-reached:scale-100 in-data-reached:border-accent in-data-reached:shadow-[0_0_0_4px_var(--bg),0_0_16px_-2px_var(--accent)]" />
      </span>

      {children}
    </motion.li>
  );
}
