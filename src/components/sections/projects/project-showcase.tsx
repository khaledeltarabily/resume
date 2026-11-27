"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { AppMonogram, AppScreen } from "@/components/ui/app-screen";
import { DevNote } from "@/components/ui/dev-note";
import { DeviceFrame } from "@/components/ui/device-frame";
import { StoreButtons } from "@/components/ui/store-buttons";
import { PlatformTagList } from "@/components/ui/tag";
import { cn } from "@/lib/utils";
import type { MobileProject } from "@/types/resume";
import { CaseStudySheet } from "./case-study-sheet";

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
const PANEL_ID = "project-panel";

/**
 * Segmented project picker (like a UISegmentedControl) above a details panel
 * and a phone. Switching cross-fades the screen with a touch of blur, slides
 * the selection pill on a spring, and eases the whole section's glow to the
 * app's brand color via the registered `--brand` property.
 */
export function ProjectShowcase({ projects }: { projects: readonly MobileProject[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const project = projects[activeIndex];
  if (!project) return null;

  const select = (index: number, focus = false) => {
    const next = (index + projects.length) % projects.length;
    setActiveIndex(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: activeIndex + 1,
      ArrowDown: activeIndex + 1,
      ArrowLeft: activeIndex - 1,
      ArrowUp: activeIndex - 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    select(keys[event.key]!, true);
  };

  return (
    <div
      style={{ "--brand": project.brandColor } as React.CSSProperties}
      className="[transition:--brand_600ms_ease]"
    >
      {projects.length > 1 && (
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <div
            role="tablist"
            aria-label="Projects"
            className="glass inline-flex min-w-max gap-1 rounded-[1.4rem] border border-border p-1.5"
          >
            {projects.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.slug}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${item.slug}`}
                  aria-selected={isActive}
                  aria-controls={PANEL_ID}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => select(index)}
                  onKeyDown={handleKeyDown}
                  className={cn(
                    "relative flex items-center gap-3 rounded-2xl py-2 pr-4 pl-2 text-left transition-[color,scale] duration-150 ease-out select-none active:scale-[0.97]",
                    isActive ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-tab-pill"
                      className="absolute inset-0 rounded-2xl bg-[var(--lens)] shadow-[var(--lens-shadow)]"
                      transition={{ type: "spring", duration: 0.45, bounce: 0.18 }}
                    />
                  )}
                  <AppMonogram project={item} className="relative size-9 rounded-[0.65rem] text-sm" />
                  <span className="relative flex flex-col leading-tight">
                    <span className="text-sm font-semibold tracking-tight">
                      {item.name}
                      {item.draft && (
                        <span className="ml-2 rounded-full border border-accent/30 px-1.5 py-px align-middle font-mono text-[0.6rem] font-normal text-accent">
                          Draft
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-subtle">{item.category}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={projects.length > 1 ? `tab-${project.slug}` : undefined}
        aria-label={projects.length > 1 ? undefined : project.name}
        className="mt-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-16"
      >
        {/* Details: the outgoing panel is popped out of layout so the new one never waits. */}
        <div className="relative">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={project.slug}
              initial={{ opacity: 0, y: 12, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)", transition: { duration: 0.15, ease: EASE_OUT } }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
            >
              <ProjectDetails project={project} onOpenCaseStudy={() => setIsSheetOpen(true)} />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative order-first mx-auto lg:order-none">
          <div
            aria-hidden
            className="absolute inset-[-12%] rounded-full opacity-60 blur-[70px] dark:opacity-45"
            style={{ background: "radial-gradient(circle, var(--brand), transparent 65%)" }}
          />
          <DeviceFrame className="w-[min(62vw,280px)] lg:w-[290px]">
            <AnimatePresence initial={false}>
              <motion.div
                key={project.slug}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.05, filter: "blur(8px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.98, filter: "blur(8px)" }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
              >
                <AppScreen project={project} playVideo />
              </motion.div>
            </AnimatePresence>
          </DeviceFrame>
          {project.media.screenshots.length === 0 && !project.media.video && (
            <DevNote className="relative mx-auto mt-6 max-w-[290px] text-center">
              Add screenshots to <code>public/projects/{project.slug}/</code> and list them in{" "}
              <code>projects.ts</code>
            </DevNote>
          )}
        </div>
      </div>

      <CaseStudySheet project={project} open={isSheetOpen} onClose={() => setIsSheetOpen(false)} />
    </div>
  );
}

function ProjectDetails({
  project,
  onOpenCaseStudy,
}: {
  project: MobileProject;
  onOpenCaseStudy: () => void;
}) {
  const { name, localizedName, tagline, description, category, year, role, platforms, metrics, links } = project;

  return (
    <div>
      <p className="font-mono text-xs text-subtle">
        {[category, year, role].filter(Boolean).join(" · ")}
      </p>
      <h3 className="mt-3 flex flex-wrap items-baseline gap-x-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        {name}
        {localizedName && (
          <span lang={localizedName.lang} dir={localizedName.dir} className="font-normal text-muted">
            {localizedName.text}
          </span>
        )}
      </h3>
      <p className="mt-4 text-lg leading-snug font-medium text-balance">{tagline}</p>
      <p className="mt-3 max-w-xl leading-relaxed text-pretty text-muted">{description}</p>

      <PlatformTagList platforms={platforms} className="mt-6" />

      {metrics.length > 0 ? (
        <dl className="mt-8 grid max-w-lg grid-cols-3 gap-3">
          {metrics.slice(0, 3).map((metric) => (
            <div key={metric.label} className="glass rounded-2xl border border-border p-4">
              <dt className="text-xs text-subtle">{metric.label}</dt>
              <dd className="order-first text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <DevNote className="mt-8 max-w-lg">
          Add 2–3 headline <code>metrics</code> for {name} in <code>projects.ts</code>
        </DevNote>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <StoreButtons links={links} appName={name} />
        <button
          type="button"
          onClick={onOpenCaseStudy}
          className="group inline-flex h-12 items-center gap-2 rounded-2xl px-4 text-sm font-medium text-muted transition-[color,background-color,scale] duration-200 ease-out select-none hover:bg-fg/5 hover:text-fg active:scale-[0.97]"
        >
          Read case study
          <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
