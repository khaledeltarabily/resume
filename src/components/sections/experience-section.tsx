import { ArrowUpRight } from "lucide-react";
import { DotList } from "@/components/ui/dot-list";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { formatDuration, formatYearRange, yearOf } from "@/lib/date";
import type { Education, Experience } from "@/types/resume";

interface ExperienceSectionProps {
  number: string;
  items: readonly Experience[];
  education: readonly Education[];
}

/** Roles as a ledger: years on the left, the work on the right. Newest first. */
export function ExperienceSection({ number, items, education }: ExperienceSectionProps) {
  const firstYear = Math.min(...items.map((item) => yearOf(item.start)));

  return (
    <Section
      id={SECTION_IDS.experience}
      number={number}
      title="Experience"
      meta={items.length > 0 ? formatYearRange(firstYear) : undefined}
    >
      <ol>
        {items.map((job) => (
          <Reveal
            as="li"
            key={`${job.company}-${job.start}`}
            className="grid gap-x-10 gap-y-3 border-t border-dashed border-fg/15 py-8 md:grid-cols-12"
          >
            <div className="md:col-span-3">
              <p className="font-serif text-xl text-muted italic">
                {formatYearRange(yearOf(job.start), job.end ? yearOf(job.end) : undefined)}
              </p>
              <p className="mt-1 flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-subtle uppercase">
                {!job.end && (
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-android opacity-60 motion-reduce:hidden" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-android" />
                  </span>
                )}
                {formatDuration(job.start, job.end)}
              </p>
            </div>

            <div className="md:col-span-9">
              <h3 className="text-2xl font-semibold tracking-tight">{job.role}</h3>
              <p className="mt-1 text-muted">
                {job.companyUrl ? (
                  <a
                    href={job.companyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1 text-fg transition-colors hover:text-accent"
                  >
                    {job.company}
                    <ArrowUpRight className="size-3.5 transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ) : (
                  <span className="text-fg">{job.company}</span>
                )}
                {job.location && <span> · {job.location}</span>}
              </p>
              {job.summary && <p className="mt-4 max-w-2xl text-lg text-pretty">{job.summary}</p>}
              {job.achievements.length > 0 && (
                <ul className="mt-4 max-w-2xl space-y-2 text-muted">
                  {job.achievements.map((achievement) => (
                    <li key={achievement} className="grid grid-cols-[1.25rem_1fr] text-pretty">
                      <span aria-hidden className="text-subtle">
                        —
                      </span>
                      {achievement}
                    </li>
                  ))}
                </ul>
              )}
              <DotList items={job.stack} className="mt-5 font-mono text-xs text-subtle" />
            </div>
          </Reveal>
        ))}
      </ol>

      {education.length > 0 && (
        <div className="mt-12">
          <p className="mb-2 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Education</p>
          <ol>
            {education.map((item) => (
              <Reveal
                as="li"
                key={item.institution}
                className="grid gap-x-10 gap-y-2 border-t border-dashed border-fg/15 py-6 md:grid-cols-12"
              >
                <p className="font-serif text-xl text-muted italic md:col-span-3">
                  {formatYearRange(item.start, item.end)}
                </p>
                <div className="md:col-span-9">
                  <h3 className="text-xl font-semibold tracking-tight">{item.degree}</h3>
                  <p className="mt-1 text-muted">
                    <span className="text-fg">{item.institution}</span>
                    {item.details && <span> · {item.details}</span>}
                  </p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      )}
    </Section>
  );
}
