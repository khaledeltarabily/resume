import { SECTION_IDS } from "@/config/navigation";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { Highlight } from "@/types/resume";

interface AboutSectionProps {
  bio: readonly string[];
  highlights: readonly Highlight[];
}

export function AboutSection({ bio, highlights }: AboutSectionProps) {
  return (
    <Section id={SECTION_IDS.about} eyebrow="01 · About" title="A little" accent="about me">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <Reveal className="space-y-5 text-lg leading-relaxed text-pretty text-muted">
          {bio.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-2">
          {highlights.map((highlight, index) => (
            <Reveal as="li" key={highlight.title} delay={index * 0.08}>
              <SpotlightCard className="h-full p-6">
                <span className="font-mono text-xs text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-lg font-medium">{highlight.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {highlight.description}
                </p>
              </SpotlightCard>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}
