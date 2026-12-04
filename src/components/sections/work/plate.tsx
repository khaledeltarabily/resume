import { DevNote } from "@/components/ui/dev-note";
import { AppScreen } from "@/components/ui/app-screen";
import { DeviceFrame } from "@/components/ui/device-frame";
import { Disclosure } from "@/components/ui/disclosure";
import { DotList } from "@/components/ui/dot-list";
import { DraftBadge } from "@/components/ui/draft-badge";
import { StoreButtons } from "@/components/ui/store-buttons";
import { PLATFORMS } from "@/config/platforms";
import { pad2 } from "@/lib/date";
import type { ImpactStat, MobileProject } from "@/types/resume";
import { ScreenGallery } from "./screen-gallery";

/** Anchor id for a project's plate; the menu links to it. */
export const plateId = (slug: string) => `plate-${slug}`;

/**
 * One project as a catalog "plate": the story on the left, the app in a phone
 * on the right as a numbered figure. Role, result and stack fold away under a
 * "+" so the page stays scannable.
 */
export function Plate({ project, index }: { project: MobileProject; index: number }) {
  const { slug, name, localizedName, year, category, role, tagline, description, features, highlights, metrics, impact, stack } =
    project;
  const id = plateId(slug);
  const platforms = project.platforms.map((platform) => PLATFORMS[platform].label).join(" · ");
  const hasMedia = project.media.screenshots.length > 0 || Boolean(project.media.video);
  const showGallery = !project.media.video && project.media.screenshots.length > 1;
  const phoneClassName = "relative w-[min(16rem,72%)] sm:w-[min(15rem,64%)]";

  return (
    <article
      id={id}
      aria-labelledby={`${id}-title`}
      className="glass relative scroll-mt-24 overflow-hidden rounded-[2rem] border border-border"
      style={{ "--brand": project.brandColor } as React.CSSProperties}
    >
      <div className="grid lg:grid-cols-12">
        <div className="flex flex-col p-6 sm:p-10 lg:col-span-7">
          <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">
            <span>Pl. {pad2(index + 1)}</span>
            <span className="flex items-center gap-3">
              <DraftBadge draft={project.draft} />
              {category}
            </span>
          </div>

          <p className="mt-10 font-serif text-xl text-muted italic">{year}</p>
          <h3 id={`${id}-title`} className="mt-1 text-4xl font-semibold tracking-[-0.04em] sm:text-6xl">
            {name}
            {localizedName && (
              <span lang={localizedName.lang} dir={localizedName.dir} className="ml-3 font-normal text-subtle">
                {localizedName.text}
              </span>
            )}
          </h3>
          <p className="mt-3 text-sm text-muted">{[role, platforms].filter(Boolean).join(" — ")}</p>

          <p className="mt-6 max-w-xl text-xl leading-snug tracking-[-0.01em] text-pretty">{tagline}</p>
          <p className="mt-3 max-w-xl text-pretty text-muted">{description}</p>

          {features.length > 0 && (
            <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {features.map((feature, featureIndex) => (
                <li key={feature} className="grid grid-cols-[1.5rem_1fr] text-sm text-pretty text-muted">
                  <span className="font-mono text-xs text-accent">{String.fromCharCode(97 + featureIndex)}</span>
                  {feature}
                </li>
              ))}
            </ul>
          )}

          <Disclosure
            className="mt-8 border-y border-dashed border-fg/15"
            triggerClassName="py-4"
            summary={<span className="font-mono text-xs tracking-[0.16em] text-muted uppercase">Role · result · stack</span>}
          >
            <div className="grid gap-8 pt-2 pb-8 sm:grid-cols-2">
              <Detail title="Role">
                {role ? <p>{role}</p> : <DevNote>Add your role on {name} (`role` in projects.ts).</DevNote>}
              </Detail>
              <Detail title="Result">
                {metrics.length > 0 ? (
                  <dl className="grid grid-cols-2 gap-4">
                    {metrics.map((metric) => (
                      <div key={metric.label}>
                        <dt className="sr-only">{metric.label}</dt>
                        <dd>
                          <span className="block text-2xl font-semibold tracking-tight text-fg">{metric.value}</span>
                          <span className="text-xs text-subtle">{metric.label}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <DevNote>Two to four headline numbers (`metrics`).</DevNote>
                )}
              </Detail>
              {impact && impact.length > 0 && (
                <Detail title="Impact" className="sm:col-span-2">
                  <ImpactList stats={impact} />
                </Detail>
              )}
              <Detail title="What I did" className="sm:col-span-2">
                {highlights.length > 0 ? (
                  <ul className="space-y-2">
                    {highlights.map((highlight) => (
                      <li key={highlight} className="grid grid-cols-[1.25rem_1fr] text-pretty">
                        <span aria-hidden className="text-subtle">
                          —
                        </span>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <DevNote>The engineering story: what was hard and how you solved it (`highlights`).</DevNote>
                )}
              </Detail>
              <Detail title="Stack" className="sm:col-span-2">
                {stack.length > 0 ? (
                  <DotList items={stack} className="font-semibold text-fg" />
                ) : (
                  <DevNote>What {name} is built with (`stack`).</DevNote>
                )}
              </Detail>
            </div>
          </Disclosure>

          <StoreButtons links={project.links} appName={name} className="mt-auto pt-8" />
        </div>

        <figure className="relative flex flex-col items-center justify-center gap-6 overflow-hidden border-t border-dashed border-fg/15 px-8 py-12 sm:py-16 lg:col-span-5 lg:border-t-0 lg:border-l">
          <CropMarks />
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_45%,color-mix(in_oklab,var(--brand)_30%,transparent),transparent)]"
          />
          {showGallery ? (
            <ScreenGallery name={name} screenshots={project.media.screenshots} className={phoneClassName} />
          ) : (
            <DeviceFrame className={phoneClassName}>
              <AppScreen project={project} playVideo />
            </DeviceFrame>
          )}
          <figcaption className="relative text-center font-mono text-[11px] text-subtle">
            Fig. {pad2(index + 1)} — {name} on {platforms}
            {showGallery && ` · ${pad2(project.media.screenshots.length)} screens, swipe`}
            {!hasMedia && " · placeholder screen"}
          </figcaption>
        </figure>
      </div>
    </article>
  );
}

/** Before → after numbers, one row each, with a short note on the right. */
function ImpactList({ stats }: { stats: readonly ImpactStat[] }) {
  return (
    <dl className="divide-y divide-dashed divide-fg/10 border-y border-dashed border-fg/10">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 gap-y-0.5 py-3 sm:grid-cols-[8rem_1fr_auto]"
        >
          <dt className="font-mono text-[11px] tracking-[0.14em] text-subtle uppercase">{stat.label}</dt>
          <dd className="text-base font-semibold tracking-tight text-fg tabular-nums">
            {stat.before && (
              <>
                <span className="font-normal text-muted">{stat.before}</span>
                <span aria-hidden className="mx-2 text-accent">
                  →
                </span>
                <span className="sr-only"> to </span>
              </>
            )}
            {stat.after}
          </dd>
          {stat.note && <dd className="col-start-2 text-xs text-subtle sm:col-start-auto sm:text-right">{stat.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

function Detail({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <p className="mb-2.5 font-mono text-[11px] tracking-[0.16em] text-subtle uppercase">{title}</p>
      <div className="text-sm text-muted">{children}</div>
    </div>
  );
}

/** Printer's crop marks in the corners of the figure, for the catalog feel. */
function CropMarks() {
  const corners = [
    "top-4 left-4 border-t border-l",
    "top-4 right-4 border-t border-r",
    "bottom-4 left-4 border-b border-l",
    "right-4 bottom-4 border-r border-b",
  ];
  return (
    <>
      {corners.map((corner) => (
        <span key={corner} aria-hidden className={`absolute size-3.5 border-fg/25 ${corner}`} />
      ))}
    </>
  );
}
