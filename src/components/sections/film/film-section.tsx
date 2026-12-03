"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowDown } from "lucide-react";
import { Container } from "@/components/ui/container";
import { DotList } from "@/components/ui/dot-list";
import { SECTION_IDS } from "@/config/navigation";
import { pad2 } from "@/lib/date";
import type { FilmScene, MobileProject } from "@/types/resume";
import { CodeCore } from "./code-core";
import { CursorLight } from "./cursor-light";
import { FilmPhone } from "./film-phone";
import { LivingFlow } from "./living-flow";
import { TitleSlide, type TitleSlideProps } from "./title-slide";

/**
 * Beat 1 ("Sketch") is told by the living flow and beat 3 ("Test") by the
 * code core; the phone tells the others.
 */
const FLOW_STEP = 1;
const CORE_STEP = 3;

/** The phone's state on a step (0 blueprint, 1 the app, 2 the app with release notes). It sits out the core's beat. */
function phoneStateAt(step: number): number {
  return Math.max(0, step - FLOW_STEP - 1 - (step > CORE_STEP ? 1 : 0));
}

interface ShippedItem {
  name: string;
  year: number;
  tagline: string;
}

interface FilmSectionProps {
  /** The page's `<h1>`: name and role. */
  heading: string;
  /** Everything the first (title) slide shows. */
  title: Omit<TitleSlideProps, "isActive">;
  scenes: readonly FilmScene[];
  /** Shown in the phone once the story reaches "Ship". */
  featured?: MobileProject;
  /** Listed under the last beat, newest first. */
  shipped: readonly ShippedItem[];
  /** Where "Skip intro" jumps to. */
  nextId: string;
}

/**
 * The intro "film": a tall section whose inner frame sticks to the viewport
 * while you scroll through it. Step 0 is the title slide; steps 1…n are the
 * story beats. Scroll progress picks the step, and everything cross-fades
 * with CSS transitions.
 */
