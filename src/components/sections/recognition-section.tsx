import { ArrowUpRight } from "lucide-react";
import { DraftBadge } from "@/components/ui/draft-badge";
import { Reveal } from "@/components/ui/reveal";
import { Section } from "@/components/ui/section";
import { SECTION_IDS } from "@/config/navigation";
import { pad2 } from "@/lib/date";
import type { Certification, Recognition } from "@/types/resume";

interface RecognitionSectionProps {
  number: string;
  items: readonly Recognition[];
  certifications: readonly Certification[];
}

/** Awards, features, talks and certifications, newest first. */
export function RecognitionSection({ number, items, certifications }: RecognitionSectionProps) {
  const rows: Recognition[] = [
    ...items,
    ...certifications.map((certification) => ({
      name: certification.name,
      detail: `Certification — ${certification.issuer}`,
      year: certification.year,
      url: certification.url,
      draft: certification.draft,
    })),
  ].sort((a, b) => b.year - a.year);

  const meta = [
    items.length > 0 && `${pad2(items.length)} mentions`,
    certifications.length > 0 && `${pad2(certifications.length)} certifications`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Section id={SECTION_IDS.recognition} number={number} title="Recognition" meta={meta}>
      <ul className="border-t border-dashed border-fg/15">
        {rows.map((row, index) => (
          <Reveal
            as="li"
            key={`${row.name}-${row.year}`}
            delay={index * 0.04}
            className="grid items-baseline gap-x-8 gap-y-1 border-b border-dashed border-fg/15 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_4rem]"
          >
            <p className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
              {row.name}
              <DraftBadge draft={row.draft} />
            </p>
            <p className="text-pretty text-muted">
              {row.url ? (
                <a
                  href={row.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-baseline gap-1 transition-colors hover:text-fg"
                >
                  {row.detail}
                  <ArrowUpRight className="size-3.5 self-center transition-transform duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              ) : (
                row.detail
              )}
            </p>
            <p className="font-serif text-lg text-muted italic sm:text-right">{row.year}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
