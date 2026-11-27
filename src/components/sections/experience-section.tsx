import { ArrowUpRight } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TagList } from "@/components/ui/tag";
import { formatDuration, formatPeriod } from "@/lib/date";
import type { Experience } from "@/types/resume";

export function ExperienceSection({ items }: { items: readonly Experience[] }) {
  return (
    <Section
      id={SECTION_IDS.experience}
      eyebrow="02 · Experience"
      title="Where I've"
      accent="worked"
      description="A timeline of the teams I've joined and the impact I've made along the way."
    >
      <ol className="relative space-y-8 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-gradient-to-b before:from-accent before:via-accent-2/50 before:to-transparent sm:space-y-10">
        {items.map((item, index) => (
          <Reveal as="li" key={`${item.company}-${item.start}`} delay={index * 0.05} className="relative pl-10">
            <TimelineDot isCurrent={!item.end} />
            <ExperienceCard item={item} />
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

function TimelineDot({ isCurrent }: { isCurrent: boolean }) {
  return (
    <span aria-hidden className="absolute top-7 left-0 grid size-[15px] place-items-center">
      {isCurrent && <span className="absolute size-full animate-ping rounded-full bg-accent/50" />}
      <span className="relative size-[15px] rounded-full border-2 border-accent bg-bg" />
    </span>
  );
}

function ExperienceCard({ item }: { item: Experience }) {
  return (
    <SpotlightCard className="p-6 sm:p-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div>
          <h3 className="text-xl font-medium">{item.role}</h3>
          <p className="mt-1 text-muted">
            {item.companyUrl ? (
              <a
                href={item.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-fg transition-colors hover:text-accent"
              >
                {item.company}
                <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <span className="text-fg">{item.company}</span>
            )}
            {item.location && <span> · {item.location}</span>}
          </p>
        </div>
        <p className="shrink-0 font-mono text-xs text-subtle sm:text-right">
          <time dateTime={item.start}>{formatPeriod(item.start, item.end)}</time>
          <span className="block sm:mt-1">{formatDuration(item.start, item.end)}</span>
        </p>
      </div>

      {item.summary && <p className="mt-5 text-pretty text-muted">{item.summary}</p>}

      <ul className="mt-5 space-y-2.5">
        {item.achievements.map((achievement) => (
          <li key={achievement} className="flex gap-3 text-sm leading-relaxed text-muted sm:text-base">
            <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-accent" />
            {achievement}
          </li>
        ))}
      </ul>

      <TagList items={item.stack} className="mt-6" />
    </SpotlightCard>
  );
}
