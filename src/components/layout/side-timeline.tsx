"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { INTRO_SECTION, SECTION_IDS, type NavSection } from "@/config/navigation";
import { pad2 } from "@/lib/date";
import { cn } from "@/lib/utils";

interface Entry {
  key: string;
  /** Chapters are big ticks with a number; intro beats are small dots between them. */
  kind: "chapter" | "beat";
  number?: string;
  label: string;
}

interface Geometry {
  /** Scroll position where each entry becomes the current one. */
  anchors: number[];
  /** Where clicking an entry scrolls to. */
  targets: number[];
  maxScroll: number;
}

/** Matches `scroll-mt-20` on the sections. */
const SECTION_SCROLL_MARGIN = 80;

/**
 * A vertical timeline pinned to the right edge (lg and up): one tick per
 * chapter, small dots for the intro's story beats. A gradient line fills as
 * you read, a glowing playhead glides along it, and the current chapter's
 * name slides out beside its tick. Ticks are evenly spaced; the fill moves
 * piecewise between them, so it reaches each tick exactly when that chapter
 * starts. Every tick is a jump link.
 */
export function SideTimeline({ sections, beats }: { sections: readonly NavSection[]; beats: readonly string[] }) {
  const entries = useMemo<Entry[]>(
    () => [
      { key: INTRO_SECTION.id, kind: "chapter", number: INTRO_SECTION.number, label: INTRO_SECTION.label },
      ...beats.map((label, index) => ({ key: `beat-${index}`, kind: "beat" as const, label })),
      ...sections.map((section) => ({
        key: section.id,
        kind: "chapter" as const,
        number: section.number,
        label: section.label,
      })),
    ],
    [sections, beats],
  );

  const geometry = useRef<Geometry>({ anchors: [], targets: [], maxScroll: 1 });
  const fill = useMotionValue(0);
  const smoothFill = useSpring(fill, { stiffness: 220, damping: 32, mass: 0.4 });
  const playheadTop = useTransform(smoothFill, (value) => `${value * 100}%`);
  const [activeIndex, setActiveIndex] = useState(0);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const update = () => {
      const { anchors, maxScroll } = geometry.current;
      const last = anchors.length - 1;
      if (last < 1) return;
      const y = window.scrollY;
      let index = 0;
      while (index < last && y >= anchors[index + 1]!) index += 1;
      const span = index < last ? anchors[index + 1]! - anchors[index]! : 1;
      const within = index < last ? Math.min(1, Math.max(0, (y - anchors[index]!) / span)) : 0;
      fill.set((index + within) / last);
      setActiveIndex(index);
      setPercent(Math.round(Math.min(1, Math.max(0, y / maxScroll)) * 100));
    };

    const measure = () => {
      const viewport = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - viewport);
      const anchors: number[] = [0];
      const targets: number[] = [0];

      // Intro beats: the film is one tall section split into (beats + 1) equal steps.
      const film = document.getElementById(SECTION_IDS.top);
      const steps = beats.length + 1;
      beats.forEach((_, index) => {
        if (!film) {
          anchors.push(0);
          targets.push(0);
          return;
        }
        const travel = film.offsetHeight - viewport;
        const start = film.offsetTop + (travel * (index + 1)) / steps;
        anchors.push(start);
        targets.push(start + (travel * 0.15) / steps);
      });

      // Chapters become current when their top crosses the middle of the screen.
      sections.forEach((section) => {
        const element = document.getElementById(section.id);
        const top = element ? element.getBoundingClientRect().top + window.scrollY : maxScroll;
        anchors.push(top - viewport * 0.5);
        targets.push(top - SECTION_SCROLL_MARGIN);
      });

      // The last chapters may start below the furthest you can scroll; pull them
      // back so every tick is reachable, and keep the anchors strictly increasing.
      const last = anchors.length - 1;
      for (let index = last; index >= 0; index -= 1) {
        anchors[index] = Math.min(anchors[index]!, maxScroll - (last - index) * 2);
      }
      for (let index = 1; index <= last; index += 1) {
        anchors[index] = Math.max(anchors[index]!, anchors[index - 1]! + 1);
      }

      geometry.current = { anchors, targets, maxScroll };
      update();
    };

    // Fires once right away and again whenever the page's height changes.
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(document.body);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", update);
    };
  }, [sections, beats, fill]);

  const goTo = (index: number) => {
    const target = geometry.current.targets[index];
    if (target === undefined) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, target), behavior: reduceMotion ? "auto" : "smooth" });
  };

  const last = entries.length - 1;

  return (
    <nav aria-label="Page timeline" className="fixed top-1/2 right-3 z-40 hidden -translate-y-1/2 lg:block xl:right-6">
      <p className="mb-5 hidden text-right font-mono text-[10px] tracking-[0.2em] text-subtle uppercase xl:block">
        Timeline
      </p>

      <div className="relative h-[min(62vh,34rem)] w-[11px] xl:w-12">
        {/* Track, fill and playhead all share the dots' center line. */}
        <span aria-hidden className="absolute top-0 right-[5px] bottom-0 w-px bg-fg/12" />
        <motion.span
          aria-hidden
          style={{ scaleY: smoothFill }}
          className="absolute top-0 right-[5px] bottom-0 w-px origin-top bg-gradient-to-b from-grad-1 via-grad-2 to-grad-3 shadow-[0_0_8px_var(--accent)]"
        />
        <motion.span
          aria-hidden
          style={{ top: playheadTop }}
          className="absolute right-[1.5px] size-2 -translate-y-1/2 rounded-full bg-fg shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_35%,transparent),0_0_18px_var(--accent)]"
        />

        <ol>
          {entries.map((entry, index) => {
            const state = index < activeIndex ? "past" : index === activeIndex ? "active" : "future";
            const isChapter = entry.kind === "chapter";
            return (
              <li
                key={entry.key}
                className="absolute right-0 -translate-y-1/2"
                style={{ top: `${(index / last) * 100}%` }}
              >
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  data-state={state}
                  aria-current={state === "active" ? "step" : undefined}
                  aria-label={[entry.number, entry.label].filter(Boolean).join(" ")}
                  className="group flex cursor-pointer items-center gap-2.5 py-1"
                >
                  {/* Name: slides out for the current entry (xl) and on hover. */}
                  <span
                    className={cn(
                      "glass pointer-events-none rounded-full border border-border px-3 py-1 text-xs font-medium whitespace-nowrap opacity-0 [--glass-bg:color-mix(in_oklab,var(--bg)_75%,transparent)] transition-[opacity,translate] duration-200 ease-out translate-x-1.5",
                      "group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
                      "xl:group-data-[state=active]:translate-x-0 xl:group-data-[state=active]:opacity-100",
                      !isChapter && "font-normal text-muted",
                    )}
                  >
                    {entry.label}
                  </span>

                  {isChapter && (
                    <span className="hidden w-5 text-right font-mono text-[10px] text-subtle tabular-nums transition-colors duration-200 group-hover:text-fg group-data-[state=active]:text-accent xl:block">
                      {entry.number}
                    </span>
                  )}

                  <span className="grid w-[11px] place-items-center">
                    <span
                      className={cn(
                        "rounded-full transition-[background-color,border-color,scale,box-shadow] duration-300 ease-out group-hover:scale-125",
                        isChapter
                          ? "size-[9px] border group-data-[state=future]:border-fg/30 group-data-[state=future]:bg-bg group-data-[state=past]:border-transparent group-data-[state=past]:bg-fg/45"
                          : "size-[5px] group-data-[state=future]:bg-fg/20 group-data-[state=past]:bg-fg/45",
                        "group-data-[state=active]:scale-125 group-data-[state=active]:border-accent group-data-[state=active]:bg-accent group-data-[state=active]:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_22%,transparent)]",
                      )}
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <p className="mt-5 hidden text-right font-mono text-[10px] text-subtle tabular-nums xl:block">
        {pad2(percent)}
        <span className="text-accent">%</span>
      </p>
    </nav>
  );
}
