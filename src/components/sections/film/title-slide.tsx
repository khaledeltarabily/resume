"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Availability, Stat } from "@/types/resume";
import { OrbitArt } from "./orbit-art";

export interface TitleSlideProps {
  isActive: boolean;
  name: string;
  initials: string;
  tagline: string;
  location: string;
  availability?: Availability;
  /** The first two show as floating cards around the artwork. */
  stats: readonly Stat[];
  /** Runs along the bottom as a marquee. */
  skills: readonly string[];
  workHref: string;
  contactHref: string;
}

/**
 * The first screen of the intro: your name set huge (letters rise in one by
 * one, the surname in the italic serif with the platform gradient), a line
 * that cycles through the platforms you build for, the orbit artwork, and a
 * marquee of your stack. It fades and lifts away as the story starts.
 */
export function TitleSlide({
  isActive,
  name,
  initials,
  tagline,
  location,
  availability,
  stats,
  skills,
  workHref,
  contactHref,
}: TitleSlideProps) {
  const [firstName, ...rest] = name.split(" ");
  const lastName = rest.join(" ");

  return (
    <div
      data-active={isActive || undefined}
      inert={!isActive}
      className="col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col transition-[opacity,scale,filter] duration-700 ease-out not-data-active:pointer-events-none not-data-active:scale-[1.04] not-data-active:opacity-0 not-data-active:blur-[6px] motion-reduce:not-data-active:scale-100"
    >
      <Container className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-5 pt-24 pb-4 md:grid-cols-12 md:grid-rows-1 md:items-center md:gap-8 md:pt-20">
        <div className="min-h-0 md:order-2 md:col-span-5 md:h-[60svh]">
          <OrbitArt initials={initials} stats={stats} />
        </div>

        <div className="md:order-1 md:col-span-7">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-border bg-fg/[0.03] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-muted uppercase sm:text-[11px]">
            {availability?.isAvailable && (
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-android opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-1.5 rounded-full bg-android" />
              </span>
            )}
            {availability?.label ?? "Portfolio"}
            <span className="hidden text-subtle sm:inline">· {location}</span>
          </p>

          {/* The visible name is decorative; the page's <h1> carries it for assistive tech. */}
          <p
            aria-hidden
            className="mt-5 text-[clamp(3.4rem,8.4vw,8rem)] leading-[0.9] font-semibold tracking-[-0.055em] sm:mt-7"
          >
            <SplitWord text={firstName ?? name} start={0} />
            {lastName && (
              <SplitWord
                text={lastName}
                start={(firstName ?? "").length}
                gradient
                className="font-serif font-normal tracking-[-0.02em] italic"
              />
            )}
          </p>

          <p className="mt-5 text-xl tracking-tight sm:mt-7 sm:text-3xl">
            I build apps for <RotatingPlatform isRunning={isActive} />
          </p>
          <p className="mt-2 max-w-md text-pretty text-muted sm:mt-3 sm:text-lg">{tagline}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
            <ButtonLink href={workHref}>
              See the work
              <ArrowDown className="size-4 transition-transform duration-200 ease-out group-hover:translate-y-0.5" />
            </ButtonLink>
            <ButtonLink href={contactHref} variant="secondary">
              Get in touch
              <ArrowUpRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </ButtonLink>
          </div>
        </div>
      </Container>

      <Marquee items={skills} />
    </div>
  );
}

/* ---------- Name ---------- */

/**
 * A word whose letters rise out of a mask one after another. Gradient words
 * color each letter along iOS blue → Flutter cyan → Android green (per-letter
 * color, because a clipped background gradient breaks on transformed letters).
 */
function SplitWord({
  text,
  start,
  gradient = false,
  className,
}: {
  text: string;
  start: number;
  gradient?: boolean;
  className?: string;
}) {
  const letters = Array.from(text);
  return (
    <span className={`-mb-[0.12em] block overflow-hidden pr-[0.12em] pb-[0.12em] ${className ?? ""}`}>
      {letters.map((letter, index) => (
        <span
          key={index}
          className="animate-letter inline-block"
          style={
            {
              animationDelay: `${(start + index) * 40 + 150}ms`,
              color: gradient ? letterColor(index, letters.length) : undefined,
            } as React.CSSProperties
          }
        >
          {letter === " " ? " " : letter}
        </span>
      ))}
    </span>
  );
}

function letterColor(index: number, count: number): string {
  const t = count > 1 ? index / (count - 1) : 0;
  return t < 0.5
    ? `color-mix(in oklab, var(--grad-2) ${Math.round(t * 200)}%, var(--grad-1))`
    : `color-mix(in oklab, var(--grad-3) ${Math.round((t - 0.5) * 200)}%, var(--grad-2))`;
}

/* ---------- Rotating platform word ---------- */

const PLATFORM_WORDS = [
  { text: "iOS", color: "var(--ios)" },
  { text: "Android", color: "var(--android)" },
  { text: "Flutter", color: "var(--flutter)" },
  { text: "both stores", color: "var(--accent)" },
];

/** Cycles through the platforms: the old word leaves upward as the new one rises in. */
function RotatingPlatform({ isRunning }: { isRunning: boolean }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (!isRunning || reduceMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % PLATFORM_WORDS.length), 2200);
    return () => clearInterval(timer);
  }, [isRunning, reduceMotion]);

  return (
    <>
      <span className="sr-only">iOS, Android and Flutter</span>
      <span aria-hidden className="inline-grid align-bottom">
        {PLATFORM_WORDS.map((word, wordIndex) => {
          const previous = (index - 1 + PLATFORM_WORDS.length) % PLATFORM_WORDS.length;
          const state = wordIndex === index ? "active" : wordIndex === previous ? "past" : "next";
          return (
            <span
              key={word.text}
              data-state={state}
              style={{ color: word.color }}
              className="col-start-1 row-start-1 pr-[0.1em] font-serif whitespace-nowrap italic transition-[opacity,translate,filter] duration-500 ease-out data-[state=active]:translate-y-0 data-[state=active]:opacity-100 data-[state=next]:translate-y-[0.6em] data-[state=next]:opacity-0 data-[state=next]:blur-[4px] data-[state=past]:-translate-y-[0.6em] data-[state=past]:opacity-0 data-[state=past]:blur-[4px]"
            >
              {word.text}
            </span>
          );
        })}
      </span>
    </>
  );
}

/* ---------- Stack marquee ---------- */

function Marquee({ items }: { items: readonly string[] }) {
  if (items.length === 0) return null;
  return (
    <div
      aria-hidden
      className="relative overflow-hidden border-y border-dashed border-fg/10 py-3 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
    >
      <div className="animate-marquee flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center">
            {items.map((item) => (
              <li
                key={item}
                className="flex items-center gap-6 pr-6 font-mono text-[11px] tracking-[0.18em] whitespace-nowrap text-subtle uppercase"
              >
                {item}
                <span className="text-accent">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
