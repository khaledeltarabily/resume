import type { SectionId } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Reveal } from "./reveal";

interface SectionProps {
  id: SectionId;
  /** Small mono label above the title, e.g. "02 · Experience". */
  eyebrow: string;
  title: string;
  /** Part of the title rendered in the italic display font. */
  accent?: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}

export function Section({
  id,
  eyebrow,
  title,
  accent,
  description,
  className,
  children,
}: SectionProps) {
  const headingId = `${id}-heading`;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn("scroll-mt-24 py-20 sm:py-28", className)}
    >
      <Container>
        <Reveal className="mb-12 max-w-2xl sm:mb-16">
          <p className="mb-4 flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-accent uppercase">
            <span aria-hidden className="h-px w-8 bg-gradient-to-r from-accent to-transparent" />
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl"
          >
            {title}{" "}
            {accent && (
              <span className="font-display font-normal italic text-gradient">
                {accent}
              </span>
            )}
          </h2>
          {description && (
            <p className="mt-5 text-lg text-pretty text-muted">{description}</p>
          )}
        </Reveal>
        {children}
      </Container>
    </section>
  );
}
