import { ArrowUpRight } from "lucide-react";
import { SECTION_IDS } from "@/config/navigation";
import { SocialIcon } from "@/components/icons/social-icon";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { TagList } from "@/components/ui/tag";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/resume";

export function ProjectsSection({ items }: { items: readonly Project[] }) {
  // Featured projects first, then newest first.
  const sorted = [...items].sort(
    (a, b) => Number(!!b.featured) - Number(!!a.featured) || b.year - a.year,
  );

  return (
    <Section
      id={SECTION_IDS.projects}
      eyebrow="03 · Projects"
      title="Selected"
      accent="work"
      description="A few things I've built recently — from production apps to side projects."
    >
      <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {sorted.map((project, index) => (
          <Reveal
            as="li"
            key={project.title}
            delay={(index % 3) * 0.08}
            className={cn(project.featured ? "lg:col-span-3" : "lg:col-span-2")}
          >
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const { title, description, stack, links, year, featured } = project;

  return (
    <SpotlightCard className="flex h-full flex-col p-6 sm:p-8">
      {featured && (
        <div
          aria-hidden
          className="absolute -top-24 -right-24 size-56 rounded-full bg-gradient-to-br from-accent/30 to-accent-2/20 blur-3xl"
        />
      )}
      <div className="relative flex h-full flex-col">
        <div className="flex items-center justify-between font-mono text-xs text-subtle">
          <span>{year}</span>
          {featured && (
            <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-accent">
              Featured
            </span>
          )}
        </div>

        <h3 className={cn("mt-6 font-medium tracking-tight", featured ? "text-2xl sm:text-3xl" : "text-xl")}>
          {title}
        </h3>
        <p className="mt-3 flex-1 leading-relaxed text-pretty text-muted">{description}</p>

        <TagList items={stack} className="mt-6" />

        {(links.live || links.source) && (
          <div className="mt-6 flex items-center gap-5 border-t border-border pt-5 text-sm">
            {links.live && (
              <a
                href={links.live}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-fg transition-colors hover:text-accent"
              >
                Live demo
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span className="sr-only">for {title}</span>
              </a>
            )}
            {links.source && (
              <a
                href={links.source}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg"
              >
                <SocialIcon platform="github" className="size-4" />
                Source
                <span className="sr-only">code for {title}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </SpotlightCard>
  );
}
