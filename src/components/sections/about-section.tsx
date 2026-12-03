import { FileDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { withBasePath } from "@/lib/paths";
import type { Profile, Stat } from "@/types/resume";

interface AboutSectionProps {
  number: string;
  profile: Profile;
  /** Key facts shown as a row under the bio: the stats plus where you are now. */
  facts: readonly Stat[];
}

export function AboutSection({ number, profile, facts }: AboutSectionProps) {
  const [lead, ...rest] = profile.bio;
  const { availability, cvPath, location } = profile;

  return (
    <Section id={SECTION_IDS.about} number={number} title="About" meta={`Based in ${location}`}>
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="space-y-6 lg:col-span-8">
          {lead && (
            <p className="text-2xl leading-snug tracking-[-0.02em] text-pretty sm:text-[2rem] sm:leading-[1.25]">{lead}</p>
          )}
          {rest.map((paragraph) => (
            <p key={paragraph} className="max-w-2xl text-lg text-pretty text-muted">
              {paragraph}
            </p>
          ))}
        </Reveal>

        <Reveal delay={0.08} className="flex flex-col items-start gap-5 lg:col-span-4 lg:items-end lg:pt-2">
          {availability && (
            <p className="inline-flex items-center gap-2.5 rounded-full border border-border px-4 py-2 text-sm text-muted">
              <span className="relative flex size-2">
                {availability.isAvailable && (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-android opacity-60 motion-reduce:hidden" />
                )}
                <span
                  className={
                    availability.isAvailable
                      ? "relative inline-flex size-2 rounded-full bg-android"
                      : "relative inline-flex size-2 rounded-full bg-subtle"
                  }
                />
              </span>
              {availability.label}
            </p>
          )}
          {cvPath && (
            <ButtonLink href={withBasePath(cvPath)} variant="secondary" download>
              <FileDown className="size-4" />
              Download CV
            </ButtonLink>
          )}
        </Reveal>
      </div>

      {facts.length > 0 && (
        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
          {facts.map((fact, index) => (
            <Reveal key={fact.label} delay={index * 0.05} className="border-t border-dashed border-fg/15 pt-5">
              <dt className="font-mono text-[11px] tracking-[0.16em] text-subtle uppercase">{fact.label}</dt>
              <dd className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{fact.value}</dd>
            </Reveal>
          ))}
        </dl>
      )}
    </Section>
  );
}
