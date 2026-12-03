import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { pad2 } from "@/lib/date";
import type { MobileProject } from "@/types/resume";
import { Plate } from "./plate";

interface WorkSectionProps {
  number: string;
  projects: readonly MobileProject[];
  /** How many rows the "More work" index holds, for the heading note. */
  moreCount: number;
}

export function WorkSection({ number, projects, moreCount }: WorkSectionProps) {
  const meta = [`${pad2(projects.length)} plates`, moreCount > 0 && `${pad2(moreCount)} more below`]
    .filter(Boolean)
    .join(" · ");

  return (
    <Section id={SECTION_IDS.work} number={number} title="Selected" accent="work" meta={meta}>
      <ol className="space-y-8 sm:space-y-12">
        {projects.map((project, index) => (
          <Reveal as="li" key={project.slug}>
            <Plate project={project} index={index} />
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}
