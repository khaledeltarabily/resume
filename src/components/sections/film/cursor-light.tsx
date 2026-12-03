"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMediaQuery } from "@/hooks/use-media-query";

const SPRING = { stiffness: 110, damping: 22, mass: 0.7 };

/**
 * A soft pool of accent light that trails the cursor through the intro. It
 * follows on a spring, so it drifts after the pointer instead of being glued
 * to it. Decorative only: off for touch screens and for "reduce motion".
 * `isDimmed` fades it out while a slide draws a light of its own.
 */
export function CursorLight({ isDimmed = false }: { isDimmed?: boolean }) {
  const isEnabled = useMediaQuery("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const [hasMoved, setHasMoved] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING);
  const springY = useSpring(y, SPRING);

  useEffect(() => {
    if (!isEnabled) return;
    const handleMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setHasMoved(true);
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [isEnabled, x, y]);

  if (!isEnabled) return null;

  return (
    <motion.div
      aria-hidden
      style={{ x: springX, y: springY }}
      data-visible={(hasMoved && !isDimmed) || undefined}
      className="pointer-events-none absolute top-0 left-0 -mt-[18rem] -ml-[18rem] size-[36rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_24%,transparent),transparent)] opacity-0 transition-opacity duration-700 data-visible:opacity-100"
    />
  );
}
