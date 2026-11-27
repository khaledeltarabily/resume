import { SECTION_IDS } from "@/config/navigation";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import type { MobileProject } from "@/types/resume";
import { ProjectShowcase } from "./project-showcase";

export function ProjectsSection({ items }: { items: readonly MobileProject[] }) {
  return (
    <Section
      id={SECTION_IDS.projects}
      eyebrow="03 · Work"
      title="Apps I've"
      accent="shipped"
      description="Tap through a few of the apps I've built. Each one opens a short case study."
    >
      <Reveal>
        <ProjectShowcase projects={items} />
      </Reveal>
    </Section>
  );
}
