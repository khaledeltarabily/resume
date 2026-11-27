import { ArrowUpRight } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { PlatformTagList, TagList } from "@/components/ui/tag";
import { formatDuration, formatPeriod } from "@/lib/date";
import type { Experience } from "@/types/resume";
import { Timeline, TimelineItem } from "./timeline";

export function ExperienceSection({ items }: { items: readonly Experience[] }) {
  return (
    <Section
      id={SECTION_IDS.experience}
      eyebrow="04 · Experience"
      title="Eight years,"
      accent="shipped to stores"
      description="From first apps to leading mobile teams: the roles, the platforms and the impact along the way."
    >
      <Timeline className="space-y-8 sm:space-y-10">
        {items.map((item, index) => (
          <TimelineItem
            key={`${item.company}-${item.start}`}
            label={item.start.slice(0, 4)}
            isCurrent={!item.end}
            delay={Math.min(index, 2) * 0.05}
          >
            <ExperienceCard item={item} />
          </TimelineItem>
        ))}
      </Timeline>
    </Section>
  );
}

function ExperienceCard({ item }: { item: Experience }) {
  return (
    <SpotlightCard className="p-6 sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div>
          <h3 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold tracking-tight">
            {item.role}
            {!item.end && (
              <span className="rounded-full border border-android/30 bg-android/10 px-2 py-0.5 font-mono text-[0.65rem] font-normal text-android">
                Now
              </span>
            )}
          </h3>
          <p className="mt-1 text-muted">
            {item.companyUrl ? (
              <a
                href={item.companyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-fg transition-colors hover:text-accent"
              >
                {item.company}
                <ArrowUpRight className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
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

      {item.platforms && <PlatformTagList platforms={item.platforms} className="mt-5" />}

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
