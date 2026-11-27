import { SECTION_IDS } from "@/config/navigation";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TagList } from "@/components/ui/tag";
import type { SkillGroup } from "@/types/resume";

export function SkillsSection({ groups }: { groups: readonly SkillGroup[] }) {
  const allSkills = [...new Set(groups.flatMap((group) => group.skills))];

  return (
    <Section
      id={SECTION_IDS.skills}
      eyebrow="04 · Skills"
      title="My"
      accent="toolbox"
      description="The languages, frameworks and practices I reach for every day."
    >
      <Marquee items={allSkills} />

      <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group, index) => (
          <Reveal as="li" key={group.title} delay={(index % 3) * 0.08}>
            <SpotlightCard className="h-full p-6">
              <h3 className="font-medium">{group.title}</h3>
              <TagList items={group.skills} className="mt-4" />
            </SpotlightCard>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

/** Infinite horizontal ticker. The list is rendered twice for a seamless loop. */
function Marquee({ items }: { items: readonly string[] }) {
  return (
    <div
      aria-hidden
      className="group relative -mx-5 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] sm:mx-0"
    >
      <div className="animate-marquee flex w-max gap-10 group-hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 gap-10">
            {items.map((skill) => (
              <li
                key={skill}
                className="font-display text-3xl whitespace-nowrap text-subtle italic transition-colors hover:text-fg sm:text-5xl"
              >
                {skill}
                <span className="ml-10 text-accent not-italic">✦</span>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
