"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { AppScreen } from "@/components/ui/app-screen";
import { DeviceFrame } from "@/components/ui/device-frame";
import { cn } from "@/lib/utils";
import type { MobileProject, StackCategory } from "@/types/resume";
import { PlatformBadges, type BadgeSpec } from "./platform-badges";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const TILT_SPRING = { stiffness: 110, damping: 18, mass: 0.7 };
const MAX_TILT_Y = 16;
const MAX_TILT_X = 12;
const SLIDE_INTERVAL_MS = 4000;
const MAX_SLIDES = 6;

const clamp = (value: number) => Math.min(0.5, Math.max(-0.5, value));

/** Placement of the three badges around the phone. */
const BADGE_LAYOUT: Record<BadgeSpec["platform"], Omit<BadgeSpec, "platform" | "detail">> = {
  ios: { className: "top-[24%] left-0 sm:-left-8", depth: 26, floatDelay: "0s", entranceDelay: 0.75 },
  android: { className: "top-[52%] right-0 sm:-right-8", depth: 36, floatDelay: "-2.4s", entranceDelay: 0.87 },
  flutter: { className: "bottom-[9%] left-[4%] sm:-left-4", depth: 20, floatDelay: "-4.8s", entranceDelay: 1.02 },
};

interface Slide {
  key: string;
  project: MobileProject;
  screenshotIndex: number;
}

/**
 * The hero phone: tilts in 3D toward the cursor on a spring, catches a moving
 * glare, bobs gently when idle, and cycles through your featured apps.
 * Tilt and cycling pause off-screen; touch devices get the idle float only.
 */
export function HeroDevice({
  projects,
  stack,
}: {
  projects: readonly MobileProject[];
  stack: readonly StackCategory[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref);
  const shouldReduceMotion = useReducedMotion();

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-MAX_TILT_Y, MAX_TILT_Y]), TILT_SPRING);
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [MAX_TILT_X, -MAX_TILT_X]), TILT_SPRING);
  const glareX = useSpring(useTransform(pointerX, [-0.5, 0.5], [-90, 90]), TILT_SPRING);

  useEffect(() => {
    if (shouldReduceMotion || !isInView) return;

    const handleMove = (event: PointerEvent) => {
      const el = ref.current;
      if (event.pointerType !== "mouse" || !el) return;
      const rect = el.getBoundingClientRect();
      pointerX.set(clamp((event.clientX - (rect.left + rect.width / 2)) / window.innerWidth));
      pointerY.set(clamp((event.clientY - (rect.top + rect.height / 2)) / window.innerHeight));
    };
    const handleLeave = () => {
      pointerX.set(0);
      pointerY.set(0);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.documentElement.removeEventListener("pointerleave", handleLeave);
    };
  }, [isInView, shouldReduceMotion, pointerX, pointerY]);

  // One slide per screenshot of every featured app (or its placeholder).
  const slides = useMemo<Slide[]>(
    () =>
      projects
        .flatMap((project) => {
          const count = Math.max(1, project.media.screenshots.length);
          return Array.from({ length: count }, (_, screenshotIndex) => ({
            key: `${project.slug}-${screenshotIndex}`,
            project,
            screenshotIndex,
          }));
        })
        .slice(0, MAX_SLIDES),
    [projects],
  );

  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const canCycle = slides.length > 1 && isInView && !isPaused && !shouldReduceMotion;

  useEffect(() => {
    if (!canCycle) return;
    const timer = setInterval(() => setSlideIndex((index) => (index + 1) % slides.length), SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [canCycle, slides.length]);

  const slide = slides[slideIndex % slides.length];

  const badges = useMemo<BadgeSpec[]>(
    () =>
      (["ios", "android", "flutter"] as const).map((platform) => ({
        platform,
        detail: stack.find((category) => category.id === platform)?.languages ?? "",
        ...BADGE_LAYOUT[platform],
      })),
    [stack],
  );

  if (!slide) return null;

  return (
    <div
      ref={ref}
      className="relative mx-auto flex w-full max-w-[25rem] flex-col items-center py-6"
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
    >
      {/* Iridescent halo behind the phone: the color the glass badges pick up. */}
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 size-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-[70px] dark:opacity-35"
        style={{
          background: "conic-gradient(from 200deg, var(--grad-1), var(--grad-2), var(--grad-3), var(--grad-1))",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: EASE_OUT }}
        className="relative"
      >
        <div className="animate-float-slow">
          <motion.div style={{ rotateX, rotateY, transformPerspective: 1200 }}>
            <DeviceFrame className="w-[min(62vw,280px)] lg:w-[300px]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={slide.key}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.6, ease: EASE_OUT }}
                >
                  <AppScreen project={slide.project} screenshotIndex={slide.screenshotIndex} playVideo />
                </motion.div>
              </AnimatePresence>

              {/* Glass glare that slides as the phone turns. */}
              <motion.div
                aria-hidden
                style={{ x: glareX }}
                className="pointer-events-none absolute -inset-y-4 -left-1/2 z-10 w-[200%] bg-[linear-gradient(110deg,transparent_38%,rgb(255_255_255/0.13)_47%,rgb(255_255_255/0.04)_53%,transparent_60%)] mix-blend-screen"
              />
            </DeviceFrame>
          </motion.div>
        </div>
      </motion.div>

      <PlatformBadges badges={badges} pointerX={pointerX} pointerY={pointerY} />

      {slides.length > 1 && (
        <div className="relative mt-6 flex items-center gap-1.5" role="group" aria-label="Featured screens">
          {slides.map((item, index) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSlideIndex(index)}
              aria-label={`Show ${item.project.name} screen ${item.screenshotIndex + 1}`}
              aria-current={index === slideIndex % slides.length ? "true" : undefined}
              className="grid h-6 place-items-center px-0.5"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-[width,background-color] duration-300 ease-out",
                  index === slideIndex % slides.length ? "w-5 bg-fg" : "w-1.5 bg-fg/25",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