export function FilmSection({ heading, title, scenes, featured, shipped, nextId }: FilmSectionProps) {
  const ref = useRef<HTMLElement>(null);
  /** The copy of the beats the canvas scenes tell; their tags keep clear of it. */
  const flowTextRef = useRef<HTMLLIElement>(null);
  const coreTextRef = useRef<HTMLLIElement>(null);
  /** Where the phone stands; the code core takes the same spot. */
  const stageRef = useRef<HTMLDivElement>(null);
  const count = scenes.length;
  const steps = count + 1;
  const [step, setStep] = useState(0);
  const sceneIndex = step - 1;
  const showsPhone = step > FLOW_STEP && step !== CORE_STEP;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setStep(Math.min(steps - 1, Math.max(0, Math.floor(progress * steps))));
  });

  /** Scrolls to just inside step `target`, so the rail doubles as chapter links. */
  const goToStep = (target: number) => {
    const section = ref.current;
    if (!section) return;
    const travel = section.offsetHeight - window.innerHeight;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: section.offsetTop + travel * ((target + 0.15) / steps),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      id={SECTION_IDS.top}
      ref={ref}
      aria-label="Introduction"
      className="relative"
      style={{ height: `${steps * 100}svh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* The canvas scenes bring their own light, so the cursor pool steps aside for them. */}
        <CursorLight isDimmed={step === FLOW_STEP || step === CORE_STEP} />
        {count >= FLOW_STEP && <LivingFlow isActive={step === FLOW_STEP} textRef={flowTextRef} />}
        {count >= CORE_STEP && <CodeCore isActive={step === CORE_STEP} stageRef={stageRef} textRef={coreTextRef} />}
        <h1 className="sr-only">{heading}</h1>

        {/* minmax(0, 1fr) on both axes, so the wide marquee can't stretch the column. */}
        <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1">
          <TitleSlide isActive={step === 0} {...title} />

          {count > 0 && (
            <Container
              data-active={step > 0 || undefined}
              className="relative col-start-1 row-start-1 grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-6 pt-24 pb-4 transition-opacity duration-500 not-data-active:pointer-events-none not-data-active:opacity-0 md:grid-cols-12 md:grid-rows-1 md:items-center md:gap-10 md:pt-20"
            >
              {/* The stage: on top on small screens, on the right from md up. */}
              <div ref={stageRef} className="min-h-0 md:order-2 md:col-span-5 md:h-[68svh]">
                {/* The phone rises in once the flow has had its turn, and steps aside while the core tells its beat. */}
                <div
                  data-active={showsPhone || undefined}
                  className="h-full transition-[translate,scale,opacity] duration-700 ease-out not-data-active:translate-y-12 not-data-active:scale-95 not-data-active:opacity-0"
                >
                  <FilmPhone active={phoneStateAt(step)} project={featured} />
                </div>
              </div>

              {/* Every beat sits in the same grid cell; only the active one is visible. */}
              <ol className="grid md:order-1 md:col-span-7">
                {scenes.map((scene, index) => (
                  <li
                    key={scene.label}
                    ref={index === FLOW_STEP - 1 ? flowTextRef : index === CORE_STEP - 1 ? coreTextRef : undefined}
                    data-active={index === sceneIndex || undefined}
                    className="pointer-events-none col-start-1 row-start-1 translate-y-5 self-end opacity-0 blur-[6px] transition-[opacity,translate,filter] duration-500 ease-out data-active:pointer-events-auto data-active:translate-y-0 data-active:opacity-100 data-active:blur-none motion-reduce:translate-y-0 motion-reduce:blur-none md:self-center"
                  >
                    <p className="font-mono text-[11px] tracking-[0.2em] uppercase sm:text-xs">
                      <span className="text-accent">{pad2(index + 1)}</span>
                      <span className="text-subtle">
                        {" "}
                        / {pad2(count)} — {scene.label}
                      </span>
                    </p>
                    <p className="mt-4 text-[2.6rem] leading-[0.95] font-semibold tracking-[-0.045em] text-balance sm:mt-5 sm:text-7xl lg:text-[5.5rem]">
                      <SceneTitle title={scene.title} />
                    </p>
                    <p className="mt-4 max-w-xl text-base text-pretty text-muted sm:mt-6 sm:text-lg">{scene.body}</p>
                    <DotList items={scene.tags} className="mt-4 font-mono text-[11px] text-subtle sm:mt-6 sm:text-xs" />

                    {index === count - 1 && shipped.length > 0 && (
                      <ul className="mt-8 hidden max-w-xl border-t border-dashed border-fg/15 md:block">
                        {shipped.map((item) => (
                          <li
                            key={item.name}
                            className="flex items-baseline gap-4 border-b border-dashed border-fg/15 py-2.5 text-sm"
                          >
                            <span className="w-12 shrink-0 font-serif text-base text-muted italic">{item.year}</span>
                            <span className="shrink-0 font-medium">{item.name}</span>
                            <span className="truncate text-subtle">{item.tagline}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </Container>
          )}
        </div>

        <Container className="relative pb-4 sm:pb-5">
          <div className="flex items-end gap-6 sm:gap-10">
            {/* From lg up the page timeline on the right takes over this rail. */}
            <ol
              aria-label="Intro chapters"
              className="grid flex-1 gap-2 sm:gap-3 lg:hidden"
              style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
            >
              {scenes.map((scene, index) => (
                <li key={scene.label}>
                  <button
                    type="button"
                    onClick={() => goToStep(index + 1)}
                    aria-current={index === sceneIndex ? "step" : undefined}
                    aria-label={`Chapter ${index + 1}: ${scene.label}`}
                    className="group w-full cursor-pointer py-2 text-left"
                  >
                    <span className="flex items-baseline gap-2 font-mono text-[11px] tracking-[0.14em] text-subtle uppercase transition-colors duration-200 group-hover:text-fg group-aria-[current=step]:text-fg">
                      <span className="text-accent">{pad2(index + 1)}</span>
                      <span className="hidden truncate sm:inline">{scene.label}</span>
                    </span>
                    <span className="mt-2 block h-0.5 overflow-hidden rounded-full bg-fg/10">
                      <RailFill progress={scrollYProgress} step={index + 1} steps={steps} />
                    </span>
                  </button>
                </li>
              ))}
            </ol>

            <a
              href={`#${nextId}`}
              className="group mb-2 ml-auto hidden shrink-0 items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-subtle uppercase transition-colors duration-200 hover:text-fg sm:inline-flex"
            >
              Skip intro
              <ArrowDown className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-y-0.5" />
            </a>
          </div>
        </Container>
      </div>
    </section>
  );
}

/** Fills one rail segment as scroll moves through its step. */
function RailFill({ progress, step, steps }: { progress: MotionValue<number>; step: number; steps: number }) {
  const scaleX = useTransform(progress, [step / steps, (step + 1) / steps], [0, 1]);
  return (
    <motion.span
      style={{ scaleX }}
      className="block h-full origin-left bg-gradient-to-r from-grad-1 via-grad-2 to-grad-3"
    />
  );
}

/** The last word of a beat's title is set in the italic serif, in the gradient. */
function SceneTitle({ title }: { title: string }) {
  const lastSpace = title.lastIndexOf(" ");
  if (lastSpace === -1) return <>{title}</>;
  return (
    <>
      {title.slice(0, lastSpace)}{" "}
      <span className="text-gradient pr-[0.08em] font-serif font-normal tracking-[-0.02em] italic">
        {title.slice(lastSpace + 1)}
      </span>
    </>
  );
}
