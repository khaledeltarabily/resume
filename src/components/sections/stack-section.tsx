import { CircleDot, FlaskConical, Hammer, KeyRound, Rocket, type LucideIcon } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { PLATFORMS } from "@/config/platforms";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { CodeWindow } from "@/components/ui/code-window";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { cn } from "@/lib/utils";
import type { StackCategory, StackCategoryId } from "@/types/resume";

/**
 * Bento layout on a 12-column grid: wide/narrow rows alternate (7·5, 5·7),
 * so the grid reads as composed rather than as a table.
 */
const LAYOUT: Record<StackCategoryId, string> = {
  ios: "lg:col-span-6 xl:col-span-7",
  android: "lg:col-span-6 xl:col-span-5",
  flutter: "lg:col-span-6 xl:col-span-5",
  tooling: "lg:col-span-6 xl:col-span-7",
};

const ENTRANCE_DELAYS = [0, 0.07, 0.16, 0.22];

export function StackSection({ categories }: { categories: readonly StackCategory[] }) {
  return (
    <Section
      id={SECTION_IDS.stack}
      eyebrow="02 · Stack"
      title="Native depth,"
      accent="cross-platform range"
      description="Eight years across both native platforms and Flutter — and the architecture and pipelines that keep them shippable."
    >
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
        {categories.map((category, index) => (
          <Reveal
            as="li"
            key={category.id}
            delay={ENTRANCE_DELAYS[index] ?? index * 0.06}
            className={LAYOUT[category.id]}
          >
            <StackCard category={category} />
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

function StackCard({ category }: { category: StackCategory }) {
  const { id, title, languages, summary, skills, snippet, pipeline } = category;
  const { color } = PLATFORMS[id];

  return (
    <SpotlightCard
      id={`stack-${id}`}
      glow={color}
      className="flex h-full scroll-mt-28 flex-col p-6 sm:p-7"
      style={{ "--tag": color } as React.CSSProperties}
    >
      {/* Soft corner wash in the platform color. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-56 rounded-full opacity-25 blur-3xl transition-opacity duration-500 ease-out group-hover/spotlight:opacity-45"
        style={{ background: "var(--tag)" }}
      />

      <div className={cn("relative flex h-full flex-col gap-6", id === "tooling" && "xl:flex-row xl:gap-8")}>
        <div className="flex flex-1 flex-col">
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-[0.95rem] border border-[color-mix(in_oklab,var(--tag)_30%,transparent)] bg-[color-mix(in_oklab,var(--tag)_14%,transparent)] text-[var(--tag)] shadow-[inset_0_1px_0_var(--glass-highlight)] transition-transform duration-300 ease-out group-hover/spotlight:-rotate-6 group-hover/spotlight:scale-105">
              <PlatformIcon platform={id} className="size-6" />
            </span>
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="font-mono text-xs text-subtle">{languages}</p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-pretty text-muted sm:text-base">{summary}</p>

          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label={`${title} skills`}>
            {skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-border bg-fg/[0.03] px-2.5 py-1 font-mono text-[0.7rem] text-muted transition-[border-color,color,background-color] duration-200 ease-out hover:border-[color-mix(in_oklab,var(--tag)_45%,transparent)] hover:bg-[color-mix(in_oklab,var(--tag)_8%,transparent)] hover:text-fg"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>

        {snippet && <CodeWindow snippet={snippet} className="mt-auto" />}
        {pipeline && pipeline.length > 0 && <Pipeline stages={pipeline} />}
      </div>
    </SpotlightCard>
  );
}

const STAGE_ICONS: Record<string, LucideIcon> = {
  build: Hammer,
  test: FlaskConical,
  sign: KeyRound,
  ship: Rocket,
};

/** CI/CD stages joined by a track with a build sweeping through it. */
function Pipeline({ stages }: { stages: readonly string[] }) {
  return (
    <div className="mt-auto flex flex-col justify-center rounded-2xl border border-border bg-[color-mix(in_oklab,var(--bg)_70%,transparent)] p-5 xl:mt-0 xl:w-[16.5rem] xl:shrink-0">
      <p className="font-mono text-[0.7rem] text-subtle">release.yml · main</p>
      <div className="relative mt-5">
        {/* Track + a light sweeping along it (transform only). */}
        <div aria-hidden className="absolute top-5 right-5 left-5 h-px overflow-hidden bg-border">
          <div className="absolute inset-0 animate-[pipeline_2.8s_linear_infinite] bg-[linear-gradient(90deg,transparent_0,var(--tag)_24%,transparent_30%)]" />
        </div>
        <ol className="relative flex justify-between">
          {stages.map((stage) => {
            const Icon = STAGE_ICONS[stage.toLowerCase()] ?? CircleDot;
            return (
              <li key={stage} className="flex flex-col items-center gap-2">
                <span className="grid size-10 place-items-center rounded-full border border-border bg-bg text-[var(--tag)] shadow-[inset_0_1px_0_var(--glass-highlight)]">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="font-mono text-[0.68rem] text-muted">{stage}</span>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-5 flex items-center gap-2 font-mono text-[0.7rem] text-subtle">
        <span className="size-1.5 rounded-full bg-android" aria-hidden />
        Staged rollout · 10% → 100%
      </p>
    </div>
  );
}
