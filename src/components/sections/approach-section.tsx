import { PlatformIcon } from "@/components/icons/platform-icon";
import { DotList } from "@/components/ui/dot-list";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { PLATFORMS } from "@/config/platforms";
import type { Highlight, StackCategory } from "@/types/resume";

interface ApproachSectionProps {
  number: string;
  principles: readonly Highlight[];
  stack: readonly StackCategory[];
}

/** How you work (bold lead-ins), next to the toolbox for each platform. */
export function ApproachSection({ number, principles, stack }: ApproachSectionProps) {
  return (
    <Section
      id={SECTION_IDS.approach}
      number={number}
      title="How I"
      accent="work"
      meta={`${principles.length} principles · ${stack.length} toolboxes`}
    >
      <div className="grid gap-16 lg:grid-cols-12">
        <ol className="space-y-8 lg:col-span-7">
          {principles.map((principle, index) => (
            <Reveal as="li" key={principle.title} delay={index * 0.05} className="grid grid-cols-[2.5rem_1fr] gap-2">
              <span className="pt-1.5 font-mono text-xs text-accent">{String.fromCharCode(97 + index)}.</span>
              <p className="text-xl leading-snug text-pretty sm:text-2xl">
                <strong className="font-semibold tracking-tight text-fg">{principle.title}.</strong>{" "}
                <span className="text-muted">{principle.description}</span>
              </p>
            </Reveal>
          ))}
        </ol>

        {stack.length > 0 && (
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="mb-4 font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">Toolbox</p>
            <dl className="border-b border-dashed border-fg/15">
              {stack.map((category) => (
                <div key={category.id} className="border-t border-dashed border-fg/15 py-5">
                  <dt className="flex items-center gap-2.5 text-sm font-semibold">
                    <span style={{ color: PLATFORMS[category.id].color }}>
                      <PlatformIcon platform={category.id} className="size-4" />
                    </span>
                    {category.title}
                    <span className="ml-auto font-mono text-[11px] font-normal text-subtle">{category.languages}</span>
                  </dt>
                  <dd className="mt-3">
                    <DotList items={category.skills} className="text-sm text-muted" />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>
    </Section>
  );
}
