import type { SectionId } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Reveal } from "./reveal";

interface SectionProps {
  id: SectionId;
  /** Two-digit section number, e.g. "03". */
  number: string;
  title: string;
  /** Words after the title, set in the italic serif with the platform gradient. */
  accent?: string;
  /** Small mono note at the right end of the rule, e.g. "04 plates · 03 more below". */
  meta?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * An editorial section: a numbered display heading sitting on a dashed rule,
 * like a chapter opener in a printed catalog.
 */
export function Section({ id, number, title, accent, meta, className, children }: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-20 py-20 sm:py-28", className)}>
      <Container>
        <Reveal className="mb-10 sm:mb-14">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-dashed border-fg/15 pb-5">
            <h2
              id={headingId}
              className="flex items-baseline gap-4 text-4xl font-semibold tracking-[-0.04em] text-balance sm:gap-6 sm:text-6xl"
            >
              <span className="font-mono text-xs font-normal tracking-normal text-accent sm:text-sm">{number}</span>
              <span>
                {title}
                {accent && (
                  <>
                    {" "}
                    {/* pr keeps the italic's overhang inside the gradient's clip box. */}
                    <span className="text-gradient pr-[0.08em] font-serif font-normal tracking-[-0.01em] italic">
                      {accent}
                    </span>
                  </>
                )}
              </span>
            </h2>
            {meta && <p className="font-mono text-[11px] tracking-[0.18em] text-subtle uppercase">{meta}</p>}
          </div>
        </Reveal>
        {children}
      </Container>
    </section>
  );
}
