"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "motion/react";
import { Check, X } from "lucide-react";
import { AppMonogram, AppScreen } from "@/components/ui/app-screen";
import { DevNote } from "@/components/ui/dev-note";
import { StoreButtons } from "@/components/ui/store-buttons";
import { PlatformTagList, TagList } from "@/components/ui/tag";
import { withBasePath } from "@/lib/paths";
import type { MobileProject } from "@/types/resume";

/** iOS-like sheet curve (Ionic). */
const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;
/** Dismiss after dragging this far… */
const DISMISS_DISTANCE_PX = 140;
/** …or on a quick flick, whatever the distance. */
const DISMISS_VELOCITY_PX_S = 250;

/**
 * Bottom sheet with the full case study. Built on the native `<dialog>`, so
 * focus is trapped, Esc works and focus returns to the trigger on close.
 * Drag the handle down to dismiss: a flick is enough, and dragging up meets
 * friction instead of a wall.
 */
export function CaseStudySheet({
  project,
  open,
  onClose,
}: {
  project: MobileProject;
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dragControls = useDragControls();
  const titleId = `case-study-${project.slug}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    if (!dialog.open) dialog.showModal();

    // Lock page scroll underneath; `scrollbar-gutter: stable` prevents a shift.
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  const handleDragEnd = (_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    if (info.offset.y > DISMISS_DISTANCE_PX || info.velocity.y > DISMISS_VELOCITY_PX_S) onClose();
  };

  const startDrag = (event: React.PointerEvent) => {
    // Let buttons and links in the header keep working.
    if ((event.target as HTMLElement).closest("button, a")) return;
    dragControls.start(event);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault(); // Animate out instead of closing instantly.
        onClose();
      }}
      className="sheet-dialog fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-fg"
    >
      <AnimatePresence onExitComplete={() => dialogRef.current?.close()}>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden
              onClick={onClose}
              className="absolute inset-0 bg-[rgb(28_25_23/0.28)] backdrop-blur-[3px] dark:bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ duration: 0.4 }}
            />

            <motion.div
              key="sheet"
              // A Liquid Glass sheet: dense enough to read, still tinted by the page beneath.
              className="glass absolute inset-x-0 bottom-0 mx-auto flex max-h-[92dvh] w-full max-w-3xl flex-col rounded-t-[2rem] border border-b-0 border-border [--glass-bg:color-mix(in_oklab,var(--bg)_86%,transparent)]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%", transition: { duration: 0.3, ease: EASE_DRAWER } }}
              transition={{ duration: 0.5, ease: EASE_DRAWER }}
              drag="y"
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 0.9 }}
              onDragEnd={handleDragEnd}
              style={{ "--brand": project.brandColor } as React.CSSProperties}
            >
              {/* Drag handle + header. `touch-none` keeps the browser from scrolling instead. */}
              <div
                onPointerDown={startDrag}
                className="shrink-0 cursor-grab touch-none px-6 pt-3 pb-5 select-none active:cursor-grabbing sm:px-8"
              >
                <div aria-hidden className="mx-auto h-1.5 w-10 rounded-full bg-fg/20" />
                <div className="mt-5 flex items-start gap-4">
                  <AppMonogram project={project} className="size-14 rounded-[1rem] text-xl" />
                  <div className="min-w-0 flex-1">
                    <h2 id={titleId} className="flex flex-wrap items-baseline gap-x-2.5 text-2xl font-semibold tracking-tight">
                      {project.name}
                      {project.localizedName && (
                        <span
                          lang={project.localizedName.lang}
                          dir={project.localizedName.dir}
                          className="font-normal text-muted"
                        >
                          {project.localizedName.text}
                        </span>
                      )}
                    </h2>
                    <p className="mt-0.5 font-mono text-xs text-subtle">
                      {[project.category, project.year, project.role].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close case study"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-fg/[0.06] text-muted transition-[color,background-color,scale] duration-150 ease-out hover:bg-fg/10 hover:text-fg active:scale-[0.92]"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto overscroll-contain px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-8">
                <CaseStudyBody project={project} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </dialog>
  );
}

function CaseStudyBody({ project }: { project: MobileProject }) {
  const { name, tagline, description, platforms, links, media, features, metrics, highlights, stack, slug } = project;

  return (
    <div className="space-y-9">
      <div className="space-y-5">
        <PlatformTagList platforms={platforms} />
        <StoreButtons links={links} appName={name} />
      </div>

      <Gallery project={project} />

      <CaseSection title="Overview">
        <p className="text-lg leading-snug font-medium text-balance">{tagline}</p>
        <p className="mt-3 leading-relaxed text-pretty text-muted">{description}</p>
      </CaseSection>

      {features.length > 0 && (
        <CaseSection title="What it does">
          <CheckList items={features} />
        </CaseSection>
      )}

      <CaseSection title="Impact">
        {metrics.length > 0 ? (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {metrics.map((metric) => (
              <div key={metric.label} className="glass rounded-2xl border border-border p-4">
                <dt className="text-xs text-subtle">{metric.label}</dt>
                <dd className="order-first text-2xl font-semibold tracking-tight tabular-nums">{metric.value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <DevNote>
            Add <code>metrics</code> for <code>{slug}</code> in <code>src/content/projects.ts</code>
          </DevNote>
        )}
      </CaseSection>

      <CaseSection title="Engineering highlights">
        {highlights.length > 0 ? (
          <CheckList items={highlights} />
        ) : (
          <DevNote>
            Add technical <code>highlights</code> for <code>{slug}</code>: what was hard, and how you solved it
          </DevNote>
        )}
      </CaseSection>

      <CaseSection title="Built with">
        {stack.length > 0 ? (
          <TagList items={stack} />
        ) : (
          <DevNote>
            Add the <code>stack</code> for <code>{slug}</code>
          </DevNote>
        )}
      </CaseSection>

      {media.screenshots.length === 0 && (
        <DevNote>
          Screens: put images in <code>public/projects/{slug}/</code> and list them under <code>media.screenshots</code>
        </DevNote>
      )}
    </div>
  );
}

/** Horizontal, snap-scrolling strip of the app's screens (and preview video). */
function Gallery({ project }: { project: MobileProject }) {
  const { media, name } = project;
  const hasMedia = media.screenshots.length > 0 || media.video;

  return (
    <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 sm:-mx-8 sm:px-8">
      {media.video && (
        <ScreenTile>
          <video
            className="size-full object-cover"
            src={withBasePath(media.video)}
            autoPlay
            muted
            loop
            playsInline
            aria-label={`${name} preview video`}
          />
        </ScreenTile>
      )}
      {media.screenshots.map((src, index) => (
        <ScreenTile key={src}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath(src)}
            alt={`${name} screen ${index + 1}`}
            className="size-full object-cover"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </ScreenTile>
      ))}
      {!hasMedia && (
        <ScreenTile>
          <AppScreen project={project} />
        </ScreenTile>
      )}
    </div>
  );
}

function ScreenTile({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container relative aspect-[9/19.5] w-40 shrink-0 snap-start overflow-hidden rounded-[1.4rem] border border-border bg-[#0b0c10] sm:w-44">
      {children}
    </div>
  );
}

function CaseSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-4 font-mono text-xs tracking-[0.18em] text-[color-mix(in_oklab,var(--brand)_70%,var(--fg))] uppercase">
        {title}
      </h3>
      {children}
    </section>
  );
}

function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-relaxed text-pretty text-muted">
          <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--brand)_18%,transparent)] text-[color-mix(in_oklab,var(--brand)_75%,var(--fg))]">
            <Check className="size-3" strokeWidth={3} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
