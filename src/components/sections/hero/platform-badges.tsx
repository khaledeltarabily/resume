"use client";

import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { PLATFORMS } from "@/config/platforms";
import { cn } from "@/lib/utils";
import type { Platform } from "@/types/resume";

const MAGNET_SPRING = { stiffness: 260, damping: 18, mass: 0.5 };
const PARALLAX_SPRING = { stiffness: 120, damping: 20, mass: 0.6 };
/** How far a badge leans toward the cursor, as a share of the pointer offset. */
const MAGNET_STRENGTH = 0.28;

export interface BadgeSpec {
  platform: Platform;
  /** Second line, e.g. "Swift · Objective-C". */
  detail: string;
  /** Where it sits around the phone. */
  className: string;
  /** Parallax depth in px at full tilt; bigger = closer to the viewer. */
  depth: number;
  /** Negative delay so the three badges bob out of phase. */
  floatDelay: string;
  entranceDelay: number;
}

/**
 * The iOS / Android / Flutter pills floating around the hero phone.
 * Three layered motions, each on its own element so they never fight:
 * CSS idle float → spring parallax with the phone's tilt → magnetic hover.
 * Each badge links to its card in the Stack section.
 */
export function PlatformBadges({
  badges,
  pointerX,
  pointerY,
}: {
  badges: readonly BadgeSpec[];
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  return (
    <ul aria-label="Platforms" className="pointer-events-none absolute inset-0 z-10">
      {badges.map((badge) => (
        <li key={badge.platform} className={cn("pointer-events-auto absolute", badge.className)}>
          <Badge badge={badge} pointerX={pointerX} pointerY={pointerY} />
        </li>
      ))}
    </ul>
  );
}

function Badge({
  badge,
  pointerX,
  pointerY,
}: {
  badge: BadgeSpec;
  pointerX: MotionValue<number>;
  pointerY: MotionValue<number>;
}) {
  const { platform, detail, depth, floatDelay, entranceDelay } = badge;
  const { label, color } = PLATFORMS[platform];
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);

  // Parallax: moves against the tilt, so the badges read as nearer than the phone.
  const parallaxX = useSpring(useTransform(pointerX, (v) => v * -depth), PARALLAX_SPRING);
  const parallaxY = useSpring(useTransform(pointerY, (v) => v * -depth), PARALLAX_SPRING);

  // Magnet: leans toward the cursor while hovered, springs home on leave.
  const magnetX = useMotionValue(0);
  const magnetY = useMotionValue(0);
  const springX = useSpring(magnetX, MAGNET_SPRING);
  const springY = useSpring(magnetY, MAGNET_SPRING);

  const handlePointerMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    magnetX.set((event.clientX - (rect.left + rect.width / 2)) * MAGNET_STRENGTH);
    magnetY.set((event.clientY - (rect.top + rect.height / 2)) * MAGNET_STRENGTH);
  };

  const handlePointerLeave = () => {
    magnetX.set(0);
    magnetY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.6, delay: entranceDelay, ease: [0.23, 1, 0.32, 1] }}
    >
      <motion.div style={shouldReduceMotion ? undefined : { x: parallaxX, y: parallaxY }}>
        <div
          className="animate-float"
          style={{ animationDelay: floatDelay, "--tag": color } as React.CSSProperties}
        >
          <motion.a
            ref={ref}
            href={`#stack-${platform}`}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{ x: springX, y: springY }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.3 }}
            // Denser fill than other glass: these sit over the dark phone and must stay legible.
            className="glass flex items-center gap-2.5 rounded-2xl border border-border py-2 pr-4 pl-2 select-none [--glass-bg:color-mix(in_oklab,var(--bg)_74%,transparent)]"
          >
            <span className="grid size-9 place-items-center rounded-[0.7rem] bg-[color-mix(in_oklab,var(--tag)_16%,transparent)] text-[var(--tag)]">
              <PlatformIcon platform={platform} className="size-[1.1rem]" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">{label}</span>
              <span className="font-mono text-[0.68rem] text-subtle">{detail}</span>
            </span>
          </motion.a>
        </div>
      </motion.div>
    </motion.div>
  );
}
